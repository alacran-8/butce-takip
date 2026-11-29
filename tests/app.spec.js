const { test, expect } = require("@playwright/test");

const MONTH = "2026-03";

async function open(page, query = "") {
  await page.goto(`/?month=${MONTH}${query}`);
  await page.evaluate(() => localStorage.clear());
  await page.goto(`/?month=${MONTH}${query}`);
}

async function addTx(page, { type = "expense", title, amount }) {
  await page.locator(`input[name="type"][value="${type}"]`).check({ force: true });
  await page.fill("#txTitle", title);
  await page.fill("#txAmount", String(amount));
  await page.fill("#txDate", `${MONTH}-10`);
  await page.click("#submitTxBtn");
}

test("başlangıçta boş durum görünür", async ({ page }) => {
  await open(page);
  await expect(page.locator("#emptyFirstRun")).toBeVisible();
});

test("gelir ve gider eklenince bakiye hesaplanır", async ({ page }) => {
  await open(page);
  await addTx(page, { type: "income", title: "Maaş", amount: 10000 });
  await addTx(page, { title: "Market", amount: 2500 });
  await expect(page.locator("#netBalance")).toContainText("7.500");
  await expect(page.locator("#transactionList .tx-item")).toHaveCount(2);
});

test("boş form alan hatası gösterir ve kayıt eklemez", async ({ page }) => {
  await open(page);
  await page.click("#submitTxBtn");
  await expect(page.locator("#txTitleError")).not.toBeEmpty();
  await expect(page.locator("#txAmountError")).not.toBeEmpty();
  await expect(page.locator("#transactionList .tx-item")).toHaveCount(0);
});

test("silme geri alınabilir", async ({ page }) => {
  await open(page);
  await addTx(page, { title: "Kahve", amount: 120 });
  await page.getByRole("button", { name: "Kahve işlemini sil" }).click();
  await expect(page.locator("#transactionList .tx-item")).toHaveCount(0);
  await page.click("#toastUndoBtn");
  await expect(page.locator("#transactionList .tx-item")).toHaveCount(1);
});

test("düzenleme kaydı günceller", async ({ page }) => {
  await open(page);
  await addTx(page, { title: "Taksi", amount: 100 });
  await page.getByRole("button", { name: "Taksi işlemini düzenle" }).click();
  await page.fill("#txAmount", "250");
  await page.click("#submitTxBtn");
  await expect(page.locator("#transactionList")).toContainText("250");
});

test("veriler yenilemeden sonra korunur", async ({ page }) => {
  await open(page);
  await addTx(page, { title: "Kira", amount: 9000 });
  await page.reload();
  await expect(page.locator("#transactionList .tx-item")).toHaveCount(1);
});

test("arama filtresi listeyi daraltır", async ({ page }) => {
  await open(page);
  await addTx(page, { title: "Market alışverişi", amount: 300 });
  await addTx(page, { title: "Sinema", amount: 200 });
  await page.fill("#searchInput", "sinema");
  await expect(page.locator("#transactionList .tx-item")).toHaveCount(1);
});

test("tema değişimi kalıcıdır", async ({ page }) => {
  await open(page);
  await page.click("#themeToggleBtn");
  const theme = await page.locator("html").getAttribute("data-theme");
  await page.reload();
  expect(await page.locator("html").getAttribute("data-theme")).toBe(theme);
});

test("örnek veri yüklenir", async ({ page }) => {
  await open(page);
  await page.click("#emptyDemoBtn");
  await expect(page.locator("#transactionList .tx-item")).toHaveCount(8);
  await expect(page.locator("#netBalance")).toContainText("21.450");
});

test("sayfa yatayda taşmaz", async ({ page }) => {
  await open(page);
  await page.click("#emptyDemoBtn");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test("dokunma hedefleri en az 44px", async ({ page }) => {
  await open(page);
  await page.click("#emptyDemoBtn");
  const small = await page.evaluate(() =>
    [...document.querySelectorAll("button:not([hidden]), input:not([type=radio]), select")]
      .filter((el) => el.offsetParent !== null)
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.height < 43.5 || (r.width < 43.5 && r.height < 43.5)).length
  );
  expect(small).toBe(0);
});

test("yedek indirilip geri yüklenebilir", async ({ page }) => {
  await open(page);
  await addTx(page, { title: "Yedek testi", amount: 500 });
  const [download] = await Promise.all([page.waitForEvent("download"), page.click("#backupBtn")]);
  const file = await download.path();
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.locator("#transactionList .tx-item")).toHaveCount(0);
  await page.setInputFiles("#restoreInput", file);
  await expect(page.locator("#transactionList .tx-item")).toHaveCount(1);
  await expect(page.locator("#toastMessage")).toContainText("1 işlem yüklendi");
});

test("geçersiz yedek dosyası reddedilir", async ({ page }) => {
  await open(page);
  await page.setInputFiles("#restoreInput", {
    name: "bozuk.json",
    mimeType: "application/json",
    buffer: Buffer.from('{"foo": 1}'),
  });
  await expect(page.locator("#toastMessage")).toContainText("yedeği değil");
  await expect(page.locator("#transactionList .tx-item")).toHaveCount(0);
});

test("aynı yedek iki kez yüklenince kayıt çoğalmaz", async ({ page }) => {
  await open(page);
  await addTx(page, { title: "Tek kayıt", amount: 50 });
  const [download] = await Promise.all([page.waitForEvent("download"), page.click("#backupBtn")]);
  const file = await download.path();
  await page.setInputFiles("#restoreInput", file);
  await expect(page.locator("#transactionList .tx-item")).toHaveCount(1);
});

test("PWA manifesti geçerli", async ({ page, request }) => {
  const res = await request.get("/manifest.webmanifest");
  const manifest = JSON.parse(await res.text());
  expect(manifest.display).toBe("standalone");
  for (const icon of manifest.icons) {
    expect((await request.get(`/${icon.src}`)).ok()).toBeTruthy();
  }
});
