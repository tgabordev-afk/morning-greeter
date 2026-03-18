import https from "node:https";
import fs from "node:fs";
import path from "node:path";
import { pickRandomMessage } from "./messages";
import { getMorningWeather } from "./weather";
import { getLatestNews } from "./news";

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------

function resolveOpenclawRoot(): string {
  if (process.env.OPENCLAW_ROOT) return process.env.OPENCLAW_ROOT;
  // Fallback for current workspace structure
  return path.resolve(__dirname, "..", "..", "..", "..");
}

interface TelegramConfig {
  botToken: string;
  chatId: string;
}

function loadConfig(): TelegramConfig {
  const root = resolveOpenclawRoot();
  const cfgPath = path.join(root, "openclaw.json");

  if (!fs.existsSync(cfgPath)) {
    throw new Error(`openclaw.json not found at ${cfgPath}`);
  }

  const raw = JSON.parse(fs.readFileSync(cfgPath, "utf-8"));
  const tg = raw?.channels?.telegram;

  if (!tg?.botToken) throw new Error("Telegram botToken not found in openclaw.json");

  const chatId =
    process.env.TELEGRAM_CHAT_ID ??
    (Array.isArray(tg.allowFrom) && tg.allowFrom.length > 0
      ? tg.allowFrom[0]
      : undefined);

  if (!chatId) throw new Error("No chat ID found (allowFrom is empty and TELEGRAM_CHAT_ID not set)");

  return { botToken: tg.botToken, chatId };
}

// ---------------------------------------------------------------------------
// Logging
// ---------------------------------------------------------------------------

function logActivity(entry: any) {
  const logDir = path.join(__dirname, "..", "logs");
  if (!fs.existsSync(logDir)) fs.mkdirSync(logDir);
  
  const logPath = path.join(logDir, "history.jsonl");
  fs.appendFileSync(logPath, JSON.stringify(entry) + "\n");
}

// ---------------------------------------------------------------------------
// Telegram API
// ---------------------------------------------------------------------------

function sendTelegramMessage(token: string, chatId: string, text: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: "HTML",
    });

    const options: https.RequestOptions = {
      hostname: "api.telegram.org",
      path: `/bot${token}/sendMessage`,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Content-Length": Buffer.byteLength(payload),
      },
    };

    const req = https.request(options, (res) => {
      let body = "";
      res.on("data", (chunk) => (body += chunk));
      res.on("end", () => {
        if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300) {
          resolve();
        } else {
          reject(new Error(`Telegram API error ${res.statusCode}: ${body}`));
        }
      });
    });

    req.on("error", reject);
    req.write(payload);
    req.end();
  });
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main(): Promise<void> {
  console.log(`[morning-greeter] Starting v2 at ${new Date().toISOString()}`);

  const config = loadConfig();
  const motivationMsg = pickRandomMessage();
  const weatherInfo = await getMorningWeather();
  const newsInfo = await getLatestNews();

  const fullMessage = `${motivationMsg}\n\n${weatherInfo}\n\n${newsInfo}`;

  console.log(`[morning-greeter] Sending message...`);
  await sendTelegramMessage(config.botToken, config.chatId, fullMessage);

  // Log for Power BI
  logActivity({
    timestamp: new Date().toISOString(),
    motivationMsg,
    weather: weatherInfo.replace(/<b>|<\/b>|🌍/g, "").trim(),
    news: newsInfo.replace(/<b>|<\/b>|🗞️/g, "").trim(),
  });

  console.log("[morning-greeter] Done.");
}

main().catch((err) => {
  console.error("[morning-greeter] Fatal error:", err);
  process.exit(1);
});
