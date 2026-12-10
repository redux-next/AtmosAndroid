
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  Keyboard,
  RefreshControl
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Location from "expo-location";
import { StatusBar } from "expo-status-bar";
import {
  Sun, Moon, Cloud, CloudRain, CloudSnow,
  CloudLightning, CloudFog, CloudDrizzle,
  MapPin, Search, LocateFixed, RefreshCw,
  Droplets, Wind, Eye, Gauge, Sunrise,
  Sunset, ArrowUp, ArrowDown, Thermometer,
  X, CloudSun
} from "lucide-react-native";

import Atmosphere from "./src/components/Atmosphere";
import LoadingScreen from "./src/components/LoadingScreen";
import { getWeather, searchLocations } from "./src/lib/weather-api";
import type {
  WeatherData,
  LocationSuggestion,
  ForecastDay
} from "./src/types/weather";

type Unit = "C" | "F";

function conditionIcon(condition: string, size = 25, color = "#FFE0AE") {
  const value = condition.toLowerCase();
  const props = { size, color, strokeWidth: 1.7 };

  if (value.includes("thunder")) return <CloudLightning {...props} />;
  if (value.includes("snow") || value.includes("sleet")) {
    return <CloudSnow {...props} />;
  }
  if (value.includes("rain")) return <CloudRain {...props} />;
  if (value.includes("drizzle")) return <CloudDrizzle {...props} />;
  if (value.includes("fog") || value.includes("mist")) {
    return <CloudFog {...props} />;
  }
  if (value.includes("cloud") || value.includes("overcast")) {
    return <Cloud {...props} />;
  }
  if (value.includes("clear")) return <Moon {...props} />;
  if (value.includes("sun")) return <Sun {...props} />;

  return <CloudSun {...props} />;
}

function getTheme(data: WeatherData) {
  const condition = data.current.condition.text.toLowerCase();
  const hour = Number(data.location.localtime.slice(11, 13));

  if (condition.includes("thunder")) return "storm";
  if (condition.includes("snow") || condition.includes("sleet")) {
    return "snow";
  }
  if (
    condition.includes("rain") ||
    condition.includes("drizzle") ||
    condition.includes("shower")
  ) return "rain";

  if (condition.includes("fog") || condition.includes("mist")) {
    return "mist";
  }

  if (!data.current.is_day || hour < 6 || hour >= 19) {
    return "night";
  }

  if (condition.includes("cloud") || condition.includes("overcast")) {
    return "cloudy";
  }

  if (hour < 10) return "morning";
  if (hour >= 16) return "evening";

  return "sunny";
}

function temperature(c: number, f: number, unit: Unit) {
  return `${Math.round(unit === "C" ? c : f)}°`;
}

function formatHour(time: string) {
  return new Date(time.replace(" ", "T")).toLocaleTimeString(
    [],
    { hour: "numeric" }
  );
}

function formatDay(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString(
    [],
    { weekday: "short" }
  );
}

function Card({
  children,
  style
}: {
  children: React.ReactNode;
  style?: object;
}) {
  return <View style={[styles.card, style]}>{children}</View>;
}

function Metric({
  icon,
  label,
  value,
  detail
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <Card style={styles.metric}>
      <View style={styles.metricHeader}>
        {icon}
        <Text style={styles.metricLabel}>{label}</Text>
      </View>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricDetail}>{detail}</Text>
    </Card>
  );
}

export default function App() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [unit, setUnit] = useState<Unit>("C");
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<LocationSuggestion[]>([]);
  const [searching, setSearching] = useState(false);
  const [selectedDay, setSelectedDay] = useState(0);

  const [lastLocation, setLastLocation] = useState("Chabua, Assam");

  const theme = weather ? getTheme(weather) : "night";
  const current = weather?.current;
  const forecast = weather?.forecast.forecastday ?? [];

  const loadWeather = useCallback(async (location: string) => {
    setLoading(true);
    setError("");
    setSuggestions([]);
    Keyboard.dismiss();

    try {
      const result = await getWeather(location);

      setWeather(result);
      setLastLocation(
        `${result.location.name}, ${result.location.country}`
      );
      setSelectedDay(0);
      setQuery("");
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Unable to load weather."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadWeather("Chabua, Assam");
  }, [loadWeather]);

  useEffect(() => {
    if (query.trim().length < 2) {
      setSuggestions([]);
      return;
    }

    let cancelled = false;

    const timer = setTimeout(async () => {
      try {
        setSearching(true);
        const results = await searchLocations(query.trim());

        if (!cancelled) {
          setSuggestions(results);
        }
      } catch {
        if (!cancelled) setSuggestions([]);
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  const useMyLocation = async () => {
    setError("");

    try {
      const permission =
        await Location.requestForegroundPermissionsAsync();

      if (!permission.granted) {
        setError("Location permission is required for local weather.");
        return;
      }

      setLoading(true);

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced
      });

      const { latitude, longitude } = position.coords;

      await loadWeather(`${latitude},${longitude}`);
    } catch {
      setLoading(false);
      setError("Unable to determine your current location.");
    }
  };

  const refresh = () => {
    setRefreshing(true);
    void loadWeather(lastLocation);
  };

  const selectLocation = (item: LocationSuggestion) => {
    void loadWeather(`${item.lat},${item.lon}`);
  };

  const hourly = useMemo(() => {
    if (!weather || !forecast[selectedDay]) return [];

    const day: ForecastDay = forecast[selectedDay];

    if (day.date === weather.location.localtime.slice(0, 10)) {
      const hour = Number(
        weather.location.localtime.slice(11, 13)
      );

      return day.hour
        .filter(item => Number(item.time.slice(11, 13)) >= hour)
        .slice(0, 12);
    }

    return day.hour.filter((_, i) => i % 2 === 0).slice(0, 12);
  }, [weather, forecast, selectedDay]);

  const selectedForecast = forecast[selectedDay];

  // Show the dedicated full-screen loader only before the first weather result.
  // During refreshes, keep the existing dashboard visible.
  if (loading && !weather) {
    return (
      <LoadingScreen
        message="Reading the sky..."
        location={lastLocation}
      />
    );
  }

  return (
    <View style={styles.root}>
      <Atmosphere theme={theme} />
      <StatusBar style="light" />

      <SafeAreaView style={styles.safe}>
        <ScrollView
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={refresh}
              tintColor="#FFFFFF"
            />
          }
        >
          {/* HEADER */}

          <View style={styles.header}>
            <View style={styles.brand}>
              <Sun size={23} color="#FFDAA1" />
              <Text style={styles.brandText}>
                atmos<Text style={styles.brandDot}>.</Text>
              </Text>
            </View>

            <View style={styles.headerActions}>
              <Pressable
                style={styles.headerButton}
                onPress={useMyLocation}
              >
                <LocateFixed size={19} color="#FFFFFF" />
              </Pressable>

              <Pressable
                style={styles.unitButton}
                onPress={() => setUnit(unit === "C" ? "F" : "C")}
              >
                <Text style={unit === "C" ? styles.activeUnit : styles.inactiveUnit}>
                  °C
                </Text>
                <Text style={styles.unitSlash}>/</Text>
                <Text style={unit === "F" ? styles.activeUnit : styles.inactiveUnit}>
                  °F
                </Text>
              </Pressable>
            </View>
          </View>

          {/* SEARCH */}

          <View style={styles.searchContainer}>
            <View style={styles.searchBox}>
              <Search size={18} color="#AEBFD0" />

              <TextInput
                style={styles.searchInput}
                placeholder="Search a city..."
                placeholderTextColor="#9BAABD"
                value={query}
                onChangeText={setQuery}
                onSubmitEditing={() => {
                  if (query.trim()) void loadWeather(query.trim());
                }}
                returnKeyType="search"
                autoCorrect={false}
              />

              {query.length > 0 && (
                <Pressable onPress={() => {
                  setQuery("");
                  setSuggestions([]);
                }}>
                  <X size={17} color="#FFFFFF" />
                </Pressable>
              )}
            </View>

            {suggestions.length > 0 && (
              <View style={styles.suggestions}>
                {suggestions.map(item => (
                  <Pressable
                    key={item.id}
                    style={styles.suggestionItem}
                    onPress={() => selectLocation(item)}
                  >
                    <MapPin size={16} color="#F8D6A4" />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.suggestionName}>
                        {item.name}
                      </Text>
                      <Text style={styles.suggestionSub}>
                        {[item.region, item.country]
                          .filter(Boolean)
                          .join(", ")}
                      </Text>
                    </View>
                  </Pressable>
                ))}
              </View>
            )}

            {searching && (
              <Text style={styles.searchHint}>Searching locations...</Text>
            )}
          </View>

          {error !== "" && (
            <Pressable
              style={styles.errorBox}
              onPress={() => setError("")}
            >
              <Text style={styles.errorText}>{error}</Text>
              <X size={16} color="#FFD7D0" />
            </Pressable>
          )}

          {weather && current ? (
            <>
              {/* CURRENT WEATHER */}

              <View style={styles.hero}>
                <Text style={styles.eyebrow}>
                  LIVE WEATHER · {weather.location.localtime.slice(0, 10)}
                </Text>

                <View style={styles.locationRow}>
                  <MapPin size={16} color="#F6D4A6" />
                  <Text style={styles.locationText}>
                    {weather.location.name}, {weather.location.country}
                  </Text>
                  <Pressable onPress={refresh}>
                    <RefreshCw size={15} color="#B8C8D9" />
                  </Pressable>
                </View>

                <View style={styles.heroWeather}>
                  <View>
                    <Text style={styles.temperature}>
                      {temperature(current.temp_c, current.temp_f, unit)}
                    </Text>
                    <Text style={styles.feelsLike}>
                      Feels like{" "}
                      {temperature(current.feelslike_c, current.feelslike_f, unit)}
                    </Text>
                  </View>

                  <Animated.View
                    style={styles.heroIcon}
                  >
                    {conditionIcon(current.condition.text, 75)}
                  </Animated.View>
                </View>

                <Text style={styles.condition}>
                  {current.condition.text}
                </Text>

                <View style={styles.highLow}>
                  <ArrowUp size={15} color="#FFD69C" />
                  <Text style={styles.highLowText}>
                    {temperature(
                      forecast[0]?.day.maxtemp_c ?? current.temp_c,
                      forecast[0]?.day.maxtemp_f ?? current.temp_f,
                      unit
                    )}
                  </Text>

                  <ArrowDown size={15} color="#B7DAF3" />
                  <Text style={styles.highLowText}>
                    {temperature(
                      forecast[0]?.day.mintemp_c ?? current.temp_c,
                      forecast[0]?.day.mintemp_f ?? current.temp_f,
                      unit
                    )}
                  </Text>

                  <Text style={styles.highLowLabel}>
                    Today's high / low
                  </Text>
                </View>
              </View>

              {/* HOURLY */}

              <Card>
                <View style={styles.sectionHeader}>
                  <View>
                    <Text style={styles.kicker}>THE NEXT HOURS</Text>
                    <Text style={styles.sectionTitle}>Hourly forecast</Text>
                  </View>
                  <Text style={styles.sectionHint}>
                    {selectedDay === 0 ? "Today" : formatDay(selectedForecast?.date ?? "")}
                  </Text>
                </View>

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.hourlyList}
                >
                  {hourly.map(hour => (
                    <View key={hour.time} style={styles.hourItem}>
                      <Text style={styles.hourTime}>
                        {formatHour(hour.time)}
                      </Text>

                      {conditionIcon(hour.condition.text, 23)}

                      <Text style={styles.hourTemp}>
                        {temperature(hour.temp_c, hour.temp_f, unit)}
                      </Text>

                      <View style={styles.rainChance}>
                        <Droplets size={11} color="#A8DDF2" />
                        <Text style={styles.rainText}>
                          {hour.chance_of_rain}%
                        </Text>
                      </View>
                    </View>
                  ))}
                </ScrollView>
              </Card>

              {/* DAILY FORECAST */}

              <Card>
                <View style={styles.sectionHeader}>
                  <View>
                    <Text style={styles.kicker}>PLAN AHEAD</Text>
                    <Text style={styles.sectionTitle}>Forecast outlook</Text>
                  </View>
                </View>

                {forecast.map((day, index) => (
                  <Pressable
                    key={day.date}
                    onPress={() => setSelectedDay(index)}
                    style={[
                      styles.dayRow,
                      selectedDay === index && styles.selectedDay
                    ]}
                  >
                    <Text style={styles.dayName}>
                      {index === 0 ? "Today" : formatDay(day.date)}
                    </Text>

                    {conditionIcon(day.day.condition.text, 22)}

                    <Text style={styles.dayRain}>
                      {day.day.daily_chance_of_rain}%
                    </Text>

                    <Text style={styles.dayMin}>
                      {temperature(day.day.mintemp_c, day.day.mintemp_f, unit)}
                    </Text>

                    <Text style={styles.dayMax}>
                      {temperature(day.day.maxtemp_c, day.day.maxtemp_f, unit)}
                    </Text>
                  </Pressable>
                ))}
              </Card>

              {/* WEATHER METRICS */}

              <View style={styles.metricsTitle}>
                <Text style={styles.kicker}>THE CONDITIONS</Text>
                <Text style={styles.sectionTitle}>At a glance</Text>
              </View>

              <View style={styles.metricsGrid}>
                <Metric
                  icon={<Droplets size={17} color="#F5D5A7" />}
                  label="Humidity"
                  value={`${current.humidity}%`}
                  detail="Relative humidity"
                />

                <Metric
                  icon={<Wind size={17} color="#F5D5A7" />}
                  label="Wind"
                  value={`${Math.round(current.wind_kph)} km/h`}
                  detail={`Direction ${current.wind_dir}`}
                />

                <Metric
                  icon={<Sun size={17} color="#F5D5A7" />}
                  label="UV index"
                  value={`${current.uv}`}
                  detail={current.uv <= 2 ? "Low exposure" : current.uv <= 5 ? "Moderate exposure" : "High exposure"}
                />

                <Metric
                  icon={<Eye size={17} color="#F5D5A7" />}
                  label="Visibility"
                  value={`${current.vis_km} km`}
                  detail="Horizontal visibility"
                />

                <Metric
                  icon={<Gauge size={17} color="#F5D5A7" />}
                  label="Pressure"
                  value={`${Math.round(current.pressure_mb)} mb`}
                  detail="Atmospheric pressure"
                />

                <Metric
                  icon={<Thermometer size={17} color="#F5D5A7" />}
                  label="Feels like"
                  value={temperature(current.feelslike_c, current.feelslike_f, unit)}
                  detail={`${current.cloud}% cloud cover`}
                />
              </View>

              {/* SUNRISE / SUNSET */}

              <Card style={{ marginTop: 16 }}>
                <Text style={styles.kicker}>DAYLIGHT</Text>

                <View style={styles.sunTimes}>
                  <View style={styles.sunTime}>
                    <Sunrise size={22} color="#FFD9A5" />
                    <View>
                      <Text style={styles.sunLabel}>Sunrise</Text>
                      <Text style={styles.sunValue}>
                        {selectedForecast?.astro.sunrise ?? "--"}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.sunTime}>
                    <Sunset size={22} color="#FFD9A5" />
                    <View>
                      <Text style={styles.sunLabel}>Sunset</Text>
                      <Text style={styles.sunValue}>
                        {selectedForecast?.astro.sunset ?? "--"}
                      </Text>
                    </View>
                  </View>
                </View>
              </Card>

              {/* ALERTS */}

              {weather.alerts?.alert?.length ? (
                <Card style={styles.alertCard}>
                  <CloudLightning color="#FFD9A5" size={22} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.alertTitle}>Weather alert</Text>
                    <Text style={styles.alertText}>
                      {weather.alerts.alert[0].headline ||
                        weather.alerts.alert[0].event}
                    </Text>
                  </View>
                </Card>
              ) : null}

              <Text style={styles.footer}>
                ATMOS · WEATHER, IN MOTION{"\n"}
                Data provided by WeatherAPI.com
              </Text>
            </>
          ) : (
            <View style={styles.loading}>
              <Cloud size={42} color="#F5D5A7" />
              <Text style={styles.sectionTitle}>
                Couldn't read the sky.
              </Text>
              <Pressable
                style={styles.retryButton}
                onPress={() => void loadWeather(lastLocation)}
              >
                <Text style={styles.retryText}>Try again</Text>
              </Pressable>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#14263E"
  },
  safe: {
    flex: 1
  },
  container: {
    paddingHorizontal: 20,
    paddingBottom: 36
  },
  header: {
    height: 64,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9
  },
  brandText: {
    color: "#FFFFFF",
    fontSize: 25,
    fontWeight: "800",
    letterSpacing: -1.5
  },
  brandDot: {
    color: "#FFDBA1"
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: "#FFFFFF18",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#FFFFFF25"
  },
  unitButton: {
    height: 40,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#FFFFFF25",
    backgroundColor: "#FFFFFF15"
  },
  activeUnit: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 12
  },
  inactiveUnit: {
    color: "#FFFFFF75",
    fontSize: 12
  },
  unitSlash: {
    color: "#FFFFFF55"
  },
  searchContainer: {
    zIndex: 5,
    marginTop: 7,
    marginBottom: 15
  },
  searchBox: {
    height: 47,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#FFFFFF24",
    backgroundColor: "#10243B55",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 13,
    gap: 10
  },
  searchInput: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 13
  },
  suggestions: {
    marginTop: 5,
    padding: 5,
    backgroundColor: "#182C46",
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "#FFFFFF25"
  },
  suggestionItem: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    padding: 9
  },
  suggestionName: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 12
  },
  suggestionSub: {
    color: "#FFFFFF88",
    fontSize: 10,
    marginTop: 3
  },
  searchHint: {
    color: "#FFFFFF88",
    fontSize: 10,
    marginTop: 6
  },
  errorBox: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#8B443A55",
    borderWidth: 1,
    borderColor: "#FFC6B455",
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
    marginBottom: 12
  },
  errorText: {
    color: "#FFE3DB",
    fontSize: 11,
    flex: 1
  },
  hero: {
    paddingTop: 27,
    paddingBottom: 29
  },
  eyebrow: {
    color: "#FFFFFF8A",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.8
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 17
  },
  locationText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
    flex: 1
  },
  heroWeather: {
    marginTop: 9,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  temperature: {
    color: "#FFFFFF",
    fontSize: 91,
    fontWeight: "400",
    letterSpacing: -7
  },
  feelsLike: {
    color: "#FFFFFF99",
    fontSize: 12,
    marginTop: -6
  },
  heroIcon: {
    width: 105,
    height: 105,
    borderRadius: 60,
    backgroundColor: "#FFFFFF0C",
    borderWidth: 1,
    borderColor: "#FFFFFF1C",
    alignItems: "center",
    justifyContent: "center"
  },
  condition: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "600",
    marginTop: 13
  },
  highLow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginTop: 18
  },
  highLowText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
    marginRight: 5
  },
  highLowLabel: {
    color: "#FFFFFF88",
    fontSize: 10,
    marginLeft: 2
  },
  card: {
    padding: 17,
    borderRadius: 19,
    backgroundColor: "#FFFFFF12",
    borderWidth: 1,
    borderColor: "#FFFFFF20",
    marginBottom: 14
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  kicker: {
    color: "#FFFFFF75",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.7
  },
  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "700",
    marginTop: 5
  },
  sectionHint: {
    color: "#FFFFFF88",
    fontSize: 10
  },
  hourlyList: {
    paddingTop: 23,
    gap: 0
  },
  hourItem: {
    width: 66,
    alignItems: "center",
    gap: 11,
    borderRightWidth: 1,
    borderRightColor: "#FFFFFF16"
  },
  hourTime: {
    color: "#FFFFFF90",
    fontSize: 10
  },
  hourTemp: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 14
  },
  rainChance: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3
  },
  rainText: {
    color: "#A8DDF2",
    fontSize: 9
  },
  dayRow: {
    minHeight: 53,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 7,
    borderTopWidth: 1,
    borderTopColor: "#FFFFFF12",
    marginTop: 7,
    borderRadius: 8
  },
  selectedDay: {
    backgroundColor: "#FFFFFF12"
  },
  dayName: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "600",
    width: 48
  },
  dayRain: {
    color: "#A8DDF2",
    fontSize: 10
  },
  dayMin: {
    color: "#FFFFFF8A",
    fontSize: 12
  },
  dayMax: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700"
  },
  metricsTitle: {
    marginTop: 10,
    marginBottom: 13,
    paddingHorizontal: 2
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between"
  },
  metric: {
    width: "48.2%",
    minHeight: 110,
    marginBottom: 9,
    marginTop: 0
  },
  metricHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7
  },
  metricLabel: {
    color: "#FFFFFF99",
    fontSize: 10
  },
  metricValue: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "700",
    marginTop: 10
  },
  metricDetail: {
    color: "#FFFFFF70",
    fontSize: 9,
    marginTop: 3
  },
  sunTimes: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 21
  },
  sunTime: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10
  },
  sunLabel: {
    color: "#FFFFFF80",
    fontSize: 10
  },
  sunValue: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
    marginTop: 3
  },
  alertCard: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
    backgroundColor: "#94643A33",
    borderColor: "#FFDAA155"
  },
  alertTitle: {
    color: "#FFDBA1",
    fontWeight: "700",
    fontSize: 12
  },
  alertText: {
    color: "#FFFFFFCC",
    fontSize: 11,
    marginTop: 4
  },
  footer: {
    textAlign: "center",
    color: "#FFFFFF60",
    fontSize: 9,
    lineHeight: 19,
    letterSpacing: 1.2,
    marginTop: 13
  },
  loading: {
    minHeight: 420,
    justifyContent: "center",
    alignItems: "center",
    gap: 14
  },
  loadingText: {
    color: "#FFFFFFAA",
    fontSize: 12
  },
  retryButton: {
    marginTop: 12,
    backgroundColor: "#F2D5AA",
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 12
  },
  retryText: {
    color: "#23384D",
    fontWeight: "800",
    fontSize: 12
  }
});
