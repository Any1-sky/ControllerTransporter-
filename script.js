const $=i=>document.getElementById(i),wait=ms=>new Promise(r=>setTimeout(r,ms));
const scr={splash:$('splash'),login:$('login'),dash:$('dash')};
function show(n){for(const k in scr)scr[k].hidden=k!==n;const st=$('isl').dataset.s;if(st==='idle'||st==='off')islSet(n==='dash'?'off':'idle')}

// split intro text into letters
document.querySelectorAll('#sl .t').forEach(t=>{const s=t.textContent;t.textContent='';[...s].forEach((ch,i)=>{const c=document.createElement('span');c.className='c';c.style.setProperty('--i',i);c.textContent=ch;t.appendChild(c)})});
// emoji rain
const em=['🤖','⚙️','🔧','⚡','🔩','🦾','🛰️','✨'],rain=$('rain');
function drop(){const e=document.createElement('div');e.className='em';e.textContent=em[Math.random()*em.length|0];e.style.left=Math.random()*100+'vw';e.style.fontSize=(18+Math.random()*28)+'px';const d=6+Math.random()*7;e.style.animationDuration=d+'s';rain.appendChild(e);setTimeout(()=>e.remove(),d*1000)}
setInterval(drop,380);for(let i=0;i<10;i++)setTimeout(drop,i*120);

// 1. splash: tap -> pop animation -> login
let tapped=false;
$('splash').onclick=()=>{if(tapped)return;tapped=true;$('sl').classList.add('go');$('tap').style.opacity=0;
setTimeout(()=>{$('splash').classList.add('out');setTimeout(()=>show('login'),450)},2800)};

// 2. dynamic island
const islSet=v=>{$('isl').dataset.s=v};
const idleSt=()=>scr.dash.hidden?'idle':'off';
function islMsg(t,ms=1600,ok=true){$('mt').textContent=t;$('mk').textContent=ok?'\u2713':'!';$('mbox').classList.toggle('bad',!ok);islSet('msg');return wait(ms)}
setTimeout(()=>islSet('idle'),300);

// 3. auth
const firebaseConfig = {
  apiKey: "AIzaSyDms5bpjnjFWtU23DIjlE7_q8y1elMxF3I",
  authDomain: "transporter-12a16.firebaseapp.com",
  projectId: "transporter-12a16",
  storageBucket: "transporter-12a16.firebasestorage.app",
  messagingSenderId: "125816305636",
  appId: "1:125816305636:web:b7d91be2ab35ef0c29b9f1",
  measurementId: "G-PGP7DG46R5"
};
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
let curName='';
async function doSignUp(name,email,pw){
const credential=await auth.createUserWithEmailAndPassword(email,pw);
await credential.user.updateProfile({displayName:name})}
async function doSignIn(email,pw){
const credential=await auth.signInWithEmailAndPassword(email,pw);
curName=credential.user.displayName||email.split('@')[0]}
const AE={'auth/email-already-in-use':'Email sudah terdaftar.','auth/invalid-credential':'Email atau password salah!','auth/wrong-password':'Email atau password salah!','auth/user-not-found':'Email atau password salah!','auth/weak-password':'Password minimal 6 karakter.','auth/invalid-email':'Format email tidak valid.','auth/network-request-failed':'Tidak ada koneksi.','auth/too-many-requests':'Terlalu banyak percobaan, coba lagi nanti.','auth/operation-not-allowed':'Aktifkan Email/Password di Firebase Authentication.'};
const aerr=e=>AE[e&&e.code]||'Gagal: '+((e&&e.message)||e);
function shake(){const c=$('card');c.classList.remove('shake');void c.offsetWidth;c.classList.add('shake')}
function tab(t){const up=t==='up';$('form').hidden=up;$('form2').hidden=!up;$('err').textContent=$('err2').textContent=''}
$('goUp').onclick=()=>tab('up');$('goIn').onclick=()=>tab('in');
try{const r=localStorage.getItem('rm');if(r){$('u').value=r;$('rm').checked=true}}catch(e){}
$('form').onsubmit=async e=>{e.preventDefault();const b=$('form').querySelector('.go-btn');b.disabled=true;
try{await doSignIn($('u').value.trim(),$('p').value);$('err').textContent='';
try{$('rm').checked?localStorage.setItem('rm',$('u').value):localStorage.removeItem('rm')}catch(_){}
verify()}catch(x){$('err').textContent=aerr(x);shake()}finally{b.disabled=false}};
$('form2').onsubmit=async e=>{e.preventDefault();const b=$('form2').querySelector('.go-btn');b.disabled=true;
try{const em=$('se').value.trim();await doSignUp($('su').value.trim(),em,$('spw').value);$('err2').textContent='';
await islMsg('Akun dibuat',1700);islSet(idleSt());$('u').value=em;$('p').value='';$('form2').reset();tab('in')}
catch(x){$('err2').textContent=aerr(x);shake()}finally{b.disabled=false}};

// 4. camera inside the island
async function verify(){
const vid=$('vid'),emo=$('emo'),cap=$('cap');let st=null,ok=false;
$('ov').classList.add('on');islSet('cam');await wait(700);
try{st=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'}});vid.srcObject=st;await vid.play();vid.hidden=false;emo.hidden=true;ok=true}
catch(e){cap.textContent='Kamera tidak bisa dibuka, lanjut dulu.'}
await wait(ok?2600:1800);
if(st)st.getTracks().forEach(t=>t.stop());
await islMsg('Done',1500);
$('ov').classList.remove('on');$('p').value='';show('dash');islSet('off');
await wait(800);vid.hidden=true;emo.hidden=false;cap.textContent='To make sure of this You.';
await wait(300);startTut()}
$('out').onclick=async()=>{if(dev&&dev.gatt.connected)dev.gatt.disconnect();if(wr)$('usb').click();
try{await auth.signOut();show('login')}catch(e){$('err').textContent=aerr(e);shake()}};

// 3. connection (Bluetooth BLE UART + USB serial)
const NUS='6e400001-b5a3-f393-e0a9-e50e24dcca9e',NUS_W='6e400002-b5a3-f393-e0a9-e50e24dcca9e',HM='0000ffe0-0000-1000-8000-00805f9b34fb',HM_C='0000ffe1-0000-1000-8000-00805f9b34fb';
let dev=null,chr=null,q=Promise.resolve(),wr=null,port=null,tm;
const cn=$('cn'),lbl=$('lbl');
const isOn=()=>!!(wr||(dev&&dev.gatt.connected));
function setS(t,ok){lbl.textContent=t;cn.classList.remove('busy');cn.classList.toggle('ok',!!ok);if(ok){lbl.classList.remove('hit');void lbl.offsetWidth;lbl.classList.add('hit')}clearTimeout(tm);
if(!ok)tm=setTimeout(()=>{lbl.textContent=isOn()?'● Terhubung':'Connect?';cn.classList.toggle('ok',isOn())},4000)}
lbl.onclick=()=>cn.classList.toggle('open');$('ccl').onclick=()=>cn.classList.remove('open');
function send(s){const d=new TextEncoder().encode(s+'\n');
if(wr){wr.write(d).catch(()=>{});return}
if(!chr)return;
q=q.then(()=>chr.properties.writeWithoutResponse?chr.writeValueWithoutResponse(d):chr.writeValue(d)).catch(()=>{})}
function errMsg(e){const m=(e&&e.message)||String(e);
if(/policy|SecurityError|disallowed/i.test(m+(e&&e.name)))return 'Diblokir viewer. Buka link di tab baru Chrome/Edge.';
if(e&&e.name==='NotFoundError')return 'Tidak ada perangkat dipilih.';
if(/service|characteristic/i.test(m))return 'Service UART tidak ditemukan.';
return 'Gagal: '+m}
$('bcon').onclick=async()=>{const b=$('bcon');
if(dev&&dev.gatt.connected){dev.gatt.disconnect();return}
if(!navigator.bluetooth){setS('Browser tidak mendukung Bluetooth (pakai Chrome/Edge)');return}
try{setS('Mencari perangkat...',false);cn.classList.add('busy');
dev=await navigator.bluetooth.requestDevice({acceptAllDevices:true,optionalServices:[NUS,HM]});
dev.addEventListener('gattserverdisconnected',()=>{chr=null;b.textContent='Connect';setS('Bluetooth terputus')});
const srv=await dev.gatt.connect();
try{const s=await srv.getPrimaryService(NUS);const cs=await s.getCharacteristics();chr=cs.find(c=>c.properties.write||c.properties.writeWithoutResponse)||await s.getCharacteristic(NUS_W)}
catch(_){const s=await srv.getPrimaryService(HM);chr=await s.getCharacteristic(HM_C)}
b.textContent='Disconnect';setS('● '+(dev.name||'Robot'),true);cn.classList.remove('open');
send('speed:'+speed);send('acc:7')}catch(e){setS(errMsg(e))}};
$('usb').onclick=async()=>{const u=$('usb');
if(wr){try{wr.releaseLock();await port.close()}catch(e){}wr=null;u.textContent='USB';setS('USB terputus');return}
if(!navigator.serial){setS('Browser tidak mendukung USB Serial (pakai Chrome/Edge)');return}
try{port=await navigator.serial.requestPort();await port.open({baudRate:115200});
wr=port.writable.getWriter();u.textContent='Putus USB';setS('● USB',true);cn.classList.remove('open');
send('speed:'+speed);send('acc:7')}catch(e){setS(errMsg(e))}};

// 4. buttons
function press(b,c=b.dataset.c){b.classList.add('on');send(c)}
const moving=new Set(['UP','DOWN','LEFT','RIGHT']);
function release(b,c=b.dataset.c){const wasOn=b.classList.contains('on');b.classList.remove('on');if(wasOn&&moving.has(c))send('STOP')}
document.querySelectorAll('[data-c]').forEach(b=>{
b.addEventListener('pointerdown',e=>{e.preventDefault();press(b)});
['pointerup','pointerleave','pointercancel'].forEach(t=>b.addEventListener(t,()=>release(b)))});

// 5. joystick mode (tap the centre circle; tap the joystick knob to go back)
const pad=$('pad'),joy=$('joy'),kn=$('kn');
let jd=null,jc=null;
function jmove(e){const r=joy.getBoundingClientRect(),R=r.width/2;let dx=e.clientX-r.left-R,dy=e.clientY-r.top-R;const L=Math.hypot(dx,dy),M=R*.5;
if(L>M){dx*=M/L;dy*=M/L}kn.style.transform=`translate(${dx}px,${dy}px)`;
if(Math.hypot(e.clientX-jd.x,e.clientY-jd.y)>8)jd.m=1;
const c=L>R*.25?(Math.abs(dx)>Math.abs(dy)?(dx>0?'RIGHT':'LEFT'):(dy>0?'DOWN':'UP')):null;
if(c&&c!==jc)send(c);jc=c||jc&&null}
joy.addEventListener('pointerdown',e=>{joy.setPointerCapture(e.pointerId);const r=joy.getBoundingClientRect();
jd={x:e.clientX,y:e.clientY,m:0,t:Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)<r.width*.18};kn.classList.add('d');jmove(e)});
joy.addEventListener('pointermove',e=>{if(jd)jmove(e)});
const jend=()=>{if(!jd)return;kn.classList.remove('d');kn.style.transform='';if(jc)send('STOP');jc=null;jd=null};
joy.addEventListener('pointerup',jend);joy.addEventListener('pointercancel',jend);

// 6. lever: switches D-pad <-> joystick (tap it, or drag it left/right)
let speed=3,jm=false,busy=false,ld=null;
const lv=$('lever'),lh=$('lh'),tilt=a=>lh.style.transform=`rotate(${a}deg)`;
function setMode(j){if(busy||j===jm)return;busy=true;jm=j;$('sp').textContent=j?'Joystick':'D-pad';
const out=j?pad:joy,inn=j?joy:pad;out.classList.add('bye');
setTimeout(()=>{out.hidden=true;out.classList.remove('bye');inn.hidden=false;busy=false},230)}
lv.addEventListener('pointerdown',e=>{lv.setPointerCapture(e.pointerId);ld={x:e.clientX,m:0}});
lv.addEventListener('pointermove',e=>{if(!ld)return;if(Math.abs(e.clientX-ld.x)>8)ld.m=1;
const r=lv.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2;lh.style.transition='transform .05s';tilt(Math.max(-28,Math.min(28,dx/r.width*80)))});
const lend=e=>{if(!ld)return;lh.style.transition='';const r=lv.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2;
const j=ld.m?dx>0:!jm;ld=null;setMode(j);tilt(jm?16:-16)};
lv.addEventListener('pointerup',lend);lv.addEventListener('pointercancel',lend);
tilt(-16);

// 7. tutorial with character
// Karakter buatanmu: isi tiap bagian dengan data URI gambar (data:image/png;base64,...). Kosong = karakter polos.
const CHAR={body:'',head:'',eyes:'',handL:'',handR:''};
document.querySelectorAll('.p[data-p]').forEach(p=>{const u=CHAR[p.dataset.p];if(u){p.classList.add('img');p.innerHTML='<img alt="" src="'+u+'">'}});
const steps=[
{t:'Halo! Aku Trans, robot pemandu. Yuk kenalan dulu sama kontrolnya!',p:'c',w:1},
{t:'Ini D-pad. Tahan panah buat jalan maju, mundur, belok kiri atau kanan.',p:'br',g:()=>pad.hidden?joy:pad},
{t:'Stop! buat berhenti seketika. Grip menjepit barang, Release melepasnya.',p:'bl',g:()=>$('acts')},
{t:'Tuas ini ganti mode. Miringkan ke kanan jadi Joystick, ke kiri balik ke D-pad.',p:'tr',g:()=>$('lever')},
{t:'Tap Connect? di atas buat menyambungkan robot lewat Bluetooth atau USB.',p:'br',g:()=>$('cn')},
{t:'Siap! Keyboard juga bisa: WASD atau panah, Spasi buat Stop. Selamat mengontrol!',p:'c',w:1}];
const tut=$('tut'),coach=$('coach'),bot=$('bot'),bt=$('bt'),nx=$('nx'),spot=$('spot');
let idx=0,ty=null,cur='',typed=0;
$('dots').innerHTML=steps.map(()=>'<i></i>').join('');
function paint(i){typed=i;bt.innerHTML='<span>'+cur.slice(0,i)+'</span><span style="visibility:hidden">'+cur.slice(i)+'</span>'}
function typeText(s){clearInterval(ty);cur=s;let i=0;paint(0);bot.classList.add('talk');
ty=setInterval(()=>{paint(++i);if(i>=s.length){clearInterval(ty);ty=null;bot.classList.remove('talk')}},22)}
function finishType(){clearInterval(ty);ty=null;bot.classList.remove('talk');paint(cur.length)}
function setSpot(x,y,w,h){spot.style.left=x+'px';spot.style.top=y+'px';spot.style.width=w+'px';spot.style.height=h+'px'}
async function showStep(n){idx=n;const s=steps[n];
coach.className='coach '+s.p;bot.classList.toggle('wave',!!s.w);
void coach.offsetWidth;coach.classList.add('pp');
const g=s.g&&s.g();
if(g){g.scrollIntoView({block:'center',inline:'center'});await wait(200);const r=g.getBoundingClientRect(),d=10;setSpot(r.left-d,r.top-d,r.width+d*2,r.height+d*2)}
else setSpot(innerWidth/2,innerHeight/2,1,1);
[...$('dots').children].forEach((d,i)=>d.classList.toggle('on',i===n));
nx.textContent=n===steps.length-1?'Mulai!':'Lanjut';
typeText(s.t);nx.focus({preventScroll:true})}
function startTut(){steps[0].t='Halo'+(curName?' '+curName.replace(/[<>&"']/g,''):'')+'! Aku Trans, robot pemandu. Yuk kenalan dulu sama kontrolnya!';tut.hidden=false;setSpot(innerWidth/2,innerHeight/2,1,1);showStep(0)}
function endTut(){clearInterval(ty);bot.classList.remove('talk');tut.hidden=true}
nx.onclick=()=>{if(ty){finishType();return}idx<steps.length-1?showStep(idx+1):endTut()};
$('skip').onclick=endTut;$('bub').onclick=e=>{if(ty&&e.target.tagName!=='BUTTON')finishType()};
$('help').onclick=startTut;
addEventListener('keydown',e=>{if(tut.hidden)return;if(e.key==='Escape')endTut();else if(e.key==='ArrowRight')nx.click()});
addEventListener('resize',()=>{if(!tut.hidden)showStep(idx)});

// 8. keyboard
const keyMap={ArrowUp:['btnForward','UP'],KeyW:['btnForward','UP'],ArrowDown:['btnBackward','DOWN'],KeyS:['btnBackward','DOWN'],ArrowLeft:['btnLeft','LEFT'],KeyA:['btnLeft','LEFT'],ArrowRight:['btnRight','RIGHT'],KeyD:['btnRight','RIGHT'],Space:['btnStop','STOP'],KeyX:['btnStop','STOP'],KeyG:['btnGrip','GRIP'],KeyO:['btnRelease','Release'],KeyR:['btnRelease','Release']};
addEventListener('keydown',e=>{if(scr.dash.hidden||!$('tut').hidden||e.target.tagName==='INPUT'||e.repeat)return;const m=keyMap[e.code];if(!m)return;e.preventDefault();
const b=$(m[0]);if(!b.classList.contains('on'))press(b,m[1])});
addEventListener('keyup',e=>{const m=keyMap[e.code];if(m)release($(m[0]),m[1])});
