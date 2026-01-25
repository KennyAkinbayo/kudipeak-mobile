import { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Easing,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, G, Path, Rect } from "react-native-svg";

const { width } = Dimensions.get("window");

const SLIDES = [
  {
    key: "wallet-to-wallet",
    title: "Send money instantly",
    text: "Send money between KudiPeak wallets in seconds.",
    variant: "w2w",
  },
  {
    key: "wallet-to-bank",
    title: "Transfer to your bank",
    text: "Move funds from your KudiPeak wallet straight to your bank.",
    variant: "w2b",
  },
  {
    key: "bank-to-wallet",
    title: "Fund your wallet anytime",
    text: "Add money from your bank and start using KudiPeak right away.",
    variant: "b2w",
  },
];

function ArrowIcon({ direction = "right" }) {
  // Tiny simple arrow (Chime-like: minimal)
  // direction: "right" | "left"
  const dRight = "M6 12h10l-3.5-3.5 1.4-1.4L20.8 14l-6.9 6.9-1.4-1.4L16 16H6z";
  const dLeft = "M18 12H8l3.5-3.5-1.4-1.4L3.2 14l6.9 6.9 1.4-1.4L8 16h10z";
  return (
    <Svg width={28} height={28} viewBox="0 0 24 24">
      <Path
        d={direction === "left" ? dLeft : dRight}
        fill="#00C244"
        opacity="0.65"
      />
    </Svg>
  );
}

function Phone({ x, y, scale = 1 }) {
  // Simple phone mock (Chime vibe)
  return (
    <G transform={`translate(${x} ${y}) scale(${scale})`}>
      <Rect x="0" y="0" width="92" height="156" rx="22" fill="#FFFFFF" />
      <Rect x="8" y="14" width="76" height="124" rx="16" fill="#ECFDF3" />
      <Rect
        x="34"
        y="6"
        width="24"
        height="5"
        rx="2.5"
        fill="#0f172a"
        opacity="0.12"
      />
      <Circle cx="46" cy="146" r="6" fill="#0f172a" opacity="0.08" />
    </G>
  );
}

function Bank({ x, y }) {
  return (
    <G transform={`translate(${x} ${y})`}>
      <Rect x="0" y="44" width="120" height="62" rx="14" fill="#FFFFFF" />
      <Path d="M10 44 L60 16 L110 44 Z" fill="#FFFFFF" />
      {/* columns */}
      {[18, 44, 70, 96].map((cx) => (
        <Rect
          key={cx}
          x={cx}
          y="54"
          width="8"
          height="44"
          rx="4"
          fill="#0f172a"
          opacity="0.07"
        />
      ))}
      <Rect
        x="10"
        y="100"
        width="100"
        height="10"
        rx="5"
        fill="#0f172a"
        opacity="0.07"
      />
      <Rect
        x="18"
        y="30"
        width="84"
        height="6"
        rx="3"
        fill="#00C244"
        opacity="0.16"
      />
    </G>
  );
}

function Wallet({ x, y }) {
  return (
    <G transform={`translate(${x} ${y})`}>
      <Rect x="0" y="0" width="120" height="78" rx="18" fill="#FFFFFF" />
      <Rect
        x="10"
        y="16"
        width="100"
        height="18"
        rx="9"
        fill="#00C244"
        opacity="0.14"
      />
      <Rect
        x="10"
        y="42"
        width="78"
        height="10"
        rx="5"
        fill="#0f172a"
        opacity="0.06"
      />
      <Circle cx="92" cy="52" r="6" fill="#00C244" opacity="0.25" />
    </G>
  );
}

function FloatingBubbles() {
  // Money bubbles (simple circles, Chime-like)
  return (
    <>
      <Circle cx="46" cy="64" r="16" fill="#00C244" opacity="0.22" />
      <Circle cx="222" cy="92" r="12" fill="#00C244" opacity="0.18" />
      <Circle cx="214" cy="214" r="18" fill="#00C244" opacity="0.2" />
      <Circle cx="70" cy="210" r="10" fill="#00C244" opacity="0.14" />
    </>
  );
}

function Illustration({ variant }) {
  // A single SVG canvas; we swap the core scene per slide
  return (
    <Svg width={280} height={280} viewBox="0 0 280 280">
      <FloatingBubbles />

      {variant === "w2w" && (
        <>
          <Phone x={42} y={62} scale={0.92} />
          <Phone x={146} y={62} scale={0.92} />
          {/* arrows between phones */}
          <G transform="translate(126 126)">
            <ArrowIcon direction="right" />
          </G>
          <G transform="translate(126 156)">
            <ArrowIcon direction="left" />
          </G>
        </>
      )}

      {variant === "w2b" && (
        <>
          <Wallet x={38} y={92} />
          <G transform="translate(138 118)">
            <ArrowIcon direction="right" />
          </G>
          <Bank x={152} y={76} />
        </>
      )}

      {variant === "b2w" && (
        <>
          <Bank x={30} y={76} />
          <G transform="translate(150 118)">
            <ArrowIcon direction="right" />
          </G>
          <Wallet x={160} y={92} />
          {/* small plus bubble */}
          <Circle cx="232" cy="82" r="14" fill="#00C244" opacity="0.2" />
          <Path
            d="M232 75v14M225 82h14"
            stroke="#00C244"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.7"
          />
        </>
      )}
    </Svg>
  );
}

export default function OnboardingScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const listRef = useRef(null);
  const [index, setIndex] = useState(0);
  const userInteracted = useRef(false);

  const goSignup = () => navigation.navigate("Auth", { screen: "Signup" });
  const goLogin = () => navigation.navigate("Auth", { screen: "Login" });

  // ---- Auto-slide (stops after user interaction) ----
  useEffect(() => {
    const timer = setInterval(() => {
      if (userInteracted.current) return;
      const next = index === SLIDES.length - 1 ? 0 : index + 1;
      listRef.current?.scrollToIndex({ index: next, animated: true });
      setIndex(next);
    }, 3500);

    return () => clearInterval(timer);
  }, [index]);

  // ---- Premium “alive” motion (slow float + bob) ----
  const floatAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: 1,
          duration: 2600,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 2600,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [floatAnim]);

  const floatStyle = useMemo(() => {
    const translateY = floatAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [0, -8],
    });
    const translateX = floatAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [0, 4],
    });
    return { transform: [{ translateY }, { translateX }] };
  }, [floatAnim]);

  return (
    <View style={styles.container}>
      {/* Brand (safe-area aware) */}
      <Text style={[styles.brand, { top: insets.top + 10 }]}>KudiPeak</Text>

      <FlatList
        ref={listRef}
        data={SLIDES}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.key}
        onTouchStart={() => (userInteracted.current = true)}
        onMomentumScrollEnd={(e) => {
          const i = Math.round(e.nativeEvent.contentOffset.x / width);
          setIndex(i);
        }}
        renderItem={({ item }) => (
          <View style={styles.slide}>
            <View style={styles.illustrationCard}>
              <Animated.View style={floatStyle}>
                <Illustration variant={item.variant} />
              </Animated.View>
            </View>

            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.text}>{item.text}</Text>
          </View>
        )}
      />

      {/* Dots */}
      <View style={styles.dots}>
        {SLIDES.map((_, i) => (
          <View key={i} style={[styles.dot, i === index && styles.dotActive]} />
        ))}
      </View>

      {/* Trust line */}
      <Text style={styles.trustLine}>
        Secure wallet and bank transfers made simple.
      </Text>

      {/* Buttons (Chime-style) */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={goSignup}
          activeOpacity={0.9}
        >
          <Text style={styles.primaryBtnText}>Sign up</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryBtn}
          onPress={goLogin}
          activeOpacity={0.9}
        >
          <Text style={styles.secondaryBtnText}>Sign in</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ECFDF3", // soft mint
  },

  brand: {
    position: "absolute",
    left: 24,
    fontSize: 22,
    fontWeight: "700",
    color: "#00C244",
    zIndex: 10,
  },

  slide: {
    width,
    alignItems: "center",
    paddingHorizontal: 30,
  },

  illustrationCard: {
    marginTop: 110,
    marginBottom: 34,
    height: 280,
    width: 280,
    borderRadius: 34,
    backgroundColor: "#E6F8EE",
    alignItems: "center",
    justifyContent: "center",
  },

  title: {
    fontSize: 28,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 10,
    color: "#0f172a",
  },
  text: {
    fontSize: 16,
    color: "#475569",
    textAlign: "center",
    lineHeight: 24,
    maxWidth: 330,
  },

  dots: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 22,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#CBD5E1",
    marginHorizontal: 5,
  },
  dotActive: {
    backgroundColor: "#00C244",
  },

  trustLine: {
    textAlign: "center",
    marginTop: 14,
    fontSize: 13,
    color: "#64748b",
  },

  actions: {
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 34,
  },
  primaryBtn: {
    paddingVertical: 16,
    borderRadius: 14,
    backgroundColor: "#00C244",
    alignItems: "center",
  },
  primaryBtnText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },
  secondaryBtn: {
    marginTop: 14,
    paddingVertical: 16,
    borderRadius: 14,
    backgroundColor: "#F0FDF4",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.08)",
    alignItems: "center",
    marginBottom: 25,
  },
  secondaryBtnText: {
    color: "#0f172a",
    fontSize: 16,
    fontWeight: "800",
  },
});
