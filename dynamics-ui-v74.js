/* v74: continuous body-part dynamics and explicit comparison controls. */
const dynamics74={ready:false,kind:'angular',timelineKind:'speed',focus:'chest-arm',windows:[],scale:'part',cache:null,signature:'',popup:false};
const D74=window.__Dynamics74,d74$=id=>document.getElementById(id);
function d74Options(){const a=timeline62.analysis;return{from:a?.config.from||0,to:a?.config.to||1,phase:a?.config.alignment==='phase',xDuration:timeline62.sourceX?.data.duration||1,yDuration:timeline62.sourceY?.data.duration||1,yRate:a?.config.alignment==='phase'?1:v66StartSynced()?v66Rate():1,threshold:(Number(d74$('tl64DiffThreshold')?.value)||15)/100};}
function d74Data(){
 const a=timeline62.analysis,x=timeline62.sourceX,y=timeline62.sourceY;if(!a||!x)return null;const options=d74Options();
 const effectiveKind=comparison72.view==='events'?dynamics74.timelineKind:dynamics74.kind;
 const signature=JSON.stringify([x.asset?.motion_revision_id,y?.asset?.motion_revision_id,x.avatar,y?.avatar,x.motion,y?.motion,a.config,effectiveKind,options.yRate,options.threshold]);
 if(dynamics74.cache&&signature===dynamics74.signature)return dynamics74.cache;
 const compatible=!!(y&&TL62.strictCompatibility(x,y,x.data.joints.map(j=>j.index),Object.fromEntries(x.data.joints.map(j=>[j.index,'linear']))).ok);
 const pose=compatible?D74.poseSummary(x,y,options):{};
 const candidates=x.data.joints.map(j=>{const X=D74.observable(x,j.index,effectiveKind),Y=compatible?D74.observable(y,j.index,effectiveKind):null,curve=D74.compareCurves(X,Y,options);return{joint:j,pose:pose[j.index]||{changed:false,maxAngle:0},curve,kind:pose[j.index]?.changed?'pose':curve.changed?'curve':'none'};});
 dynamics74.signature=signature;return dynamics74.cache={analysis:a,x,y:compatible?y:null,options,pose,candidates};
}
function d74Series(source,joint,kind){if(!source)return null;const q=D74.observable(source,joint,kind),angular=kind.startsWith('angular'),base=D74.observable(source,joint,angular?'angular':'speed'),change=D74.observable(source,joint,angular?'angularChange':'speedChange');return{joint:source.data.joints.find(j=>j.index===joint),jointId:joint,metric:angular?'angular':'linear',unit:q.unit,kind,times:q.times,speed:kind==='acceleration'?q.values:base.values,changes:kind==='acceleration'?D74.rate(q):change.values,source};}
function d74Rows(){const c=d74Data();if(!c)return null;return{analysis:c.analysis,X:d74Series(c.x,comparison72.joint,dynamics74.kind),Y:d74Series(c.y,comparison72.joint,dynamics74.kind)};}
function d74SetKind(kind){if(!D74.kinds[kind])return;dynamics74.kind=kind;comparison72.metric=kind.startsWith('angular')?'angular':'linear';v66WaveMode=D74.kinds[kind].signed?'change':'speed';d74$('cmp72Metric').value=comparison72.metric;d74$('tl66WaveMode').value=v66WaveMode;d74$('dyn74WaveQuantity').value=kind;dynamics74.signature='';cmp72Populate();cmp72DrawWave();v66Render();}
function d74Select(joint,close=true){comparison72.joint=Number(joint);d74$('tl62WaveJoint').value=String(joint);if(close)d74Popup(false);d74Populate();cmp72DrawWave();if(comparison72.view==='events')d74RenderTimeline();}
function d74Popup(open){dynamics74.popup=!!open;d74$('dyn74PartPopup').hidden=!open;d74$('dyn74PartButton').setAttribute('aria-expanded',String(!!open));}
function d74Populate(){
 if(!dynamics74.ready)return;const c=d74Data();if(!c)return;dynamics74.pickerSignature=dynamics74.signature;const selected=Number(comparison72.joint);if(!c.x.data.joints.some(j=>j.index===selected))comparison72.joint=c.x.data.joints[0]?.index;
 const native=d74$('tl62WaveJoint');native.replaceChildren();const popup=d74$('dyn74PartOptions');popup.replaceChildren();
 const titles={pose:'姿勢差のある部位 / Pose differences',curve:'波形に差のある部位 / Curve differences',none:'その他の部位 / Other body parts'};
 for(const kind of ['pose','curve','none']){
  const items=c.candidates.filter(p=>p.kind===kind);if(!items.length)continue;
  const group=document.createElement('optgroup');group.label=titles[kind];const section=document.createElement('div');section.className='dyn74PartGroup';const title=document.createElement('div');title.className='dyn74GroupTitle';title.textContent=titles[kind];section.append(title);
  for(const p of items){const option=document.createElement('option');option.value=p.joint.index;option.textContent=(kind==='pose'?'● ':kind==='curve'?'▲ ':'')+D74.bilingual(p.joint);option.dataset.difference=kind;option.style.color=kind==='pose'?'#ff91cb':kind==='curve'?'#ffd17d':'#daeaf0';group.append(option);
   const b=document.createElement('button');b.type='button';b.setAttribute('role','option');b.setAttribute('aria-selected',String(p.joint.index===comparison72.joint));b.dataset.jointId=p.joint.index;b.dataset.difference=kind;
   const text=document.createElement('span');text.className='dyn74PartName';text.textContent=D74.bilingual(p.joint);const flag=document.createElement('small');flag.textContent=kind==='pose'?'● 姿勢差 / Pose':kind==='curve'?'▲ 波形差 / Curve':'—';b.append(text,flag);b.onclick=()=>d74Select(p.joint.index);section.append(b);
  }native.append(group);popup.append(section);
 }
 native.value=String(comparison72.joint);const item=c.candidates.find(p=>p.joint.index===comparison72.joint),button=d74$('dyn74PartButton');button.textContent=(item?.kind==='pose'?'● ':item?.kind==='curve'?'▲ ':'')+D74.bilingual(item?.joint);button.dataset.difference=item?.kind||'none';
 const poseCount=c.candidates.filter(p=>p.kind==='pose').length,curveCount=c.candidates.filter(p=>p.kind==='curve').length;
 d74$('dyn74PartHint').textContent=c.y?'姿勢差 '+poseCount+'部位 ／ 波形差 '+curveCount+'部位（区間全体） / Differences over interval':'比較OFF / Comparison off';
 d74$('dyn74NextPart').disabled=!poseCount&&!curveCount;
}
function d74Axis(time,side,source,a){return a.config.alignment==='phase'?time/source.data.duration:side==='Y'&&v66StartSynced()?time/v66Rate():time;}
function d74Values(source,joint,kind,side,a){const s=D74.observable(source,joint,kind),factor=side==='Y'&&v66StartSynced()&&a.config.alignment==='raw'?v66Rate()**D74.kinds[kind].power:1;return{...s,values:s.values.map(v=>Number.isFinite(v)?v*factor:null),axes:s.times.map(t=>d74Axis(t,side,source,a))};}
const D75_PAIRS={'hips-chest':[['Hips','Pelvis'],['Spine2','Chest']],'chest-arm':[['Spine2','Chest'],['RightArm','R_UpperArm']],'arm-hand':[['RightArm','R_UpperArm'],['RightHand','R_Hand']]};
function d75Pair(c){const pair=D75_PAIRS[dynamics74.focus];return pair?pair.map(names=>c.x.data.joints.find(j=>names.includes(j.name))):null;}
function d75TimingText(){
 const el=d74$('dyn75TimingText'),button=d74$('dyn75NextTiming');if(!el)return;
 const c=dynamics74.cache,pair=c&&d75Pair(c),valid=pair?.every(Boolean),windows=dynamics74.windows||[];button.disabled=!windows.length;
 if(!valid){el.textContent=dynamics74.focus==='none'?'部位を選ぶと時間関係を強調 / Choose two parts':'この骨格の対象部位は未対応 / Unmapped parts';return;}
 const duration=c.x.data.duration||1,time=((Number(state._renderedAnimationTime)||0)%duration+duration)%duration,axis=v64TimelineAxis(time,'X',c.analysis),active=[...new Set(windows.filter(w=>axis>=w.start&&axis<=w.end).map(w=>w.side))];
 const label=D74.japanese(pair[0])+(dynamics74.timelineKind==='acceleration'?' 加速度↓':' 減速')+' ＋ '+D74.japanese(pair[1])+(dynamics74.timelineKind==='acceleration'?' 加速度↑':' 増速');
 el.replaceChildren();const title=document.createElement('span');title.textContent=label;const small=document.createElement('small');small.textContent=!windows.length?'該当区間なし / No overlap':active.length?'現在の同時区間 / Now: '+active.join(' / '):'同時区間 / Overlaps: X '+windows.filter(w=>w.side==='X').length+'・Y '+windows.filter(w=>w.side==='Y').length;el.append(title,small);el.title='同じ動作内で、前の部位の表示値が下がり、次の部位の表示値が上がる区間です。力や因果関係を推定していません。 / Kinematic overlap, not force transfer.';
}
function d75PlayNext(){const c=d74Data(),w=dynamics74.windows;if(!c||!w.length)return;const duration=c.x.data.duration||1,time=((Number(state._renderedAnimationTime)||0)%duration+duration)%duration,axis=v64TimelineAxis(time,'X',c.analysis),sorted=w.slice().sort((a,b)=>a.start-b.start),next=sorted.find(w=>w.start>axis+.04)||sorted[0];ux70PlayFrom(v64AxisToXTime(next.start,c.analysis));ux70Message('同時変化の区間を再生 / Playing timing overlap: '+next.side);}
function d74RenderTimeline(){
 if(!dynamics74.ready)return;const c=d74Data(),plot=d74$('tl64Plot');if(!c||!plot)return;v66UpdatePlaybackControls();
 const a=c.analysis,kind=dynamics74.timelineKind,spec=D74.kinds[kind],pair=d75Pair(c),focus=pair?.every(Boolean)?pair.map(j=>j.index):[],preferred=timeline62.selected.filter(id=>c.x.data.joints.some(j=>j.index===id)),changed=c.candidates.filter(p=>p.pose.changed).map(p=>p.joint.index),ids=[...new Set([...preferred,...changed,...focus])];if(!ids.length)ids.push(c.x.data.joints[0].index);
 const width=Math.max(300,plot.clientWidth||354),height=Math.max(120,plot.clientHeight||230),left=Math.min(126,width*.35),right=7,top=18,bottom=4,rowH=(height-top-bottom)/ids.length,[from,to]=v64AxisRange(a,'X'),span=Math.max(.0001,to-from),x=t=>left+(t-from)/span*(width-left-right);
 const rows=ids.map(id=>({joint:c.x.data.joints.find(j=>j.index===id),candidate:c.candidates.find(p=>p.joint.index===id),X:d74Values(c.x,id,kind,'X',a),Y:c.y?d74Values(c.y,id,kind,'Y',a):null}));
 const inRange=s=>s.values.filter((v,i)=>s.axes[i]>=from&&s.axes[i]<=to&&Number.isFinite(v)),common=Math.max(1e-8,...rows.flatMap(r=>[r.X,r.Y].filter(Boolean).flatMap(s=>inRange(s).map(Math.abs))));
 const changes=(source,id,side)=>{const raw=kind==='acceleration'?D74.rate(D74.observable(source,id,kind)):D74.observable(source,id,kind==='angular'?'angularChange':'speedChange').values,factor=side==='Y'&&v66StartSynced()&&a.config.alignment==='raw'?v66Rate()**(spec.power+1):1;return raw.map(v=>Number.isFinite(v)?v*factor:null);};
 const windows=[];if(focus.length===2)for(const side of ['X','Y']){const source=side==='X'?c.x:c.y;if(!source)continue;const first=rows.find(r=>r.joint.index===focus[0])[side],second=rows.find(r=>r.joint.index===focus[1])[side];for(const w of D74.timingWindows({...first,changes:changes(source,focus[0],side)},{...second,changes:changes(source,focus[1],side)},{threshold:kind==='acceleration'?1e-8:a.config.change,from,to}))windows.push({...w,side});}dynamics74.windows=windows;
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 '+width+' '+height);svg.setAttribute('width',width);svg.setAttribute('height',height);svg.setAttribute('role','img');svg.setAttribute('aria-label','部位間の時間関係 / Motion timing: '+spec.jp);Object.assign(svg.dataset,{rowCount:String(rows.length),scrubbable:'true',from:String(from),to:String(to)});
 const add=(tag,attrs,text,parent=svg)=>{const e=document.createElementNS(ns,tag);for(const[k,v]of Object.entries(attrs))e.setAttribute(k,String(v));if(text!==undefined)e.textContent=text;parent.append(e);return e;};
 for(let k=0;k<=4;k++){const t=from+span*k/4,px=x(t);add('line',{x1:px,x2:px,y1:top-5,y2:height-bottom,stroke:'#3e5c6b','stroke-width':.6,opacity:.5});add('text',{x:px,y:10,fill:'#c2dce6','font-size':9,'text-anchor':k===4?'end':k===0?'start':'middle'},a.config.alignment==='phase'?(100*t).toFixed(0)+'%':t.toFixed(2)+'s');}
 if(focus.length){const first=Math.min(...focus.map(id=>ids.indexOf(id))),last=Math.max(...focus.map(id=>ids.indexOf(id)));for(const w of windows){const r=add('rect',{x:x(w.start),y:top+first*rowH,width:Math.max(.5,x(w.end)-x(w.start)),height:(last-first+1)*rowH,fill:w.side==='X'?'#d9e6ef':'none','fill-opacity':.08,stroke:'#c3d2dc','stroke-opacity':.4,'stroke-width':.6,'stroke-dasharray':w.side==='Y'?'3 3':'none','data-timing-window':w.side,'data-from':w.start,'data-to':w.end});add('title',{},w.side+' '+D74.bilingual(pair[0])+' ↓ / '+D74.bilingual(pair[1])+' ↑ : '+w.start.toFixed(3)+'–'+w.end.toFixed(3),r);}}
 rows.forEach((r,index)=>{
  const y0=top+index*rowH,isFocus=focus.includes(r.joint.index),selected=r.joint.index===comparison72.joint,max=dynamics74.scale==='common'?common:Math.max(1e-8,...[r.X,r.Y].filter(Boolean).flatMap(s=>inRange(s).map(Math.abs))),lineH=Math.max(6,rowH-3),scaleY=v=>y0+lineH-v/max*(lineH-1),g=add('g',{'data-dynamics-row':r.joint.index,'data-difference':r.candidate?.kind||'none','data-timing-focus':isFocus});
  if(selected||isFocus)add('rect',{x:0,y:y0-1,width,height:rowH,fill:'#657b87',opacity:selected?.17:.07},undefined,g);
  const color=r.candidate?.kind==='pose'?'#ff9cd0':r.candidate?.kind==='curve'?'#ffd17d':'#d9eaf1';add('text',{x:2,y:y0+Math.min(12,rowH*.65),fill:color,'font-size':9,'font-weight':isFocus?'700':'400','data-part-label':'bilingual'},D74.bilingual(r.joint),g);
  add('line',{x1:left,x2:width-right,y1:y0+lineH,y2:y0+lineH,stroke:'#41606e','stroke-width':.4},undefined,g);
  for(const[side,s]of[['X',r.X],['Y',r.Y]]){if(!s)continue;let d='',started=false;for(let i=0;i<s.values.length;i++){const t=s.axes[i],v=s.values[i];if(t<from||t>to||!Number.isFinite(v)){started=false;continue;}d+=(started?'L':'M')+x(t).toFixed(2)+','+scaleY(v).toFixed(2)+' ';started=true;}add('path',{d:d.trim(),fill:'none',stroke:side==='X'?'#55d6be':v66Hex(v64Live.color),'stroke-width':isFocus?1.65:1.1,opacity:focus.length&&!isFocus?.5:1,'stroke-dasharray':side==='Y'?'4 2':'none','data-dynamics-side':side,'data-metric':kind,'data-scale':max,'data-unit':spec.unit},undefined,g);}
  const hit=add('rect',{x:0,y:y0,width:left-4,height:rowH,fill:'transparent','data-select-joint':r.joint.index},undefined,g);hit.style.cursor='pointer';hit.addEventListener('click',()=>d74Select(r.joint.index,false));
 });
 add('line',{id:'tl66Playhead',x1:left,x2:left,y1:top-5,y2:height-bottom,stroke:'#f0fcff','stroke-width':1.2,'pointer-events':'none'});
 let dragging=false;const seek=e=>{const box=svg.getBoundingClientRect(),px=(e.clientX-box.left)/box.width*width,axis=v66Clamp(from+(px-left)/(width-left-right)*span,from,to);cmp72Seek(v64AxisToXTime(axis,a));};svg.addEventListener('pointerdown',e=>{if(e.target.closest?.('[data-select-joint]'))return;dragging=true;svg.setPointerCapture(e.pointerId);seek(e);e.preventDefault();});svg.addEventListener('pointermove',e=>{if(dragging)seek(e);});svg.addEventListener('pointerup',()=>{dragging=false;});svg.addEventListener('pointercancel',()=>{dragging=false;});
 plot.replaceChildren(svg);plot.dataset.rowCount=rows.length;plot.dataset.design='continuous-xy-curves-with-timing-focus';v66SvgState={svg,scaleX:x,from,to,top,height,compatible:!!c.y,analysis:a};v66Tick();
 d74$('dyn74TimelineUnit').textContent=spec.jp+' / '+spec.en+' ['+spec.unit+']';d74$('dyn74TimelineUnit').title=dynamics74.scale==='part'?'行ごとにX/Y共通の最大値で正規化 / Per-row scale':'全部位の共通尺度 / Shared scale';d74$('dyn74TimelineLegend').textContent='X 実線 / solid　Y 破線 / dashed · 薄帯＝同時変化 / overlap';d75TimingText();
}
function d74Update(){
 if(!dynamics74.ready)return;const c=d74Data();if(!c)return;if(dynamics74.pickerSignature!==dynamics74.signature)d74Populate();const target=ux70.target,label=target==='off'?'非表示 / Off':target==='central'?'中央全身 / Full body':'複眼部位 / Body views';d74$('dyn74TargetState').textContent='選択中 / Selected: '+label;
 const title=comparison72.view==='events'?'X 実線 / solid　Y 破線 / dashed · 薄帯＝同時変化 / overlap':'● 姿勢差 / Pose　▲ 波形差 / Curve（選択区間全体）';
 d74$('cmp72Meaning').textContent=title;
 const part=c.candidates.find(p=>p.joint.index===comparison72.joint);d74$('dyn74PartButton').dataset.difference=part?.kind||'none';
}
function d74Install(){
 if(dynamics74.ready)return;if(!window.__Comparison72?.ready){setTimeout(d74Install,40);return;}
 tl63Name=j=>D74.japanese(j);v48JointLabel=j=>D74.japanese(j);
 const originalAppendMarker=appendMotionMarkerV51;
 appendMotionMarkerV51=function(...args){originalAppendMarker(...args);const marker=motionMarkerLayer.lastElementChild,name=marker?.dataset.jointName;if(name)marker.title=D74.bilingual(name)+marker.title.slice(name.length);};
 const panel=d74$('ux70Paneldifference'),row=panel.querySelector('.ux70-row'),heading=row.querySelector('strong');heading.textContent='差分マーカー表示形式 / Difference marker display';heading.id='dyn74TargetTitle';
 const labels={off:'非表示 / Off',central:'中央全身 / Full body',facets:'複眼部位 / Body views'};
 for(const b of panel.querySelectorAll('[data-target]')){b.textContent=labels[b.dataset.target];b.setAttribute('aria-label',labels[b.dataset.target]);}
 const state=document.createElement('div');state.id='dyn74TargetState';state.setAttribute('role','status');row.after(state);panel.querySelector('.ux70-note').textContent='一つ選択 / Choose one';panel.querySelector('p').textContent='同時刻の姿勢差で着色 / Colors show pose differences at the same time.';
 const part=d74$('tl62WaveJoint');part.hidden=true;part.setAttribute('aria-hidden','true');part.style.display='none';d74$('cmp72Metric').hidden=true;d74$('tl66WaveMode').hidden=true;
 const picker=document.createElement('div');picker.id='dyn74PartPicker';const button=document.createElement('button');button.id='dyn74PartButton';button.type='button';button.setAttribute('role','combobox');button.setAttribute('aria-label','比較する身体部位 / Compare body part');button.setAttribute('aria-haspopup','listbox');button.setAttribute('aria-expanded','false');button.setAttribute('aria-controls','dyn74PartOptions');button.onclick=()=>d74Popup(!dynamics74.popup);
 const quantity=document.createElement('select');quantity.id='dyn74WaveQuantity';quantity.setAttribute('aria-label','波形の物理量 / Waveform quantity');for(const [value,spec]of Object.entries(D74.kinds)){const o=document.createElement('option');o.value=value;o.textContent=spec.jp+' / '+spec.en;quantity.append(o);}quantity.value=dynamics74.kind;quantity.onchange=()=>d74SetKind(quantity.value);
 picker.append(button,quantity);d74$('cmp72WaveTools').prepend(picker);
 const hint=document.createElement('div');hint.id='dyn74PartHint';const next=document.createElement('button');next.id='dyn74NextPart';next.type='button';next.textContent='次の差分部位 / Next';next.onclick=()=>{const c=d74Data(),parts=c.candidates.filter(p=>p.kind!=='none'),i=parts.findIndex(p=>p.joint.index===comparison72.joint);if(parts.length)d74Select(parts[(i+1)%parts.length].joint.index);};const note=document.createElement('div');note.id='dyn74PartSummary';note.append(hint,next);d74$('cmp72WaveTools').after(note);
 const popup=document.createElement('div');popup.id='dyn74PartPopup';popup.hidden=true;const opts=document.createElement('div');opts.id='dyn74PartOptions';opts.setAttribute('role','listbox');opts.setAttribute('aria-label','日英併記の比較部位 / Bilingual body parts');popup.append(opts);d74$('cmp72WavePanel').append(popup);
 popup.addEventListener('keydown',e=>{if(e.key==='Escape'){d74Popup(false);button.focus();return;}if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;const buttons=[...opts.querySelectorAll('button')],i=buttons.indexOf(document.activeElement);buttons[(i+(e.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length]?.focus();e.preventDefault();});button.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){d74Popup(true);opts.querySelector('[aria-selected="true"]')?.focus();e.preventDefault();}});document.addEventListener('click',e=>{if(dynamics74.popup&&!popup.contains(e.target)&&!button.contains(e.target))d74Popup(false);});
 const timelineTools=document.createElement('div');timelineTools.id='dyn74TimelineTools';const timelineMetric=document.createElement('select');timelineMetric.id='dyn74TimelineQuantity';timelineMetric.setAttribute('aria-label','タイムラインの物理量 / Timeline quantity');for(const key of ['speed','angular','acceleration']){const o=document.createElement('option');o.value=key;o.textContent=D74.kinds[key].jp+' / '+D74.kinds[key].en;timelineMetric.append(o);}timelineMetric.value=dynamics74.timelineKind;timelineMetric.onchange=()=>{dynamics74.timelineKind=timelineMetric.value;d74RenderTimeline();};
 const scale=document.createElement('select');scale.id='dyn74Scale';scale.setAttribute('aria-label','タイムラインの尺度 / Timeline scale');scale.innerHTML='<option value="part">部位別尺度 / Per part</option><option value="common">共通尺度 / Shared</option>';scale.onchange=()=>{dynamics74.scale=scale.value;d74RenderTimeline();};const focus=document.createElement('select');focus.id='dyn75Focus';focus.setAttribute('aria-label','時間関係を比較する部位 / Timing focus');
 for(const [value,label]of [['none','全部位 / All parts'],['hips-chest','骨盤と胸部 / Hips & chest'],['chest-arm','胸部と右上腕 / Chest & arm'],['arm-hand','右上腕と右手 / Arm & hand']]){const o=document.createElement('option');o.value=value;o.textContent=label;focus.append(o);}focus.value=dynamics74.focus;focus.onchange=()=>{dynamics74.focus=focus.value;d74RenderTimeline();};timelineTools.append(timelineMetric,focus);
 const unit=document.createElement('div');unit.id='dyn74TimelineUnit';const legend=document.createElement('div');legend.id='dyn74TimelineLegend';const scaleRow=document.createElement('div');scaleRow.id='dyn75ScaleRow';scaleRow.append(unit,scale);d74$('tl64PlotWrap').prepend(timelineTools,scaleRow);d74$('tl64PlotWrap').append(legend);
 const focusInfo=document.createElement('div');focusInfo.id='dyn75TimingInfo';const infoText=document.createElement('div');infoText.id='dyn75TimingText';const nextTiming=document.createElement('button');nextTiming.id='dyn75NextTiming';nextTiming.type='button';nextTiming.textContent='次の区間を再生 / Play next';nextTiming.onclick=d75PlayNext;focusInfo.append(infoText,nextTiming);d74$('tl64PlotWrap').append(focusInfo);d74$('tl66Legend').hidden=true;d74$('tl66Legend').style.display='none';
 d74$('cmp72Tabwave').textContent='波形比較 / Waveform comparison';d74$('cmp72Tabevents').textContent='運動ダイナミクスタイムライン / Motion dynamics';
 const originalRows=cmp72Rows,originalDraw=cmp72DrawWave,originalUpdate=cmp72Update,originalView=cmp72View,originalPunch=cmp72Punch;
 cmp72Rows=d74Rows;cmp72Populate=d74Populate;
 cmp72WaveValue=function(row,side,index,a){const spec=D74.kinds[row.kind],v=(spec.signed?row.changes:row.speed)[index];return Number.isFinite(v)?v*(side==='Y'&&v66StartSynced()&&a.config.alignment==='raw'?v66Rate()**spec.power:1):null;};
 cmp72DrawWave=function(){if(!dynamics74.ready)return;comparison72.metric=dynamics74.kind.startsWith('angular')?'angular':'linear';v66WaveMode=D74.kinds[dynamics74.kind].signed?'change':'speed';originalDraw();const s=D74.kinds[dynamics74.kind];if(comparison72.wave){comparison72.wave.unit=s.unit;comparison72.wave.svg.setAttribute('aria-label','X/Y '+s.jp+' / '+s.en+' ['+s.unit+']');d74$('cmp72Axes').textContent=(timeline62.analysis.config.alignment==='phase'?'横：局面 / Phase [%]　縦：':'横：時刻 / Time [s]　縦：')+s.jp+' / '+s.en+' ['+s.unit+']';d74$('tl62WaveLegend').textContent='X 実線 / solid　Y 破線 / dashed · X/Y共通尺度 / Shared scale';cmp72Tick();}};
 v66DrawWave=cmp72DrawWave;tl62Wave=cmp72DrawWave;
 cmp72Update=function(){originalUpdate();d74Update();};cmp72View=function(view){originalView(view);d74$('dyn74TimelineTools').hidden=comparison72.view!=='events';};
 cmp72Punch=function(motion){dynamics74.kind='angular';quantity.value='angular';dynamics74.signature='';originalPunch(motion);d74Populate();cmp72DrawWave();ux70PlayFrom(0);};
 __Comparison72.punch=cmp72Punch;__Comparison72.show=cmp72View;__Comparison72.rows=d74Rows;
 d74$('tl62WaveJoint').onchange=()=>d74Select(Number(d74$('tl62WaveJoint').value));
 const compat=()=>d74SetKind(d74$('cmp72Metric').value==='angular'?(d74$('tl66WaveMode').value==='change'?'angularChange':'angular'):(d74$('tl66WaveMode').value==='change'?'speedChange':'speed'));
 d74$('cmp72Metric').onchange=compat;d74$('tl66WaveMode').onchange=compat;
 v66Render=d74RenderTimeline;v64Render=d74RenderTimeline;__LiveDynamicsV64.render=d74RenderTimeline;__LiveDynamicsV64.refresh=d74RenderTimeline;__TimelineLiveV66.render=d74RenderTimeline;
 const forceNote=document.createElement('div');forceNote.id='dyn74Interpretation';forceNote.textContent='速度・加速度の時間関係 / Kinematic timing';forceNote.title='力・トルクやエネルギーの伝達は算出していません。運動の増減と順序を比較します。 / Force and energy transfer are not estimated.';d74$('liveDynamicsDock').append(forceNote);
 const style=document.createElement('style');style.id='dynamics74Styles';style.textContent=`
 body.ux71-layout #ux70Paneldifference .ux70-row>strong{display:block!important;width:100%;font-size:10px!important;line-height:1.3}
 body.ux71-layout #ux70Paneldifference .ux70-row>.ux70-note,body.ux71-layout #ux70Paneldifference>p{display:none}
 #dyn74TargetState{font-size:9px;margin-top:3px;color:#bcecf5}
 body.ux71-layout #ux70Targets{display:grid;grid-template-columns:.75fr 1fr 1.1fr;width:100%}body.ux71-layout #ux70Targets button{font-size:10px;padding:6px 4px;white-space:normal;min-height:30px;background:#173447;border:1px solid #527188;color:#d3e0e7}
 body.ux71-layout #ux70Targets button[aria-pressed="true"]{background:#097b90;border:2px solid #a1f7ff;color:#fff;box-shadow:0 0 0 1px #075466;font-weight:750}#ux70Targets button[aria-pressed="true"]:before{content:'✓ ';color:#fff}
 #cmp72Tabs button{white-space:normal!important;min-height:32px;font-size:9px!important;line-height:1.2!important}
 #cmp72WavePanel{position:relative}#cmp72WaveTools{display:block!important}#dyn74PartPicker{display:flex;gap:4px;width:100%}
 #dyn74PartButton{flex:1;min-width:0;white-space:normal;text-align:left;font-size:10px;padding:4px 6px;min-height:30px}#dyn74WaveQuantity{width:110px;max-width:40%;font-size:9px;padding:3px;min-height:30px}
 #dyn74PartButton[data-difference="pose"]{color:#ffabd4;border-color:#e174b5}#dyn74PartButton[data-difference="curve"]{color:#ffd790;border-color:#c69d5d}
 #dyn74PartSummary{display:flex;align-items:center;gap:3px;justify-content:space-between;font-size:9px;color:#cfe9f2;flex:0 0 auto}#dyn74PartHint{font-size:9px;line-height:1.25}#dyn74NextPart{font-size:9px;padding:3px;white-space:nowrap;min-height:22px}
 #dyn74PartPopup{position:absolute;top:34px;left:0;right:0;max-height:min(260px,85%);overflow:auto;background:#102c40;border:1px solid #78d7e8;border-radius:6px;box-shadow:0 5px 14px #000a;z-index:60;padding:4px;scrollbar-width:thin}#dyn74PartPopup[hidden]{display:none}
 .dyn74GroupTitle{font-size:10px;font-weight:700;padding:5px;color:#d8f4fc;background:#173b50}#dyn74PartOptions button{display:flex;justify-content:space-between;gap:4px;align-items:center;width:100%;border:0;border-bottom:1px solid #304b5b;border-radius:0;background:#102c40;min-height:30px;padding:5px;font-size:11px;text-align:left}
 #dyn74PartOptions button[data-difference="pose"]{color:#ffa4d1;background:#40253b}#dyn74PartOptions button[data-difference="curve"]{color:#ffd18b;background:#3b3223}#dyn74PartOptions button[aria-selected="true"]{outline:2px solid #72e6ef;outline-offset:-2px}#dyn74PartOptions small{font-size:8px;white-space:nowrap}
 body.ux71-layout #ux71Sidebar #tl64PlotWrap{flex-direction:column!important;gap:3px;overflow:hidden!important}body.ux71-layout #ux71Sidebar #tl64PlotWrap:not([hidden]){display:flex!important}
 #dyn74TimelineTools{display:flex;gap:4px;flex:0 0 auto}#dyn74TimelineTools select{min-width:0;max-width:100%;font-size:9px;padding:3px;min-height:24px}#dyn74TimelineQuantity{flex:1;width:58%}#dyn74Scale{width:42%}
 #dyn74TimelineUnit,#dyn74TimelineLegend,#dyn74Interpretation{font-size:8.5px;line-height:1.25;color:#c8dfe8;flex:0 0 auto}
 body.ux71-layout #tl64Plot{display:block!important;flex:1 1 auto;min-height:120px!important;width:100%;overflow:hidden}body.ux71-layout #tl64Plot svg{width:100%;height:100%;display:block}
 body.ux71-layout #cmp72Meaning{font-size:8.5px;line-height:1.3;max-height:24px;overflow:hidden}
 body.ux71-layout #ux71Controls{max-height:min(170px,calc(100% - 280px))}
 body.ux71-layout #ux71Sidebar:has(#liveDynamicsDock[data-comparison-view="events"]) #ux71Controls{max-height:min(115px,calc(100% - 320px))}

 #dyn75Focus{width:57%;min-width:0;font-size:9px}#dyn74TimelineQuantity{width:43%}
 #dyn75ScaleRow{display:flex;align-items:center;gap:4px;flex:0 0 auto}#dyn74TimelineUnit{flex:1;min-width:0}#dyn74Scale{width:108px;max-width:38%;min-height:20px;font-size:8px;padding:2px}
 #dyn75TimingInfo{display:flex;align-items:center;gap:4px;justify-content:space-between;flex:0 0 auto;min-height:27px;color:#deebf1;font-size:9px;line-height:1.3}#dyn75TimingText{min-width:0;flex:1}#dyn75TimingText small{display:block;font-size:8px;color:#b6cbd6}#dyn75NextTiming{width:90px;font-size:8px;line-height:1.2;padding:3px;min-height:25px;white-space:normal;flex:0 0 auto}
 #liveDynamicsDock[data-comparison-view="events"] #cmp72Meaning,#liveDynamicsDock[data-comparison-view="events"] #dyn74Interpretation{display:none!important}
 #dyn74TimelineLegend{font-size:8px;line-height:1.2}
 @media(max-width:899px){body.ux71-layout #ux71Controls,body.ux71-layout #ux71Sidebar:has(#liveDynamicsDock[data-comparison-view="events"]) #ux71Controls{max-height:none}body.ux71-layout #ux71Sidebar>#liveDynamicsDock{height:400px!important;flex-basis:400px}}
 `;document.head.append(style);
 dynamics74.ready=true;d74Populate();cmp72DrawWave();cmp72View('wave');window.addEventListener('resize',()=>{cmp72DrawWave();d74RenderTimeline();});setInterval(d75TimingText,120);
}
window.__DynamicsUI74={get ready(){return dynamics74.ready;},get kind(){return dynamics74.kind;},get focus(){return dynamics74.focus;},get windows(){return dynamics74.windows;},data:d74Data,setKind:d74SetKind,select:d74Select,render:d74RenderTimeline};
setTimeout(d74Install,0);
