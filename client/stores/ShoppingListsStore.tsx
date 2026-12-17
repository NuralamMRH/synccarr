import React, { useCallback } from "react";
import { randomUUID } from "expo-crypto";
import * as UiReact from "tinybase/ui-react/with-schemas";
import { createMergeableStore, NoValuesSchema } from "tinybase/with-schemas";
import { useCreateClientPersisterAndStart } from "@/stores/persistence/useCreateClientPersisterAndStart";
import { useUser } from "@clerk/clerk-expo";
import ShoppingListStore from "./ShoppingListStore";
import { useCreateServerSynchronizerAndStart } from "./synchronization/useCreateServerSynchronizerAndStart";
import ReconnectingWebSocket from "reconnecting-websocket";
import { createWsSynchronizer } from "tinybase/synchronizers/synchronizer-ws-client/with-schemas";

const STORE_ID_PREFIX = "shoppingListsStore-";

const TABLES_SCHEMA = {
  lists: {
    id: { type: "string" },
    initialContentJson: { type: "string" },
  },
} as const;

const {
  useCreateMergeableStore,
  useDelRowCallback,
  useProvideStore,
  useRowIds,
  useStore,
  useTable,
} = UiReact as UiReact.WithSchemas<[typeof TABLES_SCHEMA, NoValuesSchema]>;

const useStoreId = () => `${STORE_ID_PREFIX}${useUser().user.id}`;

// Returns a callback that adds a new shopping list to the store.
export const useAddShoppingListCallback = () => {
  const store = useStore(useStoreId());
  return useCallback(
    (name: string, description: string, emoji: string, color: string) => {
      const id = randomUUID();
      store.setRow("lists", id, {
        id,
        initialContentJson: JSON.stringify([
          {
            list: {
              [id]: {
                name,
                description,
                emoji,
                color,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
              },
            },
          },
          {
            listId: id,
            id,
            name,
            description,
            emoji,
            color,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        ]),
      });
      return id;
    },
    [store]
  );
};

// Returns a callback that adds an existing shopping list to the store.
export const useJoinShoppingListCallback = () => {
  const store = useStore(useStoreId());
  return useCallback(
    (listId: string) => {
      store.setRow("lists", listId, {
        id: listId,
        initialContentJson: JSON.stringify([{}, {}]),
      });
      (async () => {
        try {
          const tempStore = createMergeableStore();
          const base = process.env.EXPO_PUBLIC_SYNC_SERVER_URL || "";
          const url = base.endsWith("/") ? base : `${base}/`;
          const ws = new ReconnectingWebSocket(
            `${url}shoppingListStore-${listId}`,
            [],
            { maxReconnectionDelay: 1000, connectionTimeout: 1000 }
          );
          const synchronizer = await createWsSynchronizer(tempStore, ws);
          await synchronizer.startSync();
          await synchronizer.load();

          const metaRow = (tempStore as any).getRow
            ? (tempStore as any).getRow("list", listId)
            : undefined;
          const initialValues = {
            name: metaRow?.name,
            description: metaRow?.description,
            emoji: metaRow?.emoji,
            color: metaRow?.color,
            createdAt: metaRow?.createdAt,
            updatedAt: metaRow?.updatedAt,
          };

          if (
            initialValues.name !== undefined ||
            initialValues.description !== undefined ||
            initialValues.emoji !== undefined ||
            initialValues.color !== undefined
          ) {
            store.setRow("lists", listId, {
              id: listId,
              initialContentJson: JSON.stringify([
                metaRow
                  ? {
                      list: {
                        [listId]: metaRow,
                      },
                    }
                  : {},
                initialValues,
              ]),
            });
          }

          await synchronizer.stopSync();
          synchronizer.destroy();
        } catch (error) {
          console.log("joinShoppingListLoadError", { listId, error });
        }
      })();
    },
    [store]
  );
};

// Returns a callback that deletes a shopping list from the store.
export const useDelShoppingListCallback = (id: string) =>
  useDelRowCallback("lists", id, useStoreId());

// Returns the IDs of all shopping lists in the store.
export const useShoppingListIds = () => useRowIds("lists", useStoreId());

// Create, persist, and sync a store containing the IDs of the shopping lists.
export default function ShoppingListsStore() {
  const storeId = useStoreId();
  const store = useCreateMergeableStore(() =>
    createMergeableStore().setTablesSchema(TABLES_SCHEMA)
  );
  useCreateClientPersisterAndStart(storeId, store);
  useCreateServerSynchronizerAndStart(storeId, store);
  useProvideStore(storeId, store);

  // In turn 'render' (i.e. create) all of the shopping lists themselves.
  return Object.entries(useTable("lists", storeId)).map(
    ([listId, { initialContentJson }]) => (
      <ShoppingListStore
        listId={listId}
        initialContentJson={initialContentJson}
        key={listId}
      />
    )
  );
}
