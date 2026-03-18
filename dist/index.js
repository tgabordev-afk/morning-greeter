"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_https_1 = __importDefault(require("node:https"));
const node_fs_1 = __importDefault(require("node:fs"));
const node_path_1 = __importDefault(require("node:path"));
const messages_1 = require("./messages");
const weather_1 = require("./weather");
const news_1 = require("./news");
// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------
function resolveOpenclawRoot() {
    if (process.env.OPENCLAW_ROOT)
        return process.env.OPENCLAW_ROOT;
    // Fallback for current workspace structure
    return node_path_1.default.resolve(__dirname, "..", "..", "..", "..");
}
function loadConfig() {
    const root = resolveOpenclawRoot();
    const cfgPath = node_path_1.default.join(root, "openclaw.json");
    if (!node_fs_1.default.existsSync(cfgPath)) {
        throw new Error(`openclaw.json not found at ${cfgPath}`);
    }
    const raw = JSON.parse(node_fs_1.default.readFileSync(cfgPath, "utf-8"));
    const tg = raw?.channels?.telegram;
    if (!tg?.botToken)
        throw new Error("Telegram botToken not found in openclaw.json");
    const chatId = process.env.TELEGRAM_CHAT_ID ??
        (Array.isArray(tg.allowFrom) && tg.allowFrom.length > 0
            ? tg.allowFrom[0]
            : undefined);
    if (!chatId)
        throw new Error("No chat ID found (allowFrom is empty and TELEGRAM_CHAT_ID not set)");
    return { botToken: tg.botToken, chatId };
}
// ---------------------------------------------------------------------------
// Logging
// ---------------------------------------------------------------------------
function logActivity(entry) {
    const logDir = node_path_1.default.join(__dirname, "..", "logs");
    if (!node_fs_1.default.existsSync(logDir))
        node_fs_1.default.mkdirSync(logDir);
    const logPath = node_path_1.default.join(logDir, "history.jsonl");
    node_fs_1.default.appendFileSync(logPath, JSON.stringify(entry) + "\n");
}
// ---------------------------------------------------------------------------
// Telegram API
// ---------------------------------------------------------------------------
function sendTelegramMessage(token, chatId, text) {
    return new Promise((resolve, reject) => {
        const payload = JSON.stringify({
            chat_id: chatId,
            text,
            parse_mode: "HTML",
        });
        const options = {
            hostname: "api.telegram.org",
            path: `/bot${token}/sendMessage`,
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Content-Length": Buffer.byteLength(payload),
            },
        };
        const req = node_https_1.default.request(options, (res) => {
            let body = "";
            res.on("data", (chunk) => (body += chunk));
            res.on("end", () => {
                if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300) {
                    resolve();
                }
                else {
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
async function main() {
    console.log(`[morning-greeter] Starting v2 at ${new Date().toISOString()}`);
    const config = loadConfig();
    const motivationMsg = (0, messages_1.pickRandomMessage)();
    const weatherInfo = await (0, weather_1.getMorningWeather)();
    const newsInfo = await (0, news_1.getLatestNews)();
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
