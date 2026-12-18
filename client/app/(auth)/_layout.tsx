import React from "react";
import { Redirect, Stack } from "expo-router";
import { useAuth } from "@clerk/clerk-expo";

export default function AuthRoutesLayout() {
  const { isLoaded, isSignedIn } = useAuth();

  const screenOptions = React.useMemo(
    () => ({
      headerShown: false,
    }),
    []
  );

  if (!isLoaded) return null;

  if (isSignedIn) return <Redirect href="/(index)" />;

  return (
    <Stack id="auth-stack" screenOptions={screenOptions}>
      <Stack.Screen name="index" />
      <Stack.Screen name="sign-up" />
      <Stack.Screen name="reset-password" />
    </Stack>
  );
}
