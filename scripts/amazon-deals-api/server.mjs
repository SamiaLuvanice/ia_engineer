import http from "node:http";
import { chromium } from "playwright";

const PORT = Number(process.env.PORT || 3456);
const DEALS_URL = process.env.DEALS_URL || "https://www.amazon.com.br/deals";
const CACHE_MS = Number(process.env.CACHE_MS || 60_000);

let cache = { at: 0, payload: null };
let inFlight = null;

function json(res, status, body) {
  const data = JSON.stringify(body, null, 2);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Cache-Control": "no-store",
  });
  res.end(data);
}

async function scrapeDeals() {
  const browser = await chromium.launch({
    headless: true,
    args: ["--disable-blink-features=AutomationControlled"],
  });

  try {
    const context = await browser.newContext({
      locale: "pt-BR",
      userAgent:
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      viewport: { width: 1400, height: 900 },
      extraHTTPHeaders: {
        "Accept-Language": "pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7",
      },
    });

    const page = await context.newPage();
    await page.goto(DEALS_URL, { waitUntil: "domcontentloaded", timeout: 60_000 });

    // Wait for client-rendered deal cards
    await page.waitForSelector(
      "[data-asin], [class*='ProductCard-module__card'], a[href*='/dp/']",
      { timeout: 45_000 },
    );
    await page.waitForTimeout(2500);

    // Scroll a bit to encourage lazy content
    await page.evaluate(async () => {
      for (let i = 0; i < 4; i++) {
        window.scrollBy(0, 900);
        await new Promise((r) => setTimeout(r, 400));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(1000);

    const deals = await page.evaluate(() => {
      const cards = [
        ...document.querySelectorAll(
          "[data-asin][class*='ProductCard'], [class*='ProductCard-module__card'][data-asin], [data-asin]",
        ),
      ];

      const seen = new Set();
      const out = [];

      for (const card of cards) {
        const asin = (card.getAttribute("data-asin") || "").trim();
        if (!asin || seen.has(asin)) continue;

        const link =
          card.querySelector("a[href*='/dp/']") ||
          card.closest("a[href*='/dp/']") ||
          card.querySelector("a[href*='/gp/']");
        const href = link?.href || "";
        if (!href) continue;

        const priceEl =
          card.querySelector(".a-price .a-offscreen") ||
          card.querySelector(".a-price-whole");
        let price = (priceEl?.textContent || "").replace(/\s+/g, " ").trim();
        if (price.startsWith("Preço da Oferta:")) {
          price = price.replace(/^Preço da Oferta:\s*/i, "").trim();
        }

        const titleEl =
          card.querySelector("[class*='ProductCard-module__title']") ||
          card.querySelector("h2, h3") ||
          link;
        let name = (titleEl?.innerText || titleEl?.textContent || "")
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean)
          .find((s) => s.length > 8 && !/^oferta/i.test(s) && !/%/.test(s) && !/^R\$/.test(s)) || "";

        // Fallback: derive from URL slug
        if (!name && href.includes("/dp/")) {
          try {
            const slug = new URL(href).pathname.split("/dp/")[0].split("/").filter(Boolean).pop();
            name = decodeURIComponent(slug || "").replace(/-/g, " ");
          } catch {
            name = asin;
          }
        }

        const img =
          card.querySelector("img[src*='media-amazon'], img[src*='m.media-amazon'], img")?.src ||
          "";

        if (!name && !price) continue;
        seen.add(asin);
        out.push({
          asin,
          name: name || asin,
          price: price || null,
          url: href.split("?")[0],
          image: img || null,
        });
      }

      return out;
    });

    return {
      source: DEALS_URL,
      scrapedAt: new Date().toISOString(),
      count: deals.length,
      deals,
    };
  } finally {
    await browser.close();
  }
}

async function getDeals(force = false) {
  const fresh = Date.now() - cache.at < CACHE_MS;
  if (!force && cache.payload && fresh) return cache.payload;

  if (inFlight) return inFlight;

  inFlight = scrapeDeals()
    .then((payload) => {
      cache = { at: Date.now(), payload };
      return payload;
    })
    .finally(() => {
      inFlight = null;
    });

  return inFlight;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);

  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    });
    return res.end();
  }

  if (url.pathname === "/health") {
    return json(res, 200, { ok: true });
  }

  if (url.pathname === "/amazon-deals" || url.pathname === "/deals") {
    try {
      const force = url.searchParams.get("force") === "1";
      const payload = await getDeals(force);
      return json(res, 200, payload);
    } catch (err) {
      console.error("scrape_failed", err);
      return json(res, 502, {
        error: "scrape_failed",
        message: String(err?.message || err),
      });
    }
  }

  return json(res, 404, {
    error: "not_found",
    endpoints: ["/health", "/amazon-deals", "/deals"],
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`amazon-deals-api listening on http://0.0.0.0:${PORT}`);
  console.log(`deals: http://127.0.0.1:${PORT}/amazon-deals`);
});
