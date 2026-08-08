import { useEffect, useState } from "react";
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import CountryPicker from "react-native-country-picker-modal";
import { getIdentity, updateIdentity } from "../services/profile";
import { useTheme } from "../theme/themeContext";

export default function VerifyPhoneScreen({ navigation }) {
  const { colors } = useTheme();
  const c = colors;

  const [countryCode, setCountryCode] = useState("NG");
const [callingCode, setCallingCode] = useState("234");
const [countryPickerVisible, setCountryPickerVisible] = useState(false);


  const [phoneNumber, setPhoneNumber] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadIdentity();
  }, []);

 async function loadIdentity() {
  try {
    const data = await getIdentity();

    const savedCallingCode = (data.countryCode || "+234").replace("+", "");

    setCallingCode(savedCallingCode);

    if (savedCallingCode === "234") {
      setCountryCode("NG");
    } else if (savedCallingCode === "1") {
      setCountryCode("US");
    } else if (savedCallingCode === "44") {
      setCountryCode("GB");
    }

    setPhoneNumber(data.phoneNumber || "");
  } catch (e) {
    console.log("Failed to load identity:", e);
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

if (callingCode  === "+234" && digits.length !== 10) {
  Alert.alert(
    "Invalid Phone Number",
    "A Nigerian phone number must contain exactly 10 digits after +234."
  );
  return;
}

if (callingCode  === "+1" && digits.length !== 10) {
  Alert.alert(
    "Invalid Phone Number",
    "A US phone number must contain exactly 10 digits."
  );
  return;
}

    try {
      setSaving(true);

      await updateIdentity({
        countryCode: `+${callingCode}`,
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
  Country
</Text>

<View
  style={[
    styles.input,
    {
      borderColor: c.cardBorder,
      backgroundColor: c.card,
      justifyContent: "center",
    },
  ]}
>
  <CountryPicker
    countryCode={countryCode}
    withFilter
    withFlag
    withCallingCode
    withEmoji
    onSelect={(country) => {
      setCountryCode(country.cca2);

      if (country.callingCode?.length) {
        setCallingCode(country.callingCode[0]);
      }
    }}
  />

  <Text
    style={{
      color: c.text,
      marginTop: 8,
    }}
  >
    +{callingCode}
  </Text>
</View>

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