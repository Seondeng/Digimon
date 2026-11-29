const nativeOverlayHost=Boolean(window.chrome&&window.chrome.webview);
let nativeOverlayOpen=new Set();
if(nativeOverlayHost)window.chrome.webview.addEventListener('message',event=>{const message=event.data;if(message&&message.kind==='overlay-status'&&Array.isArray(message.open)){nativeOverlayOpen=new Set(message.open);window.dispatchEvent(new Event('native-overlay-status'));}});
// Each changed menu gets its own revision. Keep unchanged entries unchanged on later releases.
const menuUpdateRevisions={'오버레이':'2.1.1-guide-menus','암흑던전 HARD':'2026-10-21-dark-floors-1','로얄 베이스':'2026-10-21-materials-1' ,'지하통로 HARD':'2.1.1-floor-maps','미궁 HARD':'2.1.1-materials','송곳산 던전':'2.1.1-materials'};
const updateSeenKey='seondeng-menu-updates-v1';
let seenMenuUpdates={};try{seenMenuUpdates=JSON.parse(localStorage.getItem(updateSeenKey)||'{}')||{};}catch{}
function refreshUpdateBadges(){document.querySelectorAll('[data-name]').forEach(el=>{const name=el.dataset.name,rev=menuUpdateRevisions[name];let badge=el.querySelector('.menu-new');const unread=rev&&seenMenuUpdates[name]!==rev;if(unread&&!badge){badge=document.createElement('span');badge.className='menu-new';badge.textContent='NEW';badge.setAttribute('aria-label','업데이트된 내용');(el.classList.contains('card')?el.querySelector('h3'):el).append(badge);}else if(!unread&&badge)badge.remove();});}
function markMenuViewed(name){if(!menuUpdateRevisions[name])return;seenMenuUpdates[name]=menuUpdateRevisions[name];try{localStorage.setItem(updateSeenKey,JSON.stringify(seenMenuUpdates));}catch{}refreshUpdateBadges();}
window.addEventListener('storage',e=>{if(e.key===updateSeenKey){try{seenMenuUpdates=JSON.parse(e.newValue||'{}')||{};}catch{seenMenuUpdates={};}refreshUpdateBadges();}});
window.addEventListener('DOMContentLoaded',refreshUpdateBadges);
const overlaySettingsKey='seondeng-overlay-settings-v1';
let overlaySettings={opacity:100,sound:true,materials:[]};try{Object.assign(overlaySettings,JSON.parse(localStorage.getItem(overlaySettingsKey)||'{}'));}catch{}
const overlayViews=[['maze-hard','미궁 HARD'],['royal-base','로얄 베이스'],['waterspace','워터스페이스'],['dark-hard','암흑던전 HARD'],['xuanwumon','현무몬 던전'],['baihumon','백호몬 던전'],['zhuqiaomon','주작몬 던전'],['azulongmon','청룡몬 던전'],['spike-mountain','송곳산 던전'],['underground-hard','지하통로 HARD'],['unforest','언더포레스트'],['hellsfield','헬즈필드'],['quiz','퀴즈'],['infinite-mountain','무한산']];
const materialOverlayViews=[['maze-materials','미궁 HARD 재료','미궁 HARD'],['materials','로얄 베이스 재료','로얄 베이스'],['dark-materials','암흑던전 HARD 재료','암흑던전 HARD'],['xuanwu-materials','현무몬 던전 재료','현무몬 던전'],['baihu-materials','백호몬 던전 재료','백호몬 던전'],['zhuqiao-materials','주작몬 던전 재료','주작몬 던전'],['spike-materials','송곳산 던전 재료','송곳산 던전'],['underground-materials','지하통로 HARD 재료','지하통로 HARD']];
const dungeonOverlayViews=overlayViews.slice();
const growthOverlayViews=[['trait-chance','특성 확률 계산기']];
overlayViews.push(...growthOverlayViews);
overlayViews.push(...materialOverlayViews.map(([id,label])=>[id,label]));
const materialNames=['굼비라','마구라','마니라','미히라','바지라','비가라','산티라','신드라','안티라','인다라','카두라','파지라'];
function saveOverlaySettings(){try{localStorage.setItem(overlaySettingsKey,JSON.stringify(overlaySettings));}catch{}}
function isOverlayLocked(id){const entry=overlayViews.find(row=>row[0]===id);return Boolean(entry&&typeof publicLockedNames!=='undefined'&&publicLockedNames.has((materialOverlayViews.find(row=>row[0]===id)||[])[2]||entry[1]));}
function renderOverlaySettings(){
 const panel=document.querySelector('#reviewPanel');
 if(!window.overlayWindows)window.overlayWindows={};
 if(window.overlayCompanion&&!window.overlayCompanion.closed){window.overlayCompanion.close();window.overlayCompanion=null;}
 const renderCard=([id,name],materials=false)=>materials?`<article class="overlay-dungeon-card overlay-material-card" data-overlay-card="${id}" ${isOverlayLocked(id)?'data-overlay-locked="true"':''}><div class="overlay-dungeon-body"><div class="overlay-dungeon-title"><h3>${name}${isOverlayLocked(id)?' 🔒':''}</h3><button type="button" class="dungeon-switch" data-overlay-toggle="${id}" role="switch" aria-checked="false" aria-label="${name} ${growthOverlayViews.some(row=>row[0]===id)?'계산기창':'재료창'}" ${isOverlayLocked(id)?'disabled':''}><span class="dungeon-switch-word">OFF</span><span class="dungeon-switch-knob"></span></button></div></div></article>`:`<article class="overlay-dungeon-card ${materials?'overlay-material-card':''}" data-overlay-card="${id}" ${isOverlayLocked(id)?'data-overlay-locked="true"':''}>${materials?'':'<div class="overlay-dungeon-art" aria-hidden="true"></div>'}<div class="overlay-dungeon-body"><div class="overlay-dungeon-title"><h3>${name}${isOverlayLocked(id)?' 🔒':''}</h3><button type="button" class="dungeon-switch" data-overlay-toggle="${id}" role="switch" aria-checked="false" aria-label="${name} ${materials?'재료창':'공략창'}${isOverlayLocked(id)?' · 배포용 잠금':''}" ${isOverlayLocked(id)?'disabled':''}><span class="dungeon-switch-word">OFF</span><span class="dungeon-switch-knob"></span></button></div><span class="overlay-card-tag">${materials?'재료':'지도 · 공략'}</span><p>${materials?(id==='materials'?'로얄 베이스 열쇠 재료별 몬스터 정보와 위치를 확인합니다.':'재료 정보를 작은 별도 창으로 확인합니다.'):'지도와 공략을 작은 별도 창으로 열어 게임 옆에 두고 볼 수 있습니다.'}</p><span class="overlay-card-status" role="status">꺼짐</span></div></article>`;
 panel.innerHTML=`<div class="overlay-settings overlay-card-page"><section aria-labelledby="growthOverlayHeading"><div class="overlay-grid-heading"><h2 id="growthOverlayHeading">성장 오버레이</h2></div><div class="overlay-dungeon-grid overlay-material-grid">${growthOverlayViews.map(row=>renderCard(row,true)).join('')}</div></section><section aria-labelledby="materialOverlayHeading"><div class="overlay-grid-heading"><h2 id="materialOverlayHeading">재료 오버레이</h2></div><div class="overlay-dungeon-grid overlay-material-grid">${materialOverlayViews.map(row=>renderCard(row,true)).join('')}</div></section><section aria-labelledby="dungeonOverlayHeading"><div class="overlay-grid-heading"><h2 id="dungeonOverlayHeading">던전 오버레이</h2><p class="wbnote">필요한 던전을 켜고, 별도 창으로 지도와 공략을 확인하세요.</p></div><div class="overlay-dungeon-grid">${dungeonOverlayViews.map(row=>renderCard(row)).join('')}</div></section></div>`;
 const switches=[...panel.querySelectorAll('[data-overlay-toggle]')];
 const syncCard=(id)=>{const button=panel.querySelector('[data-overlay-toggle="'+id+'"]'),card=panel.querySelector('[data-overlay-card="'+id+'"]');if(!button)return;const ref=window.overlayWindows[id],on=!isOverlayLocked(id)&&(nativeOverlayHost?nativeOverlayOpen.has(id):Boolean(ref&&!ref.closed));button.setAttribute('aria-checked',String(on));button.querySelector('.dungeon-switch-word').textContent=on?'ON':'OFF';card.classList.toggle('is-on',on);const status=card.querySelector('.overlay-card-status');if(status)status.textContent=isOverlayLocked(id)?'배포용 잠금':on?'공략창 열림':'꺼짐';};
 overlayViews.forEach(([id,name])=>{const card=panel.querySelector('[data-overlay-card="'+id+'"]');const source=[...document.querySelectorAll('#cards .card')].find(el=>el.dataset.name===(id==='materials'?'로얄 베이스':name));if(source&&card&&card.querySelector('.overlay-dungeon-art')){const art=source.querySelector('.art'),style=getComputedStyle(art),dest=card.querySelector('.overlay-dungeon-art');dest.style.backgroundImage=style.backgroundImage;dest.style.backgroundPosition=style.backgroundPosition;}syncCard(id);});
 switches.forEach(button=>{const id=button.dataset.overlayToggle;button.onclick=()=>{if(isOverlayLocked(id)){showPublicLock(overlayViews.find(row=>row[0]===id)[1]);return;}if(nativeOverlayHost){window.chrome.webview.postMessage((nativeOverlayOpen.has(id)?'overlay-close:':'overlay-open:')+id);return;}const ref=window.overlayWindows[id];const closing=Boolean(ref&&!ref.closed);if(closing){ref.close();delete window.overlayWindows[id];}else{const url=new URL(location.href);url.hash='companion?view='+encodeURIComponent(id);window.overlayWindows[id]=window.open(url.href,'seondeng-guide-'+id,'popup=yes,width=460,height=680,resizable=yes,scrollbars=yes');}syncCard(id);if(!closing&&!window.overlayWindows[id]){const status=panel.querySelector('[data-overlay-card="'+id+'"] .overlay-card-status');if(status)status.textContent='팝업을 허용한 뒤 다시 켜주세요.';else window.alert('재료 창을 열려면 팝업을 허용해 주세요.');}};});
 if(nativeOverlayHost){window.chrome.webview.postMessage('overlay-status');}  if(window.overlayWindowWatch)clearInterval(window.overlayWindowWatch);window.overlayWindowWatch=setInterval(()=>{if(!document.querySelector('.overlay-dungeon-grid')){clearInterval(window.overlayWindowWatch);return;}overlayViews.forEach(([id])=>syncCard(id));},700);
}
function openCompanion(){
 const q=new URLSearchParams(location.hash.split('?')[1]||''),view=q.get('view')||'maze-hard';
 if(isOverlayLocked(view)){showPublicLock(overlayViews.find(row=>row[0]===view)[1]);return;}document.body.classList.add('companion-mode','companion-compact');
 const previous=document.querySelector('.companion-toolbar');if(previous)previous.remove();
 const toolbar=document.createElement('header');toolbar.className='companion-toolbar';
 toolbar.innerHTML=`<div class="companion-titlebar"><div class="companion-drag-handle" aria-label="창 이동" title="잡고 끌어서 창 이동"></div><div class="companion-window-buttons"><button type="button" id="companionCollapse" aria-label="내용 접기" aria-expanded="true">−</button><button type="button" id="companionClose" aria-label="창 닫기" title="오버레이 창 닫기">X</button></div></div><div class="companion-controls"><select id="companionView" aria-label="오버레이 선택"></select><div id="companionSectionControls"></div>${nativeOverlayHost?'<label class="companion-opacity">전체 투명도 <input type="range" min="25" max="100" step="1" value="82" id="companionOpacity"><output id="companionOpacityValue">82%</output></label>':'<div class="companion-native-note">게임이 비치는 투명창은 EXE에서 사용할 수 있습니다.</div>'}</div>`;
 document.body.prepend(toolbar);
 if(nativeOverlayHost){const slider=toolbar.querySelector('#companionOpacity');slider.oninput=()=>{toolbar.querySelector('#companionOpacityValue').textContent=slider.value+'%';window.chrome.webview.postMessage('overlay-opacity:'+slider.value);};const handle=toolbar.querySelector('.companion-drag-handle');let dragging=false;
handle.onpointerdown=event=>{if(event.button!==0)return;event.preventDefault();dragging=true;handle.setPointerCapture(event.pointerId);window.chrome.webview.postMessage('overlay-drag-start');};
handle.onpointermove=()=>{if(dragging)window.chrome.webview.postMessage('overlay-drag-move');};
const endDrag=()=>{if(dragging){dragging=false;window.chrome.webview.postMessage('overlay-drag-end');}};
handle.onpointerup=event=>{endDrag();if(handle.hasPointerCapture(event.pointerId))handle.releasePointerCapture(event.pointerId);};handle.onpointercancel=endDrag;handle.onlostpointercapture=endDrag;}

 const selector=toolbar.querySelector('#companionView');
 const views=overlayViews;
 views.forEach(([id,label])=>{const option=document.createElement('option');option.value=id;option.textContent=label+(isOverlayLocked(id)?' 🔒':'');option.disabled=isOverlayLocked(id);selector.append(option);});
 selector.value=views.some(v=>v[0]===view)?view:'maze-hard';
 function syncSections(){
  const host=toolbar.querySelector('#companionSectionControls');host.replaceChildren();
  let sets=[];
  if(!materialOverlayViews.some(row=>row[0]===selector.value)){
   if(selector.value==='dark-hard')sets=[['종류',document.querySelectorAll('.dark-guide-menu button')],['층',document.querySelectorAll('.dark-floor-menu button')]];
   else if(selector.value==='underground-hard')sets=[['공략',document.querySelectorAll('#reviewPanel > .baihuguide > .baihumenu button')],['지도 층',document.querySelectorAll('.underground-floor-menu button')],['보스',document.querySelectorAll('#undergroundGuideContent .baihumenu button')]];
   else if(['baihumon','xuanwumon','zhuqiaomon','spike-mountain'].includes(selector.value))sets=[['공략',document.querySelectorAll('.baihumenu button')]];
   else if(selector.value==='royal-base'||selector.value==='maze-hard')sets=[['층 및 재료',document.querySelectorAll('#floorTabs button')]];
  }
  sets.forEach(([label,nodes])=>{if(!nodes.length)return;const select=document.createElement('select');select.setAttribute('aria-label',label);Array.from(nodes).forEach((btn,i)=>{const option=document.createElement('option');option.value=i;option.textContent=btn.textContent.trim();option.selected=btn.classList.contains('selected');select.append(option);});select.onchange=()=>{nodes[Number(select.value)].click();syncSections();};host.append(select);});
 }
 function showView(){
  const selected=selector.value;if(isOverlayLocked(selected)){showPublicLock(overlayViews.find(row=>row[0]===selected)[1]);return;}
  const material=materialOverlayViews.find(row=>row[0]===selected);if(selected==='trait-chance')openReview('특성 확률');else if(material)openReview(material[2],4);else if(selected==='royal-base')openDungeon('로얄 베이스');else if(selected==='maze-hard')openDungeon('미궁 HARD');else if(selected==='waterspace')openReview('워터스페이스',1);else if(selected==='dark-hard')openReview('암흑던전 HARD',1);else{const entry=overlayViews.find(([id])=>id===selected);openReview(entry?entry[1]:'백호몬 던전',1);}
  syncSections();history.replaceState(null,'','#companion?view='+encodeURIComponent(selected));
 }
 selector.onchange=showView;toolbar.querySelector('#companionClose').onclick=()=>{if(nativeOverlayHost)window.chrome.webview.postMessage('overlay-close-self');else window.close();};toolbar.querySelector('#companionCollapse').onclick=()=>{const collapsed=document.body.classList.toggle('companion-collapsed');const btn=toolbar.querySelector('#companionCollapse');btn.textContent=collapsed?'+':'−';btn.setAttribute('aria-expanded',String(!collapsed));};showView();
}


