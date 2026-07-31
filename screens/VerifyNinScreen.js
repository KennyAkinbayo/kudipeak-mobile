import { useEffect, useState } from "react";
import {
    Alert,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { getIdentity, updateIdentity } from "../services/profile";
import { useTheme } from "../theme/themeContext";

export default function VerifyNinScreen({ navigation }) {
  const { colors } = useTheme();
  const c = colors;

  const [nin, setNin] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadIdentity();
  }, []);

  async function loadIdentity() {
    try {
      const data = await getIdentity();
      setNin(data.nin || "");
    } catch (e) {
      console.log(e);
    }
  }

  async function save() {
    if (!/^\d{11}$/.test(nin)) {
      Alert.alert("Invalid NIN", "NIN must contain exactly 11 digits.");
      return;
    }

    try {
      setSaving(true);

      await updateIdentity({
        nin,
      });

      Alert.alert("Success", "NIN saved successfully.", [
        {
          text: "OK",
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (e) {
      Alert.alert("Error", "Unable to save NIN.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: c.background,
        padding: 20,
      }}
    >
      <Text style={[styles.title, { color: c.text }]}>
        Verify NIN
      </Text>

      <Text style={[styles.label, { color: c.mutedText }]}>
        National Identification Number
      </Text>

      <TextInput
        keyboardType="number-pad"
        maxLength={11}
        value={nin}
        onChangeText={setNin}
        style={[
          styles.input,
          {
            borderColor: c.cardBorder,
            color: c.text,
            backgroundColor: c.card,
          },
        ]}
      />

      <TouchableOpacity
        onPress={save}
        disabled={saving}
        style={[
          styles.button,
          {
            backgroundColor: c.accent,
          },
        ]}
      >
        <Text style={styles.buttonText}>
          {saving ? "Saving..." : "Save NIN"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 24,
  },

  label: {
    marginBottom: 8,
    fontSize: 15,
  },

  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    marginBottom: 30,
  },

  button: {
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },

  buttonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
});