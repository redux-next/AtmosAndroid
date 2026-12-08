
export interface WeatherCondition {
  text: string;
  icon: string;
  code: number;
}

export interface WeatherLocation {
  name: string;
  region: string;
  country: string;
  lat: number;
  lon: number;
  localtime: string;
  tz_id: string;
}

export interface CurrentWeather {
  temp_c: number;
  temp_f: number;
  feelslike_c: number;
  feelslike_f: number;
  humidity: number;
  wind_kph: number;
  wind_mph: number;
  wind_dir: string;
  pressure_mb: number;
  vis_km: number;
  uv: number;
  cloud: number;
  is_day: number;
  precip_mm: number;
  condition: WeatherCondition;
  last_updated: string;
}

export interface ForecastHour {
  time: string;
  temp_c: number;
  temp_f: number;
  chance_of_rain: number;
  chance_of_snow: number;
  humidity: number;
  wind_kph: number;
  condition: WeatherCondition;
}

export interface ForecastDay {
  date: string;

  day: {
    maxtemp_c: number;
    maxtemp_f: number;
    mintemp_c: number;
    mintemp_f: number;
    avgtemp_c: number;
    avgtemp_f: number;
    daily_chance_of_rain: number;
    daily_chance_of_snow: number;
    avghumidity: number;
    maxwind_kph: number;
    uv: number;
    condition: WeatherCondition;
  };

  astro: {
    sunrise: string;
    sunset: string;
    moonrise: string;
    moonset: string;
    moon_phase: string;
  };

  hour: ForecastHour[];
}

export interface WeatherAlert {
  headline: string;
  severity: string;
  urgency: string;
  areas: string;
  desc: string;
  instruction: string;
  effective: string;
  expires: string;
}

export interface WeatherData {
  location: WeatherLocation;
  current: CurrentWeather;

  forecast: {
    forecastday: ForecastDay[];
  };

  alerts?: {
    alert: WeatherAlert[];
  };
}

export interface LocationSuggestion {
  id: number;
  name: string;
  region: string;
  country: string;
  lat: number;
  lon: number;
}
