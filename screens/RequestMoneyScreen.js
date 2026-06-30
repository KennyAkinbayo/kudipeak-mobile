// screens/RequestMoneyScreen.js
import { useNavigation } from "@react-navigation/native";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { createRequest } from "../services/requests";

import { getRecentRecipients, searchRecipients } from "../services/user";

export default function RequestMoneyScreen() {
  const navigation = useNavigation();
  const [to, setTo] = useState("");

  const [recentRecipients, setRecentRecipients] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);

  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    setError("");

    const cleanTo = to.trim();
    const numAmount = Number(amount);

    if (!cleanTo) {
      setError("Enter an email, handle, or phone.");
      return;
    }
    if (!numAmount || numAmount <= 0) {
      setError("Enter a valid amount in Naira.");
      return;
    }

    try {
      setLoading(true);

      await createRequest({
        to: cleanTo,
        amount: numAmount,
        note: note.trim() || undefined,
      });

      Alert.alert("Request sent", "Your money request has been created.", [
        {
          text: "OK",
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (e) {
      setError(e?.message || "Failed to send request.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    (async () => {
      try {
        const recent = await getRecentRecipients();
        setRecentRecipients(recent || []);
      } catch (e) {
        console.log(e);
      }
    })();
  }, []);

  useEffect(() => {
    const q = to.trim();

    if (q.length < 2) {
      setSearchResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setSearching(true);

        const results = await searchRecipients(q);

        setSearchResults(results);
      } catch (e) {
        console.log(e);
      } finally {
        setSearching(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [to]);

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.title}>Request Money</Text>
          <Text style={styles.subtitle}>
            Ask a friend to send you money using their email, @handle, or phone
            number.
          </Text>

          <View style={styles.field}>
            <Text style={styles.label}>From</Text>
            <TextInput
              style={styles.input}
              placeholder="email, @handle or phone"
              value={to}
              onChangeText={setTo}
              autoCapitalize="none"
              autoCorrect={false}
            />
            {/* Search Results */}
            {searchResults.length > 0 && (
              <View style={{ marginTop: 12 }}>
                <Text style={styles.label}>Search Results</Text>

                {searchResults.map((r) => (
                  <TouchableOpacity
                    key={r.id}
                    onPress={() => {
                      setTo(r.handle ? `@${r.handle}` : r.email);
                      setSearchResults([]);
                    }}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      paddingVertical: 10,
                    }}
                  >
                    {r.photoUrl ? (
                      <Image
                        source={{ uri: r.photoUrl }}
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: 20,
                          marginRight: 12,
                        }}
                      />
                    ) : null}

                    <View>
                      <Text>{r.name || r.email}</Text>
                      <Text style={{ color: "#6B7280" }}>
                        {r.handle ? `@${r.handle}` : r.email}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
          {to.trim().length < 2 && recentRecipients.length > 0 && (
            <View style={{ marginBottom: 16 }}>
              <Text style={styles.label}>Recent Recipients</Text>

              {recentRecipients.slice(0, 5).map((r) => {
                const displayName = r.name || r.handle || r.email;

                const subtitle = r.handle ? `@${r.handle}` : r.email;

                return (
                  <TouchableOpacity
                    key={r.email}
                    onPress={() => setTo(r.handle ? `@${r.handle}` : r.email)}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      paddingVertical: 10,
                    }}
                  >
                    {r.photoUrl ? (
                      <Image
                        source={{ uri: r.photoUrl }}
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: 20,
                          marginRight: 12,
                        }}
                      />
                    ) : (
                      <View
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: 20,
                          backgroundColor: "#00C244",
                          alignItems: "center",
                          justifyContent: "center",
                          marginRight: 12,
                        }}
                      >
                        <Text
                          style={{
                            color: "#fff",
                            fontWeight: "700",
                          }}
                        >
                          {displayName.charAt(0).toUpperCase()}
                        </Text>
                      </View>
                    )}

                    <View>
                      <Text>{displayName}</Text>
                      <Text style={{ color: "#6B7280" }}>{subtitle}</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          <View style={styles.field}>
            <Text style={styles.label}>Amount (₦)</Text>
            <TextInput
              style={styles.input}
              placeholder="0.00"
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Note (optional)</Text>
            <TextInput
              style={[styles.input, styles.noteInput]}
              placeholder="What is this for?"
              value={note}
              onChangeText={setNote}
              multiline
            />
          </View>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <TouchableOpacity
            style={[styles.button, loading && { opacity: 0.7 }]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>Send Request</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  container: {
    padding: 16,
    paddingBottom: 32,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: "#111827",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: "#6B7280",
    marginBottom: 16,
  },
  field: {
    marginBottom: 14,
  },
  label: {
    fontSize: 13,
    color: "#4B5563",
    marginBottom: 4,
    fontWeight: "600",
  },
  input: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: "#111827",
    backgroundColor: "#F9FAFB",
  },
  noteInput: {
    height: 80,
    textAlignVertical: "top",
  },
  errorText: {
    color: "#B91C1C",
    marginTop: 4,
    marginBottom: 12,
    fontSize: 13,
  },
  button: {
    marginTop: 8,
    backgroundColor: "#00C244",
    paddingVertical: 14,
    borderRadius: 999,
    alignItems: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 16,
  },
});
