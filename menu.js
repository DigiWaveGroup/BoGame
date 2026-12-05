/* 忍者龜小波龍捲風・進場畫面與模式選擇(動畫) */
(()=>{
const $=s=>document.querySelector(s),A=()=>window.ADV&&ADV.art;
const FONT='"Arial Rounded MT Bold","PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif';
const css=`
#menu{position:fixed;inset:0;z-index:80;overflow:hidden;background:#061010;font-family:${FONT};color:#fff;-webkit-user-select:none;user-select:none;touch-action:manipulation}
#menu[hidden]{display:none}
#mbg{position:absolute;inset:0;width:100%;height:100%;display:block}
#menu .mlay{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:max(10px,env(safe-area-inset-top)) 14px max(10px,env(safe-area-inset-bottom));transition:opacity .45s,transform .45s}
#menu .mlay.off{opacity:0;pointer-events:none;transform:scale(1.08)}
#mlogo{width:min(96vw,calc(64vh*12/7));aspect-ratio:12/7;height:auto;filter:drop-shadow(0 8px 0 rgba(0,0,0,.35));animation:mDrop .9s cubic-bezier(.3,1.5,.5,1) both}
.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.mtitle{display:block;text-shadow:none;color:#fff;margin:.05em 0 0;font-size:min(10.5vw,13.5vh);font-weight:900;line-height:1.05;letter-spacing:.03em;white-space:nowrap;filter:drop-shadow(2px 0 0 #111) drop-shadow(-2px 0 0 #111) drop-shadow(0 2px 0 #111) drop-shadow(0 -2px 0 #111) drop-shadow(0 .06em 0 #111) drop-shadow(0 0 .25em rgba(255,140,40,.5))}
.mtitle span{display:inline-block;background:linear-gradient(#fffbd0 10%,#ffd23f 45%,#ff8a1a 75%,#e5333b);-webkit-background-clip:text;background-clip:text;color:transparent;text-shadow:none;animation:mPop .55s calc(.55s + var(--i)*.08s) cubic-bezier(.3,1.9,.5,1) both,mWave 2.6s calc(1.8s + var(--i)*.12s) ease-in-out infinite}
.mtitle span.p{background:linear-gradient(#f2dcff 10%,#b77ce8 50%,#6a1fb0);-webkit-background-clip:text;background-clip:text}
.msub{margin-top:-.4em;font-weight:900;font-size:min(3.4vw,4.4vh);background:#ffe94d;color:#111;border:3px solid #111;padding:.1em .8em;transform:skew(-8deg) rotate(-1.5deg);box-shadow:5px 5px 0 #111;animation:mPop .5s 1.35s both}
.mstart{margin-top:min(4vh,26px);font:900 min(4.4vw,5.6vh) ${FONT};color:#fff;background:linear-gradient(#ff7a3a,#e5333b);border:4px solid #111;padding:.35em 1.4em;border-radius:4px;box-shadow:6px 6px 0 #111;transform:skew(-6deg);cursor:pointer;animation:mPop .5s 1.6s both,mPulse 1.2s 2.2s ease-in-out infinite}
.mstart:active{transform:skew(-6deg) translate(3px,3px);box-shadow:3px 3px 0 #111}
.mfoot{position:absolute;bottom:max(8px,env(safe-area-inset-bottom));font-size:12px;opacity:.6}
.mhead{display:flex;align-items:center;gap:10px;margin-bottom:min(3vh,18px);animation:mPop .5s both}
.mhead canvas{width:min(13vh,64px);aspect-ratio:1;height:auto}
.mhead h2{margin:0;font-size:min(7vw,8.5vh);font-weight:900;font-style:italic;color:#ffe94d;text-shadow:none;filter:drop-shadow(1.5px 0 0 #111) drop-shadow(-1.5px 0 0 #111) drop-shadow(0 1.5px 0 #111) drop-shadow(0 -1.5px 0 #111) drop-shadow(3px 3px 0 #111)}
.mcards{display:flex;gap:min(3vw,26px);width:min(1100px,97vw);justify-content:center}
.mcard{flex:1;max-width:340px;background:#fffdf2;color:#111;border:5px solid #111;border-radius:4px;box-shadow:10px 10px 0 #111;padding:8px 8px 12px;cursor:pointer;font-family:inherit;text-align:center;transition:transform .15s;position:relative}
.mcard.td{animation:mInL .7s .15s cubic-bezier(.3,1.4,.5,1) both;transform:rotate(-1.5deg)}.mcard.av{animation:mInR .7s .3s cubic-bezier(.3,1.4,.5,1) both;transform:rotate(1.5deg)}
.mcard:hover,.mcard:focus-visible{transform:rotate(0) scale(1.04)}
.mcard canvas{width:100%;height:min(34vh,210px);display:block;border:3px solid #111;background:#123}
.mcard b{display:block;font-size:min(5.4vw,6.4vh);font-weight:900;margin-top:4px;color:#fff;font-weight:900;white-space:normal;text-shadow:none;filter:drop-shadow(1.5px 0 0 #111) drop-shadow(-1.5px 0 0 #111) drop-shadow(0 1.5px 0 #111) drop-shadow(0 -1.5px 0 #111) drop-shadow(2px 2px 0 #111)}
.mcard.td b{color:#7ccf4f}.mcard.av b{color:#ffb13d}.mcard.sh b{color:#5cb8ff}.mcard.sh{animation:mInR .7s .45s cubic-bezier(.3,1.4,.5,1) both;transform:rotate(-1deg)}.mcard.bb b{color:#c08cff}.mcard.bb{animation:mInU .7s .6s cubic-bezier(.3,1.4,.5,1) both;transform:rotate(1deg)}.mcard.av{animation-name:mInU}
.mcard small{display:block;font-size:min(2.6vw,3.2vh);font-weight:700;color:#4a3f5c}
.mcard .tag{position:absolute;top:-14px;right:-10px;background:#e5333b;color:#fff;border:3px solid #111;font-weight:900;padding:2px 10px;transform:rotate(8deg);box-shadow:3px 3px 0 #111;font-size:14px}
.mback{margin-top:min(3vh,18px);font:900 15px ${FONT};background:#fff;color:#111;border:3px solid #111;padding:5px 16px;box-shadow:4px 4px 0 #111;transform:skew(-6deg);cursor:pointer;animation:mPop .5s .6s both}
@keyframes mDrop{0%{transform:translateY(-80vh) rotate(-30deg) scale(.6)}100%{transform:none}}
@keyframes mBob{50%{transform:translateY(-8px) rotate(2deg)}}
@keyframes mPop{0%{transform:scale(0) rotate(-20deg);opacity:0}100%{opacity:1}}
@keyframes mWave{50%{transform:translateY(-.08em)}}
@keyframes mPulse{50%{transform:skew(-6deg) scale(1.07)}}
@keyframes mInL{0%{transform:translateX(-120vw) rotate(-20deg)}}
@keyframes mInU{0%{transform:translateY(100vh) rotate(10deg)}}
@keyframes mInR{0%{transform:translateX(120vw) rotate(20deg)}}
@media(orientation:portrait){.mcards{display:grid;grid-template-columns:1fr 1fr;width:min(96vw,560px)}.mcard{width:auto;max-width:none}.mcard b{font-size:min(5vw,26px)}.mcard canvas{height:min(17vh,170px)}.mcard{padding:5px 6px 7px}.mcard small{font-size:min(3.2vw,13px)}.mcards{gap:14px}.mhead{margin-bottom:10px}#mlogo{width:96vw}}
@media(prefers-reduced-motion:reduce){#menu *{animation-duration:.01s!important;animation-iteration-count:1!important}}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const T='忍者龜小波龍捲風';
const root=document.createElement('div');root.id='menu';
root.innerHTML=`<canvas id="mbg"></canvas>
<div class="mlay" id="mSplash"><canvas id="mlogo" width="1200" height="700" aria-hidden="true"></canvas>
<h1 class="vh">${T}</h1>
<div class="msub">塔防 × 卷軸冒險 × 雷電空戰 × 籃球機</div><button class="mstart" id="mStart">點一下 進入遊戲</button><div class="mfoot">原創忍者龜遊戲</div></div>
<div class="mlay off" id="mModes"><div class="mhead"><canvas id="mlogo2" width="120" height="120"></canvas><h2>選擇遊戲模式</h2></div>
<div class="mcards"><button class="mcard td" id="mTD"><canvas></canvas><b>塔防攻城</b><small>擺放忍者龜夥伴,擋下 100 隻老鼠,攻進老鼠城堡</small></button>
<button class="mcard av" id="mAV"><canvas></canvas><b>卷軸冒險</b><small>選一隻忍者龜,騎長頸鹿、打倒最終 BOSS 紅面隊長</small></button>
<button class="mcard sh" id="mSH"><canvas></canvas><b>雷電空戰</b><small>藍浪和小波開閃電戰機,打幽浮、食人花</small></button>
<button class="mcard bb" id="mBB"><span class="tag">NEW!</span><canvas></canvas><b>小波傳奇籃球</b><small>60 秒投籃挑戰,連進燃燒模式,小心機器手抄截</small></button></div>
<button class="mback" id="mBack">回到開場</button></div>`;
document.body.appendChild(root);
const bg=$('#mbg'),bx=bg.getContext('2d');let phase='splash',raf=0,t0=performance.now(),W=0,H=0,D=1;
const RNG=s=>()=>(s=(s*16807)%2147483647)/2147483647;

/* ---------- 漫畫風 LOGO(吉祥物 + 爆炸框標題,一張畫布) ---------- */
const INK='#111';let HT=null;
function halftone(g){if(!HT){const c=document.createElement('canvas');c.width=c.height=10;const x=c.getContext('2d');x.fillStyle='rgba(0,0,0,.28)';x.beginPath();x.arc(5,5,2.3,0,7);x.fill();HT=c}return g.createPattern(HT,'repeat')}
function burstPath(g,cx,cy,rx,ry,n,j,seed,rot){g.beginPath();let s=seed;const R=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<n*2;i++){const a=rot+i*Math.PI/n,k=i%2?1-j*(.7+R()*.5):1+R()*.08;const x=cx+Math.cos(a)*rx*k,y=cy+Math.sin(a)*ry*k;i?g.lineTo(x,y):g.moveTo(x,y)}g.closePath()}
function drawMascot(g,cx,cy,R,t){const lw=R*.075;g.save();g.lineJoin='round';g.lineCap='round';g.strokeStyle=INK;
  // 長棍
  g.save();g.translate(cx,cy+R*.15);g.rotate(-.62);g.beginPath();g.roundRect(-R*1.75,-R*.12,R*3.5,R*.24,R*.12);g.fillStyle='#c98a3c';g.fill();g.beginPath();g.rect(-R*1.75,0,R*3.5,R*.12);g.fillStyle='#9a5f22';g.fill();
  for(const x of[-1.5,-1.3,1.3,1.5]){g.fillStyle='#5a3414';g.fillRect(x*R-R*.05,-R*.12,R*.1,R*.24)}g.beginPath();g.roundRect(-R*1.75,-R*.12,R*3.5,R*.24,R*.12);g.lineWidth=lw;g.stroke();g.restore();
  // 面罩飄帶
  const wv=Math.sin(t*6)*R*.08,wv2=Math.sin(t*6+1)*R*.12;
  for(const[k,dy,len]of[[0,-.05,1],[1,.18,.85]]){g.beginPath();g.moveTo(cx+R*.82,cy-R*.18+dy*R*.3);g.bezierCurveTo(cx+R*1.2,cy-R*.35+dy*R+wv,cx+R*1.5*len,cy-R*.1+dy*R+wv2,cx+R*1.95*len,cy-R*.35+dy*R*1.6+wv2);g.lineTo(cx+R*1.85*len,cy-R*.05+dy*R*1.6+wv2);g.bezierCurveTo(cx+R*1.45*len,cy+R*.15+dy*R+wv,cx+R*1.15,cy+R*.05+dy*R,cx+R*.82,cy+R*.08+dy*R*.3);g.closePath();g.fillStyle=k?'#6a24b0':'#8f45d8';g.fill();g.lineWidth=lw*.85;g.stroke()}
  // 頭
  const head=()=>{g.beginPath();g.moveTo(cx-R*.95,cy-R*.1);g.bezierCurveTo(cx-R*1.0,cy-R*.95,cx+R*1.0,cy-R*.95,cx+R*.97,cy-R*.1);g.bezierCurveTo(cx+R*.98,cy+R*.62,cx+R*.5,cy+R*.95,cx,cy+R*.95);g.bezierCurveTo(cx-R*.5,cy+R*.95,cx-R*.98,cy+R*.62,cx-R*.95,cy-R*.1);g.closePath()};
  g.save();head();g.clip();g.fillStyle='#3f9a34';g.fillRect(cx-R*1.2,cy-R*1.2,R*2.4,R*2.4);g.fillStyle=halftone(g);g.fillRect(cx-R*1.2,cy-R*1.2,R*2.4,R*2.4);
  g.beginPath();g.ellipse(cx-R*.14,cy-R*.16,R*.98,R*.95,0,0,7);g.fillStyle='#78cc4c';g.fill();
  g.fillStyle='#5cae3c';for(const[a,b,r]of[[-.55,.45,.08],[.5,.5,.06],[-.25,.68,.05],[.7,.15,.05]]){g.beginPath();g.arc(cx+a*R,cy+b*R,r*R,0,7);g.fill()}g.restore();
  head();g.lineWidth=lw*1.25;g.stroke();
  g.fillStyle='#fff';g.beginPath();g.ellipse(cx-R*.55,cy-R*.62,R*.16,R*.07,-.6,0,7);g.fill();g.beginPath();g.arc(cx-R*.78,cy-R*.4,R*.045,0,7);g.fill();
  // 面罩
  g.beginPath();g.moveTo(cx-R*1.0,cy-R*.5);g.quadraticCurveTo(cx,cy-R*.66,cx+R*1.0,cy-R*.5);g.lineTo(cx+R*.98,cy+R*.06);g.quadraticCurveTo(cx,cy-R*.1,cx-R*.98,cy+R*.06);g.closePath();g.save();g.clip();g.fillStyle='#6a24b0';g.fillRect(cx-R,cy-R*.7,R*2,R);g.fillStyle='#9a52e0';g.beginPath();g.moveTo(cx-R,cy-R*.7);g.lineTo(cx+R,cy-R*.7);g.lineTo(cx+R,cy-R*.36);g.quadraticCurveTo(cx,cy-R*.5,cx-R,cy-R*.3);g.fill();g.restore();
  g.beginPath();g.moveTo(cx-R*1.0,cy-R*.5);g.quadraticCurveTo(cx,cy-R*.66,cx+R*1.0,cy-R*.5);g.lineTo(cx+R*.98,cy+R*.06);g.quadraticCurveTo(cx,cy-R*.1,cx-R*.98,cy+R*.06);g.closePath();g.lineWidth=lw;g.stroke();
  // 眼睛(帥氣斜眼)
  const blink=(t%4)<.12;for(const d of[-1,1]){const ex=cx+d*R*.4,ey=cy-R*.22;
    if(blink){g.beginPath();g.moveTo(ex-R*.18,ey+R*.02);g.quadraticCurveTo(ex,ey+R*.1,ex+R*.18,ey+R*.02);g.lineWidth=lw;g.stroke()}
    else{g.save();g.beginPath();g.ellipse(ex,ey,R*.19,R*.22,0,0,7);g.fillStyle='#fff';g.fill();g.clip();g.beginPath();g.arc(ex+R*.04,ey+R*.04,R*.11,0,7);g.fillStyle='#3a2210';g.fill();g.beginPath();g.arc(ex+R*.05,ey+R*.05,R*.065,0,7);g.fillStyle=INK;g.fill();g.beginPath();g.arc(ex+R*.0,ey-R*.01,R*.035,0,7);g.fillStyle='#fff';g.fill();
      g.beginPath();g.moveTo(ex-R*.3,ey-R*.3);g.lineTo(ex+R*.3,ey-R*.3);g.lineTo(ex+R*.3,ey-R*.3+(d<0?R*.22:R*.06));g.lineTo(ex-R*.3,ey-R*.3+(d<0?R*.06:R*.22));g.closePath();g.fillStyle='#8f45d8';g.fill();g.restore();
      g.beginPath();g.ellipse(ex,ey,R*.19,R*.22,0,0,7);g.lineWidth=lw*.8;g.stroke();g.beginPath();g.moveTo(ex-R*.22,ey-R*.08+(d<0?R*.14:0));g.lineTo(ex+R*.22,ey-R*.08+(d<0?0:R*.14));g.lineWidth=lw*1.1;g.stroke()}}
  // 大笑嘴
  g.beginPath();g.moveTo(cx-R*.42,cy+R*.32);g.quadraticCurveTo(cx,cy+R*.42,cx+R*.48,cy+R*.26);g.quadraticCurveTo(cx+R*.38,cy+R*.78,cx,cy+R*.74);g.quadraticCurveTo(cx-R*.36,cy+R*.72,cx-R*.42,cy+R*.32);g.closePath();g.fillStyle='#8a1f2c';g.fill();
  g.save();g.clip();g.fillStyle='#fff';g.beginPath();g.moveTo(cx-R*.45,cy+R*.3);g.quadraticCurveTo(cx,cy+R*.4,cx+R*.5,cy+R*.24);g.lineTo(cx+R*.5,cy+R*.42);g.quadraticCurveTo(cx,cy+R*.55,cx-R*.45,cy+R*.45);g.fill();g.fillStyle='#ff7d8f';g.beginPath();g.ellipse(cx+R*.02,cy+R*.74,R*.22,R*.12,0,0,7);g.fill();g.restore();
  g.beginPath();g.moveTo(cx-R*.42,cy+R*.32);g.quadraticCurveTo(cx,cy+R*.42,cx+R*.48,cy+R*.26);g.quadraticCurveTo(cx+R*.38,cy+R*.78,cx,cy+R*.74);g.quadraticCurveTo(cx-R*.36,cy+R*.72,cx-R*.42,cy+R*.32);g.closePath();g.lineWidth=lw;g.stroke();
  g.lineWidth=lw*.6;g.beginPath();g.moveTo(cx-R*.5,cy+R*.28);g.lineTo(cx-R*.42,cy+R*.36);g.moveTo(cx+R*.56,cy+R*.2);g.lineTo(cx+R*.47,cy+R*.3);g.stroke();
  g.restore()}
function comicWord(g,str,x,y,size,o){const{fill,ext,i0=0,t=0}=o;g.font=`900 ${size}px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';const ws=[...str].map(c=>g.measureText(c).width*.92);const tot=ws.reduce((a,b)=>a+b,0);let px=x-tot/2;
  [...str].forEach((c,i)=>{const w=ws[i],k=i0+i,cx=px+w/2;px+=w;const bob=Math.sin(t*3.2-k*.7)*size*.035,rot=(k%2?1:-1)*.06+Math.sin(t*2-k)*.015,sc=1+(k%3===1?.06:0);
    g.save();g.translate(cx,y+bob);g.rotate(rot);g.scale(sc,sc);
    const d=size*.075;for(let s=Math.ceil(d);s>0;s-=1){g.fillStyle=s>d*.8?INK:ext;g.strokeStyle=INK;g.lineWidth=size*.16;if(s===Math.ceil(d)){g.strokeText(c,s*.7,s)}g.fillText(c,s*.7,s)}
    g.lineWidth=size*.17;g.strokeStyle=INK;g.strokeText(c,0,0);g.lineWidth=size*.06;g.strokeStyle='#fff';g.strokeText(c,0,0);
    const gr=g.createLinearGradient(0,-size*.45,0,size*.45);fill.forEach(([p,col])=>gr.addColorStop(p,col));g.fillStyle=gr;g.fillText(c,0,0);
    g.save();g.globalCompositeOperation='source-atop';g.restore();g.restore()})}
function drawLogo(cv,t){const g=cv.getContext('2d'),W0=cv.width,H0=cv.height;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W0,H0);const S=W0/1200;g.scale(S,S);g.lineJoin='round';
  const cx=600,by=455,pul=1+Math.sin(t*4)*.012;
  // 集中線
  g.save();g.translate(cx,by);g.scale(1,.62);const sl=g.createRadialGradient(0,0,250,0,0,560);sl.addColorStop(0,'rgba(255,240,200,.22)');sl.addColorStop(1,'rgba(255,240,200,0)');g.fillStyle=sl;g.beginPath();for(let i=0;i<44;i++){const a=i/44*6.283+t*.05;g.moveTo(Math.cos(a)*250,Math.sin(a)*250);g.lineTo(Math.cos(a-.035)*600,Math.sin(a-.035)*600);g.lineTo(Math.cos(a+.035)*600,Math.sin(a+.035)*600)}g.fill();g.restore();
  // 爆炸框(外黑影→紅→橘→黃)
  g.save();g.translate(cx,by);g.scale(pul,pul);g.translate(-cx,-by);
  burstPath(g,cx+14,by+16,560,215,16,.22,7,.1);g.fillStyle=INK;g.fill();
  burstPath(g,cx,by,560,215,16,.22,7,.1);g.fillStyle='#e5333b';g.fill();g.save();g.clip();g.fillStyle=halftone(g);g.fillRect(0,0,1200,700);g.restore();g.lineWidth=12;g.strokeStyle=INK;g.stroke();
  burstPath(g,cx,by+4,470,165,14,.15,3,.3);g.fillStyle='#ff9a1a';g.fill();g.lineWidth=6;g.stroke();
  burstPath(g,cx,by+8,400,128,12,.1,11,.0);g.fillStyle='#ffd23f';g.fill();g.restore();
  // 吉祥物
  const hy=170+Math.sin(t*2.2)*6;drawMascot(g,cx,hy,128,t);
  // 「忍者龜」紅色緞帶
  g.save();g.translate(cx,338);g.rotate(-.04);
  for(const d of[-1,1]){g.beginPath();g.moveTo(d*175,-26);g.lineTo(d*250,-30);g.lineTo(d*225,4);g.lineTo(d*255,38);g.lineTo(d*175,34);g.closePath();g.fillStyle='#a31d27';g.fill();g.lineWidth=7;g.strokeStyle=INK;g.stroke()}
  g.beginPath();g.moveTo(-190,-38);g.quadraticCurveTo(0,-50,190,-38);g.lineTo(190,28);g.quadraticCurveTo(0,16,-190,28);g.closePath();g.fillStyle='#e5333b';g.fill();g.fillStyle='rgba(255,255,255,.25)';g.fillRect(-186,-34,372,10);g.lineWidth=8;g.strokeStyle=INK;g.stroke();
  g.font=`900 74px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.letterSpacing='16px';g.fillStyle=INK;g.fillText('忍者龜',12,2);g.lineWidth=14;g.strokeStyle=INK;g.strokeText('忍者龜',8,-4);g.fillStyle='#fff';g.fillText('忍者龜',8,-4);g.letterSpacing='0px';g.restore();
  // 主標題
  comicWord(g,'小波',330,500,178,{t,i0:0,ext:'#3a0f6a',fill:[[0,'#f3e2ff'],[.42,'#c88cff'],[.43,'#9b4fe6'],[1,'#6a24b0']]});
  comicWord(g,'龍捲風',760,500,178,{t,i0:2,ext:'#7a1a10',fill:[[0,'#fffbd0'],[.42,'#ffe14d'],[.43,'#ffb51f'],[1,'#ff7a1a']]});
  // 閃光
  for(let i=0;i<5;i++){const a=(t*1.4+i*1.3)%3;if(a>1)continue;const s=Math.sin(a*Math.PI)*24,[x,y]=[[160,330],[1060,360],[220,640],[1000,620],[470,250]][i];g.save();g.translate(x,y);g.rotate(t);g.beginPath();for(let k=0;k<8;k++){const r=k%2?s*.25:s;g.lineTo(Math.cos(k*Math.PI/4)*r,Math.sin(k*Math.PI/4)*r)}g.closePath();g.fillStyle='#fff';g.fill();g.lineWidth=3;g.strokeStyle=INK;g.stroke();g.restore()}
}
function drawLogoSmall(cv,t){const g=cv.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);const w=cv.width;burstPath(g,w/2,w/2,w*.48,w*.48,10,.18,5,t*.5);g.fillStyle='#ffd23f';g.fill();g.lineWidth=w*.04;g.strokeStyle=INK;g.stroke();drawMascot(g,w*.46,w*.52,w*.26,t)}

/* ---------- 動畫背景(寫實下水道隧道) ---------- */
const dust=[...Array(70)].map(()=>({x:Math.random(),y:Math.random(),s:Math.random()*2+.5,v:Math.random()*.02+.005}));
function drawBG(t){const g=bx,w=W,h=H;g.setTransform(1,0,0,1,0,0);
  const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#03090a');gr.addColorStop(.6,'#0b1a18');gr.addColorStop(1,'#050c0b');g.fillStyle=gr;g.fillRect(0,0,w,h);
  const vx=w/2,vy=h*.58,fl=.85+Math.sin(t*7)*.05+Math.sin(t*13)*.03;
  for(let i=11;i>=0;i--){const s=Math.pow(.8,i),r=Math.max(w,h)*.62*s,lit=Math.max(0,1-i/12);g.beginPath();g.arc(vx,vy-r*.15,r,Math.PI,0);g.lineTo(vx+r,vy+r*.9);g.lineTo(vx-r,vy+r*.9);g.closePath();
    g.fillStyle=`rgb(${30+lit*80|0},${40+lit*84|0},${38+lit*70|0})`;g.fill();g.beginPath();g.arc(vx,vy-r*.15,r*.9,Math.PI,0);g.lineTo(vx+r*.9,vy+r*.9);g.lineTo(vx-r*.9,vy+r*.9);g.closePath();g.fillStyle=`rgb(${12+lit*30|0},${18+lit*40|0},${18+lit*34|0})`;g.fill();
    g.strokeStyle=`rgba(0,0,0,.35)`;g.lineWidth=Math.max(1,r*.012);for(let k=0;k<14;k++){const a=Math.PI+k*Math.PI/14;g.beginPath();g.moveTo(vx+Math.cos(a)*r*.9,vy-r*.15+Math.sin(a)*r*.9);g.lineTo(vx+Math.cos(a)*r,vy-r*.15+Math.sin(a)*r);g.stroke()}}
  const lg=g.createRadialGradient(vx,vy,0,vx,vy,Math.max(w,h)*.35);lg.addColorStop(0,`rgba(255,215,140,${.55*fl})`);lg.addColorStop(.4,`rgba(255,180,90,${.15*fl})`);lg.addColorStop(1,'rgba(255,180,90,0)');g.fillStyle=lg;g.fillRect(0,0,w,h);
  g.save();g.globalCompositeOperation='lighter';for(let i=0;i<5;i++){const x=w*(.15+i*.18)+Math.sin(t*.3+i)*20,a=.05+.03*Math.sin(t*.8+i*2);const rg=g.createLinearGradient(0,0,0,h);rg.addColorStop(0,`rgba(255,240,200,${a})`);rg.addColorStop(1,'rgba(255,240,200,0)');g.fillStyle=rg;g.beginPath();g.moveTo(x,0);g.lineTo(x+w*.05,0);g.lineTo(x+w*.12,h);g.lineTo(x+w*.02,h);g.closePath();g.fill()}g.restore();
  const wy=h*.86,wg=g.createLinearGradient(0,wy,0,h);wg.addColorStop(0,'#1f4a3a');wg.addColorStop(1,'#07140f');g.fillStyle=wg;g.fillRect(0,wy,w,h-wy);
  g.strokeStyle='rgba(255,220,160,.25)';g.lineWidth=D;for(let i=0;i<30;i++){const y=wy+((i*37)%100)/100*(h-wy),x=((i*173+t*30*(1+i%3))%(w+200))-100;g.beginPath();g.moveTo(x,y);g.lineTo(x+20+i%5*12,y);g.stroke()}
  for(const d of dust){d.y-=d.v*.016;if(d.y<0){d.y=1;d.x=Math.random()}const x=d.x*w+Math.sin(t+d.s*10)*10,y=d.y*h;g.globalAlpha=.25+.25*Math.sin(t*2+d.s);g.fillStyle='#ffe9b0';g.beginPath();g.arc(x,y,d.s*D,0,7);g.fill()}g.globalAlpha=1;
  const vg=g.createRadialGradient(w/2,h/2,Math.min(w,h)*.3,w/2,h/2,Math.max(w,h)*.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.7)');g.fillStyle=vg;g.fillRect(0,0,w,h);
  const art=A();if(!art)return;
  // 奔跑的老鼠與四兄弟
  const s=Math.min(w,h)/140,gy=h*.93;
  for(let i=0;i<4;i++){const k=['rat','rat','armor','bat'][i],sp=(60+i*14)*s,x=((t*sp+i*w*.37)%(w+60*s))-30*s;art.rat(g,k==='bat'?'bat':k,x,gy-(k==='bat'?28*s:0),s,{t:t+i,dir:1})}
  if(phase==='splash'){const n=4;for(let i=0;i<n;i++){const x=w*[.08,.21,.79,.92][i],sx=i<2?1:-1,jt=(t*.6+i*.5)%3,air=jt<.5,yy=air?-Math.sin(jt/.5*Math.PI)*22*s:0;art.turtle(g,i,x,gy+yy,s*1.25,{t:t+i,face:sx,atk:((t+i*.7)%2.2)<.25,air,spin:air?jt/.5*6.28*sx:0})}}
}

/* ---------- 模式卡片動畫預覽 ---------- */
function prevTD(cv,t){const g=cv.getContext('2d'),w=cv.width,h=cv.height,art=A();g.setTransform(1,0,0,1,0,0);
  const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#2a3a36');gr.addColorStop(1,'#16211e');g.fillStyle=gr;g.fillRect(0,0,w,h);
  g.fillStyle='rgba(0,0,0,.25)';for(let y=0;y<h;y+=h/8)for(let x=((y/(h/8))%2)*w/16;x<w;x+=w/8)g.fillRect(x+2,y+2,w/8-4,h/8-4);
  const fy=h*.8;g.fillStyle='#5a4a3a';g.fillRect(0,fy,w,h-fy);g.fillStyle='#7ed957';g.fillRect(0,fy,w,h*.03);
  g.fillStyle='#5b4a7a';g.fillRect(0,h*.25,w*.2,fy-h*.25);g.fillStyle='#3b2d55';for(let i=0;i<4;i++)g.fillRect(i*w*.055,h*.2,w*.035,h*.06);
  if(!art)return;const s=h/70;
  [[.08,2],[.2,1],[.3,3]].forEach(([fx,i],k)=>art.turtle(g,i,w*fx,fy,s,{t:t+k,face:1,atk:((t*1.5+k*.4)%1.2)<.2}));
  for(let i=0;i<5;i++){const x=w*1.05-((t*45*s+i*w*.22)%(w*.75));art.rat(g,i===2?'armor':'rat',x,fy,s,{t:t+i,dir:-1})}
  for(let i=0;i<3;i++){const p=((t*1.2+i*.33)%1),x=w*(.12+p*.7),y=fy-12*s-Math.sin(p*Math.PI)*8*s;g.save();g.translate(x,y);g.rotate(t*12);g.fillStyle=['#b77ce8','#ffcf33','#dff1ff'][i];g.beginPath();for(let k=0;k<8;k++){const a=k*Math.PI/4,r=k%2?2*s:4.5*s;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();g.fill();g.lineWidth=s*.5;g.strokeStyle='#111';g.stroke();g.restore()}
}
function prevAV(cv,t){const g=cv.getContext('2d'),w=cv.width,h=cv.height,art=A();g.setTransform(1,0,0,1,0,0);
  const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#1f3a3a');gr.addColorStop(1,'#0f2020');g.fillStyle=gr;g.fillRect(0,0,w,h);
  const off=(t*60)%(w/6);g.fillStyle='rgba(255,255,255,.06)';for(let y=0;y<h*.8;y+=h/9)for(let x=-off+((y/(h/9))%2)*w/12;x<w;x+=w/6)g.fillRect(x+2,y+2,w/6-4,h/9-4);
  const fy=h*.8;g.fillStyle='#86684a';g.fillRect(0,fy,w,h-fy);g.fillStyle='#4f9a34';g.fillRect(0,fy-2,w,h*.05);g.fillStyle='#7cc84a';for(let x=-((t*120)%8);x<w;x+=4){g.fillRect(x,fy-4-(x*7%5),1.5,5)}
  if(!art)return;const s=h/75,i=Math.floor(t/4)%4,jt=(t*.9)%2,air=jt<.6,yy=air?-Math.sin(jt/.6*Math.PI)*26*s:0;
  const rx=w*1.1-((t*.9%2)/2)*w*1.0;art.rat(g,'rat',rx,fy,s,{t,dir:-1});
  art.turtle(g,i,w*.3,fy+yy,s*1.2,{t,face:1,run:!air,air,atk:jt>1.3&&jt<1.5});
  const ox=w*.82,oy=h*.3+Math.sin(t*3)*6;g.save();g.translate(ox,oy);g.fillStyle='rgba(255,220,120,.25)';g.beginPath();g.arc(0,0,9*s,0,7);g.fill();g.fillStyle='#e5333b';g.beginPath();g.arc(0,0,4*s,0,7);g.fill();g.lineWidth=s*.6;g.strokeStyle='#111';g.stroke();g.restore();
}

function prevSH(cv,t){const g=cv.getContext('2d'),w=cv.width,h=cv.height,S=window.SHM&&SHM.art;g.setTransform(1,0,0,1,0,0);const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#5fb0ff');gr.addColorStop(1,'#1d5f9a');g.fillStyle=gr;g.fillRect(0,0,w,h);
  g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=Math.max(1,h/150);for(let i=0;i<24;i++){const x=(i*97)%w,y=((i*53)+t*h*.25)%h;g.beginPath();g.moveTo(x,y);g.lineTo(x+h*.04,y);g.stroke()}
  g.fillStyle='rgba(255,255,255,.75)';for(let i=0;i<3;i++){const x=(i*.37+.1)*w,y=((t*.18+i*.4)%1.3-.2)*h;for(const[a,b,r]of[[0,0,.09],[.07,.02,.07],[-.07,.02,.07]]){g.beginPath();g.arc(x+a*h*1.4,y+b*h,r*h,0,7);g.fill()}}
  if(!S)return;const s=h/70,jx=w/2+Math.sin(t*1.6)*w*.25,jy=h*.8;
  g.save();g.globalCompositeOperation='lighter';for(let i=0;i<8;i++){const yy=jy-((t*3+i/8)%1)*h*.85;for(const d of[-2.4,2.4]){const fg=g.createLinearGradient(0,yy-4*s,0,yy+4*s);fg.addColorStop(0,'#fff6c0');fg.addColorStop(1,'rgba(255,90,20,0)');g.fillStyle=fg;g.beginPath();g.ellipse(jx+d*s-Math.sin(t*1.6-i*.12)*w*.25*0,yy,1.3*s,4*s,0,0,7);g.fill()}}g.restore();
  for(let i=0;i<3;i++){const x=w*(.2+.3*i)+Math.sin(t*2+i)*w*.05,y=h*.2+Math.sin(t*3+i)*h*.04;S.saucer(g,x,y,s*1.1,t+i,{alien:i===1})}
  S.jet(g,jx,jy,s*1.15,t,Math.cos(t*1.6)*.6,{fire:true})}

function prevBB(cv,t){const g=cv.getContext('2d'),w=cv.width,h=cv.height,A=window.BB&&BB.art;g.setTransform(1,0,0,1,0,0);const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#2b0f45');gr.addColorStop(1,'#12081f');g.fillStyle=gr;g.fillRect(0,0,w,h);
  g.save();g.translate(w/2,h*.32);for(let i=0;i<16;i++){g.fillStyle=i%2?'rgba(255,90,180,.25)':'rgba(255,200,60,.2)';g.beginPath();g.moveTo(0,0);g.arc(0,0,w,i*Math.PI/8,(i+1)*Math.PI/8);g.fill()}g.restore();
  if(!A)return;const s=h/100,hx=w/2+Math.sin(t*1.3)*w*.18,hy=h*.3;g.lineWidth=2*s;g.strokeStyle='#111';g.fillStyle='rgba(235,245,255,.9)';g.fillRect(hx-22*s,hy-24*s,44*s,30*s);g.strokeRect(hx-22*s,hy-24*s,44*s,30*s);
  g.strokeStyle='#fff';g.lineWidth=1*s;for(let i=0;i<5;i++){const a=-9+i*4.5;g.beginPath();g.moveTo(hx+a*s,hy+3*s);g.lineTo(hx+a*.6*s,hy+16*s);g.stroke()}g.lineWidth=2.4*s;g.strokeStyle='#ff6a1a';g.beginPath();g.ellipse(hx,hy+3*s,11*s,3*s,0,0,7);g.stroke();
  const k=(t*.7)%1,bx=lerpM(w/2,hx,k),by=lerpM(h*.82,hy-2*s,k)-Math.sin(k*Math.PI)*h*.35;A.ball(g,bx,by,lerpM(14,5,k)*s,t*6);
  A.bird(g,((t*.25)%1.4-.2)*w,h*.5+Math.sin(t*4)*4*s,6*s,1,t,false);A.hand(g,w/2-24*s,h*1.02,.75*s,-1,.2,t);A.hand(g,w/2+24*s,h*1.02,.75*s,1,.2,t)}
const lerpM=(a,b,k)=>a+(b-a)*k;
/* ---------- 流程 ---------- */
function resize(){D=Math.min(2,devicePixelRatio||1);W=bg.width=innerWidth*D|0;H=bg.height=innerHeight*D|0;for(const cv of root.querySelectorAll('.mcard canvas')){const r=cv.getBoundingClientRect();cv.width=Math.max(80,r.width*D|0);cv.height=Math.max(60,r.height*D|0)}}
addEventListener('resize',()=>{if(!root.hidden)resize()});
function loop(now){if(root.hidden)return;const t=(now-t0)/1000;drawBG(t);
  if(phase==='splash')drawLogo($('#mlogo'),t);else{drawLogoSmall($('#mlogo2'),t);const cs=root.querySelectorAll('.mcard canvas');prevTD(cs[0],t);prevAV(cs[1],t);prevSH(cs[2],t);prevBB(cs[3],t)}
  raf=requestAnimationFrame(loop)}
function go(p){phase=p;$('#mSplash').classList.toggle('off',p!=='splash');$('#mModes').classList.toggle('off',p!=='modes');
  if(p==='modes'){for(const el of root.querySelectorAll('#mModes .mcard,#mModes .mhead,#mModes .mback')){el.style.animation='none';el.offsetHeight;el.style.animation=''}setTimeout(resize,30)}}
function show(p){root.hidden=false;go(p||'splash');resize();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
function hide(){root.hidden=true;cancelAnimationFrame(raf)}
const fs=()=>{const el=document.documentElement;try{if(!(document.fullscreenElement||document.webkitFullscreenElement)){const f=el.requestFullscreen||el.webkitRequestFullscreen;const p=f&&f.call(el,{navigationUI:'hide'});p&&p.catch&&p.catch(()=>{})}}catch(e){}};
const blip=(a,b)=>{try{TD.audio();TD.sfx(a,.08,'square',.05);setTimeout(()=>TD.sfx(b,.12,'square',.05),70)}catch(e){}};
$('#mStart').onclick=()=>{try{TD.audio()}catch(e){}fs();blip(660,990);go('modes')};
$('#mBack').onclick=()=>{blip(500,400);go('splash')};
$('#mTD').onclick=()=>{blip(784,1175);hide();TD.start()};
$('#mSH').onclick=()=>{blip(784,1175);hide();SHM.start()};
$('#mBB').onclick=()=>{blip(784,1175);hide();BB.start()};
$('#mAV').onclick=()=>{blip(784,1175);hide();ADV.start()};
window.MENU={show,hide};
show('splash');
})();
