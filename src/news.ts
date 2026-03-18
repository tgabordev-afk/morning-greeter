import Parser from "rss-parser";

const parser = new Parser();

export interface NewsItem {
  title: string;
  link: string;
  pubDate: string;
}

/**
 * Fetches the latest 3 items from Portfolio.hu RSS.
 */
export async function getLatestNews(feedUrl: string = "https://www.portfolio.hu/rss/gazdasag.xml"): Promise<string> {
  try {
    const feed = await parser.parseURL(feedUrl);
    const items = feed.items.slice(0, 3).map((item) => {
      return `📰 <a href="${item.link}">${item.title}</a>`;
    });

    return `🗞️ <b>Legfrissebb hírek:</b>\n${items.join("\n")}`;
  } catch (err) {
    console.error("[morning-greeter] News fetch failed:", err);
    return "🗞️ <b>Hírek:</b> Nem sikerült lekérni a friss híreket.";
  }
}
