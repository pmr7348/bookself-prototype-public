const L = require("./lib");
(async () => {
  const browser = await L.chromium.launch({ args: ["--use-fake-device-for-media-stream"] });
  const { page } = await L.open(browser, "mobile", "/search?state=default");
  console.log(JSON.stringify(await L.api(page)));
  await L.tid(page, "search-input").fill("979119421");
  await L.wait(page, 1200);
  console.log("owned tab", await L.text(page, "search-tab-owned"), "|", await L.text(page, "search-tab-not-owned"));
  const cards = await page.locator(".search__list li").allInnerTexts();
  console.log(cards.map(c=>c.replace(/\s+/g," ")).join("\n"));
  console.log(JSON.stringify(await L.booksUI(page)));
  console.log(JSON.stringify(await L.myUI(page)));
  console.log(JSON.stringify(await L.historyUI(page)));
  console.log(page._errors);
  await browser.close();
})();
