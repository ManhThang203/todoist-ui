import { chromium } from "playwright";

const base = "http://localhost:5173";

async function main() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const logs = [];

  page.on("console", (msg) => {
    logs.push({ type: msg.type(), text: msg.text(), location: msg.location() });
  });
  page.on("pageerror", (err) => {
    logs.push({ type: "pageerror", text: err.message, stack: err.stack });
  });

  try {
    await page.goto(`${base}/login`, { waitUntil: "networkidle", timeout: 20000 });
    await page.getByRole("button", { name: /Vào ứng dụng|Đăng nhập/i }).click();
    await page.waitForURL("http://localhost:5173/", { timeout: 15000 });
    await page.waitForTimeout(1500);
  } catch (e) {
    console.error("Navigation/login failed:", e.message);
    await browser.close();
    process.exit(1);
  }

  console.log("\n--- Console messages (after login → /) ---\n");
  for (const l of logs) {
    console.log(`[${l.type}] ${l.text}`);
  }

  const bad = logs.filter(
    (l) =>
      l.type === "error" ||
      l.type === "warning" ||
      l.type === "pageerror" ||
      (l.type === "log" && /warning/i.test(l.text))
  );

  console.log("\n--- Filtered errors/warnings ---\n");
  if (bad.length === 0) {
    console.log("(none)");
  } else {
    for (const l of bad) console.log(`[${l.type}] ${l.text}`);
  }

  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
