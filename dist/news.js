"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getLatestNews = getLatestNews;
const rss_parser_1 = __importDefault(require("rss-parser"));
const parser = new rss_parser_1.default();
/**
 * Fetches the latest 3 items from Portfolio.hu RSS.
 */
async function getLatestNews(feedUrl = "https://www.portfolio.hu/rss/gazdasag.xml") {
    try {
        const feed = await parser.parseURL(feedUrl);
        const items = feed.items.slice(0, 3).map((item) => {
            return `📰 <a href="${item.link}">${item.title}</a>`;
        });
        return `🗞️ <b>Legfrissebb hírek:</b>\n${items.join("\n")}`;
    }
    catch (err) {
        console.error("[morning-greeter] News fetch failed:", err);
        return "🗞️ <b>Hírek:</b> Nem sikerült lekérni a friss híreket.";
    }
}
