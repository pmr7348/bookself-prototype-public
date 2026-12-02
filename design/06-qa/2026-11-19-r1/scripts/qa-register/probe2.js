const L = require("./lib");
(async () => {
  const browser = await L.chromium.launch({ args: ["--use-fake-device-for-media-stream"] });
  const { page } = await L.open(browser, "mobile", "/register?state=queue");
  await L.tid(page, "bulk-entry").click(); await L.wait(page, 800);
  const r = await page.evaluate(()=>[...document.querySelectorAll('[data-testid="bulk-checkbox"]')].map(x=>{const b=x.getBoundingClientRect();const el=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);return [Math.round(b.x),Math.round(b.y),Math.round(b.width),Math.round(b.height), el?.className?.baseVal??el?.className]}));
  console.log(JSON.stringify(r));
  await L.tid(page,"bulk-checkbox").nth(0).click({timeout:3000}).catch(e=>console.log(String(e).split("\n").filter(l=>l.includes("intercept")).slice(0,2).join("|")));
  await browser.close();
})();
