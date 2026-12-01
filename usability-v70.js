/* v70 usability: B layout and routing of the existing pose-difference mask. */
// Motion assets, published lens layouts and the scientific thresholds are not changed here.
const ux70={installed:false,target:'off',feature:'observe',busy:false,pairEdited:false,timelineOpen:false,comparisonModels:new Map()};
const ux70$=id=>document.getElementById(id);
const UX70_MOTIONS=['xbot_idle','xbot_fight_idle','xbot_walk','xbot_walk2','xbot_run','xbot_punch','xbot_punch1','xbot_punch2','xbot_hook'];
const UX70_DESCRIPTIONS={xbot_idle:'動かない姿勢を観察する基準です。',xbot_fight_idle:'構えを保つ収録クリップです。',xbot_walk:'歩行の収録クリップAです。',xbot_walk2:'歩行の別クリップBです。',xbot_run:'走行の収録クリップです。',xbot_punch:'初期表示に使う基準のパンチです。',xbot_punch1:'Aとは別の収録パンチクリップです。',xbot_punch2:'A・Bとは別の収録パンチクリップです。',xbot_hook:'フック名で収録されたパンチです。'};
function ux70ComparisonModel(yAvatar,xAvatar){
 const original=getModel(yAvatar);
 if(yAvatar!==xAvatar)return original;
 // Sampling B must not overwrite A when both selectors refer to the same cached avatar.
 if(!ux70.comparisonModels.has(original))ux70.comparisonModels.set(original,{
  ...original,nodes:original.nodes.map(n=>({...n,translation:n.translation.slice(),rotation:n.rotation.slice(),scale:n.scale.slice(),children:n.children.slice()})),
  skin:{...original.skin,joints:original.skin.joints.slice()},geo:original.geo,world:new Array(original.nodes.length).fill(null),bones:new Float32Array(original.bones.length),
  poseRot:original.nodes.map(n=>n.rotation.slice()),poseTrans:original.nodes.map(n=>n.translation.slice()),poseScale:original.nodes.map(n=>n.scale.slice())
 });
 return ux70.comparisonModels.get(original);
}
function ux70Message(text,error=false){const box=ux70$('ux70Status');if(box){box.textContent=text;box.setAttribute('role',error?'alert':'status');}}
function ux70Native(id,value,type='change'){
 const el=ux70$(id);if(!el)return;
 if(el.type==='checkbox')el.checked=Boolean(value);else el.value=String(value);
 el.dispatchEvent(new Event(type,{bubbles:true}));
}
function ux70RefreshAnalysis(resetRange=false){
 if(resetRange){timeline62.rangeUserChanged=false;ux70$('tl62From').value='0';const x=tl62Source('X');if(x?.data?.duration)ux70$('tl62To').value=String(x.data.duration);}
 timeline62.enabled=true;tl62Analyze();v64Live.frame=null;v64Live.lastPoseAt=0;v64Render();
 if(ready)draw(performance.now());
}
function ux70Feature(feature){
 ux70.feature=feature;
 for(const name of ['observe','difference','motions']){
  const panel=ux70$('ux70Panel'+name);if(panel)panel.hidden=name!==feature;
  const button=ux70$('ux70'+name);if(button)button.setAttribute('aria-pressed',String(name===feature));
 }
}
function ux70Eyes(count){
 const n=Number(count);if(![0,2,3,4,5,6].includes(n))return;
 if(n===0&&ux70.target==='facets'){
  ux70.target='central';ux70Message('全身のみの表示に戻したため、差異の表示先を中央全身に切り替えました。');
 }
 setEyeCount(n===0?1:n,'primary-ui');ux70Update();
 if(ready){v64Live.frame=null;v64Live.lastPoseAt=0;draw(performance.now());}
}
function ux70SetTarget(target){
 if(!['off','central','facets'].includes(target))return false;
 ux70.busy=true;
 try{
  if(target==='off'){
   v64SetOverlay(false);ux70.target='off';ux70Native('tl62Compare',false);ux70RefreshAnalysis();
   ux70Message('動作比較と差異の色付けをOFFにしました。');return true;
  }
  if(!ux70.pairEdited&&!ux70$('tl62Compare').checked){
   ux70Native('tl62X','xbot');ux70Native('tl62Y','ybot');ux70Native('tl62MotionX','xbot_punch');ux70Native('tl62MotionY','xbot_punch');ux70Native('tl65YVariant','timingTrajectory');
   ux70Message('既存サンプル：X Bot パンチA / Y Bot パンチA（タイミング＋軌道）を比較します。');
  }
  ux70Native('tl62Compare',true);ux70RefreshAnalysis();
  const x=tl62Source('X'),y=tl62Source('Y');
  if(!timeline62.analysis?.compatibility?.ok||!['xbot','ybot'].includes(x?.avatar)||!['xbot','ybot'].includes(y?.avatar)){
   v64SetOverlay(false);ux70.target='off';ux70Message('3Dの差異表示は、同一骨格・関節IDを確認できるX Bot / Y Botで利用できます。その他の解析は詳細設定をご利用ください。',true);return false;
  }
  ux70.target=target;
  if(target==='facets'){
   if(state.viewMode==='pov')setViewMode('front');
   if(state.eyeCount===1){setEyeCount(5,'difference-auto');ux70Message('複眼側で差異を確認できるよう、既存の5複眼構成を自動表示しました。');}
  }
  v64SetOverlay(true);v64Live.frame=null;v64Live.lastPoseAt=0;draw(performance.now());return v64Live.overlay;
 }catch(error){v64SetOverlay(false);ux70.target='off';ux70Message('比較を開始できません：'+error.message,true);return false;}
 finally{ux70.busy=false;ux70Update();}
}
function ux70Guide(open,persist=true){
 const guide=ux70$('ux70Guide');if(!guide)return;guide.hidden=!open;
 if(!open&&persist)try{localStorage.setItem('compoundeye.ui70.guide.dismissed','1');}catch(e){}
 ux70$('ux70Help')?.setAttribute('aria-expanded',String(open));
}
function ux70Advanced(open){
 const advanced=ux70$('ux70Advanced');if(advanced)advanced.open=Boolean(open);
 document.body.classList.toggle('ux70-expert',Boolean(open));
}
function ux70Reset(options={}){
 const initial=options.initial===true;ux70.busy=true;
 try{
  v64SetOverlay(false);ux70.target='off';ux70Native('tl62Compare',false);
  ux70Native('tl62X','xbot');ux70Native('tl62Y','ybot');ux70Native('tl62MotionX','xbot_punch');ux70Native('tl62MotionY','xbot_punch');ux70Native('tl65YVariant','trajectory');
  changeModel('xbot');setMotion('xbot_punch');setEyeCount(1,'initial-state');setViewMode('front');
  state.showMotionMarkers=false;if(ux70$('showMotionMarkers'))ux70$('showMotionMarkers').checked=false;
  ux70Native('tl66YRate','1','input');ux70Native('tl66StartSync',true);ux70Native('tl62Alignment','raw');
  ux70.pairEdited=false;ux70.timelineOpen=false;ux70Feature('observe');ux70Advanced(false);ux70Guide(false,!initial);
  if(ux70$('viewOptionsPanel'))ux70$('viewOptionsPanel').open=false;
  if(ux70$('tl62Panel'))ux70$('tl62Panel').open=false;
  if(ux70$('experimentPanel'))ux70$('experimentPanel').open=false;
  ux70RefreshAnalysis(true);ux70Native('tl65SlowRate','.5','input');renderUI();ux70Message('複眼0・パンチA・比較OFFに戻しました。保存済み配置や研究用データは削除していません。');
 }finally{ux70.busy=false;ux70Update();}
}
function ux70PairChange(side,kind,value){
 ux70.busy=true;
 try{
  const target=ux70.target,wasComparing=ux70$('tl62Compare').checked;
  ux70Native(kind==='avatar'?'tl62'+side:'tl62Motion'+side,value);ux70.pairEdited=true;
  if(side==='X')v64AlignViewerToX();
  ux70RefreshAnalysis(side==='X');
  if(wasComparing&&target!=='off'){ux70.target=target;v64SetOverlay(true);v64Live.frame=null;v64Live.lastPoseAt=0;draw(performance.now());}
  ux70Message('選択した動作A/Bを、全身・複眼・差異表示・タイムラインに反映しました。');
 }finally{ux70.busy=false;ux70Update();}
}
function ux70SetOptions(el,items,value){
 const key=items.map(x=>x[0]).join('|');if(el.dataset.options!==key){el.replaceChildren(...items.map(([id,label])=>{const op=document.createElement('option');op.value=id;op.textContent=label;return op;}));el.dataset.options=key;}
 el.value=value;
}
function ux70Update(){
 if(!ux70.installed)return;
 const eyeCount=state.eyeCount===1?0:state.eyeCount,compare=Boolean(ux70$('tl62Compare').checked);
 if(!v64Live.overlay&&ux70.target!=='off'&&!ux70.busy)ux70.target='off';
 if(v64Live.overlay&&ux70.target==='off'&&!ux70.busy)ux70.target='central';
 const label=ux70.target==='off'?'OFF':ux70.target==='central'?'中央全身':'複眼側';
 ux70$('ux70EyeValue').textContent=String(eyeCount);ux70$('ux70ObserveState').textContent='複眼 '+eyeCount;ux70$('ux70DifferenceState').textContent=label;
 for(const button of document.querySelectorAll('#ux70EyeButtons [data-eyes]'))button.setAttribute('aria-pressed',String(Number(button.dataset.eyes)===eyeCount));
 for(const button of document.querySelectorAll('#ux70Targets [data-target]'))button.setAttribute('aria-pressed',String(button.dataset.target===ux70.target));
 const root=ux70$('ux70Root');root.dataset.eyes=String(eyeCount);root.dataset.target=ux70.target;root.dataset.comparing=String(compare);
 const parts=[];
 for(const side of ['X','Y']){
  const avatar=ux70$('tl62'+side).value,motion=ux70$('tl62Motion'+side).value,letter=side==='X'?'A':'B';
  const candidates=[...ux70$('tl62Motion'+side).options].map(o=>[o.value,o.textContent]);
  ux70SetOptions(ux70$('ux70Motion'+letter),candidates,motion);
  const ownAvatar=ux70$('ux70Avatar'+letter);ownAvatar.value=['xbot','ybot'].includes(avatar)?avatar:'';
  ux70$('ux70Description'+letter).textContent=UX70_DESCRIPTIONS[motion]||'この動作は詳細設定で選択されています。';
  parts.push(letter+'：'+(MODEL_NAMES[avatar]||avatar)+' / '+(MOTION_NAMES[motion]||motion));
 }
 const variant=ux70$('tl65YVariant');ux70$('ux70Variant').value=variant.value;
 ux70$('ux70Pair').textContent=parts.join('　｜　')+(ux70$('tl62Y').value==='ybot'&&ux70$('tl62MotionY').value==='xbot_punch'?' / '+variant.selectedOptions[0].textContent:'');
 ux70$('ux70CompareState').textContent=compare?'比較ON':'比較OFF';
 ux70$('ux70Legend').hidden=ux70.target==='off';
 ux70$('ux70LegendDestination').textContent=ux70.target==='facets'?'複眼の身体部位だけ':'中央全身だけ';
 document.documentElement.style.setProperty('--ux70-diff',v64Live.color);
 const workspace=ux70$('viewerWorkspace');workspace.dataset.ux70TimelineOpen=String(ux70.timelineOpen);
 ux70$('ux70TimelineToggle').textContent=ux70.timelineOpen?'折りたたむ':'展開';ux70$('ux70TimelineToggle').setAttribute('aria-expanded',String(ux70.timelineOpen));
 const duration=motionDuration()||1.1,time=((Number(state._renderedAnimationTime)||0)%duration+duration)%duration;
 const scrub=ux70$('ux70Seek');scrub.max=String(duration);if(document.activeElement!==scrub)scrub.value=String(time);
 ux70$('ux70Time').textContent=time.toFixed(3)+' / '+duration.toFixed(3)+' s';
 const speed=ux70$('ux70Speed'),speedValue=String(state.motionSpeed);if(![...speed.options].some(o=>Number(o.value)===state.motionSpeed)){const op=document.createElement('option');op.value=speedValue;op.textContent=state.motionSpeed.toFixed(2)+'×';speed.append(op);}speed.value=[...speed.options].find(o=>Number(o.value)===state.motionSpeed).value;
 ux70$('ux70Play').textContent=state.paused?'再生':'一時停止';ux70$('ux70Play').setAttribute('aria-label',state.paused?'動作を再生':'動作を一時停止');
}
function ux70Install(){
 if(ux70.installed)return;
 if(!window.__compoundTest||!ux70$('tl66WaveDock')||!state._modelFit){setTimeout(ux70Install,60);return;}
 ux70.installed=true;document.body.classList.add('ux70-basic');
 const main=document.querySelector('.main'),workspace=ux70$('viewerWorkspace');
 const root=document.createElement('section');root.id='ux70Root';root.setAttribute('aria-label','人工複眼の主要操作');
 root.innerHTML=`<nav id="ux70Primary" aria-label="主要機能"><button id="ux70observe" type="button"><strong>① 複眼で動作を観察</strong><span id="ux70ObserveState">複眼 0</span></button><button id="ux70difference" type="button"><strong>② 2つの動作の違いを見る</strong><span id="ux70DifferenceState">OFF</span></button><button id="ux70motions" type="button"><strong>③ 比較する動作を変更</strong><span>A / B</span></button></nav>
 <section id="ux70Panelobserve" class="ux70-panel"><div class="ux70-row"><strong>複眼数 <output id="ux70EyeValue">0</output></strong><div id="ux70EyeButtons" class="ux70-row">${[0,2,3,4,5,6].map(n=>`<button type="button" data-eyes="${n}">${n===0?'0：全身のみ':n}</button>`).join('')}</div><button id="ux70Parts" type="button">身体部位を選ぶ</button><span class="ux70-note">中央全身は数に含めません。</span></div><p class="ux70-note">同じ動作を、首胸・腕・脚などの身体部位ごとに同時に観察します。</p></section>
 <section id="ux70Paneldifference" class="ux70-panel" hidden><div class="ux70-row"><strong>差異の表示先</strong><div id="ux70Targets" class="ux70-row"><button type="button" data-target="off">OFF</button><button type="button" data-target="central">②-1 中央全身</button><button type="button" data-target="facets">②-2 複眼の身体部位</button></div><span class="ux70-note">どちらか一方だけに表示します。</span></div><p class="ux70-note">色の付いた部位は、対応する関節の姿勢差が既存の基準以上です。運動量や技能の優劣を示す色ではありません。</p></section>
 <section id="ux70Panelmotions" class="ux70-panel" hidden><h2>③ 比較する動作を選ぶ</h2><div class="ux70-motion-grid">${['A','B'].map(letter=>`<div><h3>動作${letter}${letter==='A'?'（基準）':'（比較）'}</h3><label>モデル <select id="ux70Avatar${letter}" aria-label="動作${letter}のモデル"><option value="xbot">X Bot</option><option value="ybot">Y Bot / 同一32関節</option></select></label><label>動作 <select id="ux70Motion${letter}" aria-label="動作${letter}"></select></label><p class="ux70-note" id="ux70Description${letter}"></p></div>`).join('')}</div><div class="ux70-row"><label>Y Botの差分 <select id="ux70Variant"><option value="trajectory">軌道のみ</option><option value="timingTrajectory">タイミング＋軌道</option><option value="configured">現行設定JSON</option></select></label><button type="button" id="ux70ApplyPair">この組み合わせで比較</button><span class="ux70-note">AEGIS・実測CSVの設定は詳細設定に保持しています。</span></div></section>
 <section id="ux70Guide" class="ux70-panel" aria-label="はじめての操作ガイド"><div class="ux70-row"><h2>はじめての方へ</h2><button id="ux70CloseGuide" type="button">閉じる</button></div><p>このシステムでは、身体動作を複数の視点から観察し、2つの動作の違いを可視化できます。</p><div class="ux70-guide-grid"><div><strong>① 身体部位ごとの動きを観察</strong><p>複眼を増やして、同じ時刻の動きを見る。</p><button type="button" id="ux70GuideObserve">5複眼を表示</button></div><div><strong>② 2つの動作の違いを色で確認</strong><p>中央全身・複眼側から表示先を選ぶ。</p><button type="button" id="ux70GuideDifference">全身で違いを見る</button></div><div><strong>③ 動作の組み合わせを変更</strong><p>動作Aと動作Bを個別に選ぶ。</p><button type="button" id="ux70GuideMotions">比較動作を選ぶ</button></div></div></section>
 <div id="ux70PairStrip"><span id="ux70Pair"></span><strong id="ux70CompareState">比較OFF</strong></div><p id="ux70Status" role="status" aria-live="polite"></p>`;
 main.insertBefore(root,workspace);
 const utility=document.createElement('div');utility.id='ux70Utility';utility.innerHTML='<button type="button" id="ux70Help" aria-expanded="false">操作ガイド</button><button type="button" id="ux70Reset">初期状態に戻す</button><button type="button" id="ux70OpenAdvanced">詳細設定</button>';
 document.querySelector('.app>header').append(utility);
 const advanced=document.createElement('details');advanced.id='ux70Advanced';advanced.className='panel';advanced.innerHTML='<summary>詳細設定 <span>表示・カメラ / 運動量マーカー / 解析・記録 / モデル・VR</span></summary><div id="ux70AdvancedContent"></div>';
 const advancedContent=advanced.querySelector('div');
 const shelf=ux70$('viewerControlShelf'),viewOptions=ux70$('viewOptionsPanel'),analysis=ux70$('tl62Panel'),experiment=ux70$('experimentPanel');
 const tools=document.createElement('section');tools.id='ux70DeviceTools';tools.innerHTML='<h3>表示・モデル・VR</h3>';
 for(const id of ['avatarHeader','viewerMotionLabel','viewerZoomLabel','allowGyro','centerNow','startVR','startVRGame','cycleMarkerMetric']){const el=ux70$(id);if(el)tools.append(el);}
 advancedContent.append(tools);
 if(viewOptions){viewOptions.open=false;advancedContent.append(viewOptions);}
 const heading=document.createElement('h3');heading.textContent='従来の操作・運動量マーカー（2動作の差異とは別）';advancedContent.append(heading);
 if(shelf)advancedContent.append(shelf);
 if(analysis){analysis.open=false;advancedContent.append(analysis);}
 if(experiment){experiment.open=false;advancedContent.append(experiment);}
 main.append(advanced);
 const transport=document.createElement('nav');transport.id='ux70Transport';transport.setAttribute('aria-label','基本再生操作');transport.innerHTML='<button type="button" id="ux70Play">一時停止</button><button type="button" id="ux70Restart">先頭へ</button><input type="range" id="ux70Seek" min="0" max="1.1" step=".001" value="0" aria-label="再生位置"><output id="ux70Time"></output><label>共通速度 <select id="ux70Speed"><option value=".25">0.25×</option><option value=".5" selected>0.50×</option><option value=".75">0.75×</option><option value="1">1.00×</option></select></label>';
 workspace.insertAdjacentElement('beforebegin',transport);
 const legend=document.createElement('div');legend.id='ux70Legend';legend.innerHTML='<span class="ux70-swatch"></span><strong>姿勢差が基準以上</strong><span>の部位を</span><strong id="ux70LegendDestination"></strong><span>に表示。基準未満：元の配色</span><span class="ux70-note">回転差5° / 位置差0.025モデル単位（既存定義）</span>';
 transport.insertAdjacentElement('afterend',legend);
 const timelineToggle=document.createElement('button');timelineToggle.id='ux70TimelineToggle';timelineToggle.type='button';timelineToggle.textContent='展開';timelineToggle.onclick=()=>{ux70.timelineOpen=!ux70.timelineOpen;ux70Update();};
 ux70$('liveDynamicsDock').querySelector('.v66DockHead,.v64DockHead').append(timelineToggle);
 for(const feature of ['observe','difference','motions'])ux70$('ux70'+feature).onclick=()=>{ux70Feature(feature);if(feature==='observe'&&state.eyeCount===1)ux70Eyes(5);if(feature==='difference'&&ux70.target==='off')ux70SetTarget('central');};
 for(const button of root.querySelectorAll('[data-eyes]'))button.onclick=()=>ux70Eyes(button.dataset.eyes);
 for(const button of root.querySelectorAll('[data-target]'))button.onclick=()=>ux70SetTarget(button.dataset.target);
 for(const [letter,side] of [['A','X'],['B','Y']]){ux70$('ux70Avatar'+letter).onchange=e=>ux70PairChange(side,'avatar',e.target.value);ux70$('ux70Motion'+letter).onchange=e=>ux70PairChange(side,'motion',e.target.value);}
 ux70$('ux70Variant').onchange=e=>{const was=ux70.target;ux70.pairEdited=true;ux70Native('tl65YVariant',e.target.value);ux70RefreshAnalysis();if(was!=='off')ux70SetTarget(was);ux70Update();};
 ux70$('ux70ApplyPair').onclick=()=>ux70SetTarget(ux70.target==='off'?'central':ux70.target);
 ux70$('ux70Help').onclick=()=>ux70Guide(true);ux70$('ux70CloseGuide').onclick=()=>ux70Guide(false);
 for(const feature of ['Observe','Difference','Motions'])ux70$('ux70Guide'+feature).onclick=()=>{ux70Guide(false);ux70$('ux70'+feature.toLowerCase()).click();};
 ux70$('ux70Reset').onclick=ux70Reset;ux70$('ux70OpenAdvanced').onclick=()=>{ux70Advanced(!advanced.open);if(advanced.open)advanced.scrollIntoView({block:'start',behavior:'smooth'});};
 advanced.addEventListener('toggle',()=>document.body.classList.toggle('ux70-expert',advanced.open));
 ux70$('ux70Parts').onclick=()=>{if(state.eyeCount===1)ux70Eyes(5);ux70$('viewerFacetPickerToggle')?.click();};
 ux70$('ux70Play').onclick=()=>{ux70$('togglePause').click();ux70Update();};
 ux70$('ux70Restart').onclick=()=>{state.pauseTime=0;state.timeStart=performance.now()*.001;state.paused=false;v64Live.frame=null;draw(performance.now());ux70Update();};
 ux70$('ux70Seek').oninput=e=>{ux70Native('motionScrub',e.target.value,'input');v64Live.frame=null;v64Live.lastPoseAt=0;draw(performance.now());ux70Update();};
 ux70$('ux70Speed').onchange=e=>{ux70Native('tl65SlowRate',e.target.value,'input');ux70Update();};
 for(const id of ['tl62X','tl62Y','tl62MotionX','tl62MotionY','tl62Compare','tl65YVariant'])ux70$(id).addEventListener('change',()=>{if(ux70.busy)return;ux70.pairEdited=true;ux70RefreshAnalysis(id==='tl62X'||id==='tl62MotionX');ux70Update();});
 ux70$('tl64DiffColor').addEventListener('input',ux70Update);
 const previousOverlay=v64SetOverlay;
 v64SetOverlay=function(on){const result=previousOverlay(on);if(!ux70.busy){if(v64Live.overlay&&ux70.target==='off')ux70.target='central';if(!v64Live.overlay)ux70.target='off';ux70Update();}return result;};
 window.__LiveDynamicsV64.setOverlay=v64SetOverlay;
 const style=document.createElement('style');style.id='ux70Styles';style.textContent=`
 #ux70Root{display:flex;flex-direction:column;gap:9px}#ux70Primary{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
 #ux70Primary button{display:flex;align-items:center;justify-content:space-between;gap:8px;text-align:left;padding:13px 12px;background:#12364a;font-size:14px;min-height:61px}#ux70Primary button span{font-size:12px;color:#bfe0e8;white-space:nowrap}
 #ux70Primary button[aria-pressed=true],#ux70Root button[aria-pressed=true]{background:#147688;border-color:#64d8df}.ux70-panel{border:1px solid #3d5f74;border-radius:11px;background:#102c40;padding:12px 14px}.ux70-panel[hidden]{display:none!important}
 #ux70Guide{padding:10px 14px}#ux70Guide p{font-size:12px;margin:5px 0}#ux70Guide button{padding:7px 10px}#ux70Guide h2{font-size:14px;margin:0}#ux70CloseGuide{padding:5px 9px!important}#ux70Root h2{font-size:16px;margin:0 0 9px}#ux70Root h3{font-size:14px;margin:0 0 10px}#ux70Root p{margin:7px 0}.ux70-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.ux70-note{font-size:12px;color:#bdd7e2;line-height:1.65}.ux70-row output{font-size:19px;color:#73e5e5;margin:0 6px}
 #ux70EyeButtons button{min-width:38px;padding:7px 10px}#ux70Utility{display:flex;gap:7px;flex-wrap:wrap}#ux70Utility button{font-size:12px;padding:8px 10px}
 .ux70-motion-grid,.ux70-guide-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.ux70-guide-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.ux70-motion-grid>div{padding:12px;border:1px solid #3d6176;border-radius:9px}.ux70-motion-grid label{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:8px 0}.ux70-motion-grid select{width:65%;min-width:0}.ux70-guide-grid>div{padding-right:12px;border-right:1px solid #365b6b}.ux70-guide-grid>div:last-child{border:0}#ux70CloseGuide{margin-left:auto}
 #ux70PairStrip{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;border:1px solid #2d4d62;border-radius:9px;background:#0b2233;padding:8px 11px;font-size:12px}#ux70CompareState{color:#80e1db;white-space:nowrap}#ux70Status{font-size:12px;color:#bde6e7;margin:0;min-height:0}#ux70Status:empty{display:none}#ux70Status[role=alert]{color:#ffb0a5}
 #ux70Transport{position:sticky;top:8px;z-index:22;display:flex;align-items:center;gap:9px;flex-wrap:wrap;padding:9px 11px;border:1px solid #42667d;border-radius:10px;background:#102c40;box-shadow:0 3px 10px #0005}body.ux70-expert #ux70Transport{position:static}#ux70Transport button{font-size:13px;padding:7px 10px}#ux70Seek{flex:1;min-width:120px}#ux70Time{font-size:12px;font-variant-numeric:tabular-nums;min-width:110px}#ux70Transport label{font-size:12px}#ux70Transport select{min-width:80px;padding:6px 8px}
 #ux70Legend{display:flex;gap:7px;align-items:center;flex-wrap:wrap;padding:8px 11px;border:1px solid #3e6174;border-radius:8px;background:#102c3e;font-size:12px}#ux70Legend[hidden]{display:none!important}.ux70-swatch{width:15px;height:10px;background:var(--ux70-diff,#ff5db7);border-radius:3px}
 #ux70Advanced{margin-top:8px}#ux70Advanced>summary{font-weight:700;font-size:15px;cursor:pointer;padding:4px 0}#ux70Advanced>summary span{font-size:12px;font-weight:400;color:#b5cedb;margin-left:12px}#ux70AdvancedContent{padding-top:14px;display:flex;flex-direction:column;gap:12px}#ux70AdvancedContent>h3,#ux70DeviceTools h3{font-size:14px;margin:0}#ux70DeviceTools{display:flex;align-items:center;gap:8px;flex-wrap:wrap}#ux70DeviceTools h3{width:100%}#ux70DeviceTools #viewerMotionLabel,#ux70DeviceTools #viewerZoomLabel{position:static;display:inline-flex;margin:0}#ux70Advanced #viewerControlShelf{width:100%;display:flex;flex-wrap:wrap}#ux70Advanced #viewOptionsPanel{margin:0}#ux70Advanced #tl62Panel{margin:0}
 body.ux70-basic:not(.ux70-expert) #tl66WaveDock{display:none!important}body.ux70-basic:not(.ux70-expert) #tl64PlotWrap{flex:1 1 auto!important;height:auto!important;max-height:none!important}body.ux70-basic:not(.ux70-expert) #tl66PlaybackControls{font-size:11px}
 #ux70TimelineToggle{font-size:12px;padding:5px 8px;min-height:30px}body.ux70-basic:not(.ux70-expert) #viewerWorkspace[data-multiview=true][data-ux70-timeline-open=false]{grid-template-rows:52px minmax(360px,var(--v66ViewerHeight,610px)) 8px auto!important}
 body.ux70-basic:not(.ux70-expert) #viewerWorkspace[data-multiview=true][data-ux70-timeline-open=false]>#liveDynamicsDock{height:52px!important;min-height:52px!important;max-height:52px!important}body.ux70-basic:not(.ux70-expert) #viewerWorkspace[data-multiview=true][data-ux70-timeline-open=false] #liveDynamicsDock>:not(.v66DockHead):not(.v64DockHead){display:none!important}
 body.vr #ux70Root,body.vr #ux70Transport,body.vr #ux70Legend,body.vr #ux70Advanced,body.compact-layout #ux70Root,body.compact-layout #ux70Transport,body.compact-layout #ux70Legend,body.compact-layout #ux70Advanced{display:none!important}
 @media(max-width:900px){#ux70Primary{grid-template-columns:1fr}#ux70Primary button{min-height:46px;padding:10px 12px}#ux70Utility{gap:5px}.ux70-motion-grid,.ux70-guide-grid{grid-template-columns:1fr}.ux70-guide-grid>div{border-right:0;border-bottom:1px solid #365b6b;padding:0 0 10px}.ux70-guide-grid>div:last-child{border:0}body.ux70-basic:not(.ux70-expert) #viewerWorkspace[data-ux70-timeline-open=false]{grid-template-rows:52px minmax(320px,var(--v66ViewerHeight,500px)) 8px auto!important}body.ux70-basic:not(.ux70-expert) #viewerWorkspace[data-ux70-timeline-open=false]>#liveDynamicsDock{height:52px!important;min-height:52px!important;max-height:52px!important}body.ux70-basic:not(.ux70-expert) #viewerWorkspace[data-ux70-timeline-open=false] #liveDynamicsDock>:not(.v66DockHead):not(.v64DockHead){display:none!important}#ux70Advanced>summary span{display:block;margin-left:0}#ux70Seek{order:3;flex-basis:55%}#ux70Time{order:4}#ux70Transport label{margin-left:auto}}
 @media(prefers-reduced-motion:reduce){#ux70Root *,#ux70Advanced{scroll-behavior:auto!important}}
 `;document.head.append(style);
 let dismissed=false;try{dismissed=localStorage.getItem('compoundeye.ui70.guide.dismissed')==='1';}catch(e){}
 ux70Reset({initial:true});
 // Reset changes only presentation. Preserve the visitor's initial guide preference.
 ux70Guide(!dismissed);
 window.__UsabilityV70.ready=true;setInterval(ux70Update,180);
}
window.__UsabilityV70={version:'70',ready:false,get target(){return ux70.target;},get eyes(){return state.eyeCount===1?0:state.eyeCount;},comparisonModel:ux70ComparisonModel,setTarget:ux70SetTarget,setEyes:ux70Eyes,reset:ux70Reset,showAdvanced:ux70Advanced,refresh:ux70Update};
setTimeout(ux70Install,0);
