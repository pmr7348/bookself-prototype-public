const L = require("./lib");
(async () => {
  const browser = await L.chromium.launch({ args: ["--use-fake-device-for-media-stream"] });
  for (const vp of ["mobile","tablet-landscape"]) {
  const { page } = await L.open(browser, vp, "/register?state=default");
  await L.isbn(page, "97911942100009");
  await L.tid(page, "open-book-manage").click(); await L.wait(page,600);
  await L.tid(page, "book-manage-sheet").getByText("읽음", { exact: true }).click(); await L.wait(page,200);
  await L.tid(page, "sheet-x").click(); await L.wait(page,1000);
  const a1=(await L.api(page)).library.find(x=>x.startsWith("97911942100009"));
  await L.tid(page, "open-book-manage").click(); await L.wait(page,600);
  await L.tid(page, "book-manage-sheet").getByText("eBook", { exact: true }).click(); await L.wait(page,200);
  await L.tid(page, "sheet-x").click(); await L.wait(page,1000);
  const lib=await page.evaluate(async()=>(await (await fetch('/api/books')).json()).books.find(b=>b.id==="97911942100009"));
  console.log(vp, "after1:",a1,"after2:",lib.ownership,lib.status,lib.format);
  if(vp==="mobile") await L.shot(page,"QR-12","overwrite");
  await page.context().close();
  }
  await browser.close();
})();
