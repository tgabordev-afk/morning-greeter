import https from "node:https";

export interface WeatherData {
  location: string;
  condition: string;
  temp: string;
}

/**
 * Fetches current weather from wttr.in for a given city.
 * Returns a simple string format for easier messaging.
 */
export function fetchWeather(city: string): Promise<WeatherData> {
  return new Promise((resolve, reject) => {
    // wttr.in format: %C (condition), %t (temp)
    const url = `https://wttr.in/${encodeURIComponent(city)}?format=%C|%t`;

    https.get(url, (res) => {
      let body = "";
      res.on("data", (chunk) => (body += chunk));
      res.on("end", () => {
        if (res.statusCode && res.statusCode === 200) {
          const [condition, temp] = body.trim().split("|");
          resolve({
            location: city,
            condition: condition || "Ismeretlen",
            temp: temp || "?°C",
          });
        } else {
          reject(new Error(`wttr.in API error ${res.statusCode}`));
        }
      });
    }).on("error", reject);
  });
}

/**
 * Helper to format weather for London and Budapest.
 */
export async function getMorningWeather(): Promise<string> {
  try {
    const [london, budapest] = await Promise.all([
      fetchWeather("London"),
      fetchWeather("Budapest"),
    ]);

    return `🌍 <b>Időjárás:</b>\n🇬🇧 London: ${london.temp} (${london.condition})\n🇭🇺 Budapest: ${budapest.temp} (${budapest.condition})`;
  } catch (err) {
    console.error("[morning-greeter] Weather fetch failed:", err);
    return "🌍 <b>Időjárás:</b> Nem sikerült lekérni a friss adatokat.";
  }
}
