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

export default function VerifyPhoneScreen({ navigation }) {
  const { colors } = useTheme();
  const c = colors;

  const [countryCode, setCountryCode] = useState("+234");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadIdentity();
  }, []);

  async function loadIdentity() {
    try {
      const data = await getIdentity();

      setCountryCode(data.countryCode || "+234");
      setPhoneNumber(data.phoneNumber || "");
    } catch (e) {
      console.log(e);
    }
  }

  async function save() {
    const digits = phoneNumber.replace(/\D/g, "");

if (!digits) {
  Alert.alert(
    "Phone Number",
    "Please enter your phone number."
  );
  return;
}

if (countryCode === "+234" && digits.length !== 10) {
  Alert.alert(
    "Invalid Phone Number",
    "A Nigerian phone number must contain exactly 10 digits after +234."
  );
  return;
}

if (countryCode === "+1" && digits.length !== 10) {
  Alert.alert(
    "Invalid Phone Number",
    "A US phone number must contain exactly 10 digits."
  );
  return;
}

    try {
      setSaving(true);

      await updateIdentity({
        countryCode,
        phoneNumber: digits,
      });

      Alert.alert(
        "Success",
        "Phone number saved successfully.",
        [
          {
            text: "OK",
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (e) {
      Alert.alert(
        "Error",
        "Unable to save phone number."
      );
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
      <Text
        style={[
          styles.title,
          {
            color: c.text,
          },
        ]}
      >
        Verify Phone
      </Text>

      <Text
        style={[
          styles.label,
          {
            color: c.mutedText,
          },
        ]}
      >
        Country Code
      </Text>

      <TextInput
        value={countryCode}
        onChangeText={setCountryCode}
        autoCapitalize="none"
        style={[
          styles.input,
          {
            borderColor: c.cardBorder,
            color: c.text,
            backgroundColor: c.card,
          },
        ]}
      />

      <Text
        style={[
          styles.label,
          {
            color: c.mutedText,
          },
        ]}
      >
        Phone Number
      </Text>

      <TextInput
        keyboardType="phone-pad"
        value={phoneNumber}
        onChangeText={setPhoneNumber}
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
          {saving ? "Saving..." : "Save Phone Number"}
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
    marginBottom: 20,
  },

  button: {
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },

  buttonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
});