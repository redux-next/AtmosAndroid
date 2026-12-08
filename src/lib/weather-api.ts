
import type {
  WeatherData,
  LocationSuggestion,
} from "../types/weather";

const API_BASE_URL = "https://api.weatherapi.com/v1";

const API_KEY =
  process.env.EXPO_PUBLIC_WEATHERAPI_KEY;

const FORECAST_DAYS = Math.min(
  14,
  Math.max(
    1,
    Number(
      process.env.EXPO_PUBLIC_WEATHER_FORECAST_DAYS || 3
    )
  )
);

async function request<T>(
  endpoint: string,
  params: Record<string, string>
): Promise<T> {
  if (!API_KEY) {
    throw new Error(
      "WeatherAPI key is missing. Add EXPO_PUBLIC_WEATHERAPI_KEY to your .env file."
    );
  }

  const query = new URLSearchParams({
    key: API_KEY,
    ...params,
  });

  const controller = new AbortController();

  const timeout = setTimeout(() => {
    controller.abort();
  }, 15000);

  try {
    const response = await fetch(
      `${API_BASE_URL}/${endpoint}?${query.toString()}`,
      {
        method: "GET",
        signal: controller.signal,
        headers: {
          Accept: "application/json",
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      const message =
        data?.error?.message ||
        "Unable to retrieve weather information.";

      throw new Error(message);
    }

    return data as T;
  } catch (error) {
    if (
      error instanceof Error &&
      error.name === "AbortError"
    ) {
      throw new Error(
        "Weather request timed out. Please try again."
      );
    }

    if (error instanceof TypeError) {
      throw new Error(
        "Network error. Check your internet connection."
      );
    }

    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Fetch current weather and multi-day forecast.
 * Accepts a city name, coordinates, or postal code.
 */
export function getWeather(location: string) {
  return request<WeatherData>("forecast.json", {
    q: location,
    days: String(FORECAST_DAYS),
    aqi: "no",
    alerts: "yes",
  });
}

/**
 * Search for cities and locations.
 */
export async function searchLocations(
  query: string
): Promise<LocationSuggestion[]> {
  const trimmedQuery = query.trim();

  if (trimmedQuery.length < 2) {
    return [];
  }

  return request<LocationSuggestion[]>("search.json", {
    q: trimmedQuery,
  });
}
