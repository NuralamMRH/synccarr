import React, { useCallback } from "react";
import { randomUUID } from "expo-crypto";
import * as UiReact from "tinybase/ui-react/with-schemas";
import { createMergeableStore, NoValuesSchema } from "tinybase/with-schemas";
import { useCreateClientPersisterAndStart } from "@/stores/persistence/useCreateClientPersisterAndStart";
import { useUser } from "@clerk/clerk-expo";
import CarStore from "./CarStore";
import { useCreateServerSynchronizerAndStart } from "./synchronization/useCreateServerSynchronizerAndStart";
import ReconnectingWebSocket from "reconnecting-websocket";
import { createWsSynchronizer } from "tinybase/synchronizers/synchronizer-ws-client/with-schemas";

const STORE_ID_PREFIX = "carsStore-";
const CAR_STORE_ID_PREFIX = "carStore-";

const TABLES_SCHEMA = {
  cars: {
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

// Returns a callback that adds a new car to the store.
export const useAddCarCallback = () => {
  const store = useStore(useStoreId());
  return useCallback(
    (name: string, description: string, emoji: string, color: string) => {
      const id = randomUUID();
      const now = new Date().toISOString();
      store.setRow("cars", id, {
        id,
        initialContentJson: JSON.stringify([
          {},
          {
            carId: id,
            name,
            description,
            emoji,
            color,
            createdAt: now,
            updatedAt: now,
          },
        ]),
      });
      return id;
    },
    [store]
  );
};

// Returns a callback that adds an existing car to the store.
export const useJoinCarCallback = () => {
  const store = useStore(useStoreId());
  return useCallback(
    (carId: string) => {
      store.setRow("cars", carId, {
        id: carId,
        initialContentJson: JSON.stringify([{}, {}]),
      });
      (async () => {
        try {
          const tempStore = createMergeableStore();
          const base = process.env.EXPO_PUBLIC_SYNC_SERVER_URL || "";
          const url = base.endsWith("/") ? base : `${base}/`;
          const ws = new ReconnectingWebSocket(
            `${url}${CAR_STORE_ID_PREFIX}${carId}`,
            [],
            { maxReconnectionDelay: 1000, connectionTimeout: 1000 }
          );
          const synchronizer = await createWsSynchronizer(tempStore, ws);
          await synchronizer.startSync();
          await synchronizer.load();

          const values = ((tempStore as any).getValues?.() ?? {}) as Record<
            string,
            unknown
          >;

          if (Object.keys(values).length > 0) {
            store.setRow("cars", carId, {
              id: carId,
              initialContentJson: JSON.stringify([
                {},
                { carId, ...values },
              ]),
            });
          }

          await synchronizer.stopSync();
          synchronizer.destroy();
        } catch (error) {
          console.log("joinCarLoadError", { carId, error });
        }
      })();
    },
    [store]
  );
};

// Returns a callback that deletes a car from the store.
export const useDelCarCallback = (id: string) =>
  useDelRowCallback("cars", id, useStoreId());

// Returns the IDs of all cars in the store.
export const useCarIds = () => useRowIds("cars", useStoreId());

// Create, persist, and sync a store containing the IDs of the cars.
export default function CarsStore() {
  const storeId = useStoreId();
  const store = useCreateMergeableStore(() =>
    createMergeableStore().setTablesSchema(TABLES_SCHEMA)
  );
  useCreateClientPersisterAndStart(storeId, store);
  useCreateServerSynchronizerAndStart(storeId, store);
  useProvideStore(storeId, store);

  // In turn 'render' (i.e. create) all of the cars themselves.
  return Object.entries(useTable("cars", storeId)).map(
    ([carId, { initialContentJson }]) => (
      <CarStore
        carId={carId}
        initialContentJson={initialContentJson}
        key={carId}
      />
    )
  );
}
