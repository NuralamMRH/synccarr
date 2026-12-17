import React from "react";
import { useNetworkState } from "expo-network";
import { Redirect, router, Stack } from "expo-router";
import { Alert } from "react-native";
import {
  Provider as TinyBaseProvider,
  useStore,
  useStoreIds,
} from "tinybase/ui-react";
import { Inspector } from "tinybase/ui-react-inspector";
import { Button } from "@/components/ui/button";
import { ListCreationProvider } from "@/context/ListCreationContext";
import ShoppingListsStore from "@/stores/ShoppingListsStore";
import { SignedIn, useUser } from "@clerk/clerk-expo";

export const unstable_settings = {
  initialRouteName: "index",
};

function StoreLogger({ storeId }: { storeId: string }) {
  const store = useStore(storeId);
  React.useEffect(() => {
    try {
      const getTableIds = (store as any).getTableIds
        ? (store as any).getTableIds()
        : Object.keys(store.getTables());
      const tablesDump: Record<string, any> = {};
      getTableIds.forEach((tableId: string) => {
        const rowIds = (store as any).getRowIds
          ? (store as any).getRowIds(tableId)
          : Object.keys((store as any).getTable(tableId) || {});
        const rowsDump: Record<string, any> = {};
        rowIds.forEach((rowId: string) => {
          const row = (store as any).getRow
            ? (store as any).getRow(tableId, rowId)
            : ((store as any).getTable(tableId) || {})[rowId];
          rowsDump[rowId] = row;
        });
        tablesDump[tableId] = rowsDump;
      });
      const valuesDump = store.getValues();
      const payload = { storeId, tables: tablesDump, values: valuesDump };
      console.log("TinybaseStore", JSON.stringify(payload, null, 2));
    } catch (error) {
      console.log("TinybaseStoreLogError", { storeId, error });
    }
  }, [storeId, store]);
  return null;
}

function StoreLogs() {
  const storeIds = useStoreIds();
  return (
    <>
      {storeIds.map((id) => (
        <StoreLogger key={id} storeId={id} />
      ))}
    </>
  );
}

export default function AppIndexLayout() {
  const { user } = useUser();
  const networkState = useNetworkState();

  React.useEffect(() => {
    if (
      !networkState.isConnected &&
      networkState.isInternetReachable === false
    ) {
      Alert.alert(
        "🔌 You are offline",
        "You can keep using the app! Your changes will be saved locally and synced when you are back online."
      );
    }
  }, [networkState.isConnected, networkState.isInternetReachable]);

  if (!user) {
    return <Redirect href="/(auth)" />;
  }

  return (
    <SignedIn>
      <TinyBaseProvider>
        <ShoppingListsStore />
        <ListCreationProvider>
          <StoreLogs />
          <Stack
            screenOptions={{
              ...(process.env.EXPO_OS !== "ios"
                ? {}
                : {
                    headerLargeTitle: true,
                    headerTransparent: true,
                    headerBlurEffect: "systemChromeMaterial",
                    headerLargeTitleShadowVisible: false,
                    headerShadowVisible: true,
                    headerLargeStyle: {
                      // NEW: Make the large title transparent to match the background.
                      backgroundColor: "transparent",
                    },
                  }),
            }}
          >
            <Stack.Screen
              name="list/new/index"
              options={{
                presentation: "formSheet",
                sheetGrabberVisible: true,
                headerShown: false,
              }}
            />
            <Stack.Screen
              name="list/[listId]/edit"
              options={{
                presentation: "formSheet",
                sheetAllowedDetents: [0.5, 0.75, 1],
                sheetGrabberVisible: true,
                headerLargeTitle: false,
                headerTitle: "Edit list",
              }}
            />
            <Stack.Screen
              name="list/[listId]/product/new"
              options={{
                presentation: "formSheet",
                sheetAllowedDetents: [0.8, 1],
                sheetGrabberVisible: true,
                headerLargeTitle: false,
                headerTitle: "Add product",
              }}
            />
            <Stack.Screen
              name="list/new/scan"
              options={{
                presentation: "fullScreenModal",
                headerLargeTitle: false,
                headerTitle: "Scan QR code",
                headerLeft: () => (
                  <Button variant="ghost" onPress={() => router.back()}>
                    Cancel
                  </Button>
                ),
              }}
            />
            <Stack.Screen
              name="list/[listId]/product/[productId]"
              options={{
                presentation: "formSheet",
                sheetAllowedDetents: [0.75, 1],
                sheetGrabberVisible: true,
                headerLargeTitle: false,
                headerTitle: "Details",
              }}
            />
            <Stack.Screen
              name="list/[listId]/share"
              options={{
                presentation: "formSheet",
                sheetGrabberVisible: true,
                headerLargeTitle: false,
                headerTitle: "Invite",
              }}
            />
            <Stack.Screen
              name="profile"
              options={{
                presentation: "formSheet",
                sheetAllowedDetents: [0.75, 1],
                sheetGrabberVisible: true,
                headerShown: false,
              }}
            />
            <Stack.Screen
              name="emoji-picker"
              options={{
                presentation: "formSheet",
                headerLargeTitle: false,
                headerTitle: "Choose an emoji",
                sheetAllowedDetents: [0.5, 0.75, 1],
                sheetGrabberVisible: true,
              }}
            />
            <Stack.Screen
              name="color-picker"
              options={{
                presentation: "formSheet",
                headerLargeTitle: false,
                headerTitle: "Choose a color",
                sheetAllowedDetents: [0.5, 0.75, 1],
                sheetGrabberVisible: true,
              }}
            />
          </Stack>
        </ListCreationProvider>

        {process.env.EXPO_OS === "web" ? <Inspector /> : null}
      </TinyBaseProvider>
    </SignedIn>
  );
}
