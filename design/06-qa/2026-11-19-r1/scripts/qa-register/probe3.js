const L = require("./lib");
(async () => {
  const browser = await L.chromium.launch({ args: ["--use-fake-device-for-media-stream"] });
  for (const vp of ["mobile","tablet-landscape"]) {
  const { page } = await L.open(browser, vp, "/register?state=queue");
  await L.tid(page, "bulk-entry").click(); await L.wait(page, 800);
  const cnt = async()=> (await page.locator(".reg__bulkbar").innerText()).replace(/\s+/g," ");
  const b = await L.tid(page,"bulk-checkbox").nth(0).boundingBox();
  await page.mouse.click(b.x+b.width/2, b.y+b.height/2); await L.wait(page,400);
  const a1 = await cnt();
  {const bb=await page.locator(".reg__list li").nth(1).boundingBox(); await page.mouse.click(bb.x+bb.width/2, bb.y+bb.height/2);} await L.wait(page,400);
  const a2 = await cnt();
  await page.keyboard.press("Tab");
  // keyboard: focus checkbox input and press space
  await L.tid(page,"bulk-checkbox").nth(2).locator("input").focus(); await page.keyboard.press("Space"); await L.wait(page,400);
  const a3 = await cnt();
  console.log(vp, "tapCheckbox:",a1,"| tapRowTitle:",a2,"| keyboard 3rd:",a3);
  if(vp==="mobile") await L.shot(page,"QR-15","checkbox-tap");
  await page.context().close();
  }
  await browser.close();
})();
