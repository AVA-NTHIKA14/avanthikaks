// Current weather for the desktop widget. Uses Open-Meteo (no API key).
// Only the city's coordinates are sent, never anything about the visitor.

export const WEATHER_PLACE = {
  label: "Kozhikode",
  latitude: 11.2588,
  longitude: 75.7804,
};

export type CurrentWeather = {
  temperature: number;
  code: number;
  isDay: boolean;
};

const TIMEOUT_MS = 8000;

export async function fetchCurrentWeather(signal?: AbortSignal): Promise<CurrentWeather> {
  const params = new URLSearchParams({
    latitude: String(WEATHER_PLACE.latitude),
    longitude: String(WEATHER_PLACE.longitude),
    current: "temperature_2m,weather_code,is_day",
  });
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS);
  const onAbort = () => controller.abort();
  signal?.addEventListener("abort", onAbort);
  try {
    const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, {
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`Weather request failed: ${response.status}`);
    const data = (await response.json()) as {
      current?: { temperature_2m?: number; weather_code?: number; is_day?: number };
    };
    const current = data.current;
    if (typeof current?.temperature_2m !== "number" || typeof current?.weather_code !== "number") {
      throw new Error("Weather response was incomplete");
    }
    return {
      temperature: Math.round(current.temperature_2m),
      code: current.weather_code,
      isDay: current.is_day !== 0,
    };
  } finally {
    window.clearTimeout(timer);
    signal?.removeEventListener("abort", onAbort);
  }
}

export type WeatherKind = "clear" | "partly" | "cloudy" | "fog" | "drizzle" | "rain" | "snow" | "storm";

// WMO weather interpretation codes, grouped into the kinds the widget can draw.
export function weatherKind(code: number): WeatherKind {
  if (code === 0) return "clear";
  if (code === 1 || code === 2) return "partly";
  if (code === 3) return "cloudy";
  if (code === 45 || code === 48) return "fog";
  if (code >= 51 && code <= 57) return "drizzle";
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return "rain";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
  if (code >= 95) return "storm";
  return "cloudy";
}

export const WEATHER_LABELS: Record<WeatherKind, string> = {
  clear: "Clear sky",
  partly: "Partly cloudy",
  cloudy: "Overcast",
  fog: "Fog",
  drizzle: "Drizzle",
  rain: "Rain",
  snow: "Snow",
  storm: "Thunderstorm",
};
