// 책 관리 창 위의 삭제 확인 창 · 문장 찍기 창이 눈에 보이는 맨 위인가 (768~ 는 가운데 창) — node … <크기>
const { kit, chromium } = require("./record-names-r2-fix3-lib.cjs");
const k = kit(process.argv[2]||"tablet-landscape");
(async()=>{const b=await chromium.launch();
const t=(p,i)=>p.locator(`[data-testid="${i}"]:visible`).first();
const W='[data-testid="book-manage-sheet"]:not(.manage--panel)';
for (const [name,url,open] of [["search","/search?state=results",async p=>k.press(p.locator('.shell .book-card').first())],["register","/register?state=already-registered",async p=>{}],["route","/memo-list?state=default",async p=>k.press(t(p,"memo-list-title-row"))]]){
 const {page:p,context}=await k.ctx(b,url);
 try{
 await open(p); await k.wait(p,1200);
 if(!(await p.locator(W+":visible").count())) await k.press(t(p,"open-book-manage"));
 await k.wait(p,1000);
 const r={name, sheet:await p.locator(W+":visible").count()};
 if(await t(p,"delete-button").count()){ await k.press(t(p,"delete-button")); await k.wait(p,900); r.dialog=await k.probe(p,'[data-testid="delete-dialog"]'); await k.shot(p,"layer-"+name+"-delete"); await p.keyboard.press("Escape"); await k.wait(p,900);}
 const row=p.locator(W+' [data-testid^="memo-row"]:visible, '+W+' [data-testid="past-memo-row"]:visible').first();
 if(await row.count()){ await k.press(row); await k.wait(p,1300);
   const F=W+' [data-testid="memo-flow"] ';
   if(await p.locator(F+'[data-testid="memo-write-button"]:visible').count()) { await k.press(p.locator(F+'[data-testid="memo-write-button"]').first()); await k.wait(p,800);}
   const kq=p.locator(F+'[data-testid="memo-kind-quote"]:visible').first(); if(await kq.count()){await k.press(kq);await k.wait(p,500); r.photo=await k.press(p.locator(F+'[data-testid="quote-photo-button"]').first()); await k.wait(p,1300); r.qwl=await k.probe(p,'[data-testid="quote-capture-back"]'); r.qwlPress=await k.shot(p,"layer-"+name+"-camera"); r.qwlPress=await k.press(t(p,"quote-capture-back")); }
 }
 k.out.cases[name]=r; console.log(JSON.stringify(r));
 }catch(e){k.out.errors.push(name+" · "+e.message.split("\n")[0])}
 await context.close();}
await b.close(); k.save("layer");})();
