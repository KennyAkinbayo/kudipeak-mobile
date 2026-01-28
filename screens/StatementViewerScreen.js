// screens/StatementViewerScreen.js
import { Ionicons } from "@expo/vector-icons";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { WebView } from "react-native-webview";

export default function StatementViewerScreen({ navigation, route }) {
  const { title = "Statement", pdfUrl } = route.params || {};
  const [loading, setLoading] = useState(true);
  const [sharing, setSharing] = useState(false);

  const viewerUrl = useMemo(() => {
    if (!pdfUrl) return null;

    // Android WebView may not render PDFs directly reliably.
    // Use Google viewer on Android for consistent display.
    if (Platform.OS === "android") {
      return `https://drive.google.com/viewerng/viewer?embedded=true&url=${encodeURIComponent(
        pdfUrl,
      )}`;
    }
    return pdfUrl;
  }, [pdfUrl]);

  const onShare = async () => {
    if (!pdfUrl) return;

    try {
      setSharing(true);

      const ok = await Sharing.isAvailableAsync();
      if (!ok) {
        Alert.alert("Unavailable", "Sharing is not available on this device.");
        return;
      }

      const filename = `kudipeak-statement-${Date.now()}.pdf`;
      const localUri = FileSystem.cacheDirectory + filename;

      const download = await FileSystem.downloadAsync(pdfUrl, localUri);

      await Sharing.shareAsync(download.uri, {
        mimeType: "application/pdf",
        dialogTitle: "Share statement",
        UTI: "com.adobe.pdf",
      });
    } catch (e) {
      Alert.alert("Error", "Unable to share this statement right now.");
    } finally {
      setSharing(false);
    }
  };

  return (
    <View style={styles.screen}>
      <View style={styles.safeTop} />

      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.iconBtn}
          activeOpacity={0.85}
        >
          <Ionicons name="close" size={24} color="#111827" />
        </TouchableOpacity>

        <Text style={styles.headerTitle} numberOfLines={1}>
          {title}
        </Text>

        <TouchableOpacity
          onPress={onShare}
          style={styles.iconBtn}
          activeOpacity={0.85}
          disabled={sharing}
        >
          {sharing ? (
            <ActivityIndicator />
          ) : (
            <Ionicons name="share-outline" size={22} color="#111827" />
          )}
        </TouchableOpacity>
      </View>

      {!viewerUrl ? (
        <View style={styles.center}>
          <Text style={styles.err}>Missing PDF URL.</Text>
        </View>
      ) : (
        <>
          {loading && (
            <View style={styles.loadingOverlay}>
              <ActivityIndicator />
              <Text style={styles.loadingText}>Loading document…</Text>
            </View>
          )}

          <WebView
            source={{ uri: viewerUrl }}
            onLoadEnd={() => setLoading(false)}
            style={{ flex: 1, backgroundColor: "#FFFFFF" }}
            startInLoadingState
            javaScriptEnabled
            domStorageEnabled
            allowsInlineMediaPlayback
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#FFFFFF" },
  safeTop: {
    height: Platform.OS === "android" ? StatusBar.currentHeight || 0 : 0,
    backgroundColor: "#FFFFFF",
  },
  header: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
    backgroundColor: "#FFFFFF",
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 16,
    fontWeight: "800",
    color: "#111827",
    paddingHorizontal: 6,
  },

  loadingOverlay: {
    position: "absolute",
    zIndex: 10,
    top: 56,
    left: 0,
    right: 0,
    paddingVertical: 10,
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  loadingText: { color: "#6B7280", fontWeight: "700" },

  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  err: { color: "#111827", fontWeight: "800" },
});
