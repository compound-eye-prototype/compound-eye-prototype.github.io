// Existing research-control regressions run with the B layout's advanced panel open.
// New visitor defaults and collapsed-panel behavior are tested independently in browser-v70.cjs.
module.exports=async function researchUI(page){
 await page.waitForFunction(()=>(!window.__UsabilityV70||window.__UsabilityV70.ready)&&(!window.__Workspace71||window.__Workspace71.ready)&&(!window.__Comparison72||window.__Comparison72.ready)&&window.__DynamicsUI74?.ready,{timeout:45000});
 await page.evaluate(()=>{window.__Comparison72?.show('events');if(window.__UsabilityV70){window.__UsabilityV70.showAdvanced(true);document.querySelector('#tl62Panel').open=true;document.querySelector('#ux70CloseGuide').click();}});
};
