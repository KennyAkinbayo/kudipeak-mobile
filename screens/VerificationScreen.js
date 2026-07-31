import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useState } from "react";
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { getIdentity } from "../services/profile";

export default function VerificationScreen({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [identity, setIdentity] = useState(null);

  useFocusEffect(
    useCallback(() => {
      loadIdentity();
    }, [])
  );

  async function loadIdentity() {
    try {
      setLoading(true);

      const data = await getIdentity();

      setIdentity(data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" />
      </SafeAreaView>
    );
  }

  const Row = ({ title, verified, screen }) => (
    <TouchableOpacity
      disabled={!screen}
      onPress={() => navigation.navigate(screen)}
      style={styles.row}
    >
      <View>
        <Text style={styles.title}>{title}</Text>

        <Text
          style={{
            color: verified ? "green" : "#999",
            marginTop: 4,
          }}
        >
          {verified ? "Verified" : "Not Verified"}
        </Text>
      </View>

      {screen ? (
        <Text style={styles.verify}>
          {verified ? "View" : "Verify"}
        </Text>
      ) : (
        <Ionicons
          name="checkmark-circle"
          size={22}
          color="green"
        />
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>

        <Text style={styles.heading}>
          Identity Verification
        </Text>

        <View style={styles.card}>
          <Text style={styles.tierLabel}>
            Verification Tier
          </Text>

          <Text style={styles.tier}>
            Tier {identity?.tier ?? 0}
          </Text>
        </View>

        <Row
          title="Email"
          verified={identity?.emailVerified}
        />

        <Row
          title="Phone Number"
          verified={identity?.phoneVerified}
          screen="VerifyPhone"
        />

        <Row
          title="BVN"
          verified={identity?.bvnVerified}
          screen="VerifyBvn"
        />

        <Row
          title="NIN"
          verified={identity?.ninVerified}
          screen="VerifyNin"
        />

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F6F7FB",
    padding: 18,
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  heading: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 24,
  },

  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
  },

  tierLabel: {
    color: "#888",
    fontSize: 15,
  },

  tier: {
    marginTop: 8,
    fontSize: 34,
    fontWeight: "700",
  },

  row: {
    backgroundColor: "#fff",
    padding: 18,
    borderRadius: 14,
    marginBottom: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  title: {
    fontSize: 17,
    fontWeight: "600",
  },

  verify: {
    color: "#0A84FF",
    fontWeight: "600",
    fontSize: 16,
  },
});