// tappay/navigation/navigationRef.js
import { createNavigationContainerRef } from "@react-navigation/native";

export const navigationRef = createNavigationContainerRef();

/** Reset the whole app to the Auth stack (Login flow) */
export function resetToAuth() {
  if (navigationRef.isReady()) {
    navigationRef.reset({
      index: 0,
      routes: [{ name: "Auth" }], // <-- must match your RootNavigator screen name
    });
  }
}
