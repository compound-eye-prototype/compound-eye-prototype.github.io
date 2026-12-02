/* v71: keep the viewer and a compact settings/timeline sidebar in one desktop viewport. */
const workspace71={ready:false};
function workspace71Desktop(){return innerWidth>=900&&!state.vr&&!state.compactLayout;}
function workspace71Install(){
 if(workspace71.ready)return;
 if(!window.__UsabilityV70?.ready){setTimeout(workspace71Install,40);return;}
 const $=id=>document.getElementById(id),workspace=$('viewerWorkspace'),root=$('ux70Root'),advanced=$('ux70Advanced');
 document.body.classList.add('ux71-layout');
 const viewer=document.createElement('div');viewer.id='ux71ViewerColumn';viewer.append($('screen'),$('ux70Legend'),$('ux70Transport'));
 const sidebar=document.createElement('aside');sidebar.id='ux71Sidebar';sidebar.setAttribute('aria-label','設定と運動タイムライン');
 const controls=document.createElement('div');controls.id='ux71Controls';controls.setAttribute('aria-label','コンパクトな設定');
 for(const id of ['ux70Panelobserve','ux70Paneldifference','ux70Panelmotions','ux70Guide'])controls.append($(id));
 controls.append(advanced);sidebar.append(controls,$('liveDynamicsDock'));workspace.prepend(viewer,sidebar);
 const content=$('ux70AdvancedContent');
 const playback=document.createElement('section');playback.id='ux71AdvancedPlayback';playback.innerHTML='<h3>比較の再生同期</h3>';playback.append($('tl66PlaybackControls'),$('tl64Readout'),$('tl64Status'));content.prepend(playback);$('liveDynamicsDock').querySelector('.v66DockFoot')?.remove();
 if($('tl66WaveDock'))content.append($('tl66WaveDock'));
 if($('supplementDetails'))content.append($('supplementDetails'));
 $('ux70OpenAdvanced').onclick=()=>{window.__UsabilityV70.showAdvanced(!advanced.open);if(advanced.open)$('ux70CloseGuide').click();controls.scrollTop=0;};
 for(const id of ['ux70observe','ux70difference','ux70motions','ux70Help'])$(id).addEventListener('click',()=>{window.__UsabilityV70.showAdvanced(false);controls.scrollTop=0;});
 advanced.addEventListener('toggle',()=>{controls.scrollTop=0;requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));});
 // This grip measures the visible panel, so shrinking still works when the window is short.
 const grip=$('tl66HeightGrip');let drag=null;
 const availableHeight=()=>{const main=document.querySelector('.main'),children=[...main.children].filter(e=>e!==workspace&&getComputedStyle(e).display!=='none');return Math.max(240,main.clientHeight-children.reduce((n,e)=>n+e.getBoundingClientRect().height,0)-parseFloat(getComputedStyle(main).gap||0)*children.length);};
 grip.addEventListener('pointerdown',e=>{if(!workspace71Desktop())return;e.stopImmediatePropagation();drag={y:e.clientY,height:workspace.getBoundingClientRect().height};grip.setPointerCapture(e.pointerId);e.preventDefault();},true);
 grip.addEventListener('pointermove',e=>{if(!drag)return;e.stopImmediatePropagation();const h=Math.max(260,Math.min(availableHeight(),drag.height+e.clientY-drag.y));workspace.style.flex='0 0 '+h+'px';workspace.style.setProperty('--v66ViewerHeight',h+'px');},true);
 const finish=e=>{if(!drag)return;e.stopImmediatePropagation();drag=null;try{localStorage.setItem('compoundeye.v66.viewerHeight',workspace.getBoundingClientRect().height);}catch(_){}};
 grip.addEventListener('pointerup',finish,true);grip.addEventListener('pointercancel',finish,true);
 window.addEventListener('resize',()=>{if(!workspace71Desktop()){workspace.style.flex='';return;}if(workspace.style.flexBasis.endsWith('px'))workspace.style.flexBasis=Math.min(parseFloat(workspace.style.flexBasis),availableHeight())+'px';});
 const style=document.createElement('style');style.id='workspace71Styles';style.textContent=`
 body.ux71-layout:not(.vr):not(.compact-layout){overflow:hidden}
 body.ux71-layout:not(.vr):not(.compact-layout) .app{height:100dvh;max-width:1600px;padding:7px 12px;display:flex;flex-direction:column;overflow:hidden}
 body.ux71-layout:not(.vr):not(.compact-layout) .app>header{flex:0 0 auto;min-height:30px;margin:0 0 5px;gap:5px}
 body.ux71-layout:not(.vr):not(.compact-layout) h1{font-size:17px}
 body.ux71-layout:not(.vr):not(.compact-layout) .main{display:flex!important;flex-direction:column;flex:1 1 auto;min-height:0;gap:5px}
 body.ux71-layout #ux70Root{gap:4px;flex:0 0 auto}
 body.ux71-layout #ux70Primary{grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}
 body.ux71-layout #ux70Primary button{min-height:34px;padding:6px 9px;font-size:12px;gap:4px}
 body.ux71-layout #ux70Primary button span{font-size:10px}
 body.ux71-layout #ux70Utility button{font-size:10px;padding:5px 8px;min-height:27px}
 body.ux71-layout #ux70PairStrip{padding:4px 7px;font-size:10px;gap:5px;min-height:23px;line-height:1.3}
 body.ux71-layout #ux70Root #ux70Status{margin:0!important;font-size:10px;line-height:12px;min-height:0;max-height:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 body.ux71-layout:not(.vr):not(.compact-layout) #viewerWorkspace{display:grid!important;grid-template-columns:minmax(0,1fr) 6px minmax(290px,min(40vw,var(--v66TimelineWidth,330px)))!important;grid-template-rows:minmax(0,1fr) 5px!important;gap:5px!important;align-items:stretch!important;flex:1 1 auto;min-height:0!important;max-height:760px;width:100%!important}
 body.ux71-layout #ux71ViewerColumn{grid-column:1;grid-row:1;display:flex;flex-direction:column;min-width:0;min-height:0;gap:4px}
 body.ux71-layout:not(.vr):not(.compact-layout) #ux71ViewerColumn>#screen{width:100%!important;flex:1 1 auto;height:100%!important;min-height:0!important;max-height:none!important;resize:none!important;border-radius:10px}
 body.ux71-layout #ux71Sidebar{grid-column:3;grid-row:1;display:flex;flex-direction:column;gap:5px;min-width:0;min-height:0;overflow:hidden}
 body.ux71-layout #ux71Controls{flex:0 1 auto;min-height:0;max-height:min(210px,calc(100% - 258px));overflow:auto;scrollbar-width:thin;overscroll-behavior:contain}
 body.ux71-layout #ux71Controls>.ux70-panel{padding:7px 8px;border-radius:8px;margin:0;font-size:11px}
 body.ux71-layout #ux71Controls p{font-size:10px;line-height:1.4;margin:4px 0}
 body.ux71-layout #ux71Controls button,body.ux71-layout #ux71Controls select{font-size:10px;padding:4px 6px;min-height:25px;line-height:1.3}
 body.ux71-layout #ux71Controls strong,body.ux71-layout #ux71Controls label{font-size:11px}
 body.ux71-layout #ux71Controls h2,body.ux71-layout #ux71Controls h3{font-size:11px;margin:0 0 4px}
 body.ux71-layout #ux71Controls .ux70-row{gap:4px}
 body.ux71-layout #ux70EyeButtons{gap:3px}body.ux71-layout #ux70EyeButtons button{min-width:25px;padding:4px 6px}
 body.ux71-layout #ux70EyeValue{font-size:14px;margin:0 3px}
 body.ux71-layout #ux70Panelobserve .ux70-row>.ux70-note{display:none}
 body.ux71-layout #ux70Paneldifference .ux70-row>strong{display:none}
 body.ux71-layout #ux70Paneldifference .ux70-note{font-size:10px}
 body.ux71-layout #ux70Targets{gap:4px}
 body.ux71-layout #ux70Targets button{padding:5px 6px;font-size:10px}
 body.ux71-layout #ux70Panelmotions>h2{display:none}
 body.ux71-layout .ux70-motion-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}
 body.ux71-layout .ux70-motion-grid>div{padding:5px}
 body.ux71-layout .ux70-motion-grid label{gap:3px;margin:3px 0;font-size:10px!important}
 body.ux71-layout .ux70-motion-grid select{width:74%;padding:3px!important;font-size:10px!important;min-height:23px!important}
 body.ux71-layout .ux70-motion-grid .ux70-note{font-size:9px;line-height:1.35;max-height:36px;overflow:auto}
 body.ux71-layout #ux70Panelmotions>.ux70-row{margin-top:5px;gap:4px}
 body.ux71-layout #ux70Panelmotions>.ux70-row>.ux70-note{display:none}
 body.ux71-layout #ux70Panelmotions>.ux70-row label{font-size:10px}
 body.ux71-layout #ux70Variant{max-width:120px}
 body.ux71-layout #ux70Guide .ux70-guide-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}
 body.ux71-layout #ux70Guide .ux70-guide-grid>div{border:0;padding:0;display:flex;align-items:stretch;gap:3px}
 body.ux71-layout #ux70Guide .ux70-guide-grid>div p{display:none}
 body.ux71-layout #ux70Guide .ux70-guide-grid strong{display:none}
 body.ux71-layout #ux70Guide button{font-size:10px;padding:4px 5px;min-height:25px}body.ux71-layout #ux70Guide .ux70-guide-grid button{width:100%;min-height:29px}
 body.ux71-layout #ux71Controls:has(#ux70Guide:not([hidden]))>.ux70-panel:not(#ux70Guide),body.ux71-layout #ux71Controls:has(#ux70Advanced[open])>.ux70-panel{display:none!important}
 body.ux71-layout #ux70Advanced:not([open]){display:none}
 body.ux71-layout #ux70Advanced{padding:6px 7px;margin:0;border-radius:8px;min-width:0}
 body.ux71-layout #ux70Advanced>summary{font-size:11px;padding:1px 0}
 body.ux71-layout #ux70Advanced>summary span{display:none}
 body.ux71-layout #ux70AdvancedContent{padding-top:6px;gap:7px;min-width:0}
 body.ux71-layout #ux70AdvancedContent .group,body.ux71-layout #ux70AdvancedContent .slider{gap:4px;margin:3px 0;max-width:100%;min-width:0}
 body.ux71-layout #ux70AdvancedContent .panel{padding:6px!important;margin:0!important;font-size:10px}
 body.ux71-layout #ux71Controls input[type=number],body.ux71-layout #ux71Controls input[type=text],body.ux71-layout #ux71Controls textarea{font-size:10px;min-width:0;max-width:100%;padding:3px}body.ux71-layout #ux70AdvancedContent input[type=range]{min-width:40px;max-width:100%}
 body.ux71-layout #ux70AdvancedContent .grid2,body.ux71-layout #ux70AdvancedContent .grid3,body.ux71-layout #ux70AdvancedContent .v54Form,body.ux71-layout #ux70AdvancedContent .tl62Tools{max-width:100%;min-width:0;gap:4px;flex-wrap:wrap}
 body.ux71-layout #ux70AdvancedContent select{max-width:100%;min-width:0}
 body.ux71-layout #ux70AdvancedContent summary{font-size:11px!important;padding:4px 0!important}
 body.ux71-layout #ux70AdvancedContent .label,body.ux71-layout #ux70AdvancedContent small,body.ux71-layout #ux70AdvancedContent .sublabel{font-size:10px}
 body.ux71-layout #tl66WaveDock{display:flex!important;flex:none!important;height:180px!important;min-height:150px!important;max-height:none!important;width:100%;padding:5px}
 body.ux71-layout #ux71Sidebar>#liveDynamicsDock{display:flex!important;flex:1 1 auto;width:100%!important;height:auto!important;min-height:0!important;max-height:none!important;padding:6px!important;gap:4px!important;overflow:hidden!important;border-radius:8px}
 body.ux71-layout #ux71Sidebar .v66DockHead{font-size:11px;min-height:21px;flex:0 0 auto}
 body.ux71-layout #tl64Play,body.ux71-layout #ux70TimelineToggle{display:none!important}
 body.ux71-layout #ux71Sidebar #tl64PlotWrap{display:block;flex:1 1 auto!important;min-height:0!important;height:auto!important;max-height:none!important;overflow:hidden!important}
 body.ux71-layout #tl64Plot{width:100%;height:100%;min-height:0!important;display:flex;align-items:flex-start}
 body.ux71-layout #tl64Plot svg{width:100%!important;height:100%!important;min-width:0!important;max-height:100%;display:block}
 body.ux71-layout #tl66Legend{font-size:9px;line-height:1.25;gap:3px 8px;flex:0 0 auto}
 body.ux71-layout #tl66Legend .hint{display:none}
 body.ux71-layout #tl64Status{font-size:9px;line-height:12px;min-height:12px;max-height:24px;overflow:hidden}
 body.ux71-layout #tl64Readout{font-size:9px;line-height:12px;min-height:12px}
 body.ux71-layout #tl65CompareNote,body.ux71-layout #liveDynamicsDock>.v64Note{display:none!important}
 body.ux71-layout #ux70Transport{position:static!important;flex:0 0 auto;gap:5px;padding:4px 6px;border-radius:7px;min-height:33px;box-shadow:none;font-size:10px}
 body.ux71-layout #ux70Transport button{font-size:10px;padding:4px 6px;min-height:24px}
 body.ux71-layout #ux70Transport label,body.ux71-layout #ux70Time{font-size:10px}
 body.ux71-layout #ux70Time{min-width:100px}
 body.ux71-layout #ux70Transport select{font-size:10px;padding:3px 5px;min-width:67px}
 body.ux71-layout #ux70Seek{min-width:75px}
 body.ux71-layout #ux70Legend{flex:0 0 auto;font-size:10px;padding:3px 6px;gap:4px;border-radius:6px;line-height:1.35}
 body.ux71-layout #ux70Legend .ux70-note{display:none}
 body.ux71-layout #viewerWorkspace>#tl66WidthGrip{display:block!important;grid-column:2!important;grid-row:1!important;min-height:0}
 body.ux71-layout #viewerWorkspace>#tl66HeightGrip{grid-column:1/-1!important;grid-row:2!important;min-height:5px}
 body.ux71-layout #viewerUpdatedAt{font-size:9px;line-height:11px;margin:0;text-align:right;flex:0 0 auto}
 body.vr #ux71Sidebar,body.vr #tl66WidthGrip,body.vr #tl66HeightGrip,body.compact-layout #ux71Sidebar,body.compact-layout #tl66WidthGrip,body.compact-layout #tl66HeightGrip{display:none!important}
 @media(max-width:899px){
  body.ux71-layout:not(.vr):not(.compact-layout){overflow:auto}
  body.ux71-layout:not(.vr):not(.compact-layout) .app{height:auto;min-height:100dvh;overflow:visible;padding:7px}
  body.ux71-layout h1{font-size:14px!important}body.ux71-layout .app>header{flex-wrap:wrap}
  body.ux71-layout #ux70Primary button{font-size:10px;min-height:37px;padding:5px;flex-direction:column;align-items:flex-start}
  body.ux71-layout #ux70PairStrip{font-size:9px}
  body.ux71-layout:not(.vr):not(.compact-layout) #viewerWorkspace{grid-template-columns:minmax(0,1fr)!important;grid-template-rows:minmax(320px,58dvh) auto 5px!important;max-height:none;gap:6px!important;flex:none!important}
  body.ux71-layout #ux71ViewerColumn{grid-column:1;grid-row:1}
  body.ux71-layout #ux71Sidebar{grid-column:1;grid-row:2;min-height:350px;overflow:visible}
  body.ux71-layout #ux71Controls{max-height:none;overflow:visible}
  body.ux71-layout #ux71Sidebar>#liveDynamicsDock{height:285px!important;flex:0 0 285px}
  body.ux71-layout #viewerWorkspace>#tl66WidthGrip{display:none!important}
  body.ux71-layout #viewerWorkspace>#tl66HeightGrip{grid-column:1!important;grid-row:3!important}
  body.ux71-layout #ux70Seek{order:initial;flex:1 1 80px}body.ux71-layout #ux70Time{order:initial;min-width:90px}
 }
 `;document.head.append(style);workspace71.ready=true;window.dispatchEvent(new Event('resize'));
}
window.__Workspace71={install:workspace71Install,isCompact:workspace71Desktop,get ready(){return workspace71.ready;}};
setTimeout(workspace71Install,0);
