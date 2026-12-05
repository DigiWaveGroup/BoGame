/* 忍者龜籃球-小波傳奇:第一人稱投籃機(60 秒挑戰 + 闖關)・漫畫 × 賽博龐克 */
(()=>{
const FONT='"Arial Rounded MT Bold","PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif',INK='#111';
const css=`#bbg{position:fixed;inset:0;z-index:72;background:#0b0614;touch-action:none;-webkit-user-select:none;user-select:none;font-family:${FONT};color:#fff;overflow:hidden}
#bbg[hidden]{display:none}#bbg #bc{position:absolute;inset:0;width:100%;height:100%;display:block}
#bbg .bov{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(10,5,25,.55);padding:10px}
#bbg .bov[hidden]{display:none}
#bbg .bbox{background:#fffdf2;color:#111;border:5px solid #111;box-shadow:8px 8px 0 #111;padding:10px 12px 14px;width:min(94vw,440px);max-height:96vh;overflow:auto;text-align:center;border-radius:4px;animation:bPop .45s cubic-bezier(.3,1.6,.5,1) both}
#bbg .bbox h2{margin:4px 0;font-size:28px;font-weight:900;color:#ffd23f;text-shadow:none;filter:drop-shadow(2px 0 0 #111) drop-shadow(-2px 0 0 #111) drop-shadow(0 2px 0 #111) drop-shadow(0 -2px 0 #111) drop-shadow(3px 3px 0 #111)}
#bbg .bbox p{margin:6px 0;font-weight:700;font-size:14px;color:#3a3048}
#bbg .blogo{width:100%;aspect-ratio:10/7;display:block}
#bbg .bbtn{font:900 19px ${FONT};border:4px solid #111;box-shadow:4px 4px 0 #111;padding:8px 18px;margin:5px;background:#ffd23f;color:#111;cursor:pointer;transform:skew(-6deg)}
#bbg .bbtn:active{transform:skew(-6deg) translate(3px,3px);box-shadow:1px 1px 0 #111}
#bbg .bbtn.o{background:#ff8a1a;color:#fff}#bbg .bbtn.b{background:#8a3fe0;color:#fff}#bbg .bbtn.w{background:#fff;font-size:15px}
#bbg .bbtn small{display:block;font-size:11px;font-weight:700}
#bbg .bdiff{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:6px 0}
#bbg .bdiff button{font:900 15px ${FONT};border:3px solid #111;background:#fff;color:#111;padding:5px 12px;cursor:pointer;box-shadow:3px 3px 0 #111}
#bbg .bdiff button.on{background:#8a3fe0;color:#fff}
#bbg .stars{font-size:38px;letter-spacing:4px;margin:2px 0;filter:drop-shadow(2px 2px 0 #111)}
#bbg .rank{font:900 86px/1 ${FONT};margin:0 0 2px;color:#ff4fb8;filter:drop-shadow(3px 0 0 #111) drop-shadow(-3px 0 0 #111) drop-shadow(0 3px 0 #111) drop-shadow(0 -3px 0 #111) drop-shadow(5px 5px 0 #1fd1e8)}
#bbg .stat{display:grid;grid-template-columns:1fr 1fr;gap:4px;margin:6px 0;font-weight:900;font-size:14px}#bbg .stat div{border:3px solid #111;background:#fff;padding:3px}#bbg .stat b{display:block;font-size:20px;color:#8a3fe0}
#bbg .rl{display:flex;gap:4px;justify-content:center;margin:6px 0}#bbg .rl span{width:24px;height:24px;border:3px solid #111;border-radius:50%;font:900 13px/18px ${FONT};color:#fff}
@keyframes bPop{0%{transform:scale(.3) rotate(-8deg);opacity:0}}
body.bbg{overflow:hidden}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const root=document.createElement('div');root.id='bbg';root.hidden=true;root.innerHTML='<canvas id="bc"></canvas><div class="bov" id="bOv"></div>';document.body.appendChild(root);
const cv=root.querySelector('#bc'),dc=cv.getContext('2d'),ovEl=root.querySelector('#bOv'),$=s=>root.querySelector(s);
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,w|0);c.height=Math.max(1,h|0);return c};
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,ease=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
const LS=(k,d)=>{try{const v=localStorage.getItem(k);return v===null?d:v}catch(e){return d}},LSs=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};

/* ====================== 音效與音樂(Web Audio 即時合成) ====================== */
const AU={c:null,muted:LS('bbMute','0')==='1'};
function auInit(){try{TD.audio()}catch(e){}if(AU.c){AU.c.state==='suspended'&&AU.c.resume&&AU.c.resume();return}
  let c=null;try{c=TD.ac().AC}catch(e){}if(!c){try{c=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}}AU.c=c;
  AU.m=c.createGain();AU.m.gain.value=AU.muted?0:1;const comp=c.createDynamicsCompressor();comp.threshold.value=-12;comp.ratio.value=5;AU.m.connect(comp);comp.connect(c.destination);
  AU.fx=c.createGain();AU.fx.gain.value=.9;AU.fx.connect(AU.m);AU.mus=c.createGain();AU.mus.gain.value=.5;AU.mus.connect(AU.m);
  AU.mf=c.createBiquadFilter();AU.mf.type='lowpass';AU.mf.frequency.value=2200;AU.mf.Q.value=2;AU.mf.connect(AU.mus);
  const dl=c.createDelay(1);dl.delayTime.value=60/124*.75;const fb=c.createGain();fb.gain.value=.3;const dg=c.createGain();dg.gain.value=.3;AU.echo=c.createGain();AU.echo.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(dg);dg.connect(AU.mus);
  const n=c.createBuffer(1,c.sampleRate,c.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AU.nb=n}
const now=()=>AU.c?AU.c.currentTime:0;
function tone(f,d,type='square',v=.05,slide=0,at=0,dest){const c=AU.c;if(!c)return;try{const t=at||c.currentTime,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(20,slide),t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(dest||AU.fx);o.start(t);o.stop(t+d+.05)}catch(e){}}
function nz(d,v,freq,type='bandpass',q=1,at=0,dest,f2){const c=AU.c;if(!c)return;try{const t=at||c.currentTime,b=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();b.buffer=AU.nb;b.loop=true;f.type=type;f.frequency.setValueAtTime(freq,t);if(f2)f.frequency.exponentialRampToValueAtTime(f2,t+d);f.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);b.connect(f);f.connect(g);g.connect(dest||AU.fx);b.start(t,Math.random()*.5);b.stop(t+d+.05)}catch(e){}}
const SND={
  shoot(){nz(.22,.16,500,'bandpass',.9,0,0,2600);tone(170,.09,'sine',.14,80)},
  swish(){nz(.4,.22,6000,'highpass',.7,0,0,2600);nz(.22,.12,2600,'bandpass',2)},
  rim(){tone(1250,.3,'triangle',.08,1170);tone(1880,.22,'triangle',.05,1840);nz(.06,.14,3500,'bandpass',3)},
  board(){tone(95,.16,'sine',.28,55);nz(.1,.2,380,'lowpass',1)},
  bounce(v){tone(75,.12,'sine',Math.min(.22,v*.05),45)},
  score(c){const t=now();[523,659,784,1046].forEach((f,i)=>tone(f*Math.pow(1.059,Math.min(c,10)),.12,'square',.04,0,t+i*.045))},
  hot(){const t=now();tone(220,.55,'sawtooth',.08,2400);nz(.6,.2,2500,'bandpass',4,0,0,9000);[0,.07,.14,.21].forEach(d=>tone(1600,.05,'square',.05,3200,t+d));tone(98,.5,'sine',.3,40)},
  fire(){const t=now();nz(1.4,.38,250,'lowpass',.8,0,0,3000);[110,164.8,220,329.6].forEach(f=>tone(f,1,'sawtooth',.06,f*1.01));tone(880,.7,'square',.04,1760,t+.15);tone(60,.8,'sine',.4,30)},
  fizz(){nz(.8,.2,3000,'highpass',.5,0,0,800);tone(400,.5,'triangle',.05,120)},
  alarm(){const t=now();for(let i=0;i<4;i++)tone(i%2?620:930,.13,'square',.045,0,t+i*.16)},
  servo(up){tone(up?150:420,.45,'sawtooth',.045,up?460:140);nz(.4,.07,1300,'bandpass',8)},
  grab(){tone(260,.1,'square',.09,70);nz(.16,.28,900,'bandpass',2);tone(2200,.05,'square',.04);const t=now();[0,.09,.18].forEach((d,i)=>tone([520,440,330][i],.08,'square',.04,0,t+.25+d))},
  tick(hi){tone(hi?1480:990,.07,'square',.06)},
  buzzer(){tone(110,1.3,'sawtooth',.13,104);tone(117,1.3,'sawtooth',.1,110);nz(1.1,.12,300,'lowpass',1)},
  go(){const t=now();tone(1046,.12,'square',.07,0,t);tone(1568,.45,'square',.07,0,t+.1)},
  miss(){tone(320,.22,'triangle',.05,180)},
  chirp(){const t=now();tone(2600,.06,'sine',.05,3300,t);tone(3000,.07,'sine',.05,2200,t+.09)},
  blip(f=660){tone(f,.06,'square',.05)}};
/* --- 賽博龐克電子音樂(合成器 + 鼓組,依連進等級加強) --- */
const MUS={on:false,step:0,next:0,iv:0,bpm:124,lvl:0};
const CHD=[[57,60,64],[53,57,60],[48,52,55],[55,59,62]],LEAD=[[76,0,72,0,74,76,0,79,0,76,74,0,72,0,69,0],[72,0,69,0,72,74,0,72,0,69,67,0,65,0,67,0],[67,0,72,0,76,0,79,0,76,0,74,72,0,74,0,76],[74,0,71,0,74,0,79,0,78,0,74,0,71,0,74,79]];
const mf=m=>440*Math.pow(2,(m-69)/12);
function kick(t){const c=AU.c,o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(160,t);o.frequency.exponentialRampToValueAtTime(42,t+.13);g.gain.setValueAtTime(.55,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g);g.connect(AU.mus);o.start(t);o.stop(t+.32)}
function musStep(s,t){const st=s%16,bar=(s>>4)%4,ch=CHD[bar],L=MUS.lvl,sp=60/MUS.bpm/4;
  if(st%4===0)kick(t);
  if(st===4||st===12){nz(.18,.2,1900,'bandpass',.8,t,AU.mus);tone(190,.09,'triangle',.08,120,t,AU.mus)}
  if(st%2===1||L>=1)nz(.04,st%4===2?.07:.045,8500,'highpass',1,t,AU.mus);
  if(L>=2&&st%4===2)nz(.12,.05,6000,'highpass',1,t,AU.mus);
  if(st%2===0){const n=ch[0]-24+(st%4===2?12:0);tone(mf(n),sp*1.8,'sawtooth',.075,0,t,AU.mf);tone(mf(n)*1.005,sp*1.8,'square',.03,0,t,AU.mf)}
  if(st===0){for(const n of ch){tone(mf(n),sp*15,'sawtooth',.018,0,t,AU.mf);tone(mf(n)*1.008,sp*15,'sawtooth',.014,0,t,AU.mf)}}
  if(MUS.arp||L>=1){const n=ch[st%3]+12+(st%6>=3?12:0);tone(mf(n),sp*.9,'square',.022,0,t,AU.echo);tone(mf(n),sp*.9,'square',.018,0,t,AU.mf)}
  if(L>=2){const n=LEAD[bar][st];if(n){tone(mf(n),sp*1.7,'sawtooth',.04,0,t,AU.mf);tone(mf(n)*2,sp*1.2,'square',.012,0,t,AU.echo)}}}
function musTick(){if(!AU.c||!MUS.on)return;const sp=60/MUS.bpm/4;while(MUS.next<AU.c.currentTime+.14){try{musStep(MUS.step,MUS.next)}catch(e){}MUS.next+=sp;MUS.step++}}
function musStart(){auInit();if(!AU.c||MUS.on)return;MUS.on=true;MUS.next=AU.c.currentTime+.06;clearInterval(MUS.iv);MUS.iv=setInterval(musTick,25);musLvl(MUS.lvl)}
function musStop(){MUS.on=false;clearInterval(MUS.iv)}
function musLvl(l){MUS.lvl=l;if(!AU.c)return;const t=AU.c.currentTime;AU.mf.frequency.cancelScheduledValues(t);AU.mf.frequency.setTargetAtTime([2000,3800,7000][l],t,.25)}
function setMute(m){AU.muted=m;LSs('bbMute',m?'1':'0');if(AU.m)AU.m.gain.value=m?0:1}

/* ====================== 難度 ====================== */
const DIFFS=[{n:'簡單',d:'籃框比較大、有瞄準線、瞄得差不多就自動修正',need:3,rim:1.25,assist:.4,win:[.12,.09],bird:.6,robot:.6,mv:.75,guide:1},
  {n:'普通',d:'一點點自動修正,機器手偶爾出來抄截',need:4,rim:1.05,assist:.1,win:[.05,.05],bird:1,robot:1,mv:1,guide:0},
  {n:'困難',d:'沒有修正、機器手和小鳥更多、籃框更快',need:5,rim:.95,assist:0,win:[.022,.022],bird:1.6,robot:1.5,mv:1.25,guide:0}];
let diffI=(()=>{const v=+LS('bbDiff',1);return v>=0&&v<3?v:1})();
const D=()=>DIFFS[diffI];
const diffUI=()=>`<div class="bdiff">${DIFFS.map((d,i)=>`<button data-i="${i}" class="${i===diffI?'on':''}">${d.n}</button>`).join('')}</div><p class="dd" style="font-size:12px;margin:2px 0">${D().d}</p>`;
function bindDiff(){ovEl.querySelectorAll('.bdiff button').forEach(b=>b.onclick=()=>{auInit();diffI=+b.dataset.i;LSs('bbDiff',diffI);ovEl.querySelectorAll('.bdiff button').forEach(x=>x.classList.toggle('on',x===b));ovEl.querySelector('.dd').textContent=D().d;SND.blip()})}

/* ====================== 3D 投影(第一人稱) ====================== */
const W=180;let H=340,SC=1,OX=0,OY=0,DPR=1,CW=0,CH=0,CY=136,raf=0,last=0,G=null,STATIC=null,OVL=null;
const FOC=W*1.12,CAMY=2.45,HZ=3.4,BR=.12,X0=0,Y0=1.95,Z0=.7,WALL=.8,BACK=HZ+.62,TOP=3.6,GRAV=9.8,AW=2.2;
const P3=(x,y,z)=>{const s=FOC/z;return[W/2+x*s,CY-(y-CAMY)*s,s]};
const yF=z=>1.25+(z-.75)*.16;
const RIM=()=>.23*D().rim;
const STAGES=[{n:'第 1 關',d:'籃框不會動,先熱身!'},{n:'第 2 關',d:'籃框左右移動!'},{n:'第 3 關',d:'籃框上下左右亂跑!'}];
const TLEN=60;
function hoopAt(t){const m=D().mv;if(!G)return[0,2.2];
  if(G.mode==='time'){const a1=clamp((t-20)/2.5,0,1),a2=clamp((t-40)/2.5,0,1);return[.42*a1*Math.sin(Math.max(0,t-20)*1.2*m),2.2+.26*a2*Math.sin(Math.max(0,t-40)*1.9*m)]}
  if(G.stage===1)return[0,2.2];if(G.stage===2)return[.42*Math.sin(t*1.25*m),2.2];return[.42*Math.sin(t*1.05*m),2.27+.27*Math.sin(t*1.9*m+.6)]}

/* ====================== 貼圖與材質(程式產生) ====================== */
let TEX=null;
const RNG=s=>()=>(s=(s*16807)%2147483647)/2147483647;
function halftone(g,x,y,w,h,step,alpha,col='0,0,0',fn){g.fillStyle=`rgba(${col},${alpha})`;for(let yy=y;yy<y+h;yy+=step)for(let xx=x+((Math.round(yy/step))%2?step/2:0);xx<x+w;xx+=step){const k=fn?fn(xx,yy):1;if(k<=.02)continue;g.beginPath();g.arc(xx,yy,step*.48*k,0,7);g.fill()}}
function sprayText(g,txt,x,y,size,col,rot){g.save();g.translate(x,y);g.rotate(rot);g.font=`900 ${size}px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
  g.strokeStyle='#111';g.lineWidth=size*.22;g.strokeText(txt,size*.06,size*.08);g.strokeStyle='#fff';g.lineWidth=size*.12;g.strokeText(txt,0,0);g.fillStyle=col;g.fillText(txt,0,0);
  const r=RNG(txt.charCodeAt(0)*7+3);for(let i=0;i<7;i++){const dx=(r()-.5)*size*.8*txt.length;g.fillRect(dx,size*.3,size*.06,size*(.3+r()*.7))}g.restore()}
function turtleFace(g,x,y,r,mask){g.save();g.translate(x,y);g.lineJoin='round';
  g.fillStyle='#6fc24a';g.beginPath();g.ellipse(0,0,r,r*.92,0,0,7);g.fill();g.lineWidth=r*.1;g.strokeStyle='#111';g.stroke();
  g.fillStyle='rgba(30,80,20,.35)';g.beginPath();g.ellipse(r*.25,r*.3,r*.6,r*.5,0,0,7);g.fill();
  g.fillStyle=mask;g.beginPath();g.moveTo(-r*1.02,-r*.42);g.quadraticCurveTo(0,-r*.62,r*1.02,-r*.42);g.lineTo(r*1.0,r*.02);g.quadraticCurveTo(0,-r*.12,-r*1.0,r*.02);g.closePath();g.fill();g.stroke();
  g.beginPath();g.moveTo(r*.95,-r*.25);g.quadraticCurveTo(r*1.5,-r*.5,r*1.75,-r*.1);g.lineTo(r*1.55,r*.1);g.quadraticCurveTo(r*1.35,-r*.2,r*.98,-r*.05);g.fill();g.stroke();
  for(const sx of[-1,1]){g.fillStyle='#fff';g.beginPath();g.ellipse(sx*r*.42,-r*.2,r*.22,r*.15,sx*.2,0,7);g.fill();g.lineWidth=r*.05;g.stroke();g.fillStyle='#111';g.beginPath();g.arc(sx*r*.38,-r*.19,r*.07,0,7);g.fill()}
  g.lineWidth=r*.09;g.beginPath();g.arc(0,r*.25,r*.42,.25,Math.PI-.25);g.stroke();g.fillStyle='#fff';g.beginPath();g.moveTo(-r*.32,r*.42);g.quadraticCurveTo(0,r*.68,r*.32,r*.42);g.closePath();g.fill();g.restore()}
function genTex(){if(TEX)return;TEX={};
  const brick=(side)=>{const w=1300,h=700,c=mk(w,h),g=c.getContext('2d'),r=RNG(side>0?31:17);g.fillStyle='#1d1018';g.fillRect(0,0,w,h);
    const bw=34,bh=17;for(let y=0;y<h;y+=bh){const off=(y/bh)%2?bw/2:0;for(let x=-bw;x<w+bw;x+=bw){const t=r();g.fillStyle=`hsl(${350+t*25},${28+t*22}%,${16+t*13}%)`;g.fillRect(x+off+1.5,y+1.5,bw-3,bh-3);g.fillStyle='rgba(255,220,220,.07)';g.fillRect(x+off+1.5,y+1.5,bw-3,3);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x+off+1.5,y+bh-4.5,bw-3,3)}}
    for(let i=0;i<500;i++){g.fillStyle=`rgba(0,0,0,${r()*.3})`;g.beginPath();g.arc(r()*w,r()*h,r()*9,0,7);g.fill()}
    for(let i=0;i<30;i++){const x=r()*w;g.strokeStyle=`rgba(40,${70+r()*60|0},20,.35)`;g.lineWidth=1+r()*4;g.beginPath();g.moveTo(x,h*.1+r()*h*.3);g.lineTo(x+(r()-.5)*6,h*.4+r()*h*.5);g.stroke()}
    const zU=z=>(z-1)/13*w,yV=y=>(7-y)/7*h;
    if(side<0){turtleFace(g,zU(6.6),yV(3.3),110,'#7b3fd0');sprayText(g,'小波',zU(9.6),yV(3.9),120,'#b77ce8',-.12);sprayText(g,'忍',zU(4.6),yV(2.6),130,'#7cf08a',.1);
      g.save();g.translate(zU(11.8),yV(2.4));g.rotate(.2);g.fillStyle='#ffb347';g.beginPath();g.moveTo(-60,-70);g.lineTo(60,-70);g.lineTo(0,80);g.closePath();g.fill();g.lineWidth=10;g.strokeStyle='#111';g.stroke();g.fillStyle='#c0392b';g.fillRect(-60,-80,120,22);g.strokeRect(-60,-80,120,22);g.fillStyle='#e74c3c';for(const[a,b]of[[-20,-35],[18,-20],[0,15]]){g.beginPath();g.arc(a,b,13,0,7);g.fill()}g.restore()}
    else{turtleFace(g,zU(7.4),yV(3.4),105,'#2f7fe0');turtleFace(g,zU(4.8),yV(2.2),70,'#ff8a1a');sprayText(g,'披薩',zU(10.2),yV(3.1),105,'#ff6a3a',.1);sprayText(g,'龍捲風',zU(12.2),yV(4.6),70,'#4fe3ff',-.08)}
    halftone(g,0,0,w,h,9,.18);return c};
  TEX.wallL=brick(-1);TEX.wallR=brick(1);
  {const w=256,h=512,c=mk(w,h),g=c.getContext('2d'),r=RNG(5);const pw=32;for(let x=0;x<w;x+=pw){const t=r();g.fillStyle=`hsl(${22+t*8},${55+t*10}%,${30+t*9}%)`;g.fillRect(x,0,pw,h);
      g.strokeStyle='rgba(60,25,5,.35)';g.lineWidth=1;for(let i=0;i<9;i++){const gx=x+3+r()*(pw-6);g.beginPath();g.moveTo(gx,0);for(let y=0;y<=h;y+=32)g.lineTo(gx+Math.sin(y*.02+i)*2.5,y);g.stroke()}
      g.fillStyle='rgba(20,8,0,.6)';g.fillRect(x,0,2,h);g.fillStyle='rgba(255,220,170,.12)';g.fillRect(x+2,0,2,h);for(let y=r()*200;y<h;y+=150+r()*200){g.fillStyle='rgba(20,8,0,.55)';g.fillRect(x,y,pw,2)}}
    g.fillStyle='rgba(255,210,60,.85)';g.fillRect(w/2-24,0,4,h);g.fillRect(w/2+20,0,4,h);halftone(g,0,0,w,h,6,.12);TEX.plank=c}
  {const w=512,h=256,c=mk(w,h),g=c.getContext('2d'),r=RNG(9);const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#3b3f55');gr.addColorStop(.5,'#2a2d40');gr.addColorStop(1,'#1a1c2a');g.fillStyle=gr;g.fillRect(0,0,w,h);
    for(let i=0;i<120;i++){g.strokeStyle=`rgba(255,255,255,${r()*.06})`;g.lineWidth=.6;const x=r()*w,y=r()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+20+r()*60,y+(r()-.5)*4);g.stroke()}
    for(let x=0;x<w;x+=128){g.fillStyle='rgba(0,0,0,.55)';g.fillRect(x,0,3,h);g.fillStyle='rgba(255,255,255,.1)';g.fillRect(x+3,0,2,h);for(let y=14;y<h;y+=40){for(const xx of[x+12,x+116]){g.fillStyle='#14151f';g.beginPath();g.arc(xx,y,4.5,0,7);g.fill();g.fillStyle='#8a90aa';g.beginPath();g.arc(xx-1,y-1,3,0,7);g.fill()}}}
    g.save();g.beginPath();g.rect(0,h-40,w,40);g.clip();g.fillStyle='#ffd23f';g.fillRect(0,h-40,w,40);g.fillStyle='#111';for(let x=-40;x<w+40;x+=40){g.beginPath();g.moveTo(x,h);g.lineTo(x+20,h);g.lineTo(x+60,h-40);g.lineTo(x+40,h-40);g.fill()}g.restore();
    g.fillStyle='#111';g.fillRect(0,h-43,w,3);halftone(g,0,0,w,h,7,.15);TEX.metal=c}
  {const w=256,h=256,c=mk(w,h),g=c.getContext('2d');g.strokeStyle='rgba(190,200,230,.55)';g.lineWidth=1.6;const s=18;for(let i=-h;i<w+h;i+=s){g.beginPath();g.moveTo(i,0);g.lineTo(i+h,h);g.stroke();g.beginPath();g.moveTo(i+h,0);g.lineTo(i,h);g.stroke()}TEX.mesh=c}
  const spr=(stops)=>{const c=mk(64,64),g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);stops.forEach(([k,col])=>gr.addColorStop(k,col));g.fillStyle=gr;g.fillRect(0,0,64,64);return c};
  TEX.flame=spr([[0,'rgba(255,255,220,1)'],[.25,'rgba(255,210,60,.95)'],[.55,'rgba(255,90,20,.6)'],[1,'rgba(200,20,0,0)']]);
  TEX.spark=spr([[0,'rgba(255,255,255,1)'],[.3,'rgba(120,240,255,.9)'],[1,'rgba(40,120,255,0)']]);
  TEX.glowP=spr([[0,'rgba(255,120,220,.9)'],[1,'rgba(255,60,180,0)']]);TEX.glowC=spr([[0,'rgba(90,240,255,.9)'],[1,'rgba(40,200,255,0)']]);TEX.glowW=spr([[0,'rgba(255,250,220,1)'],[.4,'rgba(255,230,170,.5)'],[1,'rgba(255,220,150,0)']]);TEX.glowR=spr([[0,'rgba(255,80,60,1)'],[1,'rgba(255,0,0,0)']])}

/* 透視貼圖:垂直牆(x 固定)與地板,以細條切片貼上 */
function wallTex(g,tex,X,z0,z1,yb,yt,N=180,alpha=1){const tw=tex.width,th=tex.height;const fy=v=>typeof v==='function'?v:()=>v;const B=fy(yb),T=fy(yt);
  g.save();g.beginPath();[[z0,B(z0)],[z1,B(z1)],[z1,T(z1)],[z0,T(z0)]].forEach(([z,y],i)=>{const p=P3(X,y,z);i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])});g.closePath();g.clip();g.globalAlpha=alpha;
  for(let i=0;i<N;i++){const za=1/lerp(1/z0,1/z1,i/N),zb=1/lerp(1/z0,1/z1,(i+1)/N);const a=P3(X,T(za),za),b=P3(X,T(zb),zb),a2=P3(X,B(za),za),b2=P3(X,B(zb),zb);
    const x0=Math.min(a[0],b[0]),x1=Math.max(a[0],b[0])+.6,top=Math.min(a[1],b[1]),bot=Math.max(a2[1],b2[1]);const u0=(za-z0)/(z1-z0)*tw,u1=(zb-z0)/(z1-z0)*tw;
    g.drawImage(tex,Math.min(u0,u1),0,Math.max(1,Math.abs(u1-u0)),th,x0,top,x1-x0,bot-top)}g.restore()}
function floorTex(g,tex,z0,z1,N=220){const tw=tex.width,th=tex.height;g.save();g.beginPath();[[-WALL,z0],[WALL,z0],[WALL,z1],[-WALL,z1]].forEach(([x,z],i)=>{const p=P3(x,yF(z),z);i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])});g.closePath();g.clip();
  for(let i=0;i<N;i++){const za=1/lerp(1/z0,1/z1,i/N),zb=1/lerp(1/z0,1/z1,(i+1)/N);const a=P3(-WALL,yF(za),za),b=P3(WALL,yF(za),za),c=P3(0,yF(zb),zb);const v0=((za-z0)*.8)%1*th,dv=Math.max(1,Math.min(th-v0,(zb-za)*.8*th));g.drawImage(tex,0,Math.min(v0,th-1),tw,dv,a[0],c[1],b[0]-a[0],a[1]-c[1]+.6)}g.restore()}

/* ====================== 靜態場景(機台 + 忍者龜賽博龐克巷子) ====================== */
function neon(g,pts,col,w=2.2){g.save();g.lineCap='round';g.lineJoin='round';const P=pts;
  for(const[lw,a]of[[w*4,.12],[w*2.2,.25]]){g.strokeStyle=col;g.globalAlpha=a;g.lineWidth=lw;g.beginPath();P.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}
  g.globalAlpha=1;g.strokeStyle=col;g.lineWidth=w;g.stroke();g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=w*.35;g.stroke();g.restore()}
function neonText(g,txt,x,y,size,col,vert){g.save();g.font=`900 ${size}px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';const ch=vert?[...txt]:[txt];
  ch.forEach((t,i)=>{const yy=vert?y+i*size*1.05:y;g.strokeStyle=col;g.globalAlpha=.3;g.lineWidth=size*.4;g.strokeText(t,x,yy);g.globalAlpha=1;g.lineWidth=size*.13;g.strokeText(t,x,yy);g.fillStyle='#fff';g.fillText(t,x,yy)});g.restore()}
function buildStatic(){genTex();const c=mk(CW,CH),g=c.getContext('2d');g.setTransform(SC,0,0,SC,OX,OY);
  const L=-OX/SC,T=-OY/SC,R=(CW-OX)/SC,B=(CH-OY)/SC,quad=(pts,fill)=>{g.beginPath();pts.forEach((p,i)=>{const q=P3(...p);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])});g.closePath();g.fillStyle=fill;g.fill()};
  /* --- 夜空 + 城市 --- */
  const sky=g.createLinearGradient(0,T,0,CY+20);sky.addColorStop(0,'#0a0420');sky.addColorStop(.6,'#3a0f5c');sky.addColorStop(1,'#ff3fa0');g.fillStyle=sky;g.fillRect(L,T,R-L,B-T);
  const r=RNG(3);g.fillStyle='rgba(255,255,255,.7)';for(let i=0;i<40;i++)g.fillRect(L+r()*(R-L),T+r()*60,.6,.6);
  const hb=P3(0,0,14)[1];for(let layer=0;layer<2;layer++){for(let x=L-5;x<R;){const bw=8+r()*16,bh=(layer?30:50)+r()*(layer?40:70);g.fillStyle=layer?'#1a0b30':'#2a1248';g.fillRect(x,hb-bh,bw,bh);
      for(let wy=hb-bh+3;wy<hb-2;wy+=4)for(let wx=x+2;wx<x+bw-2;wx+=3)if(r()<.35){g.fillStyle=['#4fe3ff','#ffd23f','#ff4fb8','#9b7bff'][r()*4|0];g.globalAlpha=.4+r()*.5;g.fillRect(wx,wy,1.2,1.6);g.globalAlpha=1}
      if(r()<.4){g.fillStyle='#ff3030';g.fillRect(x+bw/2-.5,hb-bh-4,1,4)}x+=bw+1}}
  g.save();g.globalAlpha=.55;g.globalCompositeOperation='lighter';turtleFace(g,W/2,CY-100,20,'#b77ce8');g.restore();
  g.save();g.globalAlpha=.18;g.fillStyle='#4fe3ff';for(let y=CY-124;y<CY-76;y+=2)g.fillRect(W/2-30,y,60,.6);g.restore();
  /* --- 兩側巷子磚牆(透視貼圖 + 塗鴉) --- */
  wallTex(g,TEX.wallL,-AW,1,14,0,7,200);wallTex(g,TEX.wallR,AW,1,14,0,7,200);
  for(const sd of[-1,1]){const q=[P3(sd*AW,0,1),P3(sd*AW,0,14),P3(sd*AW,7,14),P3(sd*AW,7,1)];g.save();g.beginPath();q.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.clip();
    const gr=g.createLinearGradient(P3(sd*AW,0,1.5)[0],0,P3(sd*AW,0,14)[0],0);gr.addColorStop(0,'rgba(5,0,15,.72)');gr.addColorStop(1,'rgba(20,0,40,.3)');g.fillStyle=gr;g.fill();
    g.globalCompositeOperation='lighter';for(const[z,y,col]of sd<0?[[5.5,3.2,TEX.glowP],[9,3.6,TEX.glowC]]:[[6,3.4,TEX.glowC],[10,3.2,TEX.glowP]]){const p=P3(sd*AW,y,z),rr=p[2]*1.6;g.globalAlpha=.55;g.drawImage(col,p[0]-rr,p[1]-rr,rr*2,rr*2)}g.restore();
    for(const y of[4.4,4.7]){const a=P3(sd*(AW-.1),y,1.2),b=P3(sd*(AW-.1),y,14);g.strokeStyle='#111';g.lineWidth=Math.max(1,a[2]*.12);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();g.strokeStyle=y>4.5?'#3a6a4a':'#5a5f78';g.lineWidth=Math.max(.6,a[2]*.08);g.stroke()}}
  for(const[sd,z,y,tx,col]of[[-1,5.2,3.2,'披薩','#ff4fb8'],[-1,8.6,3.6,'電玩','#4fe3ff'],[1,6,3.3,'忍者','#7cf08a'],[1,9.5,3.8,'龜','#ffd23f']]){
    const a=P3(sd*AW,y+tx.length*.32,z),b=P3(sd*(AW-.55),y-.2,z);const x0=Math.min(a[0],b[0]),x1=Math.max(a[0],b[0]),y0=a[1],y1=b[1];
    g.fillStyle='#120820';g.fillRect(x0,y0,x1-x0,y1-y0);g.strokeStyle='#111';g.lineWidth=1.2;g.strokeRect(x0,y0,x1-x0,y1-y0);neon(g,[[x0+1,y0+1],[x1-1,y0+1],[x1-1,y1-1],[x0+1,y1-1],[x0+1,y0+1]],col,.7);
    const sz=(x1-x0)*.62;neonText(g,tx,(x0+x1)/2,y0+sz*.75,sz,col,true)}
  /* --- 機台:木地板 --- */
  const f0=.95;floorTex(g,TEX.plank,f0,BACK);
  quad([[-WALL,yF(f0),f0],[-WALL+.2,yF(f0),f0],[-WALL+.2,yF(BACK),BACK],[-WALL,yF(BACK),BACK]],'rgba(0,0,0,.35)');quad([[WALL,yF(f0),f0],[WALL-.2,yF(f0),f0],[WALL-.2,yF(BACK),BACK],[WALL,yF(BACK),BACK]],'rgba(0,0,0,.35)');
  quad([[-WALL,yF(BACK-.5),BACK-.5],[WALL,yF(BACK-.5),BACK-.5],[WALL,yF(BACK),BACK],[-WALL,yF(BACK),BACK]],'rgba(0,0,0,.35)');
  g.save();g.globalCompositeOperation='lighter';for(const[x,z,col,k]of[[-WALL,1.6,TEX.glowP,.5],[WALL,1.6,TEX.glowC,.5],[-WALL,3,TEX.glowP,.4],[WALL,3,TEX.glowC,.4]]){const p=P3(x,yF(z),z),rr=p[2]*.8;g.globalAlpha=k;g.drawImage(col,p[0]-rr,p[1]-rr*.45,rr*2,rr*.9)}
  for(const x of[-.35,.35]){const p=P3(x,yF(2.9),2.9),rr=p[2]*.55;g.globalAlpha=.4;g.drawImage(TEX.glowW,p[0]-rr,p[1]-rr*.35,rr*2,rr*.7)}g.restore();
  for(const z of[1.3,1.9,2.5]){const a=P3(0,yF(z+.12),z+.12),l=P3(-.16,yF(z-.1),z-.1),rr=P3(.16,yF(z-.1),z-.1);neon(g,[l,[a[0],a[1]+(l[1]-a[1])*.9],rr],'#ffd23f',1.1)}
  /* --- 後牆:金屬板 + 龜殼徽章 + 放射光 --- */
  const bl=P3(-WALL,yF(BACK),BACK),tr=P3(WALL,TOP,BACK),bw=tr[0]-bl[0],bh=bl[1]-tr[1];
  g.save();g.beginPath();g.rect(bl[0],tr[1],bw,bh);g.clip();g.drawImage(TEX.metal,bl[0],tr[1],bw,bh);
  const cx=(bl[0]+tr[0])/2,cy=P3(0,2.55,BACK)[1];g.globalCompositeOperation='lighter';for(let i=0;i<24;i++){const a=i/24*Math.PI*2;g.fillStyle=i%2?'rgba(255,70,180,.16)':'rgba(70,220,255,.12)';g.beginPath();g.moveTo(cx,cy);g.arc(cx,cy,bw,a,a+Math.PI/24);g.closePath();g.fill()}
  g.globalCompositeOperation='source-over';
  const sr=bw*.36;g.save();g.translate(cx,cy);g.fillStyle='#3d5a22';g.beginPath();g.ellipse(0,0,sr,sr*.86,0,0,7);g.fill();g.lineWidth=2;g.strokeStyle='#111';g.stroke();
  g.strokeStyle='#1e2e10';g.lineWidth=1.2;const hx=(x,y,s)=>{g.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3+Math.PI/6;g.lineTo(x+Math.cos(a)*s,y+Math.sin(a)*s)}g.closePath();g.fillStyle='#5f8a33';g.fill();g.stroke()};
  hx(0,0,sr*.3);for(let i=0;i<6;i++){const a=i*Math.PI/3;hx(Math.cos(a)*sr*.56,Math.sin(a)*sr*.48,sr*.24)}g.restore();
  neon(g,Array.from({length:41},(_,i)=>{const a=i/40*Math.PI*2;return[cx+Math.cos(a)*sr*1.08,cy+Math.sin(a)*sr*.94]}),'#b77ce8',1.4);
  neonText(g,'忍者',bl[0]+bw*.1,tr[1]+bh*.36,bw*.1,'#ff4fb8',true);neonText(g,'籃球',tr[0]-bw*.1,tr[1]+bh*.36,bw*.1,'#4fe3ff',true);
  const lg=g.createLinearGradient(0,tr[1],0,bl[1]);lg.addColorStop(0,'rgba(0,0,0,0)');lg.addColorStop(1,'rgba(0,0,0,.45)');g.fillStyle=lg;g.fillRect(bl[0],tr[1],bw,bh);g.restore();
  g.strokeStyle='#111';g.lineWidth=1.5;g.strokeRect(bl[0],tr[1],bw,bh);
  /* --- 兩側:金屬護板 + 鐵絲網 --- */
  for(const sd of[-1,1]){const x=sd*WALL;wallTex(g,TEX.metal,x,f0,BACK,z=>yF(z),z=>yF(z)+.5,120);
    g.save();g.globalAlpha=.25;quad([[x,yF(f0)+.5,f0],[x,yF(BACK)+.5,BACK],[x,TOP,BACK],[x,TOP,f0]],'#1a0830');g.restore();
    wallTex(g,TEX.mesh,x,f0,BACK,z=>yF(z)+.5,TOP,140,.45);
    neon(g,[P3(x,yF(f0)+.5,f0),P3(x,yF(BACK)+.5,BACK)],sd<0?'#ff4fb8':'#4fe3ff',1.3);neon(g,[P3(x,TOP-.02,f0),P3(x,TOP-.02,BACK)],sd<0?'#4fe3ff':'#ff4fb8',1.5);
    for(const z of[2.6,BACK]){const a=P3(x,yF(z),z),b=P3(x,TOP+.05,z),w=Math.max(1.4,a[2]*.06);g.strokeStyle='#111';g.lineWidth=w+2;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();g.strokeStyle='#7a80a0';g.lineWidth=w;g.stroke();g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=w*.3;g.beginPath();g.moveTo(a[0]-sd*w*.2,a[1]);g.lineTo(b[0]-sd*w*.2,b[1]);g.stroke()}}
  neon(g,[P3(-WALL,yF(BACK),BACK),P3(WALL,yF(BACK),BACK)],'#ffd23f',1.4);
  /* --- 上方鋼架 + 聚光燈 --- */
  {const a=P3(-WALL,TOP+.05,2.6),b=P3(WALL,TOP+.05,2.6),w=Math.max(2,a[2]*.07);g.strokeStyle='#111';g.lineWidth=w+2;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();g.strokeStyle='#5a5f78';g.lineWidth=w;g.stroke();
    g.strokeStyle='#8a90b0';g.lineWidth=.7;for(let i=0;i<14;i++){const x0=lerp(a[0],b[0],i/14),x1=lerp(a[0],b[0],(i+1)/14);g.beginPath();g.moveTo(x0,a[1]-w/2);g.lineTo(x1,a[1]+w/2);g.stroke()}
    for(const x of[-.35,.35]){const p=P3(x,TOP,2.6),q1=P3(x-.32,yF(2.9),2.9),q2=P3(x+.32,yF(2.9),2.9);g.save();g.globalCompositeOperation='lighter';const cg=g.createLinearGradient(0,p[1],0,q1[1]);cg.addColorStop(0,'rgba(255,240,200,.32)');cg.addColorStop(1,'rgba(255,240,200,0)');g.fillStyle=cg;g.beginPath();g.moveTo(p[0]-2,p[1]);g.lineTo(p[0]+2,p[1]);g.lineTo(q2[0],q2[1]);g.lineTo(q1[0],q1[1]);g.closePath();g.fill();g.restore();
      g.fillStyle='#222';g.strokeStyle='#111';g.lineWidth=1;g.beginPath();g.arc(p[0],p[1],3.4,0,Math.PI,false);g.fill();g.stroke();g.drawImage(TEX.glowW,p[0]-6,p[1]-3,12,12)}}
  return c}
function buildOverlay(){const c=mk(CW,CH),g=c.getContext('2d');g.setTransform(SC,0,0,SC,OX,OY);const L=-OX/SC,T=-OY/SC,R=(CW-OX)/SC,B=(CH-OY)/SC;
  const vg=g.createRadialGradient(W/2,H*.5,H*.3,W/2,H*.5,H*.8);vg.addColorStop(0,'rgba(10,0,25,0)');vg.addColorStop(1,'rgba(10,0,25,.5)');g.fillStyle=vg;g.fillRect(L,T,R-L,B-T);
  halftone(g,L,T,R-L,B-T,3.2,.4,'15,0,30',(x,y)=>{const d=Math.hypot((x-W/2)/(W*.75),(y-H*.5)/(H*.6));return clamp((d-.72)*2.4,0,1)});return c}

/* ====================== 角色 / 物件繪圖 ====================== */
function drawBall(g,x,y,r,rot,o={}){if(r<.6)return;g.save();g.translate(x,y);
  const gr=g.createRadialGradient(-r*.35,-r*.4,r*.1,0,0,r*1.05);gr.addColorStop(0,o.fire?'#fff0a0':'#ffc078');gr.addColorStop(.45,o.fire?'#ff7a10':'#f47a22');gr.addColorStop(1,o.fire?'#b02a00':'#9a3208');
  g.fillStyle=gr;g.beginPath();g.arc(0,0,r,0,7);g.fill();
  g.save();g.clip();g.rotate(rot);g.strokeStyle='rgba(40,15,5,.85)';g.lineWidth=Math.max(.5,r*.07);
  g.beginPath();g.moveTo(-r,0);g.lineTo(r,0);g.moveTo(0,-r);g.lineTo(0,r);g.stroke();
  g.beginPath();g.ellipse(-r*.95,0,r*.55,r*1.05,0,-1.6,1.6);g.stroke();g.beginPath();g.ellipse(r*.95,0,r*.55,r*1.05,0,1.54,4.74);g.stroke();g.restore();
  if(r>3){g.save();g.beginPath();g.arc(0,0,r,0,7);g.clip();g.globalCompositeOperation='lighter';g.lineWidth=r*.28;g.strokeStyle='rgba(255,70,190,.45)';g.beginPath();g.arc(r*.1,0,r*1.02,Math.PI*.6,Math.PI*1.25);g.stroke();g.strokeStyle='rgba(70,230,255,.45)';g.beginPath();g.arc(-r*.1,0,r*1.02,-Math.PI*.3,Math.PI*.35);g.stroke();g.restore()}
  g.lineWidth=Math.max(.6,r*.09);g.strokeStyle=INK;g.beginPath();g.arc(0,0,r,0,7);g.stroke();
  g.fillStyle='rgba(255,255,255,.4)';g.beginPath();g.ellipse(-r*.38,-r*.45,r*.28,r*.16,-.6,0,7);g.fill();
  if(o.hot&&TEX){g.globalCompositeOperation='lighter';g.globalAlpha=.25+Math.random()*.15;g.drawImage(TEX.spark,-r*1.4,-r*1.4,r*2.8,r*2.8)}
  if(o.fire&&TEX){g.globalCompositeOperation='lighter';g.globalAlpha=.42;g.drawImage(TEX.flame,-r*1.4,-r*1.8,r*2.8,r*2.8)}
  g.restore()}
function drawHand(g,x,y,s,side,curl,t,glow){g.save();g.translate(x,y);g.scale(side*s,s);g.lineJoin='round';g.lineCap='round';
  const lw=2.6;g.strokeStyle=INK;
  const fg=g.createLinearGradient(-14,0,16,0);fg.addColorStop(0,'#4d9a33');fg.addColorStop(.5,'#7ccf4f');fg.addColorStop(1,'#3f8a2a');
  g.fillStyle=fg;g.beginPath();g.moveTo(-14,10);g.quadraticCurveTo(-22,60,-30,130);g.lineTo(18,130);g.quadraticCurveTo(14,60,14,10);g.closePath();g.fill();g.lineWidth=lw;g.stroke();
  g.fillStyle='rgba(30,70,20,.35)';for(const[a,b,r]of[[-6,70,4],[4,92,3],[-12,104,3.5],[6,58,2.5]]){g.beginPath();g.arc(a,b,r,0,7);g.fill()}
  g.fillStyle='#7b3fd0';g.beginPath();g.moveTo(-17,22);g.lineTo(16,20);g.lineTo(17,40);g.lineTo(-20,43);g.closePath();g.fill();g.stroke();
  g.strokeStyle='#4fe3ff';g.lineWidth=1.4;g.beginPath();g.moveTo(-16,25);g.lineTo(15,23);g.moveTo(-18,39);g.lineTo(16,37);g.stroke();g.strokeStyle=INK;
  g.save();g.translate(-1,32);g.scale(1.9,1.6);g.beginPath();g.moveTo(.6,-3.2);g.lineTo(-1.6,.4);g.lineTo(-.1,.4);g.lineTo(-.9,3.4);g.lineTo(1.7,-.7);g.lineTo(.2,-.7);g.lineTo(1.2,-3.2);g.closePath();g.fillStyle='#ffe14d';g.fill();g.lineWidth=.5;g.stroke();g.restore();
  const pg=g.createRadialGradient(-4,-6,2,0,0,24);pg.addColorStop(0,'#9be36a');pg.addColorStop(1,'#5aae3a');
  g.fillStyle=pg;g.beginPath();g.ellipse(0,4,18,17,0,0,7);g.fill();g.lineWidth=lw;g.stroke();
  g.save();g.globalCompositeOperation='lighter';g.strokeStyle=side>0?'rgba(80,230,255,.5)':'rgba(255,80,190,.5)';g.lineWidth=3;g.beginPath();g.ellipse(0,4,15,14,0,-1.2,.6);g.stroke();g.restore();
  const fing=(bx,by,a,len,w)=>{g.save();g.translate(bx,by);g.rotate(a);g.fillStyle='#78cc4c';g.beginPath();g.moveTo(-w,0);g.lineTo(-w*.9,-len+w);g.arc(0,-len+w,w*.92,Math.PI,0);g.lineTo(w,0);g.closePath();g.fill();g.lineWidth=lw;g.stroke();
    g.strokeStyle='rgba(30,70,20,.5)';g.lineWidth=1.1;g.beginPath();g.moveTo(-w*.6,-len*.45);g.lineTo(w*.6,-len*.45);g.stroke();g.fillStyle='#e8f7c8';g.beginPath();g.ellipse(0,-len+w*.7,w*.45,w*.3,0,0,7);g.fill();g.restore()};
  const c=curl;fing(-15,8,-1.15+c*.3,15,5.2);fing(8,-10,.18-c*.2,21-c*4,5);fing(1,-13,-.12+c*.2,24-c*4,5.2);fing(-7,-11,-.42+c*.3,23-c*4,5.2);
  if(glow){g.globalCompositeOperation='lighter';g.globalAlpha=.18;g.drawImage(glow,-40,-50,80,80)}
  g.restore()}
function star(g,x,y,r,c){g.save();g.translate(x,y);g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,rr=i%2?r*.45:r;g.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}g.closePath();g.fillStyle=c;g.fill();g.lineWidth=Math.max(.5,r*.18);g.strokeStyle=INK;g.stroke();g.restore()}
function drawBird(g,x,y,r,dir,t,stun){if(r<1)return;g.save();g.translate(x,y);g.scale(dir,1);if(stun)g.rotate(Math.sin(t*14)*.3);g.lineJoin='round';const lw=Math.max(.6,r*.12);g.strokeStyle=INK;
  const fl=stun?Math.sin(t*30)*.3:Math.sin(t*22);
  g.fillStyle='#f6c945';g.beginPath();g.moveTo(-r*.9,-r*.1);g.lineTo(-r*1.6,-r*.45+fl*r*.1);g.lineTo(-r*1.45,r*.1);g.lineTo(-r*1.65,r*.35);g.lineTo(-r*.85,r*.35);g.closePath();g.fill();g.lineWidth=lw;g.stroke();
  const bg=g.createRadialGradient(-r*.3,-r*.4,r*.1,0,0,r*1.1);bg.addColorStop(0,'#8fe0ff');bg.addColorStop(1,'#2a8fd8');g.fillStyle=bg;g.beginPath();g.arc(0,0,r,0,7);g.fill();g.stroke();
  g.fillStyle='#fff3d0';g.beginPath();g.ellipse(r*.15,r*.35,r*.6,r*.5,0,0,7);g.fill();
  g.fillStyle='#ff8a1a';g.beginPath();g.moveTo(r*.85,-r*.15);g.lineTo(r*1.45,r*.02);g.lineTo(r*.85,r*.22);g.closePath();g.fill();g.stroke();
  if(stun){g.lineWidth=lw;const ex=r*.42;g.beginPath();g.moveTo(ex-r*.16,-r*.42);g.lineTo(ex+r*.16,-r*.18);g.moveTo(ex+r*.16,-r*.42);g.lineTo(ex-r*.16,-r*.18);g.stroke()}
  else{g.fillStyle='#fff';g.beginPath();g.arc(r*.42,-r*.3,r*.26,0,7);g.fill();g.lineWidth=lw*.7;g.stroke();g.fillStyle=INK;g.beginPath();g.arc(r*.5,-r*.3,r*.13,0,7);g.fill()}
  g.save();g.translate(-r*.15,-r*.05);g.rotate(-fl*.9);g.fillStyle='#1d6fb0';g.beginPath();g.ellipse(-r*.35,-r*.25,r*.62,r*.32,-.5,0,7);g.fill();g.lineWidth=lw;g.stroke();g.restore();
  if(stun){g.scale(dir,1);for(let i=0;i<3;i++){const a=t*6+i*2.1;star(g,Math.cos(a)*r*1.1,-r*1.3+Math.sin(a)*r*.35,r*.28,'#ffe14d')}}
  g.restore()}
/* 機器人手臂(從牆壁伸出來抄截) */
function seg(g,a,b,w,col='#8a90b0',hz){const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;
  g.lineCap='round';g.strokeStyle=INK;g.lineWidth=w+2.2;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();
  const gr=g.createLinearGradient(mx-nx*w/2,my-ny*w/2,mx+nx*w/2,my+ny*w/2);gr.addColorStop(0,'#2a2d40');gr.addColorStop(.35,col);gr.addColorStop(.55,'#e8ecff');gr.addColorStop(1,'#1a1c2a');g.strokeStyle=gr;g.lineWidth=w;g.stroke();
  if(hz){g.save();g.setLineDash([w*.5,w*.5]);g.lineCap='butt';g.strokeStyle='rgba(255,210,40,.9)';g.lineWidth=w*.55;g.beginPath();g.moveTo(lerp(a[0],b[0],.2),lerp(a[1],b[1],.2));g.lineTo(lerp(a[0],b[0],.8),lerp(a[1],b[1],.8));g.stroke();g.restore()}
  g.strokeStyle='rgba(80,230,255,.8)';g.lineWidth=Math.max(.5,w*.1);g.beginPath();g.moveTo(a[0]+nx*w*.3,a[1]+ny*w*.3);g.lineTo(b[0]+nx*w*.3,b[1]+ny*w*.3);g.stroke()}
function joint(g,p,r,t){g.fillStyle='#3a3e55';g.beginPath();g.arc(p[0],p[1],r,0,7);g.fill();g.lineWidth=1.2;g.strokeStyle=INK;g.stroke();g.fillStyle='#9aa0c0';g.beginPath();g.arc(p[0]-r*.25,p[1]-r*.25,r*.45,0,7);g.fill();
  g.fillStyle=(t*6|0)%2?'#ff3030':'#ff9090';g.beginPath();g.arc(p[0],p[1],r*.25,0,7);g.fill()}
function drawRobot(g,r,t){const sd=r.side,base=P3(sd*WALL,r.y+.15,r.z),claw=P3(r.hx,r.hy,r.hz),s=claw[2];
  const hw=.22,hz=[P3(sd*WALL,r.y+.38,r.z-hw),P3(sd*WALL,r.y+.38,r.z+hw),P3(sd*WALL,r.y-.1,r.z+hw),P3(sd*WALL,r.y-.1,r.z-hw)];
  g.fillStyle=r.st==='warn'&&(t*8|0)%2?'#5a0010':'#0a0a12';poly(g,hz);g.fill();g.strokeStyle='#ffd23f';g.lineWidth=1.4;g.stroke();
  const bc=P3(sd*WALL,r.y+.48,r.z);const on=(t*8|0)%2;if(r.st!=='back'||r.ext>.3){g.save();g.globalCompositeOperation='lighter';g.globalAlpha=on?.95:.4;g.drawImage(TEX.glowR,bc[0]-bc[2]*.35,bc[1]-bc[2]*.35,bc[2]*.7,bc[2]*.7);g.restore()}
  g.fillStyle=on?'#ff3030':'#901010';g.beginPath();g.arc(bc[0],bc[1],Math.max(1.5,bc[2]*.05),Math.PI,0);g.fill();g.strokeStyle=INK;g.lineWidth=1;g.stroke();
  if(r.ext<=.01)return;
  const mid=P3(lerp(sd*WALL,r.hx,.48),r.y+.24*Math.sin(Math.PI*clamp(r.ext,0,1))+.06,r.z+.06);const w1=Math.max(2,s*.075),w2=Math.max(1.6,s*.06);
  seg(g,base,mid,w1,'#8a90b0',false);seg(g,mid,claw,w2,'#a0a6c8',true);joint(g,base,w1*.75,t);joint(g,mid,w1*.7,t+.3);
  g.save();g.translate(claw[0],claw[1]);g.scale(-sd,1);const k=s/60,op=r.ball?0:(.5+.15*Math.sin(t*10));
  if(r.ball)drawBall(g,-9*k,0,BR*s,r.ball.rot);
  g.lineJoin='round';const fing=(a,len)=>{g.save();g.rotate(a);g.fillStyle='#5a5f78';g.strokeStyle=INK;g.lineWidth=1.2;g.beginPath();g.moveTo(0,-2*k);g.lineTo(-len*.6*k,-3.5*k);g.lineTo(-len*k,-1*k);g.lineTo(-len*.62*k,.5*k);g.lineTo(0,2*k);g.closePath();g.fill();g.stroke();g.fillStyle='#ffd23f';g.fillRect(-len*.95*k,-1.5*k,2.2*k,2*k);g.restore()};
  fing(-.35-op,13);fing(.35+op,13);fing(0,11);
  g.fillStyle='#2a2d40';g.strokeStyle=INK;g.lineWidth=1.3;g.beginPath();g.rect(-3*k,-6*k,10*k,12*k);g.fill();g.stroke();
  g.fillStyle='#ff2040';g.beginPath();g.arc(2*k,0,2.2*k,0,7);g.fill();g.globalCompositeOperation='lighter';g.globalAlpha=.6;g.drawImage(TEX.glowR,-4*k,-6*k,12*k,12*k);g.restore()}

/* ====================== 標題 LOGO ====================== */
function comic(g,txt,x,y,size,fill,rot=0){g.save();g.translate(x,y);g.rotate(rot);g.font=`900 ${size}px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
  for(let i=size*.12;i>0;i-=1.5){g.fillStyle='#111';g.fillText(txt,i*.7,i)}
  g.strokeStyle='#111';g.lineWidth=size*.2;g.strokeText(txt,0,0);g.strokeStyle='#fff';g.lineWidth=size*.09;g.strokeText(txt,0,0);
  const gr=g.createLinearGradient(0,-size*.5,0,size*.5);fill.forEach((c,i)=>gr.addColorStop(i/(fill.length-1),c));g.fillStyle=gr;g.fillText(txt,0,0);g.restore()}
function drawLogo(cv,t){genTex();const g=cv.getContext('2d'),w=cv.width,h=cv.height;g.setTransform(1,0,0,1,0,0);
  const bg=g.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#14062e');bg.addColorStop(1,'#4a1070');g.fillStyle=bg;g.fillRect(0,0,w,h);
  g.save();g.translate(w*.5,h*.46);g.rotate(t*.15);for(let i=0;i<20;i++){g.fillStyle=i%2?'rgba(255,79,184,.35)':'rgba(79,227,255,.25)';g.beginPath();g.moveTo(0,0);g.arc(0,0,w,i*Math.PI/10,(i+1)*Math.PI/10);g.fill()}g.restore();
  g.save();g.strokeStyle='rgba(79,227,255,.35)';g.lineWidth=2;for(let i=0;i<14;i++){const y=h*.72+i*i*2.2;g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}for(let i=-10;i<=10;i++){g.beginPath();g.moveTo(w/2+i*40,h*.72);g.lineTo(w/2+i*160,h);g.stroke()}g.restore();
  g.save();g.beginPath();for(let i=0;i<28;i++){const a=i/28*Math.PI*2,r=(i%2?.33:.43)*w;g.lineTo(w*.5+Math.cos(a)*r,h*.44+Math.sin(a)*r*.72)}g.closePath();g.fillStyle='#fffdf2';g.fill();g.lineWidth=10;g.strokeStyle='#111';g.stroke();g.clip();halftone(g,0,0,w,h,14,.12,'255,79,184');g.restore();
  const hx=w*.74,hy=h*.22;g.save();g.lineWidth=8;g.strokeStyle='#111';g.fillStyle='rgba(30,40,70,.85)';g.fillRect(hx-110,hy-120,220,150);g.strokeRect(hx-110,hy-120,220,150);neon(g,[[hx-102,hy-112],[hx+102,hy-112],[hx+102,hy+22],[hx-102,hy+22],[hx-102,hy-112]],'#4fe3ff',4);neon(g,[[hx-45,hy-60],[hx+45,hy-60],[hx+45,hy+2],[hx-45,hy+2],[hx-45,hy-60]],'#ff4fb8',4);
  g.strokeStyle='#eee';g.lineWidth=4;for(let i=0;i<7;i++){const a=-60+i*20;g.beginPath();g.moveTo(hx+a,hy+12);g.quadraticCurveTo(hx+a*.8+Math.sin(t*4+i)*4,hy+60,hx+a*.55,hy+100);g.stroke()}
  g.lineWidth=12;g.strokeStyle='#111';g.beginPath();g.ellipse(hx,hy+12,68,14,0,0,7);g.stroke();g.lineWidth=7;g.strokeStyle='#ff6a1a';g.stroke();g.restore();
  const k=(t*.6)%1,bx=lerp(w*.2,hx,k),by=h*.62-Math.sin(k*Math.PI)*h*.5+(k*h*.1);
  g.save();g.globalCompositeOperation='lighter';for(let i=1;i<10;i++){const kk=Math.max(0,k-i*.018);const x=lerp(w*.2,hx,kk),y=h*.62-Math.sin(kk*Math.PI)*h*.5+kk*h*.1,rr=70-i*5;g.globalAlpha=.5-i*.045;g.drawImage(TEX.flame,x-rr,y-rr,rr*2,rr*2)}g.restore();
  drawBall(g,bx,by,62,t*6,{fire:true});
  drawHand(g,w*.1,h*.9,2,-1,.2+Math.sin(t*3)*.15,t);
  g.save();g.translate(w*.98,h*.52);g.rotate(.15+Math.sin(t*2)*.08);seg(g,[60,0],[-70,-10],34,'#a0a6c8',true);joint(g,[-70,-10],22,t);g.restore();
  g.save();g.translate(w*.5,h*.62);g.rotate(-.05);g.fillStyle='#e5333b';g.strokeStyle='#111';g.lineWidth=8;g.beginPath();g.moveTo(-330,-48);g.lineTo(330,-56);g.lineTo(300,0);g.lineTo(336,48);g.lineTo(-330,52);g.lineTo(-300,0);g.closePath();g.fill();g.stroke();
  g.font=`900 74px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.lineWidth=10;g.strokeText('忍者龜籃球',0,2);g.fillText('忍者龜籃球',0,2);g.restore();
  comic(g,'小波傳奇',w*.5,h*.85,150,['#f2dcff','#b77ce8','#6a1fb0'],-.04)}

/* ====================== 遊戲狀態 ====================== */
const N_BALLS=7;
function base(mode){return{mode,score:0,balls:[],shot:0,made:0,res:[],hand:{st:'ready',t:0},birds:[],robots:[],fx:[],tx:[],t:0,ht:0,streak:0,maxStreak:0,fires:0,steals:0,state:'intro',it:0,net:0,flash:0,flashC:'255,255,255',hx:0,hy:2.2,shake:0,lights:0,bt:4+Math.random()*3,rt:0,bolts:[]}}
function newStage(stage,score){G=Object.assign(base('stage'),{stage,score:score||0,stageStart:score||0,rt:8+Math.random()*4});G.hi=+LS('bbHi',0);[G.hx,G.hy]=hoopAt(0);MUS.arp=stage>=2;musLvl(0)}
function newTime(){G=Object.assign(base('time'),{state:'count',left:TLEN,rt:10+Math.random()*3,lastSec:99,ph:0});G.hi=+LS('bbHi60',0);[G.hx,G.hy]=hoopAt(0);MUS.arp=false;musLvl(0)}
const mult=()=>G.streak>=5?2:G.streak>=3?1.5:1;
function idealShot(tx,ty){const dx=tx-X0,dz=HZ-Z0,d=Math.hypot(dx,dz),dy=ty-Y0,th=52*Math.PI/180,c=Math.cos(th);const den=2*c*c*(d*Math.tan(th)-dy);const v=Math.sqrt(GRAV*d*d/Math.max(.1,den));return{v,phi:Math.atan2(dx,dz),th,T:d/(v*c)}}
function launchVel(dxs,dys){const r=clamp(dys/(H*.3),0,1.9);
  let id=idealShot(G.hx,G.hy);for(let k=0;k<2;k++){const[px,py]=hoopAt(G.ht+id.T);id=idealShot(px,py)}
  let v=id.v*(.82+.18*r),phi=Math.atan2(dxs,dys)*.62;const a=D().assist,wn=D().win;
  const snap=(val,ideal,w)=>{const e=val-ideal,m=Math.abs(e);return m<w?ideal:ideal+Math.sign(e)*(m-w)*(1-a)};
  phi=snap(phi,id.phi,wn[0]);v=snap(v,id.v,id.v*wn[1]);
  const c=Math.cos(id.th);return[v*c*Math.sin(phi),v*Math.sin(id.th),v*c*Math.cos(phi)]}
function shoot(dxs,dys){const h=G.hand;if(G.state!=='play'||h.st!=='ready'||(G.mode==='stage'&&G.shot>=N_BALLS))return;
  const vel=launchVel(dxs,dys);G.balls.push({p:[X0,Y0,Z0],v:vel,t:0,rim:0,sc:0,res:null,rot:0,idx:G.shot,prevY:Y0,bird:0,fm:G.streak>=5?2:G.streak>=3?1:0});G.shot++;h.st='shoot';h.t=0;SND.shoot()}
function txt(s,x,y,c,big,dl=0,burst){G.tx.push({s,x,y,t:-dl,c,big,burst})}
function endStreak(){if(G.streak>=5){txt('火熄了…',W/2,H*.5,'#ffb070',1);SND.fizz();for(let i=0;i<16;i++)G.fx.push({k:'smoke',x:W/2+(Math.random()-.5)*100,y:H*.85,vx:(Math.random()-.5)*20,vy:-30-Math.random()*30,t:0,life:1.4,r:8+Math.random()*10})}G.streak=0;musLvl(0)}
function resolve(b,res){if(b.res)return;b.res=res;G.res[b.idx]=res==='steal'?'miss':res;
  if(res==='miss'||res==='steal'){const had=G.streak;endStreak();if(res==='miss'){SND.miss();if(!b.bird&&had<5)txt(['可惜!','差一點!','再來!'][Math.random()*3|0],W/2,H*.5,'#ff8a8a')}}}
function bolt(x0,y0,x1,y1){const pts=[];const n=10;for(let i=0;i<=n;i++){const k=i/n;pts.push([lerp(x0,x1,k)+(i&&i<n?(Math.random()-.5)*26:0),lerp(y0,y1,k)+(i&&i<n?(Math.random()-.5)*8:0)])}G.bolts.push({pts,t:0,life:.28})}
function score(b){b.sc=1;const sw=!b.rim;G.made++;G.streak++;G.maxStreak=Math.max(G.maxStreak,G.streak);const m=mult();
  const pts=Math.round((sw?3:2)*(G.mode==='stage'?G.stage:1)*m);G.score+=pts;resolve(b,sw?'swish':'in');G.net=1;G.lights=1.2;G.flash=.12;G.flashC='255,255,255';
  const[sx,sy]=P3(G.hx,G.hy,HZ);const words=sw?['空心!','唰!']:['好球!','進了!','漂亮!'];
  txt(words[Math.random()*words.length|0],sx,sy-30,sw?'#4fe3ff':'#ffd23f',1,0,1);txt('+'+pts+(m>1?' ×'+m:''),sx+30,sy-4,m>=2?'#ff9a3a':m>1?'#8ff0ff':'#fff');
  for(let i=0;i<22;i++){const a=Math.random()*Math.PI*2,sp=40+Math.random()*90;G.fx.push({k:'conf',x:sx,y:sy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-60,t:0,life:1.1+Math.random()*.6,c:['#ffd23f','#ff4fb8','#4fe3ff','#7ccf4f','#fff'][i%5],r:Math.random()*6})}
  G.fx.push({k:'ring',x:sx,y:sy,vx:0,vy:0,t:0,life:.5,c:G.streak>=5?'255,140,40':G.streak>=3?'80,230,255':'255,255,255'});
  if(sw)SND.swish();SND.score(G.streak);
  if(G.streak===3){txt('三連進!',W/2,H*.36,'#4fe3ff',2,.1,1);txt('雷電手感 分數 ×1.5',W/2,H*.36+24,'#fff',0,.25);G.flash=.3;G.flashC='80,230,255';G.shake=.3;SND.hot();for(let i=0;i<3;i++)setTimeout(()=>G&&bolt(sx+(Math.random()-.5)*80,-10,sx,sy),i*120);musLvl(1)}
  else if(G.streak===4)bolt(sx+(Math.random()-.5)*60,-10,sx,sy);
  if(G.streak===5){G.fires++;txt('燃燒模式!',W/2,H*.36,'#ff8a1a',3,.1,1);txt('分數 ×2!投進就繼續燒',W/2,H*.36+28,'#ffe14d',0,.3);G.flash=.4;G.flashC='255,140,40';G.shake=.6;SND.fire();musLvl(2);
    for(let i=0;i<40;i++){const a=Math.random()*Math.PI*2,sp=60+Math.random()*120;G.fx.push({k:'flame',x:sx,y:sy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,t:0,life:.6+Math.random()*.4,r:6+Math.random()*8})}}
  else if(G.streak>5)for(let i=0;i<14;i++){const a=Math.random()*Math.PI*2,sp=40+Math.random()*60;G.fx.push({k:'flame',x:sx,y:sy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,t:0,life:.5,r:5+Math.random()*6})}}

/* ====================== 物理 ====================== */
function stepBall(b,dt){const p=b.p,v=b.v;b.t+=dt;
  if(b.held){const r=b.held;p[0]=r.hx;p[1]=r.hy;p[2]=r.hz;if(r.dead)b.gone=1;return}
  const n=3,h=dt/n;
  for(let k=0;k<n;k++){b.prevY=p[1];v[1]-=GRAV*h;p[0]+=v[0]*h;p[1]+=v[1]*h;p[2]+=v[2]*h;
    const Rr=RIM(),hx=G.hx,hy=G.hy;
    if(!b.sc&&!b.res&&v[1]<0&&b.prevY>=hy&&p[1]<hy&&Math.hypot(p[0]-hx,p[2]-HZ)<Rr-BR*.35)score(b);
    if(b.sc&&Math.abs(p[1]-(hy-.2))<.25&&Math.hypot(p[0]-hx,p[2]-HZ)<Rr){v[0]*=.9;v[2]*=.9;v[1]=Math.max(v[1],-2.6)}
    const dx=p[0]-hx,dz=p[2]-HZ,L=Math.hypot(dx,dz)||1e-4,cx=hx+dx/L*Rr,cz=HZ+dz/L*Rr;const ex=p[0]-cx,ey=p[1]-hy,ez=p[2]-cz,ed=Math.hypot(ex,ey,ez);
    if(ed<BR+.018){const nx=ex/ed,ny=ey/ed,nz=ez/ed,pen=BR+.018-ed;p[0]+=nx*pen;p[1]+=ny*pen;p[2]+=nz*pen;const vn=v[0]*nx+v[1]*ny+v[2]*nz;
      if(vn<0){v[0]-=1.55*vn*nx;v[1]-=1.55*vn*ny;v[2]-=1.55*vn*nz;v[0]*=.92;v[2]*=.92;if(!b.rim||b.t-b.rimT>.12){SND.rim();b.rimT=b.t}b.rim=1;G.rimShake=.5}}
    const bz=HZ+Rr+.14;if(v[2]>0&&p[2]+BR>bz&&p[2]-v[2]*h+BR<=bz+.02&&Math.abs(p[0]-hx)<.58&&p[1]>hy-.2&&p[1]<hy+.78){p[2]=bz-BR;v[2]=-v[2]*.55;v[0]*=.9;b.rim=1;SND.board();G.boardShake=.3}
    if(p[0]<-WALL+BR){p[0]=-WALL+BR;v[0]=Math.abs(v[0])*.5}if(p[0]>WALL-BR){p[0]=WALL-BR;v[0]=-Math.abs(v[0])*.5}
    if(p[2]>BACK-BR){p[2]=BACK-BR;v[2]=-Math.abs(v[2])*.4}
    const fy=yF(p[2])+BR;if(p[1]<fy){p[1]=fy;const nl=Math.hypot(1,.16),nY=1/nl,nZ=-.16/nl,vn=v[1]*nY+v[2]*nZ;if(vn<0){v[1]-=1.45*vn*nY;v[2]-=1.45*vn*nZ;v[0]*=.95;v[2]*=.985;if(-vn>.8)SND.bounce(-vn)}
      v[2]-=GRAV*.16*h*1.5;b.floor=1}}
  b.rot+=Math.hypot(b.v[0],b.v[2])*dt*4*(b.v[2]>0?1:-1);
  for(const bd of G.birds){if(bd.hit)continue;const ex=b.p[0]-bd.x,ey=b.p[1]-bd.y,ez=b.p[2]-bd.z,d=Math.hypot(ex,ey,ez);if(d<BR+bd.r){const nx=ex/d,ny=ey/d,nz=ez/d;const vn=b.v[0]*nx+b.v[1]*ny+b.v[2]*nz;if(vn<0){b.v[0]-=1.6*vn*nx;b.v[1]-=1.6*vn*ny;b.v[2]-=1.6*vn*nz}b.v[2]=Math.min(b.v[2],-.6);b.v[0]+=nx*.8;b.bird=1;
      bd.hit=1;bd.vy=-.4;bd.ht=0;const[sx,sy]=P3(bd.x,bd.y,bd.z);txt('啾!被擋住了!',sx,sy-22,'#8fe0ff',1);
      for(let i=0;i<14;i++){const a=Math.random()*7,sp=30+Math.random()*60;G.fx.push({k:'feath',x:sx,y:sy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-30,t:0,life:1.4,rot:a,c:i%3?'#8fe0ff':'#fff'})}SND.chirp()}}
  if(!b.res&&(b.t>5.5||(b.floor&&b.p[2]<1.15)))resolve(b,'miss');
  if(b.p[2]<.95&&b.floor)b.gone=1;if(b.t>8)b.gone=1}
function spawnRobot(){const side=Math.random()<.5?-1:1;G.robots.push({side,z:1.6+Math.random()*.6,y:2.5+Math.random()*.35,st:'warn',t:0,ext:0,tx:side*.15,hx:side*WALL,hy:2.6,hz:2,ball:null});SND.alarm();txt('注意!機器手!',W/2,H*.56,'#ff5a6a',1)}
function stepRobots(dt){for(const r of G.robots){r.t+=dt;
    if(r.st==='warn'&&r.t>.9){r.st='out';r.t=0;SND.servo(true)}
    else if(r.st==='out'){r.ext=Math.min(1,r.ext+dt/.35);let tg=r.side*.12,best=9;for(const b of G.balls){if(b.res||b.sc||b.held||b.v[2]<=0||b.p[2]>r.z)continue;const tt=(r.z-b.p[2])/b.v[2];if(tt<best){best=tt;tg=clamp(b.p[0]+b.v[0]*tt,-.55,.55)}}
      r.tx+=(tg-r.tx)*Math.min(1,dt*2.6*D().robot);if(r.t>1.7){r.st='back';r.t=0;SND.servo(false)}}
    else if(r.st==='back'){r.ext=Math.max(0,r.ext-dt/.45);if(r.ext<=0)r.dead=1}
    const e=ease(r.ext);r.hx=lerp(r.side*WALL,r.tx,e);r.hy=r.y;r.hz=r.z;
    if(r.st==='out'&&r.ext>.6&&!r.ball)for(const b of G.balls){if(b.res||b.sc||b.held)continue;if(Math.hypot(b.p[0]-r.hx,b.p[1]-r.hy,b.p[2]-r.hz)<.25){b.held=r;r.ball=b;r.st='back';r.t=0;G.steals++;resolve(b,'steal');
        const[sx,sy]=P3(r.hx,r.hy,r.hz);txt('抄截!',sx,sy-20,'#ff4fb8',2,0,1);txt('嘿嘿嘿~',sx,sy+6,'#fff',0,.3);G.shake=.35;SND.grab();for(let i=0;i<12;i++){const a=Math.random()*7,sp=40+Math.random()*70;G.fx.push({k:'spark',x:sx,y:sy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,t:0,life:.4,r:4})}break}}}
  G.robots=G.robots.filter(r=>!r.dead)}

function step(dt){G.t+=dt;G.shake=Math.max(0,G.shake-dt);G.flash=Math.max(0,G.flash-dt);G.lights=Math.max(0,G.lights-dt);G.net=Math.max(0,G.net-dt*1.2);G.rimShake=Math.max(0,(G.rimShake||0)-dt*2);G.boardShake=Math.max(0,(G.boardShake||0)-dt*2);
  if(G.state==='intro'){G.it+=dt;if(G.it>1.7)G.state='play'}
  if(G.state==='count'){const before=Math.ceil(3-G.it);G.it+=dt;const after=Math.ceil(3-G.it);if(after!==before&&after>0)SND.tick(false);if(G.it>=3){G.state='play';SND.go();txt('開始!',W/2,H*.4,'#ffd23f',3,0,1)}}
  if(G.state==='play'||G.state==='done'||G.state==='timeup'){G.ht+=dt;[G.hx,G.hy]=hoopAt(G.ht)}
  if(G.mode==='time'&&G.state==='play'){G.left=Math.max(0,TLEN-G.ht);const sec=Math.ceil(G.left);
    if(sec!==G.lastSec){G.lastSec=sec;if(sec<=10&&sec>0)SND.tick(sec<=5);if(sec===10)txt('最後 10 秒!',W/2,H*.5,'#ff5a6a',2,0,1)}
    if(G.ph===0&&G.ht>=20){G.ph=1;txt('籃框開始左右移動!',W/2,H*.5,'#4fe3ff',1,0,1);MUS.arp=true;SND.blip(880)}
    if(G.ph===1&&G.ht>=40){G.ph=2;txt('籃框上下左右亂跑!',W/2,H*.5,'#ff4fb8',1,0,1);SND.blip(990)}
    if(G.left<=0){G.state='timeup';G.dt=0;SND.buzzer();txt('時間到!',W/2,H*.42,'#ffd23f',3,0,1);musStop();drag=null}}
  const h=G.hand,fast=G.mode==='time';h.t+=dt;if(h.st==='shoot'&&h.t>(fast?.16:.22)){h.st='reload';h.t=0}else if(h.st==='reload'&&h.t>(fast?.34:.5)){h.st=(G.mode==='stage'&&G.shot>=N_BALLS)||G.state==='timeup'?'empty':'ready';h.t=0}
  if(G.state==='timeup'&&h.st==='ready')h.st='empty';
  for(const b of G.balls){stepBall(b,dt);
    if(!b.res&&!b.held&&b.fm){const[x,y,s]=P3(...b.p);if(b.fm===2)for(let i=0;i<2;i++)G.fx.push({k:'flame',x:x+(Math.random()-.5)*BR*s,y:y+(Math.random()-.5)*BR*s,vx:(Math.random()-.5)*10,vy:-20-Math.random()*20,t:0,life:.3,r:BR*s*(.6+Math.random()*.4)});
      else if(Math.random()<.6)G.fx.push({k:'spark',x,y,vx:(Math.random()-.5)*40,vy:(Math.random()-.5)*40,t:0,life:.3,r:BR*s*.7})}}
  G.balls=G.balls.filter(b=>!b.gone);
  const active=G.state==='play';if(active){G.rt-=dt;const allowR=G.mode==='time'?G.ht>8:G.stage>=2;if(G.rt<=0&&allowR&&G.robots.length===0){spawnRobot();G.rt=(7+Math.random()*6)/D().robot}}
  stepRobots(dt);
  if(active&&G.mode==='stage'){G.bt-=dt;if(G.bt<=0){G.bt=(5+Math.random()*5)/D().bird/(1+(G.stage-1)*.2);const dir=Math.random()<.5?1:-1;G.birds.push({x:-dir*1.25,y:2.35+Math.random()*.55,z:1.6+Math.random()*1.0,vx:dir*(.5+Math.random()*.35+G.stage*.06),dir,r:.15,t:0,hit:0});SND.chirp()}}
  for(const bd of G.birds){bd.t+=dt;if(bd.hit){bd.ht+=dt;if(bd.ht<.8){bd.y+=bd.vy*dt;bd.vy-=1*dt}else{bd.y+=1.4*dt;bd.x+=bd.vx*1.8*dt}}else{bd.x+=bd.vx*dt;bd.y+=Math.sin(bd.t*3)*.15*dt;
      if(G.stage>=2&&!bd.hov&&Math.abs(bd.x)<.25&&Math.random()<dt*1.5)bd.hov=1.2;if(bd.hov>0){bd.hov-=dt;bd.x-=bd.vx*dt*.85}}}
  G.birds=G.birds.filter(bd=>Math.abs(bd.x)<1.6&&bd.y<4.2);
  for(const f of G.fx){f.t+=dt;f.x+=(f.vx||0)*dt;f.y+=(f.vy||0)*dt;if(f.k==='conf')f.vy+=160*dt;else if(f.k==='feath'){f.vy+=40*dt;f.vx*=.97;f.vy=Math.min(f.vy,30)}else if(f.k==='flame'){f.vy-=40*dt;f.vx*=.95}}G.fx=G.fx.filter(f=>f.t<f.life);if(G.fx.length>400)G.fx.splice(0,G.fx.length-400);
  for(const b of G.bolts)b.t+=dt;G.bolts=G.bolts.filter(b=>b.t<b.life);
  for(const t of G.tx)t.t+=dt;G.tx=G.tx.filter(t=>t.t<(t.big>=2?1.6:1.3));
  if(G.mode==='stage'&&G.state==='play'&&G.shot>=N_BALLS&&G.balls.every(b=>b.res)&&G.res.filter(Boolean).length>=N_BALLS){G.state='done';G.dt=0}
  if(G.state==='done'){G.dt+=dt;if(G.dt>1.1&&!G.shown){G.shown=1;endStage()}}
  if(G.state==='timeup'){G.dt+=dt;if(((G.balls.every(b=>b.res)&&G.dt>1.6)||G.dt>4)&&!G.shown){G.shown=1;for(const b of G.balls)if(!b.res)resolve(b,'miss');endTime()}}}
function endStage(){const ok=G.made>=D().need;if(G.score>G.hi){G.hi=G.score;LSs('bbHi',G.score)}musStop();
  if(ok){const t=now();[523,659,784,1046].forEach((f,i)=>tone(f,.16,'square',.05,0,t+i*.12));showOv(G.stage>=3?'win':'clear')}else{tone(220,.6,'sawtooth',.05,90);showOv('fail')}}
function endTime(){G.newHi=G.score>G.hi&&G.score>0;if(G.score>G.hi){G.hi=G.score;LSs('bbHi60',G.score)}const t=now();(G.newHi?[523,659,784,1046,1318,1568]:[523,659,784]).forEach((f,i)=>tone(f,.18,'square',.05,0,t+i*.11));showOv('result')}

/* ====================== 繪製 ====================== */
let drag=null;
function rimPts(Rr,from,to,n=18){const out=[];for(let i=0;i<=n;i++){const a=lerp(from,to,i/n);out.push(P3(G.hx+Math.cos(a)*Rr,G.hy,HZ+Math.sin(a)*Rr))}return out}
function poly(g,pts){g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath()}
function drawBackboard(g){const Rr=RIM(),bz=HZ+Rr+.14,hx=G.hx,hy=G.hy,sh=Math.sin(G.t*60)*(G.boardShake||0)*.01;const c=(x,y)=>P3(hx+x+sh,hy+y,bz);
  const a=c(0,-.2),m=P3(hx,hy-.2,BACK);g.strokeStyle='#111';g.lineWidth=Math.max(2,a[2]*.07);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(m[0],m[1]);g.stroke();g.strokeStyle='#666a80';g.lineWidth=Math.max(1,a[2]*.05);g.stroke();
  const q=[c(-.58,-.2),c(.58,-.2),c(.58,.78),c(-.58,.78)];poly(g,q);g.fillStyle='rgba(20,30,60,.62)';g.fill();
  g.save();poly(g,q);g.clip();g.fillStyle='rgba(255,255,255,.13)';const k=q[2][0]-q[3][0];g.beginPath();g.moveTo(q[3][0]+k*.15,q[3][1]);g.lineTo(q[3][0]+k*.35,q[3][1]);g.lineTo(q[3][0]+k*.05,q[0][1]);g.lineTo(q[3][0]-k*.15,q[0][1]);g.fill();
  g.fillStyle='rgba(80,230,255,.08)';for(let y=q[3][1];y<q[0][1];y+=2)g.fillRect(q[3][0],y,k,.5);g.restore();
  g.lineWidth=2.2;g.strokeStyle=INK;poly(g,q);g.stroke();
  const lit=G.lights>0,ec=G.streak>=5?'#ff8a1a':'#4fe3ff';neon(g,[c(-.55,-.17),c(.55,-.17),c(.55,.75),c(-.55,.75),c(-.55,-.17)],lit&&(G.t*12|0)%2?'#ffd23f':ec,1.1);
  neon(g,[c(-.2,0),c(.2,0),c(.2,.32),c(-.2,.32),c(-.2,0)],'#ff4fb8',Math.max(.9,a[2]*.022));
  const j1=P3(hx,hy,HZ+Rr),j2=c(0,0);g.strokeStyle='#ff6a1a';g.lineWidth=Math.max(1,a[2]*.03);g.beginPath();g.moveTo(j1[0],j1[1]);g.lineTo(j2[0],j2[1]);g.stroke()}
function drawRim(g,front){const Rr=RIM(),pts=front?rimPts(Rr,Math.PI,Math.PI*2):rimPts(Rr,0,Math.PI);const sh=Math.sin(G.t*70)*(G.rimShake||0)*1.2;
  g.save();g.translate(0,sh);g.lineCap='round';const s=pts[9][2];g.strokeStyle=INK;g.lineWidth=Math.max(2,s*.055);g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();
  g.strokeStyle=front?'#ff6a1a':'#c9480c';g.lineWidth=Math.max(1.2,s*.032);g.stroke();if(front){g.strokeStyle='rgba(255,220,180,.7)';g.lineWidth=Math.max(.4,s*.01);g.stroke()}
  if(front&&G.streak>=3){g.globalCompositeOperation='lighter';g.strokeStyle=G.streak>=5?'rgba(255,140,40,.55)':'rgba(80,230,255,.5)';g.lineWidth=Math.max(3,s*.09);g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke()}g.restore();
  if(front&&G.streak>=5&&Math.random()<.25){const p=pts[Math.random()*pts.length|0];G.fx.push({k:'flame',x:p[0],y:p[1],vx:(Math.random()-.5)*8,vy:-25,t:0,life:.35,r:2+Math.random()*2})}}
function drawNet(g){const Rr=RIM(),N=12,hx=G.hx,hy=G.hy,sw=G.net,sh=Math.sin(G.t*70)*(G.rimShake||0)*1.2;
  const rings=[[Rr,0],[Rr*.82,-.17],[Rr*.62,-.34]];const pt=(ri,a)=>{const[r,dy]=rings[ri];const pull=ri*sw*.08*Math.sin(G.t*18);const rr=r*(1-ri*sw*.18);return P3(hx+Math.cos(a)*rr,hy+dy-pull*1.5-ri*sw*.04,HZ+Math.sin(a)*rr)};
  g.save();g.translate(0,sh);g.strokeStyle='rgba(255,255,255,.92)';g.lineWidth=Math.max(.5,P3(hx,hy,HZ)[2]*.012);g.beginPath();
  for(let i=0;i<N;i++){const a=i/N*Math.PI*2,a2=a+Math.PI/N;for(let ri=0;ri<2;ri++){const off=ri%2?Math.PI/N:0;const p1=pt(ri,a+off),p2=pt(ri+1,a2+off),p3=pt(ri+1,a2+off-2*Math.PI/N);g.moveTo(p1[0],p1[1]);g.lineTo(p2[0],p2[1]);g.moveTo(p1[0],p1[1]);g.lineTo(p3[0],p3[1])}}
  g.stroke();g.restore()}
function shadow(g,x,z,y){const fy=yF(z),[sx,sy,s]=P3(x,fy,z),k=clamp(1-(y-fy)/2,0,1);g.fillStyle=`rgba(0,0,0,${.4*k})`;g.beginPath();g.ellipse(sx,sy,BR*s*(1.1-k*.2),BR*s*.35,0,0,7);g.fill()}
function drawHands(g){const h=G.hand,[bx0,by0,s0]=P3(X0,Y0,Z0),br=BR*s0;let ox=0,oy=0,sp=0,curl=.25,showBall=false;const bob=Math.sin(G.t*2.2)*1.5,fast=G.mode==='time',ts=fast?.16:.22,tr=fast?.34:.5;
  if(drag&&h.st==='ready'){ox=clamp(drag.dx*.25,-20,20);oy=-clamp(drag.dy*.22,-10,26)}
  if(h.st==='ready')showBall=true;
  else if(h.st==='shoot'){const k=h.t/ts;oy=-28*Math.sin(k*Math.PI*.6);sp=10*k;curl=.25-k*.5}
  else if(h.st==='reload'){const k=h.t/tr;oy=k<.5?lerp(-10,95,k*2):lerp(95,0,(k-.5)*2);showBall=k>.5;sp=k<.5?10:lerp(10,0,(k-.5)*2)}
  else if(h.st==='empty'){oy=55+bob*2;sp=16;curl=-.1}
  const bx=bx0+ox,by=by0+oy+bob,sc=br/22,fm=G.streak>=5?2:G.streak>=3?1:0,glow=fm===2?TEX.flame:fm===1?TEX.spark:null;
  if(showBall){if(fm===2&&Math.random()<.35)G.fx.push({k:'flame',x:bx+(Math.random()-.5)*br,y:by-br*.8,vx:(Math.random()-.5)*10,vy:-50,t:0,life:.35,r:br*.35});drawBall(g,bx,by,br,-.4,{fire:fm===2,hot:fm===1})}
  drawHand(g,bx-br*.95-sp,by+br*.55,sc*.8,-1,curl,G.t,glow);drawHand(g,bx+br*.95+sp,by+br*.55,sc*.8,1,curl,G.t,glow)}
function burst(g,x,y,rx,ry,col,seed){g.save();g.translate(x,y);const r=RNG((seed|0)||7);g.beginPath();const n=18;for(let i=0;i<n*2;i++){const a=i/(n*2)*Math.PI*2,k=i%2?.68:1+r()*.25;g.lineTo(Math.cos(a)*rx*k,Math.sin(a)*ry*k)}g.closePath();g.fillStyle=col;g.fill();g.lineWidth=2;g.strokeStyle=INK;g.stroke();g.restore()}
function fireBorder(g,t){const L=-OX/SC,R=W+OX/SC,B=H+OY/SC,T=-OY/SC;g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.75;
  for(let i=0;i<16;i++){const x=L+(i+.5)/16*(R-L),hh=30+Math.sin(t*9+i*1.7)*10+Math.sin(t*15+i)*6;g.drawImage(TEX.flame,x-16,B-hh,32,hh*1.5)}
  for(let i=0;i<10;i++){const y=T+(i+.5)/10*(B-T),ww=18+Math.sin(t*8+i*2.1)*7;g.drawImage(TEX.flame,L-ww*.6,y-14,ww*1.4,28);g.drawImage(TEX.flame,R-ww*.8,y-14,ww*1.4,28)}
  g.globalAlpha=.08;g.fillStyle='#ff6010';g.fillRect(L,T,R-L,B-T);g.restore()}
function speedLines(g,t,col){g.save();g.strokeStyle=col;g.lineWidth=1;g.globalAlpha=.25;const r=RNG((t*12|0)+1);for(let i=0;i<26;i++){const a=r()*Math.PI*2,r0=H*(.42+r()*.1),r1=H*.9;g.beginPath();g.moveTo(W/2+Math.cos(a)*r0,H*.45+Math.sin(a)*r0);g.lineTo(W/2+Math.cos(a)*r1,H*.45+Math.sin(a)*r1);g.stroke()}g.restore()}
function marquee(g){const a=P3(-.62,TOP+.3,BACK),b=P3(.62,TOP-.22,BACK);const x0=a[0],y0=a[1],w=b[0]-a[0],h=b[1]-a[1];
  g.fillStyle='#120822';g.fillRect(x0,y0,w,h);g.strokeStyle=INK;g.lineWidth=1.6;g.strokeRect(x0,y0,w,h);
  const fl=(G.t*7|0)%23===0?.3:1,col=G.streak>=5?'#ff8a1a':G.streak>=3?'#4fe3ff':'#ff4fb8';g.save();g.globalAlpha=fl;neon(g,[[x0+1.5,y0+1.5],[x0+w-1.5,y0+1.5],[x0+w-1.5,y0+h-1.5],[x0+1.5,y0+h-1.5],[x0+1.5,y0+1.5]],col,.8);
  neonText(g,'小波傳奇',x0+w/2,y0+h*.52,h*.6,col,false);g.restore();
  for(let i=0;i<12;i++){const on=(i+(G.t*8|0))%4===0;g.fillStyle=on?'#ffd23f':'#4a2a60';g.beginPath();g.arc(x0+3+i*(w-6)/11,y0+h+1.6,.9,0,7);g.fill()}}
function led(g,t,x,y,sz,c,al='center'){g.font=`900 ${sz}px ${FONT}`;g.textAlign=al;g.textBaseline='middle';g.lineJoin='round';g.lineWidth=Math.max(1.5,sz*.22);g.strokeStyle='#05020c';g.strokeText(t,x,y);g.fillStyle=c;g.fillText(t,x,y);g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.25;g.fillText(t,x,y-.5);g.restore()}
function hudTime(g){const L=-OX/SC,R=W+OX/SC;g.save();const gh=54;const gr=g.createLinearGradient(0,0,0,gh);gr.addColorStop(0,'rgba(30,8,60,.96)');gr.addColorStop(1,'rgba(14,4,32,.92)');g.fillStyle=gr;g.fillRect(L,0,R-L,gh);
  const lc=G.streak>=5?'#ff8a1a':G.streak>=3?'#4fe3ff':'#ff4fb8';g.strokeStyle=lc;g.lineWidth=1.6;g.beginPath();g.moveTo(L,gh);g.lineTo(R,gh);g.stroke();g.globalAlpha=.3;g.lineWidth=5;g.stroke();g.globalAlpha=1;
  led(g,'得分',8,9,7,'#c9a8ff','left');led(g,String(G.score),8,27,18,'#ffd23f','left');
  const left=G.left==null?TLEN:G.left,sec=Math.ceil(left),warn=sec<=10&&G.state==='play',pul=warn?1+.15*Math.max(0,Math.cos((left%1)*Math.PI*2)):1;
  g.save();g.translate(W/2,19);g.scale(pul,pul);g.fillStyle='#05020c';g.strokeStyle=warn?'#ff3040':'#4fe3ff';g.lineWidth=1.4;g.beginPath();g.rect(-24,-15,48,30);g.fill();g.stroke();
  led(g,String(sec).padStart(2,'0'),-2,1,22,warn&&(G.t*6|0)%2?'#fff':warn?'#ff3040':'#4fe3ff');led(g,'秒',18,10,6,'#c9a8ff');g.restore();
  led(g,'最高 '+G.hi,R-24,9,7,'#c9a8ff','right');led(g,D().n,R-24,22,8,'#8fe0ff','right');
  const sx=W/2-46,sy=gh-8;for(let i=0;i<5;i++){const on=i<Math.min(5,G.streak),x=sx+i*13;g.save();g.translate(x,sy);g.fillStyle=on?(G.streak>=5?'#ff8a1a':i>=2?'#4fe3ff':'#ffd23f'):'rgba(20,10,40,.85)';g.strokeStyle=INK;g.lineWidth=1.2;g.beginPath();g.moveTo(-5,-4);g.lineTo(6,-4);g.lineTo(5,4);g.lineTo(-6,4);g.closePath();g.fill();g.stroke();g.restore();
    if(on&&G.streak>=5){g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.6;g.drawImage(TEX.flame,x-8,sy-14+Math.sin(G.t*20+i)*2,16,18);g.restore()}}
  const m=mult(),mt=m>1?'×'+m+(m>=2?' 燃燒!':' 雷電'):'連進 '+G.streak;g.font=`900 ${m>1?11:8}px ${FONT}`;g.textAlign='left';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=3;g.strokeStyle=INK;g.strokeText(mt,sx+60,sy);g.fillStyle=m>=2?'#ff9a3a':m>1?'#4fe3ff':'#fff';g.fillText(mt,sx+60,sy);
  icons(g);g.restore()}
function hudStage(g){const L=-OX/SC,R=W+OX/SC;g.save();const gh=44;const gr=g.createLinearGradient(0,0,0,gh);gr.addColorStop(0,'#2a1050');gr.addColorStop(1,'#140629');g.fillStyle=gr;g.fillRect(L,0,R-L,gh);
  g.strokeStyle=G.lights>0&&(G.t*10|0)%2?'#ffd23f':'#ff4fb8';g.lineWidth=1.6;g.beginPath();g.moveTo(L,gh);g.lineTo(R,gh);g.stroke();
  led(g,STAGES[G.stage-1].n,6,10,10,'#ffd23f','left');led(g,'得分',W/2,8,7,'#c9a8ff');led(g,String(G.score).padStart(3,'0'),W/2,21,16,'#ff5a6a');
  led(g,'進球 '+G.made+'/'+D().need,6,23,9,'#7cf08a','left');led(g,'最高 '+G.hi,R-24,10,7,'#c9a8ff','right');led(g,D().n+(mult()>1?' ×'+mult():''),R-24,22,8,mult()>=2?'#ff9a3a':'#8fe0ff','right');
  for(let i=0;i<N_BALLS;i++){const x=W/2-36+i*12,y=36,r=4.5,rs=G.res[i];if(i>=G.shot)drawBall(g,x,y,r,0);else{g.fillStyle=rs==='swish'?'#4fe3ff':rs==='in'?'#7cf08a':rs==='miss'?'#55406e':'#ffb070';g.beginPath();g.arc(x,y,r,0,7);g.fill();g.lineWidth=.8;g.strokeStyle=INK;g.stroke();
    g.fillStyle='#111';g.font=`900 6px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.fillText(rs==='miss'?'✕':rs?'✓':'…',x,y+.3)}}
  icons(g);g.restore()}
function icons(g){const R=W+OX/SC;g.fillStyle='rgba(255,255,255,.15)';g.beginPath();g.arc(R-10,10,7,0,7);g.fill();g.fillStyle='#fff';g.fillRect(R-12.5,6.5,1.8,7);g.fillRect(R-9.2,6.5,1.8,7);
  g.fillStyle='rgba(255,255,255,.15)';g.beginPath();g.arc(R-10,28,7,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.moveTo(R-14,26);g.lineTo(R-12,26);g.lineTo(R-9,23);g.lineTo(R-9,33);g.lineTo(R-12,30);g.lineTo(R-14,30);g.closePath();g.fill();
  g.strokeStyle=AU.muted?'#ff5a6a':'#fff';g.lineWidth=1;g.beginPath();if(AU.muted){g.moveTo(R-7.5,25.5);g.lineTo(R-4.5,30.5);g.moveTo(R-4.5,25.5);g.lineTo(R-7.5,30.5)}else{g.arc(R-9,28,3,-.8,.8);g.moveTo(R-9+5*Math.cos(-.8),28+5*Math.sin(-.8));g.arc(R-9,28,5,-.8,.8)}g.stroke()}
function render(){const g=dc;g.setTransform(1,0,0,1,0,0);g.drawImage(STATIC,0,0);
  const sk=G.shake>0?(Math.random()-.5)*G.shake*7:0,sky=G.shake>0?(Math.random()-.5)*G.shake*4:0;g.setTransform(SC,0,0,SC,OX+sk*SC,OY+sky*SC);
  marquee(g);drawBackboard(g);
  const L=[{z:HZ+.001,d:()=>drawRim(g,false)},{z:HZ-RIM()*.7,d:()=>{drawNet(g);drawRim(g,true)}}];
  for(const b of G.balls){if(!b.held){shadow(g,b.p[0],b.p[2],b.p[1]);L.push({z:b.p[2],d:()=>{const[x,y,s]=P3(...b.p);drawBall(g,x,y,BR*s,b.rot,{fire:b.fm===2&&!b.res,hot:b.fm===1&&!b.res})}})}}
  for(const bd of G.birds){L.push({z:bd.z,d:()=>{const[x,y,s]=P3(bd.x,bd.y,bd.z);g.fillStyle='rgba(0,0,0,.18)';const fy=P3(bd.x,yF(bd.z),bd.z);g.beginPath();g.ellipse(fy[0],fy[1],bd.r*s,bd.r*s*.3,0,0,7);g.fill();drawBird(g,x,y,bd.r*s,bd.dir,bd.t,bd.hit&&bd.ht<.9)}})}
  for(const r of G.robots)L.push({z:r.z-.01,d:()=>drawRobot(g,r,G.t)});
  L.sort((a,b)=>b.z-a.z);for(const o of L)o.d();
  if(D().guide&&drag&&G.hand.st==='ready'&&drag.dy>12&&G.state==='play'){const v=launchVel(drag.dx,drag.dy),p=[X0,Y0,Z0];g.fillStyle='rgba(255,255,255,.85)';for(let i=1;i<=14;i++){const t=i*.035;const q=P3(p[0]+v[0]*t,p[1]+v[1]*t-GRAV*t*t/2,p[2]+v[2]*t);g.globalAlpha=1-i/15;g.beginPath();g.arc(q[0],q[1],Math.max(.8,q[2]*.02),0,7);g.fill()}g.globalAlpha=1}
  for(const f of G.fx){const a=Math.max(0,1-f.t/f.life);if(f.k==='flame'||f.k==='spark'){g.save();g.globalCompositeOperation='lighter';g.globalAlpha=a;const rr=f.r*(f.k==='flame'?(1-f.t/f.life*.5):1);g.drawImage(f.k==='flame'?TEX.flame:TEX.spark,f.x-rr,f.y-rr,rr*2,rr*2);g.restore();continue}
    g.globalAlpha=a;if(f.k==='conf'){g.save();g.translate(f.x,f.y);g.rotate(f.r+f.t*8);g.fillStyle=f.c;g.fillRect(-2,-1,4,2.4);g.restore()}
    else if(f.k==='feath'){g.save();g.translate(f.x,f.y);g.rotate(f.rot+Math.sin(f.t*6)*.8);g.fillStyle=f.c;g.beginPath();g.ellipse(0,0,3.5,1.4,0,0,7);g.fill();g.restore()}
    else if(f.k==='smoke'){g.fillStyle='rgba(150,140,160,.22)';g.beginPath();g.arc(f.x,f.y,f.r*(1+f.t),0,7);g.fill()}
    else if(f.k==='ring'){g.strokeStyle=`rgba(${f.c},${a})`;g.lineWidth=3*a;g.beginPath();g.ellipse(f.x,f.y,8+f.t*90,(8+f.t*90)*.35,0,0,7);g.stroke()}}g.globalAlpha=1;
  for(const b of G.bolts){const a=1-b.t/b.life;g.save();g.globalCompositeOperation='lighter';g.lineJoin='round';for(const[lw,c]of[[6,`rgba(80,200,255,${.35*a})`],[2.4,`rgba(150,240,255,${a})`],[1,`rgba(255,255,255,${a})`]]){g.strokeStyle=c;g.lineWidth=lw;g.beginPath();b.pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}g.restore()}
  drawHands(g);
  if(window.HD2D&&HD2D.on){const gl=[];for(const b of G.balls){if(b.held||b.res)continue;const[x,y,s]=P3(...b.p);if(b.fm===2)gl.push([OX+x*SC,OY+y*SC,BR*s*SC*5,'255,140,40',.9]);else if(b.fm===1)gl.push([OX+x*SC,OY+y*SC,BR*s*SC*4,'90,230,255',.6])}
    for(const r of G.robots){const c=P3(r.hx,r.hy,r.hz);gl.push([OX+c[0]*SC,OY+c[1]*SC,26*SC,'255,40,60',.4])}
    HD2D.post(g,{x:0,y:0,w:CW,h:CH,t:G.t,bloom:.55,pow:2,glows:gl,dof:[.03,.11,.93,.995],vig:.35,grade:['rgba(200,60,255,.4)','rgba(40,220,255,.35)'],
      motes:{n:26,key:'bb',col:G.streak>=5?'255,170,60':'255,90,220',vy:G.streak>=5?-10:-2,a:.4,r:.004}})}
  g.setTransform(1,0,0,1,0,0);g.drawImage(OVL,0,0);g.setTransform(SC,0,0,SC,OX,OY);
  if(G.streak>=5){fireBorder(g,G.t);speedLines(g,G.t,'#ffd090')}else if(G.streak>=3){g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.25+.1*Math.sin(G.t*8);const L2=-OX/SC,R2=W+OX/SC,B2=H+OY/SC;const gg=g.createLinearGradient(0,B2-60,0,B2);gg.addColorStop(0,'rgba(80,230,255,0)');gg.addColorStop(1,'rgba(80,230,255,.8)');g.fillStyle=gg;g.fillRect(L2,B2-60,R2-L2,60);g.restore()}
  for(const t of G.tx){if(t.t<0)continue;const life=t.big>=2?1.6:1.3,k=t.t/life,big=t.big||0,sz=big>=3?26:big===2?20:big?15:11,sc=big?(t.t<.15?t.t/.15*1.25:1.25-Math.min(.25,(t.t-.15)*2)):1;
    g.save();g.translate(t.x,t.y-(big>=2?0:k*22));g.scale(sc,sc);g.rotate(big>=2?-.06:0);g.globalAlpha=1-Math.max(0,k-.65)/.35;g.font=`900 ${sz}px ${FONT}`;
    if(t.burst){const w=g.measureText(t.s).width;burst(g,0,0,w*.62+10,sz*.95,big>=3?'#fff2a0':'#ffffff',t.s.charCodeAt(0))}
    g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';if(big>=2){g.fillStyle=INK;g.fillText(t.s,1.5,2)}g.lineWidth=sz*.28;g.strokeStyle=INK;g.strokeText(t.s,0,0);g.fillStyle=t.c;g.fillText(t.s,0,0);g.restore()}
  if(G.flash>0){g.fillStyle=`rgba(${G.flashC},${Math.min(.6,G.flash*1.3)})`;g.fillRect(-OX/SC,-OY/SC,CW/SC,CH/SC)}
  if(G.state==='intro'){const k=G.it/1.7,e=k<.2?k/.2:k>.8?(1-k)/.2:1;g.save();g.globalAlpha=e;g.translate(W/2,H*.42);g.rotate(-.06);burst(g,0,0,92,34,'#e5333b',5);
    g.font=`900 20px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=4;g.strokeStyle=INK;g.strokeText(STAGES[G.stage-1].n,0,-8);g.fillStyle='#ffd23f';g.fillText(STAGES[G.stage-1].n,0,-8);g.font=`900 11px ${FONT}`;g.lineWidth=3;g.strokeText(STAGES[G.stage-1].d,0,12);g.fillStyle='#fff';g.fillText(STAGES[G.stage-1].d,0,12);g.restore()}
  if(G.state==='count'){const n=Math.max(1,Math.ceil(3-G.it)),k=clamp(1-(3-G.it-(n-1)),0,1);g.save();g.translate(W/2,H*.42);const s=k<.2?k/.2*1.3:1.3-(k-.2)*.3;g.scale(s,s);burst(g,0,0,40,40,['#ff4fb8','#4fe3ff','#ffd23f'][n-1]||'#fff',n*9);g.font=`900 48px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=8;g.strokeStyle=INK;g.strokeText(n,0,2);g.fillStyle='#fff';g.fillText(n,0,2);g.restore();
    g.font=`900 11px ${FONT}`;g.textAlign='center';g.lineWidth=3;g.strokeStyle=INK;g.strokeText('60 秒內投越多越好!',W/2,H*.6);g.fillStyle='#fff';g.fillText('60 秒內投越多越好!',W/2,H*.6)}
  else if(G.state==='play'&&G.shot===0&&G.hand.st==='ready'&&!drag){const k=(G.t*1.2)%1;g.save();g.globalAlpha=.85*(1-k);const[bx,by]=P3(X0,Y0,Z0);g.translate(bx,by-10-k*60);g.fillStyle='#fff';g.strokeStyle=INK;g.lineWidth=1.5;g.beginPath();g.moveTo(0,-12);g.lineTo(9,0);g.lineTo(3,0);g.lineTo(3,10);g.lineTo(-3,10);g.lineTo(-3,0);g.lineTo(-9,0);g.closePath();g.fill();g.stroke();g.restore();
    g.font=`900 11px ${FONT}`;g.textAlign='center';g.lineJoin='round';g.lineWidth=3;g.strokeStyle=INK;g.strokeText('手指往上滑 投籃!',W/2,H*.62);g.fillStyle='#fff';g.fillText('手指往上滑 投籃!',W/2,H*.62)}
  if(G.mode==='time')hudTime(g);else hudStage(g)}

/* ====================== 畫面 / 選單 ====================== */
const btn=(id,cls,t)=>`<button class="bbtn ${cls}" id="${id}">${t}</button>`;
const resRow=()=>`<div class="rl">${Array.from({length:N_BALLS},(_,i)=>{const r=G.res[i];return`<span style="background:${r==='swish'?'#2bb8d8':r==='in'?'#3fbf55':'#776a88'}">${r==='miss'||!r?'✕':'✓'}</span>`}).join('')}</div>`;
function startTime(){auInit();newTime();ovEl.hidden=true;musStart();SND.blip(784)}
function startStage(n,sc){auInit();newStage(n,sc);ovEl.hidden=true;musStart();SND.blip(784)}
function showOv(k){ovEl.hidden=false;
  if(k==='title'){ovEl.innerHTML=`<div class="bbox"><canvas class="blogo" width="1000" height="700"></canvas><p>小波在忍者龜的賽博龐克遊樂場挑戰投籃機!連進 3 球觸發雷電手感,連進 5 球進入燃燒模式分數加倍!小心牆壁伸出來的機器手抄截!</p>
    ${btn('bTime','o','⏱ 60 秒挑戰<small>看一分鐘最多幾分</small>')}${btn('bStage','b','🏀 闖關模式<small>3 關,每關 7 顆球</small>')}
    <p style="margin:4px 0 0;font-weight:900">難度</p>${diffUI()}
    <p style="font-size:12px">單手玩:手指按住螢幕往上滑就能投籃,滑得越長投得越遠,往左右斜著滑可以瞄準。空心球 3 分、一般 2 分;連進 3 球 ×1.5、連進 5 球燃燒 ×2,沒進就熄火。右上角可以暫停、開關聲音。</p>${btn('bBack','w','回到選單')}</div>`;
    bindDiff();$('#bTime').onclick=startTime;$('#bStage').onclick=()=>startStage(1,0);$('#bBack').onclick=stop}
  else if(k==='pause'){musStop();ovEl.innerHTML=`<div class="bbox"><h2>暫停</h2><p>${G.mode==='time'?'剩下 '+Math.ceil(G.left)+' 秒':STAGES[G.stage-1].n+'・已投 '+G.shot+'/7 球'}</p>${btn('bRes','o','繼續')}${btn('bRe','b','重新開始')}${btn('bMenu','w','遊戲首頁')}${btn('bBack','w','回到選單')}</div>`;
    $('#bRes').onclick=()=>{ovEl.hidden=true;G.state=G.pst||'play';musStart()};$('#bRe').onclick=()=>G.mode==='time'?startTime():startStage(G.stage,G.stageStart);$('#bMenu').onclick=()=>{G.state='title';showOv('title')};$('#bBack').onclick=stop}
  else if(k==='result'){const pct=G.shot?Math.round(G.made/G.shot*100):0,rk=G.score>=120?'S':G.score>=80?'A':G.score>=45?'B':'C';const msg={S:'傳奇!小波是投籃機之神!',A:'超強!手感火燙!',B:'不錯喔!再挑戰更高分!',C:'暖身完畢,再來一次!'}[rk];
    ovEl.innerHTML=`<div class="bbox"><h2>時間到!</h2><div class="rank">${rk}</div><p style="font-weight:900;color:#111">${msg}</p>
      <p style="font-size:30px;font-weight:900;color:#111;margin:2px">${G.score} 分${G.newHi?' 🏆新紀錄':''}</p><p>最高紀錄 ${G.hi}</p>
      <div class="stat"><div>進球<b>${G.made}/${G.shot}</b></div><div>命中率<b>${pct}%</b></div><div>最多連進<b>${G.maxStreak}</b></div><div>燃燒次數<b>${G.fires} 🔥</b></div></div>${G.steals?`<p>被機器手抄截 ${G.steals} 次</p>`:''}
      ${btn('bAgain','o','再挑戰一次')}${btn('bMenu','b','遊戲首頁')}${btn('bBack','w','回到選單')}</div>`;
    $('#bAgain').onclick=startTime;$('#bMenu').onclick=()=>{G.state='title';showOv('title')};$('#bBack').onclick=stop}
  else{const stars=G.made>=7?3:G.made>=Math.min(6,D().need+2)?2:G.made>=D().need?1:0;const sw=G.res.filter(r=>r==='swish').length;
    const head=k==='clear'?'過關!':k==='win'?'小波傳奇誕生!':'沒過關…';
    const msg=k==='clear'?`進了 ${G.made} 球!下一關:${STAGES[G.stage].d}`:k==='win'?'三關全部通過!小波是投籃機之王!':`這關要進 ${D().need} 球,你進了 ${G.made} 球。再試一次!`;
    ovEl.innerHTML=`<div class="bbox"><h2 style="color:${k==='fail'?'#ff6b6b':'#ffd23f'}">${head}</h2><div class="stars">${'⭐'.repeat(stars)}${'☆'.repeat(3-stars)}</div>${resRow()}<p>${msg}</p>${sw?`<p style="color:#2b8fb8">空心球 ${sw} 顆!</p>`:''}
      <p style="font-size:20px;color:#111">總分 ${G.score}${G.score>=G.hi&&G.score>0?' 🏆新紀錄':''}</p>
      ${k==='clear'?btn('bNext','o','下一關 →'):k==='fail'?btn('bRetry','o','再試一次'):btn('bAgain','o','再玩一次')}${btn('bMenu','b','遊戲首頁')}${btn('bBack','w','回到選單')}</div>`;
    if(k==='clear')$('#bNext').onclick=()=>startStage(G.stage+1,G.score);
    if(k==='fail')$('#bRetry').onclick=()=>startStage(G.stage,G.stageStart);
    if(k==='win')$('#bAgain').onclick=()=>startStage(1,0);
    $('#bMenu').onclick=()=>{G.state='title';showOv('title')};$('#bBack').onclick=stop}}

/* ====================== 輸入 ====================== */
function toL(e){const r=cv.getBoundingClientRect();return[((e.clientX-r.left)*DPR-OX)/SC,((e.clientY-r.top)*DPR-OY)/SC]}
const playing=()=>G&&['play','intro','done','count','timeup'].includes(G.state);
function pause(){if(!G||!['play','intro','count'].includes(G.state))return;G.pst=G.state;G.state='pause';drag=null;showOv('pause')}
cv.addEventListener('pointerdown',e=>{if(!playing())return;e.preventDefault();const[x,y]=toL(e),R=W+OX/SC;
  if(x>R-20&&y<19){pause();return}if(x>R-20&&y>=19&&y<38){auInit();setMute(!AU.muted);return}
  drag={id:e.pointerId,sx:x,sy:y,dx:0,dy:0};try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const[x,y]=toL(e);drag.dx=x-drag.sx;drag.dy=drag.sy-y});
const up=e=>{if(!drag||drag.id!==e.pointerId)return;const d=drag;drag=null;if(G&&d.dy>14&&d.dy>Math.abs(d.dx)*.4)shoot(d.dx,d.dy)};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',()=>{drag=null});
addEventListener('keydown',e=>{if(!BB.on||!G)return;
  if((e.code==='Space'||e.code==='ArrowUp')&&G.state==='play'){shoot(0,H*.3);e.preventDefault()}
  if(e.code==='ArrowLeft'&&G.state==='play'){shoot(-H*.06,H*.3);e.preventDefault()}if(e.code==='ArrowRight'&&G.state==='play'){shoot(H*.06,H*.3);e.preventDefault()}
  if(e.code==='KeyM')setMute(!AU.muted);
  if(e.code==='KeyP'||e.code==='Escape'){if(G.state==='pause'){ovEl.hidden=true;G.state=G.pst||'play';musStart()}else pause()}});
addEventListener('resize',()=>BB.on&&resize());
document.addEventListener('visibilitychange',()=>{if(document.hidden&&BB.on)pause()});

function resize(){DPR=Math.min(2,devicePixelRatio||1);CW=cv.width=innerWidth*DPR|0;CH=cv.height=innerHeight*DPR|0;H=Math.round(Math.max(300,Math.min(400,W*innerHeight/innerWidth)));SC=Math.min(CW/W,CH/H);OX=(CW-W*SC)/2;OY=(CH-H*SC)/2;CY=H*.4+8;STATIC=buildStatic();OVL=buildOverlay()}
function loop(now){if(!BB.on)return;const dt=Math.min(.05,(now-last)/1000);last=now;if(G&&G.state!=='pause'&&G.state!=='title'&&ovEl.hidden)step(dt);else if(G&&G.state!=='pause')G.t+=dt;
  if(G)render();const lg=ovEl.querySelector('.blogo');if(lg&&!ovEl.hidden)drawLogo(lg,now/1000);raf=requestAnimationFrame(loop)}
function start(){auInit();root.hidden=false;document.body.classList.add('bbg');BB.on=true;
  const el=document.documentElement;try{if(!(document.fullscreenElement||document.webkitFullscreenElement)){const f=el.requestFullscreen||el.webkitRequestFullscreen;const p=f&&f.call(el,{navigationUI:'hide'});p&&p.then&&p.then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('portrait').catch(()=>{})).catch(()=>{})}}catch(e){}
  resize();newTime();G.state='title';showOv('title');last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
function stop(){BB.on=false;musStop();cancelAnimationFrame(raf);root.hidden=true;document.body.classList.remove('bbg');drag=null;try{screen.orientation&&screen.orientation.unlock&&screen.orientation.unlock()}catch(e){}G=null;TD.showTitle()}
const BB=window.BB={on:false,start,stop,art:{ball:drawBall,hand:drawHand,bird:drawBird,logo:drawLogo,init:genTex},_g:()=>G,_shoot:(dx,dy)=>shoot(dx,dy),_ideal:(t)=>{const[x,y]=t==null?[G.hx,G.hy]:hoopAt(t);return idealShot(x,y)},_robot:()=>spawnRobot(),_mus:MUS};
})();
