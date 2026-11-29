const { chromium } = require("@playwright/test");
const { spawn } = require("child_process");
const path = require("path");

const out = path.resolve(__dirname, "..", "docs");
const MONTH = "2026-03";

(async () => {
  const server = spawn("node", [path.join(__dirname, "serve.js")], { stdio: "ignore" });
  await new Promise((r) => setTimeout(r, 800));
  const browser = await chromium.launch();
  const shots = [
    { name: "acik-masaustu", theme: "light", viewport: { width: 1280, height: 900 } },
    { name: "koyu-masaustu", theme: "dark", viewport: { width: 1280, height: 900 } },
    { name: "mobil", theme: "light", viewport: { width: 390, height: 844 }, mobile: true },
  ];
  for (const s of shots) {
    const ctx = await browser.newContext({ viewport: s.viewport, deviceScaleFactor: 2, isMobile: !!s.mobile, hasTouch: !!s.mobile });
    const page = await ctx.newPage();
    await page.goto(`http://127.0.0.1:4173/?month=${MONTH}`);
    await page.evaluate((t) => localStorage.setItem("butce_takip_theme_v1", t), s.theme);
    await page.reload();
    await page.click("#emptyDemoBtn");
    await page.waitForTimeout(300);
    await page.evaluate(() => document.getElementById("toast").hidden = true);
    await page.screenshot({ path: path.join(out, `${s.name}.png`), fullPage: !!s.mobile });
    await ctx.close();
  }
  await browser.close();
  server.kill();
})();
