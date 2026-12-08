
import React, { useEffect, useRef } from "react";
import {
  Animated,
  Dimensions,
  Easing,
  StyleSheet,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";

type WeatherTheme =
  | "sunny"
  | "morning"
  | "evening"
  | "night"
  | "cloudy"
  | "rain"
  | "storm"
  | "snow"
  | "mist";

interface AtmosphereProps {
  theme: WeatherTheme;
}

const { width, height } = Dimensions.get("window");

const palettes: Record<
  WeatherTheme,
  [string, string, string]
> = {
  sunny: ["#123B63", "#176B91", "#63B7C9"],
  morning: ["#263F69", "#6286A7", "#D59C83"],
  evening: ["#281E48", "#A44F67", "#E69A70"],
  night: ["#080F24", "#142544", "#263E60"],
  cloudy: ["#24364D", "#52677B", "#8499A9"],
  rain: ["#101F35", "#263E59", "#405B70"],
  storm: ["#090D1D", "#171D35", "#343C54"],
  snow: ["#344B69", "#66859F", "#A9C5D4"],
  mist: ["#263B4D", "#526F7C", "#879EAA"],
};

const particlePositions = Array.from(
  { length: 30 },
  (_, index) => ({
    x: (index * 137.5) % width,
    delay: (index * 170) % 2500,
    size: 2 + (index % 3),
    duration: 3500 + (index % 5) * 500,
  })
);

export default function Atmosphere({
  theme,
}: AtmosphereProps) {
  const sunPulse = useRef(new Animated.Value(0)).current;
  const cloudMove = useRef(new Animated.Value(0)).current;
  const lightning = useRef(new Animated.Value(0)).current;
  const atmospherePulse = useRef(new Animated.Value(0)).current;

  const particles = useRef(
    particlePositions.map(() => new Animated.Value(0))
  ).current;

  useEffect(() => {
    const sunAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(sunPulse, {
          toValue: 1,
          duration: 2200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(sunPulse, {
          toValue: 0,
          duration: 2200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    const cloudAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(cloudMove, {
          toValue: 1,
          duration: 18000,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.timing(cloudMove, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    );

    const atmosphereAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(atmospherePulse, {
          toValue: 1,
          duration: 5000,
          useNativeDriver: true,
        }),
        Animated.timing(atmospherePulse, {
          toValue: 0,
          duration: 5000,
          useNativeDriver: true,
        }),
      ])
    );

    sunAnimation.start();
    cloudAnimation.start();
    atmosphereAnimation.start();

    return () => {
      sunAnimation.stop();
      cloudAnimation.stop();
      atmosphereAnimation.stop();
    };
  }, [sunPulse, cloudMove, atmospherePulse]);

  useEffect(() => {
    if (theme !== "rain" && theme !== "storm" && theme !== "snow") {
      return;
    }

    const animations = particles.map((particle, index) => {
      const config = particlePositions[index];

      const animation = Animated.loop(
        Animated.sequence([
          Animated.delay(config.delay),
          Animated.timing(particle, {
            toValue: 1,
            duration: config.duration,
            easing: Easing.linear,
            useNativeDriver: true,
          }),
          Animated.timing(particle, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
        ])
      );

      animation.start();
      return animation;
    });

    return () => {
      animations.forEach((animation) => animation.stop());
      particles.forEach((particle) => particle.setValue(0));
    };
  }, [theme, particles]);

  useEffect(() => {
    if (theme !== "storm") return;

    const flashAnimation = Animated.loop(
      Animated.sequence([
        Animated.delay(4500),
        Animated.timing(lightning, {
          toValue: 0.65,
          duration: 70,
          useNativeDriver: true,
        }),
        Animated.timing(lightning, {
          toValue: 0,
          duration: 180,
          useNativeDriver: true,
        }),
        Animated.delay(100),
        Animated.timing(lightning, {
          toValue: 0.35,
          duration: 60,
          useNativeDriver: true,
        }),
        Animated.timing(lightning, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ])
    );

    flashAnimation.start();

    return () => {
      flashAnimation.stop();
      lightning.setValue(0);
    };
  }, [theme, lightning]);

  const isSunny =
    theme === "sunny" ||
    theme === "morning" ||
    theme === "evening";

  const isCloudy =
    theme === "cloudy" ||
    theme === "rain" ||
    theme === "storm" ||
    theme === "mist";

  const isSnow = theme === "snow";
  const isRain = theme === "rain" || theme === "storm";

  const sunScale = sunPulse.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.12],
  });

  const sunOpacity = sunPulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.55, 0.95],
  });

  const cloudX = cloudMove.interpolate({
    inputRange: [0, 1],
    outputRange: [-width * 0.5, width * 0.5],
  });

  const glowOpacity = atmospherePulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.08, 0.2],
  });

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <LinearGradient
        colors={palettes[theme]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
      />

      {/* Ambient glow */}
      <Animated.View
        style={[
          styles.ambientGlow,
          { opacity: glowOpacity },
        ]}
      />

      {/* Sun */}
      {isSunny && (
        <Animated.View
          style={[
            styles.sun,
            {
              opacity: sunOpacity,
              transform: [{ scale: sunScale }],
            },
          ]}
        />
      )}

      {/* Moving clouds */}
      {isCloudy && (
        <>
          <Animated.View
            style={[
              styles.cloud,
              styles.cloudOne,
              { transform: [{ translateX: cloudX }] },
            ]}
          />
          <Animated.View
            style={[
              styles.cloud,
              styles.cloudTwo,
              {
                transform: [
                  {
                    translateX: cloudX.interpolate({
                      inputRange: [-width * 0.5, width * 0.5],
                      outputRange: [width * 0.35, -width * 0.35],
                    }),
                  },
                ],
              },
            ]}
          />
        </>
      )}

      {/* Rain and snow particles */}
      {(isRain || isSnow) &&
        particles.map((particle, index) => {
          const config = particlePositions[index];

          const translateY = particle.interpolate({
            inputRange: [0, 1],
            outputRange: [-50, height + 50],
          });

          const translateX = particle.interpolate({
            inputRange: [0, 1],
            outputRange: [
              config.x,
              config.x + (isSnow ? 55 : -15),
            ],
          });

          const opacity = particle.interpolate({
            inputRange: [0, 0.1, 0.85, 1],
            outputRange: [0, 0.8, 0.8, 0],
          });

          return (
            <Animated.View
              key={index}
              style={[
                styles.particle,
                isSnow ? styles.snowflake : styles.raindrop,
                {
                  width: isSnow ? config.size + 2 : 2,
                  height: isSnow ? config.size + 2 : 15,
                  left: 0,
                  opacity,
                  transform: [
                    { translateX },
                    { translateY },
                  ],
                },
              ]}
            />
          );
        })}

      {/* Mist layers */}
      {theme === "mist" && (
        <>
          <Animated.View
            style={[
              styles.mistLayer,
              {
                top: height * 0.35,
                transform: [{ translateX: cloudX }],
              },
            ]}
          />
          <Animated.View
            style={[
              styles.mistLayer,
              {
                top: height * 0.55,
                transform: [{ translateX: cloudX }],
              },
            ]}
          />
        </>
      )}

      {/* Thunderstorm flash */}
      {theme === "storm" && (
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            styles.lightning,
            { opacity: lightning },
          ]}
        />
      )}

      {/* Dark overlay for readable text */}
      <View style={styles.bottomShade} />
    </View>
  );
}

const styles = StyleSheet.create({
  ambientGlow: {
    position: "absolute",
    width: width * 1.2,
    height: width * 1.2,
    borderRadius: width,
    backgroundColor: "#FFFFFF",
    top: -width * 0.6,
    alignSelf: "center",
  },

  sun: {
    position: "absolute",
    width: 125,
    height: 125,
    borderRadius: 100,
    backgroundColor: "#FFD98A",
    top: height * 0.12,
    right: -25,
    shadowColor: "#FFE1A1",
    shadowOpacity: 0.9,
    shadowRadius: 55,
    elevation: 20,
  },

  cloud: {
    position: "absolute",
    width: 190,
    height: 65,
    borderRadius: 60,
    backgroundColor: "rgba(220,235,245,0.13)",
  },

  cloudOne: {
    top: height * 0.16,
    left: width * 0.2,
  },

  cloudTwo: {
    top: height * 0.29,
    left: width * 0.48,
    width: 150,
    opacity: 0.65,
  },

  particle: {
    position: "absolute",
  },

  raindrop: {
    backgroundColor: "rgba(220,240,255,0.65)",
    borderRadius: 4,
  },

  snowflake: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
  },

  mistLayer: {
    position: "absolute",
    width: width * 1.5,
    height: 55,
    left: -width * 0.25,
    borderRadius: 60,
    backgroundColor: "rgba(255,255,255,0.10)",
  },

  lightning: {
    backgroundColor: "#DCEBFF",
  },

  bottomShade: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(5,12,28,0.12)",
  },
});
