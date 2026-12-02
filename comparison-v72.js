/* v72: explicit same-punch pose comparison and accessible X/Y waveform overlay. */
const comparison72={ready:false,view:'wave',joint:8,metric:'angular',wave:null,lastAnalysis:null};
const cmp72$=id=>document.getElementById(id);
const CMP72_PUNCHES={xbot_punch:{letter:'A',joint:7,part:'上腕'},xbot_punch1:{letter:'B',joint:7,part:'右上腕・左前腕・胸部'},xbot_punch2:{letter:'C',joint:0,part:'骨盤・左右すね'},xbot_hook:{letter:'D',joint:3,part:'胸部・右前腕・左すね'}};
function cmp72View(view){
 comparison72.view=view==='events'?'events':'wave';
 cmp72$('cmp72WavePanel').hidden=comparison72.view!=='wave';
 cmp72$('tl64PlotWrap').hidden=comparison72.view!=='events';
 cmp72$('tl66Legend').hidden=comparison72.view!=='events';
 for(const name of ['wave','events']){const b=cmp72$('cmp72Tab'+name);b.setAttribute('aria-selected',String(comparison72.view===name));b.setAttribute('aria-pressed',String(comparison72.view===name));}
 cmp72$('liveDynamicsDock').dataset.comparisonView=comparison72.view;
 cmp72DrawWave();v66Render();
}
function cmp72Populate(){
 const source=timeline62.sourceX,select=cmp72$('tl62WaveJoint');if(!source||!select)return;
 const joints=source.data.joints;
 if(!joints.some(j=>j.index===comparison72.joint))comparison72.joint=joints[0]?.index;
 select.replaceChildren(...joints.map(j=>{const o=document.createElement('option');o.value=j.index;o.textContent=tl63Name(j)+' / '+j.name;return o;}));
 select.value=String(comparison72.joint);select.setAttribute('aria-label','波形で比較する身体部位');
}
function cmp72Seek(time){
 if(timeline62.sourceX?.avatar==='csv')tl62Seek(time,'X');
 else{v64AlignViewerToX();ux70Native('motionScrub',time,'input');}
 v64Live.frame=null;v64Live.lastPoseAt=0;draw(performance.now());ux70Update();cmp72Tick();
 if(v64Live.overlay)ux70Message('再生位置 '+time.toFixed(3)+' 秒。'+(v64Live.changedJointCount?'姿勢差のある部位を着色しています。':'現在の姿勢差は基準未満です。「差を確認」で着色時点に戻れます。'));
}
function cmp72FocusDifference(){
 const motion=cmp72$('tl62MotionX').value,preset=CMP72_PUNCHES[motion];
 if(!preset||cmp72$('tl62MotionY').value!==motion||cmp72$('tl62X').value!=='xbot'||cmp72$('tl62Y').value!=='ybot')return false;
 const mods=v62YConfig.motions[motion]||[],candidate=mods.filter(m=>m.modification_type==='rotation_delta_deg').sort((a,b)=>Math.abs(b.requested_change)-Math.abs(a.requested_change))[0];
 let time=candidate?(candidate.start_time+candidate.end_time)/2:null;
 // Punch A retains its existing trajectory/timing variants. Find a real pose
 // difference without changing its data or the scientific coloring threshold.
 if(time===null){
  const x=getModel('xbot'),y=getModel('ybot'),duration=timeline62.sourceX.data.duration,previous=state.model,game=state.gameMode;let best=0;
  try{state.gameMode=false;for(let k=1;k<64;k++){
   const t=duration*k/64;state.model='xbot';animateModel(x,motion,t);state.model='ybot';animateModel(y,motion,v66MapYTime(t,timeline62.analysis));
   const score=Math.max(...x.skin.joints.map((id,i)=>v64QuaternionDelta(x.poseRot[id],y.poseRot[y.skin.joints[i]])));
   if(score>best){best=score;time=t;}
  }}finally{state.model=previous;state.gameMode=game;}
  if(best<5)time=null;
 }
 if(time===null){ux70Message('この組み合わせは姿勢差の色付け基準未満です。');return false;}
 cmp72Seek(time);
 if(!v64Live.changedJointCount){ux70Message('現在の姿勢差は色付け基準未満です。');return false;}
 ux70Message('パンチ'+preset.letter+'同士：差が確認できる '+time.toFixed(3)+' 秒で一時停止しました。「再生」で動作全体を比較できます。');return true;
}
function cmp72Punch(motion){
 if(!CMP72_PUNCHES[motion])return;
 const destination=ux70.target==='facets'?'facets':'central',view=comparison72.view;
 ux70.pairEdited=true;ux70Guide(false);ux70Advanced(false);ux70Feature('difference');
 ux70Native('tl62X','xbot');ux70Native('tl62Y','ybot');
 ux70Native('tl62MotionX',motion);ux70Native('tl62MotionY',motion);
 ux70Native('tl66YRate','1','input');ux70Native('tl66StartSync',true);ux70Native('tl62Alignment','raw');
 ux70RefreshAnalysis(true);ux70SetTarget(destination);
 comparison72.joint=CMP72_PUNCHES[motion].joint;comparison72.metric='angular';cmp72$('cmp72Metric').value='angular';
 cmp72Populate();cmp72View(view);ux70PlayFrom(0);ux70Message('パンチ'+CMP72_PUNCHES[motion].letter+'同士を先頭から同期再生しています。');cmp72Update();
}
function cmp72Rows(){
 const a=timeline62.analysis,x=timeline62.sourceX,y=timeline62.sourceY;if(!a||!x)return null;
 const metric=comparison72.metric,joint=comparison72.joint;
 const compatible=!!(y&&TL62.strictCompatibility(x,y,[joint],{[joint]:metric}).ok);
 const configY=a.config.alignment==='phase'&&y?{...a.config,from:a.config.from/x.data.duration*y.data.duration,to:a.config.to/x.data.duration*y.data.duration}:a.config;
 return{analysis:a,X:TL62.series(x,joint,metric,a.config),Y:compatible?TL62.series(y,joint,metric,configY):null};
}
function cmp72WaveValue(row,side,index,a){
 const change=v66WaveMode==='change',v=(change?row.changes:row.speed)[index];
 return Number.isFinite(v)?v*(side==='Y'&&v66StartSynced()&&a.config.alignment==='raw'?v66Rate()**(change?2:1):1):null;
}
function cmp72Axis(time,side,row,a){return a.config.alignment==='phase'?time/row.source.data.duration:side==='Y'&&v66StartSynced()?time/v66Rate():time;}
function cmp72DrawWave(){
 if(!comparison72.ready)return;
 const container=cmp72$('tl62Wave'),rows=cmp72Rows();if(!container||!rows?.X)return;
 const a=rows.analysis,phase=a.config.alignment==='phase',from=phase?0:a.config.from,to=phase?1:a.config.to;
 const width=Math.max(300,container.clientWidth||340),height=Math.max(90,container.clientHeight||140),left=39,right=9,top=15,bottom=20;
 const series=[['X',rows.X],['Y',rows.Y]].filter(([,r])=>r);
 const points=series.map(([side,r])=>[side,r,r.times.map((time,i)=>({axis:cmp72Axis(time,side,r,a),value:cmp72WaveValue(r,side,i,a)})).filter(p=>Number.isFinite(p.value)&&p.axis>=from&&p.axis<=to)]);
 const all=points.flatMap(([,r,p])=>p.map(q=>q.value)),max=Math.max(1e-8,...all.map(Math.abs)),signed=v66WaveMode==='change';
 const x=t=>left+(t-from)/Math.max(.0001,to-from)*(width-left-right),y=v=>top+(signed?(max-v)/(2*max):(max-v)/max)*(height-top-bottom);
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
 svg.setAttribute('viewBox','0 0 '+width+' '+height);svg.setAttribute('role','img');svg.setAttribute('aria-label','同じ時間軸と縦軸で重ねたX/Y'+(comparison72.metric==='angular'?'角速度':'移動速度')+(signed?'変化':'')+'波形');
 const add=(tag,attrs,text)=>{const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(text!==undefined)e.textContent=text;svg.append(e);return e;};
 for(let k=0;k<=4;k++){
  const t=from+(to-from)*k/4,px=x(t),v=signed?max-2*max*k/4:max*(1-k/4),py=y(v);
  add('line',{x1:px,x2:px,y1:top,y2:height-bottom,stroke:'#29495b','stroke-width':.7});
  add('line',{x1:left,x2:width-right,y1:py,y2:py,stroke:'#29495b','stroke-width':.7});
  add('text',{x:px,y:height-5,fill:'#b9d3de','font-size':9,'text-anchor':'middle'},phase?(t*100).toFixed(0)+'%':t.toFixed(2));
  add('text',{x:left-4,y:py+3,fill:'#b9d3de','font-size':9,'text-anchor':'end'},Math.abs(v)<.000001?'0':v.toFixed(2));
 }
 if(points.length===2){
  const px=points[0][2],py=points[1][2];
  const sample=(p,t)=>p.reduce((best,q)=>Math.abs(q.axis-t)<Math.abs(best.axis-t)?q:best,p[0]);
  if(px.length&&py.length){const common=px.map(p=>({t:p.axis,x:p.value,y:sample(py,p.axis).value}));
   const d=common.map((p,i)=>(i?'L':'M')+x(p.t).toFixed(2)+','+y(p.x).toFixed(2)).concat([...common].reverse().map(p=>'L'+x(p.t).toFixed(2)+','+y(p.y).toFixed(2))).join(' ')+'Z';
   add('path',{d,fill:v66Hex(v64Live.color),opacity:.15,'data-wave-gap':'true'});
  }
 }
 for(const [side,row,p] of points){
  const d=p.map((q,i)=>(i?'L':'M')+x(q.axis).toFixed(3)+','+y(q.value).toFixed(3)).join(' ');
  add('path',{d,fill:'none',stroke:side==='X'?'#55d6be':v66Hex(v64Live.color),'stroke-width':side==='X'?2.4:1.8,'stroke-dasharray':side==='Y'?'6 4':'none','data-wave-side':side,'data-metric':comparison72.metric,'data-joint-id':comparison72.joint,'data-shared-scale':max});
 }
 add('line',{id:'cmp72WaveCursor',x1:left,x2:left,y1:top,y2:height-bottom,stroke:'#f2fbff','stroke-width':1,'pointer-events':'none'});
 let dragging=false;
 const seek=e=>{const r=svg.getBoundingClientRect(),axis=from+((e.clientX-r.left)/r.width*width-left)/(width-left-right)*(to-from),t=v64AxisToXTime(v66Clamp(axis,from,to),a);cmp72Seek(t);};
 svg.addEventListener('pointerdown',e=>{dragging=true;svg.setPointerCapture(e.pointerId);seek(e);e.preventDefault();});svg.addEventListener('pointermove',e=>{if(dragging)seek(e);});svg.addEventListener('pointerup',()=>{dragging=false;});svg.addEventListener('pointercancel',()=>{dragging=false;});
 container.replaceChildren(svg);
 const unit=comparison72.metric==='angular'?(signed?'rad/s²':'rad/s'):(signed?'model_units/s²':'model_units/s');
 cmp72$('tl62WaveLegend').textContent='X 実線 ／ Y 破線'+(rows.Y?'（同じ縦軸）':'：比較OFFのため非表示');
 cmp72$('cmp72Axes').textContent='横：'+(phase?'動作の局面（%）':'動作時刻（秒）')+'　縦：'+(comparison72.metric==='angular'?'角速度':'移動速度')+(signed?'の変化':'')+'（'+unit+'）';
 comparison72.wave={...rows,from,to,x,y,unit,svg};cmp72Tick();
}
function cmp72Tick(){
 if(!comparison72.ready)return;
 const w=comparison72.wave;if(!w)return;
 const d=timeline62.sourceX?.data.duration||1,raw=Number(state._renderedAnimationTime)||0,time=((raw%d)+d)%d;
 const axis=v64TimelineAxis(time,'X',w.analysis),cursor=w.svg.querySelector('#cmp72WaveCursor');
 if(cursor){cursor.setAttribute('x1',w.x(axis));cursor.setAttribute('x2',w.x(axis));cursor.setAttribute('opacity',axis>=w.from&&axis<=w.to?'1':'0');}
 const value=(row,side)=>{if(!row)return null;const t=side==='X'?time:v66MapYTime(time,w.analysis),index=v66Nearest(row.times,t);return cmp72WaveValue(row,side,index,w.analysis);};
 const xv=value(w.X,'X'),yv=value(w.Y,'Y'),fmt=v=>Number.isFinite(v)?v.toFixed(3):'—';
 cmp72$('cmp72WaveReadout').textContent='X '+fmt(xv)+'　Y '+fmt(yv)+'　差（Y−X）'+fmt(xv!==null&&yv!==null?yv-xv:null)+' '+w.unit;
 cmp72Update();
}
function cmp72Update(){
 if(!comparison72.ready)return;
 const x=cmp72$('tl62MotionX').value,y=cmp72$('tl62MotionY').value,isPair=cmp72$('tl62X').value==='xbot'&&cmp72$('tl62Y').value==='ybot'&&x===y;
 for(const b of document.querySelectorAll('[data-same-punch]'))b.setAttribute('aria-pressed',String(isPair&&x===b.dataset.samePunch&&v64Live.overlay));
 const spec=isPair?CMP72_PUNCHES[x]:null;cmp72$('cmp72Focus').disabled=!spec||!v64Live.overlay;
 const where=ux70.target==='facets'?'複眼側':'中央全身',count=v64Live.overlay?v64Live.changedJointCount:0;
 cmp72$('cmp72PoseReadout').textContent=v64Live.overlay?(count?'現在：'+count+'関節を着色 ／ '+where:'現在：姿勢差が基準未満（着色なし）')+(spec?' ／ '+spec.part:''):'';
 if(cmp72$('cmp73Dots')){
  cmp72$('cmp73Dots').checked=state.showMotionMarkers;
  cmp72$('cmp73DotPlace').textContent='ドット位置：'+(state.eyeCount===1||state.markerPlacement==='central'?'全身':'複眼');
  cmp72$('cmp73DotPlace').disabled=state.eyeCount===1;
 }
 // The old labels sat directly over the chest in two-view comparisons.
 // Keep their selection behavior while moving them clear of the colored model.
 for(const badge of document.querySelectorAll('#screen .cameraBadge'))badge.style.setProperty('--cmp73-badge-left',String(100*(Number(badge.dataset.lensIndex)+.5)/Math.max(1,state.eyeCount))+'%');
 const metric=cmp72$('ux70Variant')?.closest('label');if(metric)metric.hidden=cmp72$('tl62MotionY').value!=='xbot_punch';
 const percent=Number(cmp72$('tl64DiffThreshold').value)||15;
 cmp72$('cmp72Meaning').textContent=comparison72.view==='events'?'X 実線 / solid　Y 破線 / dashed · 薄帯＝同時変化 / overlap':'● 姿勢差 / Pose　▲ 波形差 / Curve（選択区間全体）';
 const legend=cmp72$('tl66Legend');legend.title='◆は速度が基準を継続して超えた動き始め、●は代表速度ピーク。点の横位置は時刻です。帯は同一部位のX/Y速度差をその部位の最大速度で割った値が設定基準以上の区間です。姿勢差の着色とは別です。';
}
function cmp72Install(){
 if(comparison72.ready)return;if(!window.__Workspace71?.ready){setTimeout(cmp72Install,40);return;}
 const dock=cmp72$('liveDynamicsDock'),head=dock.querySelector('.v66DockHead');head.querySelector('strong').textContent='X/Y 同名比較';
 const quick=document.createElement('div');quick.id='cmp72Punches';quick.setAttribute('aria-label','同名パンチを重ね合わせて比較');
 for(const [motion,p] of Object.entries(CMP72_PUNCHES)){const b=document.createElement('button');b.type='button';b.textContent='パンチ'+p.letter;b.setAttribute('aria-label','パンチ'+p.letter+'同士でXBotとYBotを比較');b.dataset.samePunch=motion;b.onclick=()=>cmp72Punch(motion);quick.append(b);}
 const focus=document.createElement('button');focus.id='cmp72Focus';focus.type='button';focus.textContent='差を確認';focus.title='同名パンチの姿勢差を確認できる時点で一時停止';focus.onclick=cmp72FocusDifference;quick.append(focus);head.append(quick);
 const tabs=document.createElement('div');tabs.id='cmp72Tabs';tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','運動ダイナミクスの表示');
 for(const [view,label] of [['wave','波形で比較'],['events','点で時刻を比較']]){const b=document.createElement('button');b.id='cmp72Tab'+view;b.type='button';b.setAttribute('role','tab');b.textContent=label;b.title=view==='wave'?'XとYの速度の変化を、同じ軸の曲線で重ねて比較':'部位ごとの動き始めと速度最大の時刻を点で比較';b.onclick=()=>cmp72View(view);tabs.append(b);}head.after(tabs);
 const panel=document.createElement('section');panel.id='cmp72WavePanel';panel.setAttribute('aria-label','X/Y波形の重ね合わせ比較');
 const tools=document.createElement('div');tools.id='cmp72WaveTools';const joint=cmp72$('tl62WaveJoint'),mode=cmp72$('tl66WaveMode');
 const metric=document.createElement('select');metric.id='cmp72Metric';metric.setAttribute('aria-label','波形で比較する指標');metric.innerHTML='<option value="linear">移動速度</option><option value="angular" selected>角速度</option>';
 tools.append(joint,metric,mode);const axes=document.createElement('div');axes.id='cmp72Axes';const readout=document.createElement('output');readout.id='cmp72WaveReadout';
 panel.append(tools,axes,cmp72$('tl62Wave'),cmp72$('tl62WaveLegend'),readout);tabs.after(panel);
 const meaning=document.createElement('div');meaning.id='cmp72Meaning';meaning.textContent='波形：同じ部位の速度を比較。3Dの色：同時刻の姿勢差（回転5°／移動0.025以上）。';meaning.title='波形が重なっても姿勢が違う場合があります。姿勢差、移動速度、角速度は異なる指標です。モデル単位はメートルではありません。';dock.append(meaning);
 const pose=document.createElement('span');pose.id='cmp72PoseReadout';cmp72$('ux70Legend').append(pose);
 const dots=document.createElement('label');dots.id='cmp73DotControl';dots.title='関節の運動量を表す既存ドット。姿勢差の着色とは別にON/OFFできます。';
 const dotToggle=document.createElement('input');dotToggle.id='cmp73Dots';dotToggle.type='checkbox';dotToggle.setAttribute('aria-label','3Dモデルのドットを表示');
 dotToggle.onchange=()=>{ux70Native('showMotionMarkers',dotToggle.checked);draw(performance.now());cmp72Update();};dots.append(dotToggle,document.createTextNode('3Dドット'));
 const dotPlace=document.createElement('button');dotPlace.id='cmp73DotPlace';dotPlace.type='button';dotPlace.setAttribute('aria-label','3Dドットの全身・複眼の表示位置を切り替え');dotPlace.onclick=()=>{cmp72$('viewerMarkerPlacement').click();draw(performance.now());cmp72Update();};
 cmp72$('ux70Transport').append(dots,dotPlace);
 const oldXY=cmp72$('tl66WaveXY');oldXY.replaceChildren(Object.assign(document.createElement('p'),{textContent:'選択部位のX/Y波形は、右側の「X/Y 波形」タブに常時表示できます。'}));cmp72$('tl66WaveTabXY').addEventListener('click',()=>cmp72View('wave'));
 joint.onchange=()=>{comparison72.joint=Number(joint.value);cmp72DrawWave();};metric.onchange=()=>{comparison72.metric=metric.value;cmp72DrawWave();};mode.onchange=()=>{v66WaveMode=mode.value;cmp72DrawWave();};
 const analyze=tl62Analyze;tl62Analyze=function(){const r=analyze.apply(this,arguments);if(comparison72.ready){cmp72Populate();cmp72DrawWave();}return r;};
 v66DrawWave=cmp72DrawWave;tl62Wave=cmp72DrawWave;
 const render=v66Render;v66Render=function(){render.apply(this,arguments);if(comparison72.ready){cmp72DrawWave();cmp72Update();}};v64Render=v66Render;window.__LiveDynamicsV64.render=v66Render;window.__LiveDynamicsV64.refresh=v66Render;window.__TimelineLiveV66.render=v66Render;
 const tick=v66Tick;v66Tick=function(){tick.apply(this,arguments);cmp72Tick();};v64Tick=v66Tick;
 cmp72$('ux70ApplyPair').addEventListener('click',()=>{ux70PlayFrom(0);cmp72Update();});
 const playbackStatus=()=>{cmp72Update();if(v64Live.overlay)ux70Message(state.paused?'再生位置 '+(Number(state._renderedAnimationTime)||0).toFixed(3)+' 秒。'+(v64Live.changedJointCount?'姿勢差のある部位を着色しています。':'現在の姿勢差は基準未満です。「差を確認」で着色時点に戻れます。'):'XBot / YBotを同期して再生中です。');};
 cmp72$('ux70Seek').addEventListener('input',playbackStatus);
 for(const id of ['ux70Play','ux70Restart'])cmp72$(id).addEventListener('click',()=>requestAnimationFrame(playbackStatus));
 const reset=ux70Reset;ux70Reset=function(){const r=reset.apply(this,arguments);if(comparison72.ready){comparison72.joint=8;comparison72.metric='angular';metric.value='angular';cmp72Populate();cmp72View('wave');}return r;};window.__UsabilityV70.reset=ux70Reset;
 const style=document.createElement('style');style.id='comparison72Styles';style.textContent=`
 body.ux71-layout #ux71Sidebar .v66DockHead{display:flex;justify-content:space-between;gap:4px;min-height:25px;flex-wrap:wrap}
 #cmp72Punches,#cmp72Tabs{display:flex;gap:3px;align-items:center;flex-wrap:wrap;flex:0 0 auto}
 #cmp72Punches button,#cmp72Tabs button{font-size:10px;padding:4px 5px;min-height:24px;line-height:1.2}
 #cmp72Tabs button{flex:1}#cmp72Tabs button[aria-selected=true],#cmp72Punches button[aria-pressed=true]{background:#127a89;border-color:#72e2e8;color:#fff}
 body.ux71-layout #cmp72WavePanel{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;gap:3px;overflow:hidden}
 body.ux71-layout #cmp72WavePanel[hidden],body.ux71-layout #tl64PlotWrap[hidden],body.ux71-layout #tl66Legend[hidden]{display:none!important}
 #cmp72WaveTools{display:flex;gap:3px;flex:0 0 auto}#cmp72WaveTools select{font-size:10px;min-width:0;max-width:100%;padding:3px;min-height:23px}
 #cmp72WaveTools #tl62WaveJoint{flex:1 1 auto;width:50%}#cmp72Metric{width:73px}#cmp72WaveTools #tl66WaveMode{width:73px}
 #cmp72Axes,#tl62WaveLegend,#cmp72WaveReadout,#cmp72Meaning{font-size:9px;line-height:1.35;margin:0;color:#cce3ed;flex:0 0 auto}
 #cmp72WaveReadout{font-variant-numeric:tabular-nums;color:#eefaff;white-space:nowrap}
 body.ux71-layout #cmp72WavePanel #tl62Wave{display:block;flex:1 1 auto;min-height:75px;overflow:hidden;padding:0;border:0;background:#0a202d;border-radius:5px}
 body.ux71-layout #cmp72WavePanel #tl62Wave svg{width:100%;height:100%;min-width:0;display:block}
 #cmp72PoseReadout{margin-left:auto;font-size:10px;color:#ecf8fc}
 #cmp73DotControl{display:inline-flex;align-items:center;gap:3px;white-space:nowrap;font-size:10px}#cmp73DotControl input{margin:0;width:12px;height:12px}#cmp73DotPlace{white-space:nowrap;font-size:10px}
 body.ux71-layout:not(.vr):not(.compact-layout):has(#ux70Root[data-comparing="true"]) #screen .cameraBadge{left:var(--cmp73-badge-left,50%)!important;top:8px!important;transform:translateX(-50%)!important;font-size:10px;padding:3px 5px;white-space:nowrap}
 body.ux71-layout #ux71Controls{max-height:min(180px,calc(100% - 258px))}
 body.ux71-layout #ux71Sidebar:has(#liveDynamicsDock[data-comparison-view=events]) #ux71Controls{max-height:min(160px,calc(100% - 300px))}
 @media(max-width:899px){body.ux71-layout #ux71Controls,body.ux71-layout #ux71Sidebar:has(#liveDynamicsDock[data-comparison-view=events]) #ux71Controls{max-height:none}body.ux71-layout #ux71Sidebar>#liveDynamicsDock{height:330px!important;flex-basis:330px}}
 `;document.head.append(style);comparison72.ready=true;cmp72Populate();cmp72View('wave');setInterval(cmp72Update,180);
}
window.__Comparison72={get ready(){return comparison72.ready;},get view(){return comparison72.view;},get metric(){return comparison72.metric;},get joint(){return comparison72.joint;},rows:cmp72Rows,show:cmp72View,punch:cmp72Punch,focusDifference:cmp72FocusDifference};
setTimeout(cmp72Install,0);
