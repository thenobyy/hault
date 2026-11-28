import { AnimatedSplashOverlay } from "@/components/animated-icon";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import * as Sentry from "@sentry/react-native";
import { useDrizzleStudio } from "expo-drizzle-studio-plugin";
import * as LocalAuthentication from "expo-local-authentication";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useRef, useState } from "react";
import { AppState, Button, Platform } from "react-native";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { db } from "../../db/database";
import { initDatabase } from "../../db/init";
import "../../global.css";

SplashScreen.preventAutoHideAsync();

Sentry.init({
  dsn: "https://53fd710bd934b9d5e15bc60b5a6e064d@o4508585788833792.ingest.de.sentry.io/4512074411278416",
  sendDefaultPii: false,
  enableLogs: true,
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1,
  integrations: [Sentry.mobileReplayIntegration(), Sentry.feedbackIntegration()],
});

// So lange darf die App im Hintergrund sein, ohne dass erneut entsperrt werden muss
const LOCK_AFTER_MS = 30_000;

interface UserSettings {
  id: number;
  app_lock: number;
  devMode: number;
}

export default function RootLayout() {
  useDrizzleStudio(db);
  const [dbReady, setDbReady] = useState(false);
  const [isAuthenticated, setAuthenticated] = useState(false);

  const appState = useRef(AppState.currentState);
  const backgroundedAt = useRef<number | null>(null);
  const isAuthenticating = useRef(false);

  async function getSettings() {
    const result = await db.getAllAsync<UserSettings>(`SELECT * FROM settings`);
    return result[0];
  }

  async function authenticate() {
    if (isAuthenticating.current) return; // läuft schon -> kein zweiter Dialog
    isAuthenticating.current = true;
    try {
      const settings = await getSettings();
      if (Platform.OS !== "web" && settings?.app_lock === 1) {
        const result = await LocalAuthentication.authenticateAsync();
        setAuthenticated(result.success);
      } else {
        setAuthenticated(true);
      }
    } finally {
      isAuthenticating.current = false;
    }
  }

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextState) => {
      const previousState = appState.current;
      appState.current = nextState;

      // Zeitpunkt merken, wann die App in den Hintergrund ging
      if (nextState === "background" && backgroundedAt.current === null) {
        backgroundedAt.current = Date.now();
      }

      // Zurück im Vordergrund: nur sperren, wenn es lange genug her ist
      if (nextState === "active" && previousState !== "active") {
        const since = backgroundedAt.current;
        backgroundedAt.current = null;

        if (since !== null && Date.now() - since > LOCK_AFTER_MS && !isAuthenticating.current) {
          setAuthenticated(false);
          authenticate();
        }
      }
    });

    return () => subscription.remove();
  }, []);

  useEffect(() => {
    const init = async () => {
      await initDatabase();
      setDbReady(true);
      await authenticate();
    };

    init();
  }, []);

  if (!dbReady) return null;

  if (!isAuthenticated) {
    return (
      <ThemedView style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <AnimatedSplashOverlay />
        <ThemedText>App gesperrt!</ThemedText>
        <Button title="Entsperren" onPress={authenticate} />
      </ThemedView>
    );
  }

  return (
    <KeyboardProvider>
      <AnimatedSplashOverlay />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="new_person"
          options={{
            presentation: "fullScreenModal",
            fullScreenGestureEnabled: true,
            gestureDirection: "vertical",
          }}
        />
        <Stack.Screen
          name="persons/[id]"
          options={{
            presentation: "fullScreenModal",
            fullScreenGestureEnabled: true,
            gestureDirection: "vertical",
          }}
        />
      </Stack>
    </KeyboardProvider>
  );
}
