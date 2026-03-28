/**
 * Smoke test: mở localhost, đăng nhập demo, duyệt các trang, chụp ảnh, báo console lỗi.
 * Chạy khi dev server đã bật: node scripts/smoke-ui.mjs
 */
import { chromium } from "playwright";
import fs from "fs";
import path from "path";

const base = process.env.SMOKE_BASE_URL ?? "http://localhost:5173";
const outDir = path.join(process.cwd(), ".smoke-screenshots");

function isBadLog(l) {
  if (l.type === "error" || l.type === "pageerror") return true;
  if (l.type === "warning") return true;
  if (l.type === "log" && /\[api\]/i.test(l.text)) return true;
  return false;
}

async function capturePage(page, name, relativeUrl) {
  await page.goto(`${base}${relativeUrl}`, { waitUntil: "domcontentloaded", timeout: 25_000 });
  await page.waitForLoadState("networkidle", { timeout: 15_000 }).catch(() => {});
  await page.waitForTimeout(400);
  const safe = name.replace(/[^a-z0-9_-]/gi, "_");
  await page.screenshot({ path: path.join(outDir, `${safe}.png`), fullPage: true });
}

async function main() {
  fs.mkdirSync(outDir, { recursive: true });

  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  const logs = [];

  page.on("console", (msg) => {
    logs.push({ type: msg.type(), text: msg.text() });
  });
  page.on("pageerror", (err) => {
    logs.push({ type: "pageerror", text: err.message, stack: err.stack });
  });

  try {
    await page.goto(`${base}/login`, { waitUntil: "domcontentloaded", timeout: 20_000 });
    await page.evaluate(() => localStorage.removeItem("todoist-ui-store"));
    await page.goto(`${base}/login`, { waitUntil: "domcontentloaded", timeout: 20_000 });
    await page.getByRole("button", { name: /Vào ứng dụng|Enter app/i }).click();
    await page.waitForURL(`${base}/`, { timeout: 15_000 });

    await capturePage(page, "01-today", "/");
    await capturePage(page, "02-upcoming", "/upcoming");
    await capturePage(page, "03-overdue", "/overdue");
    await capturePage(page, "04-search", "/search");
    await capturePage(page, "05-search-query", "/search?q=slide");
    await capturePage(page, "06-settings", "/settings");
    await capturePage(page, "07-project-work", "/project/cong-viec");

    await capturePage(page, "08-login-again", "/login");
    await capturePage(page, "09-register", "/register");

    // Mobile: menu sheet
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${base}/`, { waitUntil: "domcontentloaded", timeout: 20_000 });
    await page.getByRole("button", { name: /Mở menu|Open menu/i }).click();
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(outDir, "10-mobile-menu-open.png"), fullPage: true });
  } catch (e) {
    console.error("Smoke navigation failed:", e.message);
    await page.screenshot({ path: path.join(outDir, "_failure.png"), fullPage: true }).catch(() => {});
    await browser.close();
    process.exit(1);
  }

  const bad = logs.filter(isBadLog);
  console.log("\n--- Console (errors / warnings / [api]) ---\n");
  if (bad.length === 0) {
    console.log("(none)");
  } else {
    for (const l of bad) console.log(`[${l.type}] ${l.text}`);
  }
  console.log(`\nScreenshots: ${outDir}\n`);

  await browser.close();
  if (bad.some((l) => l.type === "error" || l.type === "pageerror")) {
    process.exit(1);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
