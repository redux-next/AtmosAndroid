import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Easing,
  StatusBar,
} from "react-native";
import { CloudSun, Sparkles } from "lucide-react-native";

interface LoadingScreenProps {
  message?: string;
  location?: string;
}

export default function LoadingScreen({
  message = "Reading the sky...",
  location = "Preparing your atmosphere",
}: LoadingScreenProps) {
  const pulse = useRef(new Animated.Value(1)).current;
  const rotate = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1.12,
          duration: 1200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    const rotateAnimation = Animated.loop(
      Animated.timing(rotate, {
        toValue: 1,
        duration: 12000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );

    Animated.timing(fade, {
      toValue: 1,
      duration: 900,
      useNativeDriver: true,
    }).start();

    pulseAnimation.start();
    rotateAnimation.start();

    return () => {
      pulseAnimation.stop();
      rotateAnimation.stop();
    };
  }, [pulse, rotate, fade]);

  const rotation = rotate.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#14263E" />

      <View style={styles.topGlow} />
      <View style={styles.bottomGlow} />

      <Animated.View style={[styles.content, { opacity: fade }]}>
        <View style={styles.brand}>
          <Sparkles size={15} color="#FFDBA1" />
          <Text style={styles.brandText}>
            ATMOS<Text style={styles.dot}>.</Text>
          </Text>
        </View>

        <View style={styles.weatherVisual}>
          <Animated.View
            style={[styles.outerRing, { transform: [{ rotate: rotation }] }]}
          >
            <View style={styles.ringDot} />
          </Animated.View>

          <Animated.View
            style={[styles.iconContainer, { transform: [{ scale: pulse }] }]}
          >
            <CloudSun size={88} color="#FFDBA1" strokeWidth={1.25} />
          </Animated.View>

          <View style={styles.glow} />
        </View>

        <Text style={styles.heading}>A moment in the sky.</Text>
        <Text style={styles.description}>{message}</Text>
        <Text style={styles.location}>{location}</Text>

        <View style={styles.progressTrack}>
          <Animated.View
            style={[
              styles.progressBar,
              {
                opacity: pulse.interpolate({
                  inputRange: [1, 1.12],
                  outputRange: [0.65, 1],
                }),
              },
            ]}
          />
        </View>

        <Text style={styles.footer}>WEATHER, IN MOTION</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#14263E",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  topGlow: {
    position: "absolute",
    top: -180,
    width: 350,
    height: 350,
    borderRadius: 175,
    backgroundColor: "#284C70",
    opacity: 0.35,
  },
  bottomGlow: {
    position: "absolute",
    bottom: -220,
    width: 350,
    height: 350,
    borderRadius: 175,
    backgroundColor: "#B17C49",
    opacity: 0.12,
  },
  content: {
    width: "100%",
    alignItems: "center",
    paddingHorizontal: 30,
  },
  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 90,
  },
  brandText: {
    color: "#FFFFFF",
    fontSize: 25,
    fontWeight: "800",
    letterSpacing: 3,
  },
  dot: {
    color: "#FFDBA1",
  },
  weatherVisual: {
    width: 220,
    height: 220,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 50,
  },
  outerRing: {
    position: "absolute",
    width: 190,
    height: 190,
    borderRadius: 95,
    borderWidth: 1,
    borderColor: "#FFFFFF25",
    borderStyle: "dashed",
  },
  ringDot: {
    position: "absolute",
    top: 22,
    right: 25,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: "#FFDBA1",
  },
  iconContainer: {
    zIndex: 2,
  },
  glow: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#FFDBA1",
    opacity: 0.07,
  },
  heading: {
    color: "#FFFFFF",
    fontSize: 25,
    fontWeight: "700",
    letterSpacing: -0.6,
    textAlign: "center",
  },
  description: {
    color: "#FFDBA1",
    fontSize: 14,
    marginTop: 13,
    fontWeight: "600",
  },
  location: {
    color: "#AABBCD",
    fontSize: 12,
    marginTop: 9,
    textAlign: "center",
  },
  progressTrack: {
    width: 115,
    height: 3,
    backgroundColor: "#FFFFFF20",
    borderRadius: 5,
    marginTop: 38,
    overflow: "hidden",
  },
  progressBar: {
    width: "65%",
    height: "100%",
    backgroundColor: "#FFDBA1",
    borderRadius: 5,
  },
  footer: {
    position: "absolute",
    bottom: 35,
    color: "#FFFFFF55",
    fontSize: 9,
    letterSpacing: 3,
  },
});
