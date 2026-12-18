import { useCallback, useMemo } from "react";
import { randomUUID } from "expo-crypto";
import { useRemoteRowId } from "tinybase/ui-react";
import * as UiReact from "tinybase/ui-react/with-schemas";
import {
  Cell,
  createMergeableStore,
  createRelationships,
  Value,
} from "tinybase/with-schemas";
import { useUserIdAndNickname } from "@/hooks/useNickname";
import { useCreateClientPersisterAndStart } from "@/stores/persistence/useCreateClientPersisterAndStart";
import { useCreateServerSynchronizerAndStart } from "./synchronization/useCreateServerSynchronizerAndStart";
import {
  computePeriodTotals,
  DashboardFilter,
  EntryLike,
  getAvailableMonths,
  getAvailableWeeks,
} from "@/lib/carMath";

const STORE_ID_PREFIX = "carStore-";

const VALUES_SCHEMA = {
  carId: { type: "string" },
  name: { type: "string" },
  description: { type: "string" },
  emoji: { type: "string" },
  color: { type: "string" },
  createdAt: { type: "string" },
  updatedAt: { type: "string" },
} as const;

const TABLES_SCHEMA = {
  entries: {
    id: { type: "string" },
    category: { type: "string" },
    amount: { type: "number" },
    date: { type: "string" },
    note: { type: "string", default: "" },
    splitWeeks: { type: "number", default: 1 },
    weekStart: { type: "string", default: "" },
    createdBy: { type: "string" },
    createdAt: { type: "string" },
    updatedAt: { type: "string" },
  },
  collaborators: {
    nickname: { type: "string" },
  },
} as const;

type Schemas = [typeof TABLES_SCHEMA, typeof VALUES_SCHEMA];
type CarValueId = keyof typeof VALUES_SCHEMA;
type CarEntryCellId = keyof (typeof TABLES_SCHEMA)["entries"];

const {
  useCell,
  useCreateMergeableStore,
  useDelRowCallback,
  useProvideRelationships,
  useProvideStore,
  useRowCount,
  useSetCellCallback,
  useSetValueCallback,
  useSortedRowIds,
  useStore,
  useCreateRelationships,
  useTable,
  useValue,
} = UiReact as UiReact.WithSchemas<Schemas>;

const useStoreId = (carId: string) => STORE_ID_PREFIX + carId;

// Returns a callback that adds a new entry to the car.
export const useAddCarEntryCallback = (carId: string) => {
  const store = useStore(useStoreId(carId));
  const [userId] = useUserIdAndNickname();
  return useCallback(
    (
      category: string,
      amount: number,
      date: string,
      note: string,
      splitWeeks = 1,
      weekStart = ""
    ) => {
      const id = randomUUID();
      const now = new Date().toISOString();
      store.setRow("entries", id, {
        id,
        category,
        amount,
        date,
        note,
        splitWeeks,
        weekStart,
        createdBy: userId,
        createdAt: now,
        updatedAt: now,
      });
      return id;
    },
    [store, carId]
  );
};

// Returns a callback that deletes an entry from the car.
export const useDelCarEntryCallback = (carId: string, entryId: string) =>
  useDelRowCallback("entries", entryId, useStoreId(carId));

// Returns a pair of 1) a property of the car, 2) a callback that updates it.
export const useCarValue = <ValueId extends CarValueId>(
  carId: string,
  valueId: ValueId
): [Value<Schemas[1], ValueId>, (value: Value<Schemas[1], ValueId>) => void] => [
  useValue(valueId, useStoreId(carId)),
  useSetValueCallback(
    valueId,
    (value: Value<Schemas[1], ValueId>) => value,
    [],
    useStoreId(carId)
  ),
];

// Returns the entry IDs of the car, sorted by the specified cell.
export const useCarEntryIds = (
  carId: string,
  cellId: CarEntryCellId = "date",
  descending?: boolean,
  offset?: number,
  limit?: number
) =>
  useSortedRowIds(
    "entries",
    cellId,
    descending,
    offset,
    limit,
    useStoreId(carId)
  );

// Returns the number of entries in the car.
export const useCarEntryCount = (carId: string) =>
  useRowCount("entries", useStoreId(carId));

// Returns a pair of 1) a property of an entry, 2) a callback that updates it.
export const useCarEntryCell = <CellId extends CarEntryCellId>(
  carId: string,
  entryId: string,
  cellId: CellId
): [
  Cell<Schemas[0], "entries", CellId>,
  (cell: Cell<Schemas[0], "entries", CellId>) => void
] => [
  useCell("entries", entryId, cellId, useStoreId(carId)),
  useSetCellCallback(
    "entries",
    entryId,
    cellId,
    (cell: Cell<Schemas[0], "entries", CellId>) => cell,
    [],
    useStoreId(carId)
  ),
];

// Returns the nickname of the person who created the entry.
export const useCarEntryCreatedByNickname = (
  carId: string,
  entryId: string
) => {
  const userId = useRemoteRowId(
    "createdByNickname",
    entryId,
    useStoreId(carId)
  );
  return useCell("collaborators", userId, "nickname", useStoreId(carId));
};

// Returns the nicknames of people involved in this car.
export const useCarCollaboratorNicknames = (carId: string) =>
  Object.entries(useTable("collaborators", useStoreId(carId))).map(
    ([, { nickname }]) => nickname
  );

// Returns all entries as an array for calculations.
export const useCarEntries = (carId: string) => {
  const table = useTable("entries", useStoreId(carId));
  return useMemo(
    () =>
      Object.entries(table).map(([id, row]) => ({
        id,
        ...(row as Record<string, unknown>),
      })) as (EntryLike & { id: string; note?: string })[],
    [table]
  );
};

// Returns totals for the car, optionally filtered by week/month.
export const useCarTotals = (carId: string, filter?: DashboardFilter) => {
  const entries = useCarEntries(carId);
  return useMemo(
    () => computePeriodTotals(entries, filter),
    [entries, filter]
  );
};

// Returns the months that have entries, newest first.
export const useCarMonths = (carId: string) => {
  const entries = useCarEntries(carId);
  return useMemo(() => getAvailableMonths(entries), [entries]);
};

// Returns the Monday week starts that have entries, newest first.
export const useCarWeeks = (carId: string) => {
  const entries = useCarEntries(carId);
  return useMemo(() => getAvailableWeeks(entries), [entries]);
};

// Create, persist, and sync a store containing the car and its entries.
export default function CarStore({
  carId,
  initialContentJson,
}: {
  carId: string;
  initialContentJson: string;
}) {
  const storeId = useStoreId(carId);
  const [userId, nickname] = useUserIdAndNickname();
  const store = useCreateMergeableStore(() =>
    createMergeableStore().setSchema(TABLES_SCHEMA, VALUES_SCHEMA)
  );
  // Persist store (with initial content if it hasn't been saved before), then
  // ensure the current user is added as a collaborator.
  useCreateClientPersisterAndStart(storeId, store, initialContentJson, () =>
    store.setRow("collaborators", userId, { nickname })
  );
  useCreateServerSynchronizerAndStart(storeId, store);
  useProvideStore(storeId, store);

  // Create relationship between entries (createdBy) and collaborators tables.
  const relationships = useCreateRelationships(store, (store) =>
    createRelationships(store).setRelationshipDefinition(
      "createdByNickname",
      "entries",
      "collaborators",
      "createdBy"
    )
  );
  useProvideRelationships(storeId, relationships);

  return null;
}
