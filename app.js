// Quản lý tài khoản - mã xử lý
'use strict';
{
const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const p2=n=>String(n).padStart(2,'0');
const fmtT=ms=>{const d=new Date(ms);return p2(d.getHours())+':'+p2(d.getMinutes())};
const fmtD=ms=>{const d=new Date(ms);return p2(d.getDate())+'/'+p2(d.getMonth()+1)+'/'+d.getFullYear()};
let rows=[],local=true,pending=false;
const LS='dangnhap_rows_v1';
const tb=$('rows');

function left(ms){const m=Math.ceil((ms-Date.now())/60000);if(m<=0)return null;const d=Math.floor(m/1440),h=Math.floor(m%1440/60);return d?d+' ngày'+(h?' '+h+'g':''):(h?h+'g ':'')+(m%60)+'p'}
const key=r=>r&&(r.nextAt||r.login)||null;
const toIn=ms=>{const d=new Date(ms);return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())+'T'+p2(d.getHours())+':'+p2(d.getMinutes())};
function next(r){
  if(!r)return '';
  if(!key(r))return '<span class="set">chạm để đặt giờ</span>';
  const nx=nxt(r),l=left(nx),due=cfg.on&&!l&&r.ack!==key(r);
  return `<div class="dt"><b>${fmtT(nx)}</b><small>${fmtD(nx)} <span class="chip ${l?'wait':due?'due':'ready'}">${l?'còn '+l:'đã đến giờ'}</span></small></div>`;
}
const editing=()=>tb.contains(document.activeElement)&&document.activeElement.tagName==='INPUT';
function render(){
  if(editing()){pending=true;return}
  pending=false;
  const list=[...rows].sort((a,b)=>(a.stt||0)-(b.stt||0));
  const n=Math.max(Number(cfg.rows)||0,list.length);let h='';
  for(let i=0;i<n;i++){
    const r=list[i];
    h+=`<tr${r?` data-id="${esc(r.id)}"`:''}><td class="stt"><span>${i+1}</span></td>`+
      `<td class="in"><input class="tk" value="${esc(r?.tk)}" placeholder="${r?'':'+ thêm'}" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="next" aria-label="Tài khoản dòng ${i+1}"></td>`+
      `<td class="in"><input class="nd" value="${esc(r?.nd)}" autocomplete="off" enterkeyhint="done" aria-label="Nội dung công việc dòng ${i+1}"></td>`+
      `<td class="btn">${r?`<div class="pair"><button class="login" aria-label="Đăng nhập"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button><button class="cancel" aria-label="Huỷ phiên"${key(r)?'':' disabled'}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M7 7l10 10M17 7L7 17"/></svg></button></div>`:''}</td><td class="nx">${r?`<div class="nxv">${next(r)}</div>`:''}</td></tr>`;
  }
  tb.innerHTML=h;
  fitAll();
  refreshTimes();
}
const DEF={on:true,sound:true,vib:true,gio:5,pre:0,rep:0,tone:'bip',rows:7};
let cfg={...DEF};const CS='dangnhap_cfg_v1';
const H=()=>Number(cfg.gio)||5;
const nxt=r=>r.nextAt||r.login+H()*3600000;
function isDue(r){return r&&key(r)&&r.ack!==key(r)&&Date.now()>=nxt(r)}
function isPre(r){if(!r||!key(r)||!cfg.pre)return false;const n=Date.now(),x=nxt(r);return n<x&&n>=x-cfg.pre*60000}
function fit(e){e.style.fontSize='';let f=parseFloat(getComputedStyle(e).fontSize);while(e.scrollWidth>e.clientWidth&&f>9.5){f-=.5;e.style.fontSize=f+'px'}}
function fitAll(){tb.querySelectorAll('td.in input').forEach(fit)}
addEventListener('resize',fitAll);
tb.addEventListener('input',e=>{if(e.target.matches('td.in input'))fit(e.target)});
function refreshTimes(){tb.querySelectorAll('tr[data-id]').forEach(tr=>{const r=rows.find(x=>x.id===tr.dataset.id);tr.querySelector('.nxv').innerHTML=next(r);tr.classList.toggle('due',!!(cfg.on&&isDue(r)))});checkAlerts()}
let ac=null;const beeped=new Map();
addEventListener('pointerdown',()=>{try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}},true);
const TONES={bip:[[880,0],[880,.35],[880,.7]],chuong:[[1319,0],[1047,.3],[1319,.6],[1047,.9]],nhe:[[660,0]]};
function beep(force){
  if(cfg.sound||force)try{if(ac){const t=ac.currentTime;(TONES[cfg.tone]||TONES.bip).forEach(([f,d])=>{const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,t+d);g.gain.exponentialRampToValueAtTime(.4,t+d+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d+.28);o.connect(g).connect(ac.destination);o.start(t+d);o.stop(t+d+.3)})}}catch(e){}
  if(cfg.vib||force)try{navigator.vibrate&&navigator.vibrate([300,150,300,150,300])}catch(e){}
}
const baseTitle=document.title;
function checkAlerts(){
  if(!cfg.on){$('alerts').innerHTML='';document.title=baseTitle;return}
  const by=(a,b)=>(a.stt||0)-(b.stt||0),due=rows.filter(isDue).sort(by),pre=rows.filter(isPre).sort(by),now=Date.now();
  $('alerts').innerHTML=due.map(r=>`<div class="al" data-id="${esc(r.id)}"><span>⏰ ${r.nextAt?'Đã đến giờ được dùng lại':'Đã đủ '+H()+' tiếng'}: <b>${esc(r.tk)}</b>${r.nd?' – '+esc(r.nd):''}. Đến phiên làm việc tiếp theo.</span><button>Đã biết</button></div>`).join('')+
    pre.map(r=>`<div class="al pre"><span>🔔 Còn ${Math.ceil((nxt(r)-now)/60000)} phút đến phiên của <b>${esc(r.tk)}</b>${r.nd?' – '+esc(r.nd):''}.</span></div>`).join('');
  document.title=due.length?'('+due.length+') Đến giờ đăng nhập':baseTitle;
  let ring=false;
  due.forEach(r=>{const k=r.id+':'+key(r),last=beeped.get(k);if(last==null||(cfg.rep&&now-last>=cfg.rep*60000-2000)){beeped.set(k,now);ring=true}});
  pre.forEach(r=>{const k='pre:'+r.id+':'+key(r);if(!beeped.has(k)){beeped.set(k,now);ring=true}});
  if(ring)beep();
}
function showCfg(){
  $('c_on').checked=cfg.on;$('c_sound').checked=cfg.sound;$('c_vib').checked=cfg.vib;
  $('c_gio').value=cfg.gio;$('c_pre').value=cfg.pre;$('c_rep').value=cfg.rep;$('c_tone').value=cfg.tone;
  $('cfgbody').classList.toggle('off',!cfg.on);
}
async function saveCfg(){
  try{localStorage.setItem(CS,JSON.stringify(cfg))}catch(e){}
}
$('cfg').addEventListener('change',()=>{
  cfg={...cfg,on:$('c_on').checked,sound:$('c_sound').checked,vib:$('c_vib').checked,gio:Math.max(.5,Number($('c_gio').value)||5),pre:Number($('c_pre').value)||0,rep:Number($('c_rep').value)||0,tone:$('c_tone').value};
  showCfg();refreshTimes();saveCfg();
});
$('c_test').onclick=()=>{try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}beep(true)};
$('gear').onclick=()=>$('cfgdlg').showModal();$('c_close').onclick=$('c_done').onclick=()=>$('cfgdlg').close();
$('cfgdlg').addEventListener('click',e=>{if(e.target===$('cfgdlg'))$('cfgdlg').close()});


let tId=null,tv=0;
const WDN=['CN','T2','T3','T4','T5','T6','T7'];
function tShow(){const d=new Date(tv);$('t_d').innerHTML=fmtD(tv)+'<small>'+(WDN[d.getDay()])+' · ngày</small>';$('t_h').innerHTML=p2(d.getHours())+'<small>giờ</small>';$('t_m').innerHTML=p2(d.getMinutes())+'<small>phút</small>'}
tb.addEventListener('click',e=>{
  const td=e.target.closest('td.nx');if(!td)return;
  const r=rows.find(x=>x.id===td.closest('tr').dataset.id);if(!r)return;
  tId=r.id;tv=key(r)?nxt(r):Date.now()+H()*3600000;tv=Math.round(tv/60000)*60000;
  $('t_who').innerHTML='Tài khoản <b>'+esc(r.tk)+'</b>';tShow();$('tdlg').showModal();
});
$('tdlg').addEventListener('click',e=>{
  const b=e.target.closest('button');if(e.target===$('tdlg'))return $('tdlg').close();if(!b)return;
  const st=b.dataset.s,q=b.dataset.q;
  if(st){const d=new Date(tv),k=st[0],sg=st[1]==='+'?1:-1;
    if(k==='d')d.setDate(d.getDate()+sg);
    if(k==='h')d.setHours(d.getHours()+sg);
    if(k==='m')d.setMinutes(Math.round(d.getMinutes()/5)*5+sg*5);
    tv=d.getTime();tShow()}
  if(q){const d=new Date(Math.max(Date.now(),q==='now'?0:tv));if(q!=='now')d.setDate(d.getDate()+Number(q));tv=Math.round(d.getTime()/60000)*60000;tShow()}
});
$('t_x').onclick=$('t_no').onclick=()=>$('tdlg').close();
$('t_ok').onclick=()=>{const r=rows.find(x=>x.id===tId);if(r)put({...r,nextAt:tv});$('tdlg').close()};
let armT=null;
function disarm(){clearTimeout(armT);armT=null;$('minus').classList.remove('arm');$('armtip').textContent='';tb.querySelectorAll('tr.arm').forEach(t=>t.classList.remove('arm'))}
$('plus').onclick=()=>{
  disarm();
  const list=rows.length,n=Math.max(Number(cfg.rows)||0,list);
  cfg={...cfg,rows:n+1};saveCfg();pending=false;render();
  try{document.activeElement&&document.activeElement.blur()}catch(e){}
};
$('minus').onclick=()=>{
  const list=[...rows].sort((a,b)=>(a.stt||0)-(b.stt||0)),n=Math.max(Number(cfg.rows)||0,list.length);
  if(n<=0)return;
  if(n>list.length){disarm();cfg={...cfg,rows:n-1};saveCfg();pending=false;render();return}
  const r=list[list.length-1];
  delId=r.id;$('d_name').textContent=r.tk+(r.nd?' – '+r.nd:'');
  tb.querySelector(`tr[data-id="${CSS.escape(r.id)}"]`)?.classList.add('arm');
  $('deldlg').showModal();
};
let delId=null;
$('d_no').onclick=()=>$('deldlg').close();
$('d_yes').onclick=()=>{const n=Math.max(Number(cfg.rows)||0,rows.length);$('deldlg').close();if(delId){cfg={...cfg,rows:n-1};saveCfg();remove(delId)}};
$('deldlg').addEventListener('close',()=>{delId=null;disarm()});

try{cfg={...DEF,...JSON.parse(localStorage.getItem(CS)||'{}')}}catch(e){}
showCfg();
$('alerts').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const r=rows.find(x=>x.id===b.closest('.al').dataset.id);if(r)put({...r,ack:key(r)},false).then(()=>{});
  if(r){const i=rows.findIndex(x=>x.id===r.id);rows[i]={...r,ack:key(r)};refreshTimes()}
});
setInterval(refreshTimes,15000);

const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
function saveLocal(){try{localStorage.setItem(LS,JSON.stringify(rows))}catch(e){}}
async function put(r,redraw=true){
  const i=rows.findIndex(x=>x.id===r.id);if(i<0)rows.push(r);else rows[i]=r;if(redraw)render();
  const {id,...d}=r;
  saveLocal();
}
async function remove(id){
  rows=rows.filter(x=>x.id!==id);render();
  saveLocal();
}

tb.addEventListener('click',e=>{
  const b=e.target.closest('button.login,button.cancel');if(!b)return;
  const r=rows.find(x=>x.id===b.closest('tr').dataset.id);if(!r)return;
  if(b.classList.contains('cancel'))put({...r,login:null,nextAt:null,ack:null});
  else put({...r,login:Date.now(),nextAt:null});
});
tb.addEventListener('change',e=>{
  const inp=e.target;if(inp.tagName!=='INPUT')return;
  const tr=inp.closest('tr'),id=tr.dataset.id,tk=tr.querySelector('.tk').value.trim(),nd=tr.querySelector('.nd').value.trim();
  const r=rows.find(x=>x.id===id);
  if(r){
    if(!tk){remove(r.id);return}
    put({...r,tk,nd},false);
  }else if(tk){
    const nr={id:uid(),stt:rows.reduce((m,x)=>Math.max(m,x.stt||0),0)+1,tk,nd,login:null};
    tr.dataset.id=nr.id;put(nr,false);pending=true;
  }
});
tb.addEventListener('keydown',e=>{
  if(e.key!=='Enter'||e.target.tagName!=='INPUT')return;
  e.preventDefault();
  if(e.target.classList.contains('tk'))e.target.closest('tr').querySelector('.nd').focus();else e.target.blur();
});
tb.addEventListener('focusout',()=>setTimeout(()=>{if(pending&&!editing())render()},50));

// Dữ liệu lưu ngay trên máy (localStorage)
local=true;
try{rows=JSON.parse(localStorage.getItem(LS)||'[]')}catch(e){rows=[]}
render();
}

// Cho phép chạy offline
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
