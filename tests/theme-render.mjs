import {createRequire} from "node:module";
import assert from "node:assert/strict";
const {chromium}=createRequire(import.meta.url)(process.env.PW_CORE || "playwright-core");
const browser=await chromium.launch();
try {
  const page=await browser.newPage();
  await page.setContent(`<div id="TopBanner"><div class="titledown"></div></div>
    <div id="AiMesh_Topology" class="aimesh_tab_content"></div>
    <div id="FormTitle" class="GB_background_rt"><div class="function_name"></div>
    <div class="btn"></div><div class="GameBoost_mobileGame_icon"></div><div class="FormTitle_gb"><div class="gB_title_right"></div><div style="background-image:url(GameBoost_mobileGame.svg)"></div></div><div class="qr_code"></div></div>
    <div id="NM_table_div"><div id="background_div"></div></div>
    <iframe srcdoc="<body class='statusbody'><div class='main-block'><div class='tab-block tab-click'></div></div>"></iframe>`);
  const panel=page.frames()[1];
  for(const frame of [page,panel]) await frame.addStyleTag({path:"extension/rog-theme.css"});
  await page.evaluate(()=>{
    document.querySelector(".function_name").style.color="#00FCFF";
    document.querySelector("#AiMesh_Topology").innerHTML=`<div class="node_btn_control"><div></div></div>
      <div class="card_block_bg"><div class="category_bg clicked"></div>
      <div class="client_tab_bg"><div class="clicked"></div></div></div>`;
  });
  for(const box of [false,true]) {
    if(box) for(const frame of [page,panel]) await frame.addStyleTag({path:"extension/box.css"});
    const style=(sel,prop,frame=page)=>frame.locator(sel).evaluate((el,key)=>getComputedStyle(el)[key],prop);
    const red=box?"175, 0, 45":"179, 11, 44";
    for(const selector of [".category_bg",".node_btn_control > div",".client_tab_bg .clicked",".btn"])
      assert.ok((await style(selector,"backgroundImage")).includes(red),selector);
    assert.ok((await style(".tab-click","backgroundImage",panel)).includes(red));
    assert.equal(await style(".function_name","color"),box?"rgb(255, 130, 156)":"rgb(255, 114, 137)");
    assert.equal(await style(".gB_title_right","color"),await style(".function_name","color"));
    assert.notEqual(await style(".FormTitle_gb [style]","filter"),"none");
    assert.equal(await style(".qr_code","filter"),"none");
    assert.notEqual(await style(".GameBoost_mobileGame_icon","filter"),"none");
    assert.ok((await style("#background_div","backgroundImage")).startsWith(box?"url(":"linear-gradient"));
    assert.notEqual(await style(".titledown","backgroundImage"),"none");
    console.log(box?"GS7 passed":"GT-BE98 passed");
  }
} finally { await browser.close(); }
