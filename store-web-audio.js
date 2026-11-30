/* موصلي — نسخة ويب المتجر: موسيقى خلفية + نغمات إشعارات + أصوات التنبيهات
   وضع الملفات: انقل محتويات مجلد assets (m0..m4.mp3 والملفات ogg) إلى مجلد assets/ بجانب الصفحة.
   التحميل: <script src="store-web-audio.js"></script> قبل </body> مباشرة.
   لو الملفات في مكان آخر: عرّف window.MOS_AUDIO_BASE='مسار/' قبل تحميل السكربت. */
(function(){
if(window.__mosStoreWebAudio||window.MosuliAndroid)return;window.__mosStoreWebAudio=1;
var BASE=window.MOS_AUDIO_BASE||'/assets/';
var NAMES=['سكينة الرياض','عود وقانون','ناي الفيوم','ناي صوفي','ليالي المغرب'];
var TONES=['رنين كلاسيكي','بخّة عطر أ','بخّة عطر ب','بخّة عطر ج','صوت: «عطرك وصلك!»','صوت: «طلب جديد وصلك، عطر جديد في الطريق»'];
var TONE_FILES=['chime','spray_a','spray_b','spray_c','voice_a','voice_b'];
var DEF_TRACK=4;/* الافتراضي للمتجر: ليالي المغرب */

/* ===== النغمات وأصوات التنبيهات ===== */
function tone(){try{var v=localStorage.getItem('mos_tone');if(v===null)return 1;var t=+v;return isFinite(t)&&t>=0&&t<TONE_FILES.length?t:1}catch(e){return 1}}
function play(name,vol){try{var a=new Audio(BASE+name+'.ogg');a.volume=vol||.9;var p=a.play();if(p&&p.catch)p.catch(function(){});return true}catch(e){return false}}
/* kind: order_confirmed (استلمنا طلبك) / delivered (عطرك وصلك) / forgot / غيرها = النغمة المختارة */
function playKind(k){play(k==='order_confirmed'||k==='received'?'received':k==='delivered'?'voice_a':k==='forgot'?'forgot':TONE_FILES[tone()])}

/* إشعار متصفح (اختياري): اطلب الإذن مرة عند أول تفاعل، ثم أرسل إشعارات النظام */
function askNotif(){try{if(window.Notification&&Notification.permission==='default')Notification.requestPermission()}catch(e){}}
function notify(title,body){try{if(window.Notification&&Notification.permission==='granted')new Notification(title,{body:body||''})}catch(e){}}
document.addEventListener('click',askNotif,{once:true});

/* بطاقة اختيار النغمة: استدعِ MosuliSnd.mountTones(el) داخل صفحة الإعدادات عندك */
function mountTones(el){if(!el)return;var cur=tone();
 el.innerHTML='<h3 style="margin:0 0 4px">نغمات الإشعارات</h3><div style="font-size:13px;opacity:.7;margin:4px 0">الصوت اللي يشتغل لما يجيلك تنبيه وأنت فاتح الصفحة.</div>'+TONES.map(function(t,i){return '<div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid #2a2a2a"><label style="flex:1;display:flex;align-items:center;gap:8px"><input type="radio" name="mstn" value="'+i+'"'+(i===cur?' checked':'')+'> '+t+(i===1?' <span style="font-size:12px;opacity:.7">(الافتراضي)</span>':'')+'</label><button type="button" data-p="'+i+'" style="background:none;border:1px solid rgba(201,162,74,.5);color:#c9a24a;border-radius:8px;padding:4px 10px;cursor:pointer;font-family:inherit">▶ تشغيل</button></div>'}).join('');
 [].forEach.call(el.querySelectorAll('input[name=mstn]'),function(r){r.onchange=function(){try{localStorage.setItem('mos_tone',r.value)}catch(e){}play(TONE_FILES[+r.value])}});
 [].forEach.call(el.querySelectorAll('[data-p]'),function(b){b.onclick=function(){play(TONE_FILES[+b.dataset.p])}})}

/* ===== الموسيقى ===== */
var cur=null,curT=-1;
var wst={track:+(localStorage.getItem('mos_mus_t')||DEF_TRACK),vol:parseFloat(localStorage.getItem('mos_mus_v')||'0.35'),muted:localStorage.getItem('mos_mus_m')==='1',playing:false};
if(!(wst.track>=0&&wst.track<5))wst.track=DEF_TRACK;if(!(wst.vol>=0&&wst.vol<=1))wst.vol=.35;
function wsave(){try{localStorage.setItem('mos_mus_t',String(wst.track));localStorage.setItem('mos_mus_v',String(wst.vol));localStorage.setItem('mos_mus_m',wst.muted?'1':'0')}catch(e){}}
function mk(){if(curT!==wst.track){if(cur){try{cur.pause()}catch(e){}}cur=new Audio(BASE+'m'+wst.track+'.mp3');cur.loop=true;curT=wst.track}return cur}
function mPlay(){try{var a=mk();a.volume=wst.muted?0:wst.vol;var p=a.play();if(p&&p.then)p.then(function(){wst.playing=true},function(){wst.playing=false});else wst.playing=true}catch(e){wst.playing=false}}
function mStop(){try{if(cur)cur.pause()}catch(e){}wst.playing=false}
document.addEventListener('visibilitychange',function(){if(document.hidden){if(cur&&!cur.paused){cur.pause();window.__mosMusRes=true}}else if(window.__mosMusRes){window.__mosMusRes=false;if(!wst.muted)mPlay()}});

/* واجهة السماعة العائمة */
var css=document.createElement('style');css.textContent='#mm-b{position:fixed;bottom:16px;left:14px;z-index:90;width:42px;height:42px;border-radius:50%;border:1px solid rgba(201,162,74,.6);background:rgba(17,17,19,.92);color:#c9a24a;font-size:20px;line-height:40px;text-align:center;padding:0;cursor:pointer}#mm-p{position:fixed;bottom:66px;left:14px;z-index:91;width:230px;max-width:calc(100vw - 28px);background:#151517;border:1px solid rgba(201,162,74,.5);border-radius:14px;padding:12px;color:#eee;font-family:inherit;direction:rtl;display:none;box-shadow:0 8px 30px rgba(0,0,0,.6)}#mm-p.on{display:block}#mm-p h4{margin:0 0 8px;font-size:14px;color:#c9a24a}#mm-p input[type=range]{width:100%;margin:6px 0 10px}#mm-p .t{display:block;width:100%;text-align:right;background:none;border:0;color:#ddd;padding:7px 4px;font-size:13px;font-family:inherit;border-radius:8px;cursor:pointer}#mm-p .t.a{background:rgba(201,162,74,.18);color:#fff}#mm-p .m{display:flex;justify-content:space-between;align-items:center;font-size:13px}';
document.head.appendChild(css);document.documentElement.classList.add('hasmusic');
var b=document.createElement('button');b.id='mm-b';b.setAttribute('aria-label','الموسيقى');
var p=document.createElement('div');p.id='mm-p';
function paint(){b.textContent=(wst.muted||wst.vol<=0.001)?'\uD83D\uDD07':'\uD83D\uDD0A';
 p.innerHTML='<h4>الصوت</h4>'+(window.sndToggle?'<div class="m" style="margin-bottom:8px"><span>مؤثرات الرش والتنبيهات</span><button class="t" id="mm-fx" style="width:auto;padding:4px 10px">'+(window.sndOn&&sndOn()?'كتم':'تشغيل')+'</button></div><div style="font-size:13px;color:#c9a24a;margin:6px 0 2px">الموسيقى</div>':'')+'<div class="m"><span>الصوت</span><button class="t" id="mm-m" style="width:auto;padding:4px 10px">'+(wst.muted?'تشغيل':'كتم')+'</button></div><input type="range" id="mm-v" min="0" max="100" value="'+Math.round(wst.vol*100)+'">'+NAMES.map(function(n,i){return'<button class="t'+(i===wst.track?' a':'')+'" data-i="'+i+'">'+n+'</button>'}).join('');
 var fx=p.querySelector('#mm-fx');if(fx)fx.onclick=function(){sndToggle();paint()};
 p.querySelector('#mm-v').oninput=function(){wst.vol=this.value/100;wsave();if(cur&&!wst.muted)cur.volume=wst.vol;b.textContent=(wst.muted||wst.vol<=0.001)?'\uD83D\uDD07':'\uD83D\uDD0A'};
 p.querySelector('#mm-m').onclick=function(){wst.muted=!wst.muted;wsave();if(cur)cur.volume=wst.muted?0:wst.vol;paint()};
 [].forEach.call(p.querySelectorAll('.t[data-i]'),function(x){x.onclick=function(){var i=+x.dataset.i;if(i!==wst.track){wst.track=i;wsave();if(cur){try{cur.pause()}catch(e){}}curT=-1}mPlay();paint()}})}
b.onclick=function(){paint();p.classList.toggle('on')};
document.addEventListener('click',function(e){if(e.target.isConnected&&!p.contains(e.target)&&e.target!==b)p.classList.remove('on')});
function mount(){if(!document.getElementById('mm-b')){document.body.appendChild(b);document.body.appendChild(p);paint()}}
if(document.body)mount();else document.addEventListener('DOMContentLoaded',mount);
/* البداية بعد أول تفاعل (شرط المتصفح)، بـ٣ ثوانٍ */
var kicked=false;function kick(){if(kicked)return;kicked=true;setTimeout(function(){if(!wst.muted)mPlay();paint()},3000)}
document.addEventListener('click',kick,{once:true});document.addEventListener('touchstart',kick,{once:true});document.addEventListener('keydown',kick,{once:true});

window.MosuliSnd={play:play,kind:playKind,notify:notify,mountTones:mountTones,tone:tone,TONES:TONES};
})();
