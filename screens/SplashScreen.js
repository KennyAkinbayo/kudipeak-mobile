import { useEffect } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { getToken } from "../services/auth";

export default function SplashScreen({ navigation }) {
  useEffect(() => {
    const go = async () => {
      try {
        const token = await getToken();

        setTimeout(() => {
          if (token) navigation.replace("MainTabs");
          else navigation.replace("Onboarding");
        }, 3500);
      } catch (e) {
        navigation.replace("Onboarding");
      }
    };

    go();
  }, [navigation]);

  return (
    <View style={styles.container}>
      <Image source={require("../assets/logo/logo.png")} style={styles.logo} />
      <Text style={styles.text}>KudiPeak</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0A0A0A",
    justifyContent: "center",
    alignItems: "center",
  },
  logo: { width: 100, height: 100, marginBottom: 20 },
  text: { color: "#00C853", fontSize: 28, fontWeight: "bold" },
});
