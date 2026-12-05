/* 小波雷電忍者龜:原創直式飛行射擊(單手直立操作) */
(()=>{
const FONT='"Arial Rounded MT Bold","PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif',INK='#111';
const css=`#shm{position:fixed;inset:0;z-index:72;background:#05070d;touch-action:none;-webkit-user-select:none;user-select:none;font-family:${FONT};color:#fff;overflow:hidden}
#shm[hidden]{display:none}#shm #sc{position:absolute;inset:0;width:100%;height:100%;display:block}
#shm .sov{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(5,10,25,.5);padding:10px}
#shm .sov[hidden]{display:none}
#shm .sbox{background:#fffdf2;color:#111;border:5px solid #111;box-shadow:8px 8px 0 #111;padding:10px 12px 14px;width:min(94vw,440px);max-height:96vh;overflow:auto;text-align:center;border-radius:4px;animation:sPop .45s cubic-bezier(.3,1.6,.5,1) both}
#shm .sbox h2{margin:4px 0;font-size:28px;font-weight:900;color:#ffd23f;text-shadow:none;filter:drop-shadow(2px 0 0 #111) drop-shadow(-2px 0 0 #111) drop-shadow(0 2px 0 #111) drop-shadow(0 -2px 0 #111) drop-shadow(3px 3px 0 #111)}
#shm .sbox p{margin:6px 0;font-weight:700;font-size:14px;color:#3a3048}
#shm .slogo{width:100%;aspect-ratio:10/7;display:block}
#shm .sbtn{font:900 19px ${FONT};border:4px solid #111;box-shadow:4px 4px 0 #111;padding:8px 18px;margin:5px;background:#ffd23f;color:#111;cursor:pointer;transform:skew(-6deg)}
#shm .sbtn:active{transform:skew(-6deg) translate(3px,3px);box-shadow:1px 1px 0 #111}
#shm .sbtn.o{background:#ff8a1a;color:#fff}#shm .sbtn.b{background:#2f7fe0;color:#fff}#shm .sbtn.w{background:#fff;font-size:15px}
#shm .sdiff{display:flex;flex-wrap:wrap;gap:5px;justify-content:center;margin:6px 0}
#shm .sdiff button{font:900 14px ${FONT};border:3px solid #111;background:#fff;color:#111;padding:5px 9px;cursor:pointer;box-shadow:3px 3px 0 #111}
#shm .sdiff button.on{background:#2f7fe0;color:#fff}
#shm .wl{display:flex;flex-wrap:wrap;gap:5px;justify-content:center;font-weight:900;font-size:13px;margin:4px 0}#shm .wl span{border:2px solid #111;padding:2px 6px;color:#fff}
@keyframes sPop{0%{transform:scale(.3) rotate(-8deg);opacity:0}}
body.shm{overflow:hidden}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const root=document.createElement('div');root.id='shm';root.hidden=true;root.innerHTML='<canvas id="sc"></canvas><div class="sov" id="sOv"></div>';document.body.appendChild(root);
const cv=root.querySelector('#sc'),dc=cv.getContext('2d'),ovEl=root.querySelector('#sOv');
const W=180;let H=320,SC=1,OX=0,OY=0,DPR=1,CW=0,CH=0,raf=0,last=0,G=null,diffI=(()=>{try{const v=+localStorage.getItem('shmDiff');return v>=0&&v<5?v:2}catch(e){return 2}})(),loopN=0;
const DIFFS=[{n:'超簡單',d:'子彈很慢很少,8 顆心,魔王血量減半',lives:8,bombs:5,bs:.55,dn:.45,bh:.5,hr:1.5},{n:'簡單',d:'子彈比較慢,6 顆心',lives:6,bombs:4,bs:.72,dn:.65,bh:.7,hr:1.9},{n:'普通',d:'標準難度,4 顆心',lives:4,bombs:3,bs:1,dn:1,bh:1,hr:2.3},{n:'困難',d:'子彈又快又多,3 顆心',lives:3,bombs:3,bs:1.22,dn:1.35,bh:1.3,hr:2.3},{n:'地獄',d:'彈幕滿天飛,只有 2 顆心!',lives:2,bombs:2,bs:1.45,dn:1.75,bh:1.7,hr:2.5}];
const diffUI=()=>`<div class="sdiff">${DIFFS.map((d,i)=>`<button data-i="${i}" class="${i===diffI?'on':''}">${d.n}</button>`).join('')}</div><p class="dd" style="font-size:12px;margin:2px 0">${DIFFS[diffI].d}</p>`;
function bindDiff(live){ovEl.querySelectorAll('.sdiff button').forEach(b=>b.onclick=()=>{const old=D();diffI=+b.dataset.i;try{localStorage.setItem('shmDiff',diffI)}catch(e){}ovEl.querySelectorAll('.sdiff button').forEach(x=>x.classList.toggle('on',x===b));ovEl.querySelector('.dd').textContent=D().d;sfx(660,.05);
  if(live&&G){G.pl.r=D().hr;for(const e of G.en){if(e.boss||e.k==='mother'){const k=D().bh/old.bh;e.hp*=k;e.max*=k}}if(D().lives>old.lives)G.lives+=D().lives-old.lives;}})}
const R=seed=>{let s=(seed>>>0)%2147483646+1;return()=>(s=(s*16807)%2147483647)/2147483647};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,w|0);c.height=Math.max(1,h|0);return c};
const sfx=(...a)=>{try{TD.sfx(...a)}catch(e){}},noise=(...a)=>{try{TD.noise(...a)}catch(e){}};
const WPN={fire:{n:'火焰',c:'#ff5a1f'},thunder:{n:'雷電',c:'#ffd23f'},ice:{n:'冰晶',c:'#5cc8ff'},leaf:{n:'花草',c:'#4cd964'}},WK=['fire','thunder','ice','leaf'],WCH={fire:'火',thunder:'雷',ice:'冰',leaf:'草'};

/* ====================== 角色繪圖 ====================== */
function head(g,x,y,r,mask,t,ang=0){g.save();g.translate(x,y);g.rotate(ang);const w=Math.sin(t*30)*r*.25;g.fillStyle=mask;g.beginPath();g.moveTo(-r*.5,r*.4);g.quadraticCurveTo(-r*.8,r*1.6,-r*.3+w,r*2.3);g.lineTo(r*.1+w,r*2.2);g.quadraticCurveTo(-r*.1,r*1.3,r*.2,r*.6);g.fill();
  g.beginPath();g.arc(0,0,r,0,7);g.fillStyle='#78cc4c';g.fill();g.lineWidth=r*.28;g.strokeStyle=INK;g.stroke();g.beginPath();g.rect(-r,-r*.55,r*2,r*.6);g.save();g.beginPath();g.arc(0,0,r*.98,0,7);g.clip();g.fillStyle=mask;g.fillRect(-r,-r*.62,r*2,r*.62);g.restore();
  g.fillStyle='#fff';g.beginPath();g.arc(-r*.4,-r*.32,r*.22,0,7);g.arc(r*.4,-r*.32,r*.22,0,7);g.fill();g.restore()}
function zig(g){g.beginPath();g.moveTo(.6,-3.2);g.lineTo(-1.6,.4);g.lineTo(-.1,.4);g.lineTo(-.9,3.4);g.lineTo(1.7,-.7);g.lineTo(.2,-.7);g.lineTo(1.2,-3.2);g.closePath();g.fillStyle='#ffe14d';g.fill();g.lineWidth=.45;g.strokeStyle=INK;g.stroke()}
function drawJet(g,x,y,s,t,bank=0,o={}){g.save();g.translate(x,y);if(o.rot)g.rotate(o.rot);g.scale(s*(1-Math.min(.3,Math.abs(bank)*.3)),s);g.lineJoin='round';g.lineCap='round';const lw=.85;g.strokeStyle=INK;
  const fl=1+Math.sin(t*55)*.18;for(const d of[-3.1,3.1]){const fg=g.createLinearGradient(0,10,0,11+10*fl);fg.addColorStop(0,'#fff');fg.addColorStop(.25,'#9fe8ff');fg.addColorStop(.5,'#ffd23f');fg.addColorStop(.8,'rgba(255,90,20,.7)');fg.addColorStop(1,'rgba(255,60,20,0)');g.fillStyle=fg;g.beginPath();g.moveTo(d-1.9,10.5);g.quadraticCurveTo(d,11+12*fl,d+1.9,10.5);g.fill()}
  const wg=g.createLinearGradient(0,-2,0,10);wg.addColorStop(0,'#d6b0ff');wg.addColorStop(.5,'#9b5de5');wg.addColorStop(1,'#5e2aa0');
  g.beginPath();g.moveTo(-2.6,-3);g.lineTo(-14.5,5.5);g.lineTo(-14.5,8.6);g.lineTo(-3.4,6.8);g.lineTo(3.4,6.8);g.lineTo(14.5,8.6);g.lineTo(14.5,5.5);g.lineTo(2.6,-3);g.closePath();g.fillStyle=wg;g.fill();g.lineWidth=lw;g.stroke();
  g.fillStyle='#2f7fe0';for(const d of[-1,1]){g.beginPath();g.moveTo(d*11.5,3.6);g.lineTo(d*14.5,5.5);g.lineTo(d*14.5,8.6);g.lineTo(d*11.5,8.1);g.closePath();g.fill();g.stroke()}
  g.fillStyle='rgba(255,255,255,.45)';for(const d of[-1,1]){g.beginPath();g.moveTo(d*3,-1.6);g.lineTo(d*12,4.8);g.lineTo(d*11.4,5.6);g.lineTo(d*3,.2);g.fill()}
  for(const d of[-1,1]){g.save();g.translate(d*7.6,4.6);g.scale(d*.9,.9);zig(g);g.restore()}
  g.beginPath();g.moveTo(-2,7);g.lineTo(-7.5,11.5);g.lineTo(-7.5,13.2);g.lineTo(-1.6,12);g.lineTo(1.6,12);g.lineTo(7.5,13.2);g.lineTo(7.5,11.5);g.lineTo(2,7);g.closePath();g.fillStyle='#8a4fd6';g.fill();g.lineWidth=lw;g.stroke();
  for(const d of[-1,1]){g.beginPath();g.moveTo(d*2.6,-9);g.lineTo(d*6,-6.4);g.lineTo(d*6,-5.4);g.lineTo(d*2.8,-6.2);g.closePath();g.fillStyle='#9b5de5';g.fill();g.lineWidth=.6;g.stroke()}
  const bg=g.createLinearGradient(-4,0,4,0);bg.addColorStop(0,'#173f80');bg.addColorStop(.3,'#5cb0ff');bg.addColorStop(.55,'#2f7fe0');bg.addColorStop(1,'#16397a');
  g.beginPath();g.moveTo(0,-16);g.bezierCurveTo(2.8,-12,4,-5,4,3);g.lineTo(3.7,11);g.lineTo(-3.7,11);g.lineTo(-4,3);g.bezierCurveTo(-4,-5,-2.8,-12,0,-16);g.closePath();g.fillStyle=bg;g.fill();g.lineWidth=lw;g.stroke();
  g.beginPath();g.moveTo(0,-16);g.bezierCurveTo(1.2,-14.5,1.8,-13,2,-12);g.lineTo(-2,-12);g.bezierCurveTo(-1.8,-13,-1.2,-14.5,0,-16);g.fillStyle='#fff';g.fill();g.lineWidth=.5;g.stroke();
  g.save();g.translate(0,6.6);g.scale(.85,1);zig(g);g.restore();
  for(const d of[-1.8,1.8]){g.beginPath();g.arc(d,11,1.5,0,7);g.fillStyle='#3a3f4a';g.fill();g.lineWidth=.5;g.stroke();g.beginPath();g.arc(d,11,.8,0,7);g.fillStyle=`rgba(255,${180+Math.random()*60|0},80,.9)`;g.fill()}
  g.beginPath();g.ellipse(0,-5,2.7,6.6,0,0,7);const cg=g.createLinearGradient(-2,-11,2,1);cg.addColorStop(0,'#d8fbff');cg.addColorStop(.5,'#5fc2e8');cg.addColorStop(1,'#1f6f9a');g.fillStyle=cg;g.fill();g.lineWidth=.7;g.stroke();
  head(g,0,-7.6,1.75,'#2f7fe0',t);head(g,0,-2.6,1.75,'#9b5de5',t+.4);
  g.beginPath();g.ellipse(-1,-8,.6,2.4,.15,0,7);g.fillStyle='rgba(255,255,255,.7)';g.fill();
  if(o.fire){g.globalCompositeOperation='lighter';for(const d of[-5,5]){const r=2.2+Math.random();const mg=g.createRadialGradient(d,-4,0,d,-4,r);mg.addColorStop(0,'rgba(255,255,220,.9)');mg.addColorStop(1,'rgba(255,160,40,0)');g.fillStyle=mg;g.fillRect(d-r,-4-r,r*2,r*2)}g.globalCompositeOperation='source-over'}
  g.restore()}
function drawSaucer(g,x,y,s,t,o={}){const col=o.col||'#b9c3cf';g.save();g.translate(x,y);g.scale(s,s);g.lineJoin='round';g.strokeStyle=INK;
  g.globalCompositeOperation='lighter';const bg=g.createRadialGradient(0,3,0,0,3,9);bg.addColorStop(0,o.glow||'rgba(120,255,200,.5)');bg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=bg;g.fillRect(-9,-6,18,18);g.globalCompositeOperation='source-over';
  g.beginPath();g.ellipse(0,-1.6,5.2,4.8,0,Math.PI,0);g.closePath();const dg=g.createLinearGradient(-4,-6,3,0);dg.addColorStop(0,'#eaffff');dg.addColorStop(.5,'#7fd6ee');dg.addColorStop(1,'#2a7fa6');g.fillStyle=dg;g.fill();g.lineWidth=.8;g.stroke();
  if(o.alien){g.beginPath();g.ellipse(0,-3,2.2,2.5,0,0,7);g.fillStyle='#8be05a';g.fill();g.lineWidth=.4;g.stroke();g.fillStyle=INK;g.beginPath();g.ellipse(-.9,-3.2,.7,1,-.4,0,7);g.ellipse(.9,-3.2,.7,1,.4,0,7);g.fill()}
  g.beginPath();g.ellipse(-1.8,-4,1.1,.6,-.5,0,7);g.fillStyle='rgba(255,255,255,.8)';g.fill();
  g.beginPath();g.ellipse(0,0,11.5,4.2,0,0,7);const sg=g.createLinearGradient(0,-4,0,4);sg.addColorStop(0,'#ffffff');sg.addColorStop(.35,col);sg.addColorStop(1,'#3e4652');g.fillStyle=sg;g.fill();g.lineWidth=.9;g.stroke();
  g.beginPath();g.ellipse(0,.9,11.4,2.4,0,0,Math.PI);g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=.5;g.stroke();g.strokeStyle=INK;
  for(let i=0;i<8;i++){const a=t*3+i*Math.PI/4,c=Math.sin(a);if(c<-.2)continue;const lx=Math.cos(a)*9.5,ly=Math.sin(a)*2.4+.7;g.beginPath();g.arc(lx,ly,.95,0,7);g.fillStyle=['#ff4d6d','#ffd23f','#5cff9a','#5cc8ff'][i%4];g.fill();g.lineWidth=.3;g.stroke()}
  if(o.frz>0){g.fillStyle='rgba(160,230,255,.45)';g.beginPath();g.ellipse(0,-1,12,6,0,0,7);g.fill()}
  if(o.flash>0&&s<2){g.globalCompositeOperation='lighter';g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.ellipse(0,-1,12,6,0,0,7);g.fill();g.globalCompositeOperation='source-over'}
  g.restore()}
function drawSpinner(g,x,y,s,t,o={}){g.save();g.translate(x,y);g.scale(s,s);g.rotate(t*4);g.lineJoin='round';g.strokeStyle=INK;g.beginPath();for(let k=0;k<12;k++){const a=k*Math.PI/6,r=k%2?5:10;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();const sg=g.createRadialGradient(-3,-3,1,0,0,10);sg.addColorStop(0,'#f2d9ff');sg.addColorStop(.5,'#9b5de5');sg.addColorStop(1,'#4a1f80');g.fillStyle=sg;g.fill();g.lineWidth=.9;g.stroke();
  g.rotate(-t*8);g.beginPath();g.arc(0,0,4,0,7);g.fillStyle='#2b2238';g.fill();g.stroke();g.beginPath();g.arc(0,0,2.4,0,7);g.fillStyle=(t*6|0)%2?'#ff4d6d':'#ffd23f';g.fill();
  if(o.flash>0){g.fillStyle='rgba(255,255,255,.6)';g.beginPath();g.arc(0,0,10,0,7);g.fill()}g.restore()}
function drawMoth(g,x,y,s,t,o={}){const p2=!!o.p2,fl=Math.sin(t*(p2?5:3.4)),wa=1-.14*Math.abs(fl);g.save();g.translate(x,y);g.scale(s,s);g.lineJoin='round';g.lineCap='round';g.strokeStyle=INK;const eye=p2?'255,70,70':'90,230,255',pul=.6+.4*Math.sin(t*6);
  const wing=(d,up)=>{g.save();g.scale(d*wa,1);g.rotate(fl*.05*(up?1:-1));
    if(up){g.beginPath();g.moveTo(5,-12);g.bezierCurveTo(22,-34,55,-46,74,-40);g.lineTo(70,-34);g.lineTo(73,-27);g.lineTo(67,-21);g.bezierCurveTo(66,-2,40,8,8,3);g.closePath()}
    else{g.beginPath();g.moveTo(6,0);g.bezierCurveTo(30,4,56,16,54,30);g.lineTo(48,34);g.lineTo(46,44);g.bezierCurveTo(30,50,12,34,5,14);g.closePath()}
    const wg=g.createLinearGradient(0,up?-44:0,0,up?6:48);wg.addColorStop(0,up?'#eef2f7':'#b9c1cc');wg.addColorStop(.45,up?'#9aa4b4':'#7d8696');wg.addColorStop(1,'#4c5464');g.fillStyle=wg;g.fill();g.lineWidth=2;g.stroke();
    g.save();g.clip();g.strokeStyle='rgba(30,35,50,.45)';g.lineWidth=.8;g.beginPath();if(up){for(const k of[.25,.5,.75]){g.moveTo(6,-8);g.quadraticCurveTo(30+k*20,-30+k*10,66,-40+k*32)}g.moveTo(20,-30);g.lineTo(30,4)}else{for(const k of[.3,.6]){g.moveTo(6,4);g.quadraticCurveTo(26,14+k*10,50,26+k*14)}}g.stroke();
      g.fillStyle='rgba(255,255,255,.5)';const rv=up?[[12,-18],[24,-30],[38,-38],[52,-41],[64,-40]]:[[14,4],[28,9],[42,16]];for(const[a,b]of rv){g.beginPath();g.arc(a,b,1,0,7);g.fill()}
      g.fillStyle='rgba(255,255,255,.18)';g.beginPath();g.moveTo(5,-12);g.bezierCurveTo(22,-34,55,-46,74,-40);g.lineTo(60,-36);g.bezierCurveTo(40,-34,20,-22,8,-8);g.fill();g.restore();
    const ex=up?42:30,ey=up?-17:24,er=up?10:6;g.beginPath();g.arc(ex,ey,er,0,7);g.fillStyle='#2b2f3a';g.fill();g.lineWidth=1.4;g.stroke();g.beginPath();g.arc(ex,ey,er*.72,0,7);g.fillStyle='#d9a521';g.fill();
    g.globalCompositeOperation='lighter';const eg=g.createRadialGradient(ex,ey,0,ex,ey,er*1.6);eg.addColorStop(0,`rgba(${eye},${.9*pul})`);eg.addColorStop(.5,`rgba(${eye},${.5*pul})`);eg.addColorStop(1,`rgba(${eye},0)`);g.fillStyle=eg;g.beginPath();g.arc(ex,ey,er*1.6,0,7);g.fill();g.globalCompositeOperation='source-over';
    g.beginPath();g.arc(ex,ey,er*.42,0,7);g.fillStyle=`rgb(${eye})`;g.fill();g.beginPath();g.arc(ex-er*.15,ey-er*.15,er*.16,0,7);g.fillStyle='#fff';g.fill();g.restore()};
  for(const d of[-1,1])wing(d,false);for(const d of[-1,1])wing(d,true);
  for(let i=5;i>=0;i--){const yy=6+i*6.5,rx=9-i*1.1;g.beginPath();g.ellipse(0,yy,rx,4.4,0,0,7);g.fillStyle=i%2?'#c9a23a':'#8a93a3';g.fill();g.lineWidth=1.3;g.stroke()}
  g.beginPath();g.arc(0,-4,11,0,7);const tg=g.createRadialGradient(-4,-8,1,0,-4,12);tg.addColorStop(0,'#f2f4f7');tg.addColorStop(.6,'#8a93a3');tg.addColorStop(1,'#4c5464');g.fillStyle=tg;g.fill();g.lineWidth=1.6;g.stroke();
  g.strokeStyle='rgba(30,35,50,.5)';g.lineWidth=.8;for(let a=0;a<6;a++){g.beginPath();g.moveTo(Math.cos(a)*4,-4+Math.sin(a)*4);g.lineTo(Math.cos(a)*10,-4+Math.sin(a)*10);g.stroke()}g.strokeStyle=INK;
  for(const d of[-1,1]){g.beginPath();g.moveTo(d*3,-20);g.quadraticCurveTo(d*14,-34,d*24,-44+fl*2);g.lineWidth=1.5;g.stroke();g.lineWidth=.7;for(let k=1;k<7;k++){const tt=k/7,ax=d*(3+21*tt),ay=-20-24*tt+(tt>.5?0:0);g.beginPath();g.moveTo(ax,ay);g.lineTo(ax+d*4,ay-1);g.moveTo(ax,ay);g.lineTo(ax-d*1,ay-4);g.stroke()}}
  g.beginPath();g.arc(0,-18,7.5,0,7);g.fillStyle='#6a7282';g.fill();g.lineWidth=1.4;g.stroke();
  for(const d of[-1,1]){g.beginPath();g.ellipse(d*4,-19,3.4,4.2,d*.4,0,7);g.fillStyle=`rgb(${p2?'220,40,40':'40,160,200'})`;g.fill();g.lineWidth=1;g.stroke();g.globalCompositeOperation='lighter';g.fillStyle=`rgba(${eye},${.5*pul})`;g.beginPath();g.arc(d*4,-19,5,0,7);g.fill();g.globalCompositeOperation='source-over';g.fillStyle='rgba(255,255,255,.8)';g.beginPath();g.arc(d*3,-20.4,1,0,7);g.fill()}
  g.beginPath();g.moveTo(-2.5,-12);g.lineTo(-1,-9);g.moveTo(2.5,-12);g.lineTo(1,-9);g.lineWidth=1.2;g.stroke();
  
  g.restore()}

/* ====================== 精靈圖預先繪製 ====================== */
const SPR={};
function orb(col,r){const q=4,c=mk(r*6*q,r*6*q),g=c.getContext('2d');g.scale(q,q);const C=r*3;const gl=g.createRadialGradient(C,C,0,C,C,C);gl.addColorStop(0,col);gl.addColorStop(.35,col.replace(/[\d.]+\)$/,'.45)'));gl.addColorStop(1,col.replace(/[\d.]+\)$/,'0)'));g.fillStyle=gl;g.fillRect(0,0,C*2,C*2);
  g.beginPath();g.arc(C,C,r,0,7);g.fillStyle=col.replace(/[\d.]+\)$/,'1)');g.fill();g.lineWidth=r*.28;g.strokeStyle=INK;g.stroke();g.beginPath();g.arc(C,C,r*.5,0,7);g.fillStyle='#fff';g.fill();return c}
function genSprites(){SPR.eb=orb('rgba(255,60,160,1)',2.6);SPR.eb2=orb('rgba(170,90,255,1)',3.2);SPR.eb3=orb('rgba(255,140,30,1)',2.4);
  {const q=4,c=mk(12*q,26*q),g=c.getContext('2d');g.scale(q,q);g.globalCompositeOperation='lighter';const gl=g.createRadialGradient(6,9,0,6,12,12);gl.addColorStop(0,'rgba(255,170,60,.7)');gl.addColorStop(1,'rgba(255,60,0,0)');g.fillStyle=gl;g.fillRect(0,0,12,26);
    const fg=g.createLinearGradient(0,2,0,24);fg.addColorStop(0,'#fffbe0');fg.addColorStop(.3,'#ffd23f');fg.addColorStop(.7,'#ff6a1a');fg.addColorStop(1,'rgba(220,30,10,0)');g.fillStyle=fg;g.beginPath();g.moveTo(6,2);g.bezierCurveTo(10,6,9.5,12,6,24);g.bezierCurveTo(2.5,12,2,6,6,2);g.fill();g.fillStyle='#fff';g.beginPath();g.ellipse(6,6.5,1.5,3,0,0,7);g.fill();SPR.fire=c}
  {const q=4,c=mk(10*q,16*q),g=c.getContext('2d');g.scale(q,q);g.globalCompositeOperation='lighter';const gl=g.createRadialGradient(5,8,0,5,8,8);gl.addColorStop(0,'rgba(120,220,255,.6)');gl.addColorStop(1,'rgba(60,160,255,0)');g.fillStyle=gl;g.fillRect(0,0,10,16);g.globalCompositeOperation='source-over';
    g.beginPath();g.moveTo(5,1);g.lineTo(8,8);g.lineTo(5,15);g.lineTo(2,8);g.closePath();const ig=g.createLinearGradient(2,0,8,0);ig.addColorStop(0,'#e8fbff');ig.addColorStop(.5,'#8fe0ff');ig.addColorStop(1,'#2f8fd8');g.fillStyle=ig;g.fill();g.lineWidth=.6;g.strokeStyle='#0d3a66';g.stroke();g.beginPath();g.moveTo(5,1);g.lineTo(5,15);g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=.4;g.stroke();SPR.ice=c}
  {const q=4,c=mk(10*q,8*q),g=c.getContext('2d');g.scale(q,q);g.globalCompositeOperation='lighter';const gl=g.createRadialGradient(5,4,0,5,4,5);gl.addColorStop(0,'rgba(255,220,120,.8)');gl.addColorStop(1,'rgba(255,200,80,0)');g.fillStyle=gl;g.fillRect(0,0,10,8);g.globalCompositeOperation='source-over';g.beginPath();g.moveTo(5,1.5);g.lineTo(7,4);g.lineTo(5,6.5);g.lineTo(3,4);g.closePath();g.fillStyle='#ffe68a';g.fill();g.lineWidth=.4;g.strokeStyle='#6a4a10';g.stroke();SPR.scale=c}
  {const q=4,c=mk(10*q,10*q),g=c.getContext('2d');g.scale(q,q);g.translate(5,5);g.globalCompositeOperation='lighter';const gl=g.createRadialGradient(0,0,0,0,0,5);gl.addColorStop(0,'rgba(140,255,120,.6)');gl.addColorStop(1,'rgba(80,220,80,0)');g.fillStyle=gl;g.fillRect(-5,-5,10,10);g.globalCompositeOperation='source-over';
    for(let k=0;k<5;k++){g.save();g.rotate(k*1.2566);g.beginPath();g.ellipse(0,-2.2,1.3,2.3,0,0,7);g.fillStyle=k%2?'#ff8fc8':'#ffc0e0';g.fill();g.lineWidth=.35;g.strokeStyle='#7a1f4a';g.stroke();g.restore()}g.beginPath();g.arc(0,0,1.1,0,7);g.fillStyle='#ffd23f';g.fill();g.lineWidth=.3;g.stroke();
    for(const d of[-1,1]){g.beginPath();g.ellipse(d*3,2.6,1.6,.8,d*.6,0,7);g.fillStyle='#4cd964';g.fill();g.strokeStyle='#1f5a1f';g.stroke()}SPR.leaf=c}
  SPR.sp1=orb('rgba(140,230,60,1)',2.6);SPR.sp2=orb('rgba(255,215,60,1)',3.2);SPR.sp3=orb('rgba(230,110,255,1)',2.4);
  genTerrain();genTerrain2();genClouds()}

/* ====================== 寫實地景(海洋/田野/城市) ====================== */
const TQ=3,TH=600,TER=[];
function grain(g,w,h,a,seed){const r=R(seed);for(let i=0;i<w*h/18;i++){g.fillStyle=r()<.5?`rgba(0,0,0,${a*r()})`:`rgba(255,255,255,${a*r()})`;g.fillRect(r()*w,r()*h,.6+r(),.6+r())}}
function tri(y,m,fn){fn(0);if(y<m)fn(TH);if(y>TH-m)fn(-TH)}
function genTerrain(){
  {const c=mk(W*TQ,TH*TQ),g=c.getContext('2d');g.scale(TQ,TQ);const r=R(11);const gr=g.createLinearGradient(0,0,W,0);gr.addColorStop(0,'#174e86');gr.addColorStop(.5,'#22679f');gr.addColorStop(1,'#174e86');g.fillStyle=gr;g.fillRect(0,0,W,TH);
    for(let i=0;i<46;i++){const x=r()*W,y=r()*TH,rad=20+r()*60,col=r()<.55?'rgba(6,30,70,.35)':'rgba(70,160,210,.22)';tri(y,rad,o=>{const rg=g.createRadialGradient(x,y+o,0,x,y+o,rad);rg.addColorStop(0,col);rg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=rg;g.fillRect(x-rad,y+o-rad,rad*2,rad*2)})}
    const isl=(cx,cy,rad,seed)=>{const q=R(seed),pts=[];for(let i=0;i<18;i++){const a=i/18*6.283;pts.push([cx+Math.cos(a)*rad*(.75+q()*.4),cy+Math.sin(a)*rad*(.75+q()*.4)])}const path=(k)=>{g.beginPath();pts.forEach(([x,y],i)=>{const X=cx+(x-cx)*k,Y=cy+(y-cy)*k;i?g.lineTo(X,Y):g.moveTo(X,Y)});g.closePath()};
      path(1.5);g.fillStyle='rgba(90,200,220,.45)';g.fill();path(1.22);g.fillStyle='rgba(255,255,255,.55)';g.fill();path(1.12);g.fillStyle='#e6d39a';g.fill();path(.92);const ig=g.createRadialGradient(cx-rad*.3,cy-rad*.3,1,cx,cy,rad);ig.addColorStop(0,'#6fb04a');ig.addColorStop(1,'#3d7f30');g.fillStyle=ig;g.fill();
      for(let i=0;i<rad*1.4;i++){const a=q()*6.283,d=q()*rad*.75,x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d,tr=1.5+q()*2;g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.arc(x+1,y+1,tr,0,7);g.fill();g.fillStyle=q()<.5?'#2f6b2a':'#3f8a34';g.beginPath();g.arc(x,y,tr,0,7);g.fill();g.fillStyle='rgba(200,255,150,.3)';g.beginPath();g.arc(x-tr*.3,y-tr*.3,tr*.45,0,7);g.fill()}};
    isl(42,170,24,3);isl(150,430,16,8);isl(120,90,8,5);
    g.lineCap='round';for(let i=0;i<520;i++){const x=r()*W,y=r()*TH,l=2+r()*6,w=.35+r()*.5,a=.2+r()*.5;g.lineWidth=w;g.strokeStyle=`rgba(255,255,255,${a})`;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+l/2,y-1,x+l,y);g.stroke()}
    grain(g,W,TH,.08,4);TER.push(c)}
  {const c=mk(W*TQ,TH*TQ),g=c.getContext('2d');g.scale(TQ,TQ);const r=R(23);g.fillStyle='#5f8f3f';g.fillRect(0,0,W,TH);const pal=['#7fb04f','#94bd57','#c2b25a','#6b9a3c','#a6c46a','#8c7c4c','#b8a35a','#78a84a'];
    for(let y=0;y<TH;y+=30)for(let x=0;x<W;x+=30){const col=pal[r()*pal.length|0],jx=r()*3,jy=r()*3,w=30-jx-r()*3,h=30-jy-r()*3;g.fillStyle=col;g.fillRect(x+jx,y+jy,w,h);g.save();g.beginPath();g.rect(x+jx,y+jy,w,h);g.clip();g.strokeStyle='rgba(0,0,0,.12)';g.lineWidth=.6;const ang=r()<.5;for(let k=-30;k<60;k+=2.4){g.beginPath();if(ang){g.moveTo(x+k,y);g.lineTo(x+k+(r()<.5?0:10),y+30)}else{g.moveTo(x,y+k);g.lineTo(x+30,y+k)}g.stroke()}g.restore();g.strokeStyle='rgba(40,70,30,.55)';g.lineWidth=.8;g.strokeRect(x+jx,y+jy,w,h)}
    const rx=y=>W*.48+Math.sin(y/TH*6.283)*48+Math.sin(y/TH*12.566+1)*14;const river=(lw,col)=>{g.beginPath();for(let y=-10;y<=TH+10;y+=5){const x=rx(y);y===-10?g.moveTo(x,y):g.lineTo(x,y)}g.lineWidth=lw;g.strokeStyle=col;g.stroke()};g.lineJoin='round';g.lineCap='round';
    river(24,'#4f7a3a');river(19,'#cdbb88');river(15,'#2f6f9f');river(9,'#3c86b8');river(2,'rgba(255,255,255,.25)');
    const road=(x1,y1,x2,y2,w)=>{g.lineCap='butt';g.lineWidth=w+2;g.strokeStyle='#3a3a36';g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();g.lineWidth=w;g.strokeStyle='#6a6a66';g.stroke();g.setLineDash([4,4]);g.lineWidth=.6;g.strokeStyle='#f2e6b0';g.stroke();g.setLineDash([])};
    road(W*.86,0,W*.86,TH,7);for(const yy of[150,450]){road(0,yy,W,yy,6);const bx=rx(yy);g.fillStyle='#8a857c';g.fillRect(bx-13,yy-5,26,10);g.strokeStyle=INK;g.lineWidth=.6;g.strokeRect(bx-13,yy-5,26,10);g.fillStyle='#6a6a66';g.fillRect(bx-13,yy-3,26,6)}
    for(let i=0;i<10;i++){const cx=r()*W,cy=r()*TH,n=30+r()*30,sp=12+r()*14,trees=[];for(let k=0;k<n;k++){const a=r()*6.283,d=Math.sqrt(r())*sp;trees.push([cx+Math.cos(a)*d,cy+Math.sin(a)*d*1.3,2+r()*2.6,r()])}
      tri(cy,sp*1.4+6,o=>{for(const[x,y,tr,v]of trees){g.fillStyle='rgba(0,20,0,.35)';g.beginPath();g.arc(x+1.4,y+o+1.6,tr,0,7);g.fill()}for(const[x,y,tr,v]of trees){g.fillStyle=v<.5?'#2c6326':'#3b7d30';g.beginPath();g.arc(x,y+o,tr,0,7);g.fill();g.fillStyle='rgba(190,240,140,.28)';g.beginPath();g.arc(x-tr*.35,y+o-tr*.35,tr*.5,0,7);g.fill()}})}
    for(let i=0;i<26;i++){const yy=r()<.5?150:450,x=r()*W,y=yy+(r()<.5?-11:6)+(r()-.5)*8,w=5+r()*4,h=4+r()*3;if(Math.abs(x-rx(y))<16)continue;g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x+1.2,y+1.2,w,h);g.fillStyle=r()<.6?'#b8452f':'#5a6b8a';g.fillRect(x,y,w,h);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(x,y,w,h/2);g.strokeStyle='rgba(0,0,0,.5)';g.lineWidth=.4;g.strokeRect(x,y,w,h)}
    grain(g,W,TH,.09,7);TER.push(c)}
  {const c=mk(W*TQ,TH*TQ),g=c.getContext('2d');g.scale(TQ,TQ);const r=R(41);g.fillStyle='#3b3e44';g.fillRect(0,0,W,TH);const BW=60,BH=75,RW=9;
    for(let by=0;by<TH;by+=BH)for(let bx=0;bx<W;bx+=BW){const x0=bx+RW/2,y0=by+RW/2,w=BW-RW,h=BH-RW;g.fillStyle='#a3a7ad';g.fillRect(x0,y0,w,h);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x0,y0+h-1,w,1);
      if(r()<.16){g.fillStyle='#5f9a44';g.fillRect(x0+2,y0+2,w-4,h-4);g.fillStyle='#4a8ab8';g.beginPath();g.ellipse(x0+w*.6,y0+h*.55,w*.18,h*.12,.3,0,7);g.fill();for(let k=0;k<18;k++){const x=x0+4+r()*(w-8),y=y0+4+r()*(h-8),tr=1.6+r()*1.8;g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.arc(x+1,y+1,tr,0,7);g.fill();g.fillStyle='#2f6b2a';g.beginPath();g.arc(x,y,tr,0,7);g.fill();g.fillStyle='rgba(200,255,150,.3)';g.beginPath();g.arc(x-.5,y-.5,tr*.45,0,7);g.fill()}continue}
      const split=r()<.5,parts=[];if(split){const k=.35+r()*.3;parts.push([x0+2,y0+2,w-4,h*k-3],[x0+2,y0+h*k+1,w-4,h*(1-k)-3])}else{const k=.4+r()*.2;parts.push([x0+2,y0+2,w*k-3,h-4],[x0+w*k+1,y0+2,w*(1-k)-3,h-4])}
      for(const[x,y,bw,bh]of parts){const ht=1+r()*5;g.fillStyle='rgba(0,0,0,.42)';g.beginPath();g.moveTo(x+bw,y);g.lineTo(x+bw+ht*1.4,y+ht*1.8);g.lineTo(x+bw+ht*1.4,y+bh+ht*1.8);g.lineTo(x+ht*1.4,y+bh+ht*1.8);g.lineTo(x,y+bh);g.lineTo(x+bw,y+bh);g.closePath();g.fill();
        const glass=r()<.25,roof=glass?null:['#c9c3b8','#9aa0a8','#b8a78a','#7d8590','#d6d0c4','#8f7a66'][r()*6|0];if(glass){const gg=g.createLinearGradient(x,y,x+bw,y+bh);gg.addColorStop(0,'#9fd0f0');gg.addColorStop(.5,'#3f7fb0');gg.addColorStop(1,'#20456a');g.fillStyle=gg}else g.fillStyle=roof;g.fillRect(x,y,bw,bh);
        g.strokeStyle='rgba(0,0,0,.55)';g.lineWidth=.6;g.strokeRect(x,y,bw,bh);g.strokeStyle='rgba(255,255,255,.45)';g.beginPath();g.moveTo(x+.5,y+bh-.5);g.lineTo(x+.5,y+.5);g.lineTo(x+bw-.5,y+.5);g.stroke();
        if(glass){g.strokeStyle='rgba(255,255,255,.18)';for(let k=2;k<bw;k+=3){g.beginPath();g.moveTo(x+k,y);g.lineTo(x+k,y+bh);g.stroke()}g.fillStyle='rgba(255,255,255,.25)';g.beginPath();g.moveTo(x,y+bh*.6);g.lineTo(x+bw*.5,y);g.lineTo(x+bw*.7,y);g.lineTo(x,y+bh*.9);g.fill()}
        else{g.strokeStyle='rgba(0,0,0,.2)';g.strokeRect(x+1.5,y+1.5,bw-3,bh-3);const n=r()*4|0;for(let k=0;k<n;k++){const ax=x+3+r()*(bw-8),ay=y+3+r()*(bh-8);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(ax+.8,ay+.8,4,3);g.fillStyle='#d8dbe0';g.fillRect(ax,ay,4,3);g.strokeStyle='rgba(0,0,0,.4)';g.strokeRect(ax,ay,4,3)}
          if(r()<.2&&bw>14&&bh>14){const hx=x+bw/2,hy=y+bh/2;g.beginPath();g.arc(hx,hy,5,0,7);g.fillStyle='#4a4e56';g.fill();g.strokeStyle='#f2d24a';g.lineWidth=.6;g.stroke();g.fillStyle='#fff';g.font='bold 6px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('H',hx,hy+.3)}
          else if(r()<.3){const tx=x+bw-5,ty=y+5;g.beginPath();g.arc(tx+.8,ty+.8,2.6,0,7);g.fillStyle='rgba(0,0,0,.3)';g.fill();g.beginPath();g.arc(tx,ty,2.6,0,7);g.fillStyle='#8a6a4a';g.fill();g.strokeStyle=INK;g.lineWidth=.4;g.stroke()}}}}
    g.setLineDash([3,3]);g.strokeStyle='#e8e2c0';g.lineWidth=.5;for(let x=0;x<=W;x+=BW){g.beginPath();g.moveTo(x,0);g.lineTo(x,TH);g.stroke()}for(let y=0;y<TH;y+=BH){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}g.setLineDash([]);
    g.fillStyle='rgba(255,255,255,.7)';for(let x=0;x<=W;x+=BW)for(let y=0;y<TH;y+=BH){for(let k=-3;k<=3;k+=1.5){g.fillRect(x+k-.4,y-7,.8,3);g.fillRect(x+k-.4,y+4,.8,3)}}
    const car=['#e5333b','#ffd23f','#2f7fe0','#fff','#222','#7ccf4f'];for(let i=0;i<60;i++){const vert=r()<.5,col=car[r()*car.length|0];let x,y;if(vert){x=Math.round(r()*3)*BW+(r()<.5?-2:2);y=r()*TH;g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x-.6,y+.6,2.2,4);g.fillStyle=col;g.fillRect(x-1.1,y,2.2,4)}else{y=Math.round(r()*8)*BH+(r()<.5?-2:2);x=r()*W;g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x+.6,y-.4,4,2.2);g.fillStyle=col;g.fillRect(x,y-1.1,4,2.2)}}
    grain(g,W,TH,.08,9);TER.push(c)}}
const CL=[];
function genClouds(){for(let k=0;k<4;k++){const r=R(100+k*17),cw=60+r()*40,chh=30+r()*20,M=24,w=cw+M*2,h=chh+M*2,q=2,c=mk(w*q,h*q),g=c.getContext('2d');g.scale(q,q);
  for(let i=0;i<30;i++){const x=M+r()*cw,y=M+chh*.25+r()*chh*.6,rad=7+r()*(14-Math.abs(x-w/2)/cw*10);const rg=g.createRadialGradient(x,y,0,x,y,rad);rg.addColorStop(0,'rgba(255,255,255,1)');rg.addColorStop(.55,'rgba(255,255,255,.8)');rg.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=rg;g.beginPath();g.arc(x,y,rad,0,7);g.fill()}
  g.globalCompositeOperation='source-atop';const sg=g.createLinearGradient(0,M,w*.3,h-M*.6);sg.addColorStop(0,'rgba(255,255,255,0)');sg.addColorStop(.55,'rgba(200,214,232,.4)');sg.addColorStop(1,'rgba(120,140,175,.75)');g.fillStyle=sg;g.fillRect(0,0,w,h);
  const s=mk(w*q,h*q),sx=s.getContext('2d');sx.drawImage(c,0,0);sx.globalCompositeOperation='source-in';sx.fillStyle='#06121e';sx.fillRect(0,0,s.width,s.height);CL.push({c,s,w,h})}}

/* ====================== LOGO ====================== */
function burst(g,cx,cy,rx,ry,n,j,seed,rot){const r=R(seed);g.beginPath();for(let i=0;i<n*2;i++){const a=rot+i*Math.PI/n,k=i%2?1-j*(.7+r()*.5):1+r()*.08;const x=cx+Math.cos(a)*rx*k,y=cy+Math.sin(a)*ry*k;i?g.lineTo(x,y):g.moveTo(x,y)}g.closePath()}
let HTc=null;const ht=g=>{if(!HTc){HTc=mk(10,10);const x=HTc.getContext('2d');x.fillStyle='rgba(0,0,0,.25)';x.beginPath();x.arc(5,5,2.2,0,7);x.fill()}return g.createPattern(HTc,'repeat')};
function word(g,str,x,y,size,o){const{fill,ext,i0=0,t=0}=o;g.font=`900 ${size}px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';const ws=[...str].map(c=>g.measureText(c).width*.94);let px=x-ws.reduce((a,b)=>a+b,0)/2;
  [...str].forEach((c,i)=>{const w=ws[i],k=i0+i,cx=px+w/2;px+=w;const bob=Math.sin(t*3.2-k*.7)*size*.035,rot=(k%2?1:-1)*.06+Math.sin(t*2-k)*.015;g.save();g.translate(cx,y+bob);g.rotate(rot);
    const d=Math.ceil(size*.075);for(let s=d;s>0;s--){g.fillStyle=s>d*.8?INK:ext;if(s===d){g.lineWidth=size*.16;g.strokeStyle=INK;g.strokeText(c,s*.7,s)}g.fillText(c,s*.7,s)}
    g.lineWidth=size*.17;g.strokeStyle=INK;g.strokeText(c,0,0);g.lineWidth=size*.06;g.strokeStyle='#fff';g.strokeText(c,0,0);const gr=g.createLinearGradient(0,-size*.45,0,size*.45);fill.forEach(([p,col])=>gr.addColorStop(p,col));g.fillStyle=gr;g.fillText(c,0,0);g.restore()})}
function bolt(g,x1,y1,x2,y2,seed,w){const r=R(seed),n=8;g.beginPath();g.moveTo(x1,y1);for(let i=1;i<n;i++){const k=i/n,nx=-(y2-y1),ny=x2-x1,l=Math.hypot(nx,ny)||1,o=(r()-.5)*w;g.lineTo(x1+(x2-x1)*k+nx/l*o,y1+(y2-y1)*k+ny/l*o)}g.lineTo(x2,y2)}
function drawLogo(c,t){const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);const S=c.width/1000;g.scale(S,S);g.lineJoin='round';const cx=500,by=430,pul=1+Math.sin(t*4)*.012;
  g.save();g.translate(cx,by);g.scale(1,.62);const sl=g.createRadialGradient(0,0,220,0,0,520);sl.addColorStop(0,'rgba(200,235,255,.35)');sl.addColorStop(1,'rgba(200,235,255,0)');g.fillStyle=sl;g.beginPath();for(let i=0;i<40;i++){const a=i/40*6.283+t*.06;g.moveTo(Math.cos(a)*220,Math.sin(a)*220);g.lineTo(Math.cos(a-.04)*560,Math.sin(a-.04)*560);g.lineTo(Math.cos(a+.04)*560,Math.sin(a+.04)*560)}g.fill();g.restore();
  g.save();g.translate(cx,by);g.scale(pul,pul);g.translate(-cx,-by);burst(g,cx+12,by+14,470,200,15,.22,9,.15);g.fillStyle=INK;g.fill();burst(g,cx,by,470,200,15,.22,9,.15);g.fillStyle='#2f7fe0';g.fill();g.save();g.clip();g.fillStyle=ht(g);g.fillRect(0,0,1000,700);g.restore();g.lineWidth=11;g.strokeStyle=INK;g.stroke();
  burst(g,cx,by+4,395,155,13,.15,4,.3);g.fillStyle='#9b5de5';g.fill();g.lineWidth=6;g.stroke();burst(g,cx,by+8,335,120,12,.1,13,0);g.fillStyle='#ffd23f';g.fill();g.restore();
  g.save();g.globalCompositeOperation='lighter';for(let i=0;i<3;i++){const a=(t*1.7+i*.9)%2.7;if(a>.35)continue;g.lineWidth=8;g.strokeStyle='rgba(255,240,120,.5)';bolt(g,[120,880,160][i],[60,90,520][i],[300,700,330][i],[250,260,380][i],(t*20|0)+i,60);g.stroke();g.lineWidth=3;g.strokeStyle='#fff';g.stroke()}g.restore();
  const jy=190+Math.sin(t*2.4)*8;g.save();g.translate(cx,jy);g.rotate(.5);g.fillStyle='rgba(255,255,255,.55)';for(let i=0;i<6;i++){g.fillRect(-60+i*24-6,150+((t*600+i*90)%140),5,60)}g.restore();
  drawJet(g,cx,jy,8.6,t,0,{rot:.5});
  g.save();g.translate(cx,338);g.rotate(-.04);for(const d of[-1,1]){g.beginPath();g.moveTo(d*120,-24);g.lineTo(d*185,-28);g.lineTo(d*165,4);g.lineTo(d*190,36);g.lineTo(d*120,32);g.closePath();g.fillStyle='#5e2aa0';g.fill();g.lineWidth=7;g.strokeStyle=INK;g.stroke()}
  g.beginPath();g.moveTo(-135,-36);g.quadraticCurveTo(0,-46,135,-36);g.lineTo(135,26);g.quadraticCurveTo(0,16,-135,26);g.closePath();g.fillStyle='#9b5de5';g.fill();g.fillStyle='rgba(255,255,255,.3)';g.fillRect(-131,-32,262,9);g.lineWidth=8;g.strokeStyle=INK;g.stroke();
  g.font=`900 70px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.letterSpacing='18px';g.fillStyle=INK;g.fillText('小波',13,0);g.lineWidth=13;g.strokeStyle=INK;g.strokeText('小波',9,-5);g.fillStyle='#fff';g.fillText('小波',9,-5);g.letterSpacing='0px';g.restore();
  word(g,'雷電',290,490,165,{t,i0:0,ext:'#7a2a05',fill:[[0,'#fffbd0'],[.42,'#ffd23f'],[.43,'#ffa21a'],[1,'#ff6a10']]});
  word(g,'忍者龜',665,490,165,{t,i0:2,ext:'#0b2a5a',fill:[[0,'#e6f4ff'],[.42,'#7cc6ff'],[.43,'#3f95f0'],[1,'#1f5fc0']]});
  for(let i=0;i<5;i++){const a=(t*1.4+i*1.3)%3;if(a>1)continue;const s=Math.sin(a*Math.PI)*22,[x,y]=[[120,330],[880,350],[180,610],[840,600],[640,130]][i];g.save();g.translate(x,y);g.rotate(t);g.beginPath();for(let k=0;k<8;k++){const rr=k%2?s*.25:s;g.lineTo(Math.cos(k*Math.PI/4)*rr,Math.sin(k*Math.PI/4)*rr)}g.closePath();g.fillStyle='#fff';g.fill();g.lineWidth=3;g.strokeStyle=INK;g.stroke();g.restore()}}

/* ====================== 第二關:蘑菇小兵、食人花魔王 ====================== */
function drawShroom(g,x,y,s,t,o={}){const cap=o.cap||'#c0503a',kind=o.kind||'s';g.save();g.translate(x,y);g.scale(s,s);g.lineJoin='round';g.lineCap='round';g.strokeStyle=INK;const bob=Math.sin(t*6)*.6;
  if(kind!=='puff'){const fl=Math.sin(t*22)*.5;for(const d of[-1,1]){g.save();g.translate(d*4,2);g.rotate(d*(.5+fl));g.beginPath();g.ellipse(d*3.4,0,3.6,1.6,0,0,7);g.fillStyle='#8be05a';g.fill();g.lineWidth=.5;g.stroke();g.beginPath();g.moveTo(0,0);g.lineTo(d*6,0);g.lineWidth=.3;g.stroke();g.restore()}
    g.beginPath();g.roundRect(-3.6,-1+bob,7.2,8,2.6);const sg=g.createLinearGradient(-3,0,3,0);sg.addColorStop(0,'#fff6e0');sg.addColorStop(1,'#d9c39a');g.fillStyle=sg;g.fill();g.lineWidth=.7;g.stroke();
    g.fillStyle=INK;for(const d of[-1,1]){g.beginPath();g.ellipse(d*1.4,2.4+bob,.7,1,0,0,7);g.fill();g.beginPath();g.moveTo(d*2.4,1+bob);g.lineTo(d*.5,1.8+bob);g.lineWidth=.5;g.stroke()}g.fillStyle='#fff';g.beginPath();g.arc(-1.2,2.1+bob,.25,0,7);g.arc(1.6,2.1+bob,.25,0,7);g.fill();
    g.beginPath();g.moveTo(-1.6,4.8+bob);g.lineTo(1.6,4.8+bob);g.lineTo(0,5.8+bob);g.closePath();g.fillStyle='#7a1f2c';g.fill();
    const cw=kind==='big'?11:kind==='king'?13:8.5;g.beginPath();g.moveTo(-cw,-.5+bob);g.bezierCurveTo(-cw,-cw*1.05+bob,cw,-cw*1.05+bob,cw,-.5+bob);g.quadraticCurveTo(0,1.6+bob,-cw,-.5+bob);g.closePath();const cg=g.createRadialGradient(-cw*.35,-cw*.7+bob,1,0,-cw*.3+bob,cw*1.2);cg.addColorStop(0,'#fff');cg.addColorStop(.25,cap);cg.addColorStop(1,o.dark||'#4a1414');g.fillStyle=cg;g.fill();g.lineWidth=.9;g.stroke();
    g.save();g.clip();const R0=R(o.seed||3);g.globalCompositeOperation=o.glow?'lighter':'source-over';for(let i=0;i<6;i++){const sx=(R0()-.5)*cw*1.6,sy=-cw*.2-R0()*cw*.6+bob,sr=.8+R0()*1.4;g.beginPath();g.arc(sx,sy,sr,0,7);g.fillStyle=o.glow||'rgba(255,245,220,.9)';g.fill()}g.restore();
    g.beginPath();g.ellipse(-cw*.4,-cw*.62+bob,cw*.22,cw*.1,-.5,0,7);g.fillStyle='rgba(255,255,255,.55)';g.fill();
    if(kind==='king'){g.save();g.translate(0,-cw*.95+bob);g.beginPath();g.moveTo(-5,0);g.lineTo(-5,-4);g.lineTo(-2.5,-1.8);g.lineTo(0,-5);g.lineTo(2.5,-1.8);g.lineTo(5,-4);g.lineTo(5,0);g.closePath();g.fillStyle='#ffd23f';g.fill();g.lineWidth=.7;g.stroke();g.fillStyle='#e5333b';g.beginPath();g.arc(0,-1.2,.9,0,7);g.fill();g.restore()}
    if(o.P){g.font=`900 6px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.lineWidth=1.6;g.strokeText('P',0,-3.5+bob);g.fillStyle='#fff';g.fillText('P',0,-3.5+bob)}}
  else{g.rotate(t*1.5);g.beginPath();for(let k=0;k<20;k++){const a=k*Math.PI/10,r=k%2?7:9;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();const pg=g.createRadialGradient(-2,-2,1,0,0,9);pg.addColorStop(0,'#fff6d0');pg.addColorStop(.6,'#c9b06a');pg.addColorStop(1,'#6a5a2a');g.fillStyle=pg;g.fill();g.lineWidth=.8;g.stroke();
    g.rotate(-t*1.5);g.fillStyle=INK;g.beginPath();g.arc(-2,-1,.9,0,7);g.arc(2,-1,.9,0,7);g.fill();g.beginPath();g.arc(0,2,1.4,0,Math.PI);g.fillStyle='#7a1f2c';g.fill();for(let i=0;i<5;i++){const a=t*3+i*1.25;g.globalAlpha=.5;g.fillStyle='#b8f070';g.beginPath();g.arc(Math.cos(a)*11,Math.sin(a)*11,1,0,7);g.fill();g.globalAlpha=1}}
  if(o.frz>0){g.fillStyle='rgba(160,230,255,.45)';g.beginPath();g.arc(0,-2,10,0,7);g.fill()}if(o.flash>0&&s<2){g.globalCompositeOperation='lighter';g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.arc(0,-2,10,0,7);g.fill();g.globalCompositeOperation='source-over'}
  g.restore()}
function drawPlant(g,x,y,s,t,o={}){const op=o.open||0,p2=!!o.p2,sw=Math.sin(t*1.6);g.save();g.lineJoin='round';g.lineCap='round';g.strokeStyle=INK;
  g.save();g.translate(x,y);g.scale(s,s);
  g.beginPath();g.moveTo(-7,-14);g.bezierCurveTo(-12+sw*4,-60,10+sw*6,-90,-4,-140);g.lineTo(10,-140);g.bezierCurveTo(22+sw*6,-90,2+sw*4,-60,7,-14);g.closePath();const sg=g.createLinearGradient(-10,0,10,0);sg.addColorStop(0,'#2f7a2a');sg.addColorStop(.4,'#6cc04a');sg.addColorStop(1,'#245a20');g.fillStyle=sg;g.fill();g.lineWidth=2;g.stroke();
  for(let i=0;i<5;i++){const yy=-30-i*22,xx=sw*(3+i)*.6+(i%2?8:-8);g.beginPath();g.moveTo(xx,yy);g.lineTo(xx+(i%2?5:-5),yy-3);g.lineTo(xx,yy-5);g.fillStyle='#e8f0c0';g.fill();g.lineWidth=.8;g.stroke()}
  for(const d of[-1,1]){g.save();g.translate(d*8,-22);g.rotate(d*(.35+sw*.06));g.beginPath();g.moveTo(0,0);g.bezierCurveTo(d*14,-18,d*44,-14,d*58,4);g.bezierCurveTo(d*40,8,d*14,10,0,0);g.closePath();const lg=g.createLinearGradient(0,-12,0,10);lg.addColorStop(0,'#8be05a');lg.addColorStop(1,'#2f7a2a');g.fillStyle=lg;g.fill();g.lineWidth=1.8;g.stroke();g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(d*30,-6,d*56,3);g.lineWidth=.9;g.stroke();for(let k=1;k<6;k++){const xx=d*k*9;g.beginPath();g.moveTo(xx,-k*.6);g.lineTo(xx+d*5,-9+k*.8);g.stroke()}g.restore()}
  const pc=p2?['#ff6a5a','#c01a1a','#5a0808']:['#ff7ac8','#c0207a','#5a0838'],np=9;
  for(let i=0;i<np;i++){const a=i*6.283/np+t*.15,pr=30+Math.sin(t*3+i)*1.5;g.save();g.rotate(a);g.beginPath();g.moveTo(-7,8);g.bezierCurveTo(-15,pr*.6,-10,pr+6,0,pr+8);g.bezierCurveTo(10,pr+6,15,pr*.6,7,8);g.closePath();const gg=g.createLinearGradient(0,8,0,pr+8);gg.addColorStop(0,pc[1]);gg.addColorStop(.6,pc[0]);gg.addColorStop(1,pc[2]);g.fillStyle=gg;g.fill();g.lineWidth=1.6;g.stroke();
    g.strokeStyle='rgba(60,0,30,.45)';g.lineWidth=.7;g.beginPath();g.moveTo(0,10);g.lineTo(0,pr+4);g.moveTo(0,pr*.5);g.lineTo(-5,pr*.75);g.moveTo(0,pr*.5);g.lineTo(5,pr*.75);g.stroke();g.strokeStyle=INK;g.fillStyle='rgba(255,240,200,.85)';for(let k=0;k<3;k++){g.beginPath();g.arc((k-1)*3.4,pr*.82,1,0,7);g.fill()}g.restore()}
  for(let i=0;i<16;i++){const a=i*6.283/16-t*.3;g.save();g.rotate(a);g.beginPath();g.moveTo(-2.5,14);g.lineTo(0,22);g.lineTo(2.5,14);g.closePath();g.fillStyle='#ffd23f';g.fill();g.lineWidth=.8;g.stroke();g.restore()}
  g.beginPath();g.arc(0,0,17,0,7);const jg=g.createRadialGradient(-5,-6,2,0,0,18);jg.addColorStop(0,'#b8f07a');jg.addColorStop(1,'#2f7a2a');g.fillStyle=jg;g.fill();g.lineWidth=2;g.stroke();
  const mh=2+12*op;g.beginPath();g.ellipse(0,3,12,mh,0,0,7);const mg=g.createRadialGradient(0,3,1,0,3,12);mg.addColorStop(0,'#2a0408');mg.addColorStop(1,'#a01a2a');g.fillStyle=mg;g.fill();g.lineWidth=1.6;g.stroke();
  g.save();g.beginPath();g.ellipse(0,3,12,mh,0,0,7);g.clip();if(op>.3){g.beginPath();g.ellipse(0,3+mh*.55,6,mh*.4,0,0,7);g.fillStyle='#e0506a';g.fill()}
  g.fillStyle='#fffbe8';for(let i=0;i<7;i++){const tx=-10.5+i*3.5;g.beginPath();g.moveTo(tx-1.6,3-mh);g.lineTo(tx,3-mh+3.5);g.lineTo(tx+1.6,3-mh);g.fill();g.lineWidth=.4;g.stroke();g.beginPath();g.moveTo(tx-1.6+1.7,3+mh);g.lineTo(tx+1.7,3+mh-3.5);g.lineTo(tx+1.6+1.7,3+mh);g.fill();g.stroke()}g.restore();
  if(op>.4){g.fillStyle='rgba(200,255,150,.8)';for(let i=0;i<2;i++){const dy=((t*2+i*.5)%1)*8;g.beginPath();g.ellipse(-6+i*11,3+mh+dy,.9,1.5,0,0,7);g.fill()}}
  for(const d of[-1,1]){const ex=d*7,ey=-9;g.beginPath();g.ellipse(ex,ey,3.6,2.8,0,0,7);g.fillStyle=p2?'#ff3b3b':'#ffe14d';g.fill();g.lineWidth=1;g.stroke();g.beginPath();g.ellipse(ex+d*.3,ey+.3,1,2,0,0,7);g.fillStyle=INK;g.fill();g.beginPath();g.moveTo(ex-d*4,ey-4.6);g.lineTo(ex+d*3.6,ey-2.4);g.lineWidth=1.6;g.stroke()}
  g.beginPath();g.ellipse(-6,-12,4,1.6,-.4,0,7);g.fillStyle='rgba(255,255,255,.4)';g.fill();
  g.restore();g.restore()}
function drawVine(g,v,b,t){const x1=b.x+v.ox,y1=b.y+v.oy,dx=Math.cos(v.a),dy=Math.sin(v.a);
  if(v.st==='tele'){g.setLineDash([3,3]);g.lineWidth=1;g.strokeStyle=`rgba(180,255,90,${.5+.5*Math.sin(t*30)})`;g.beginPath();g.moveTo(x1,y1);g.lineTo(x1+dx*400,y1+dy*400);g.stroke();g.setLineDash([]);return}
  const L=v.len,nx=-dy,ny=dx,pts=[];for(let k=0;k<=L;k+=6){const w=Math.sin(k*.08-t*8)*3*(k/(L+1));pts.push([x1+dx*k+nx*w,y1+dy*k+ny*w])}if(pts.length<2)return;
  const path=()=>{g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))};g.lineCap='round';g.lineJoin='round';path();g.lineWidth=7;g.strokeStyle=INK;g.stroke();path();g.lineWidth=5;g.strokeStyle='#4f9a34';g.stroke();path();g.lineWidth=1.6;g.strokeStyle='#9be15d';g.stroke();
  for(let i=2;i<pts.length;i+=2){const[x,y]=pts[i],sd=i%4?1:-1;g.beginPath();g.moveTo(x+nx*2.4*sd,y+ny*2.4*sd);g.lineTo(x+nx*6*sd+dx*2,y+ny*6*sd+dy*2);g.lineTo(x+nx*2.4*sd+dx*3,y+ny*2.4*sd+dy*3);g.fillStyle='#e8f0c0';g.fill();g.lineWidth=.5;g.strokeStyle=INK;g.stroke()}
  const[tx,ty]=pts[pts.length-1];g.beginPath();g.arc(tx,ty,4.5,0,7);g.fillStyle='#c0207a';g.fill();g.lineWidth=1;g.strokeStyle=INK;g.stroke();g.fillStyle='#ffd23f';g.beginPath();g.arc(tx,ty,1.8,0,7);g.fill()}
function startPlant(){const hp=1300*D().bh*(1+loopN*.25);const b={k:'plant',boss:1,x:W/2,y:-80,hp,max:hp,r:26,t:0,mode:'enter',st:3,ci:0,flash:0,frz:0,score:40000,open:0,vines:[]};G.en.push(b);G.boss=b;banner('第二關魔王 食人花!',2.5)}
function plantAI(b,dt){b.t+=dt;const p2=b.hp<b.max/2;b.p2=p2;const sp=p2?1.4:1,P=pl();let tOpen=0;
  if(b.mode==='enter'){b.y+=(70-b.y)*Math.min(1,dt*1.2);if(b.t>3){b.mode='idle';b.st=1}return}
  if(b.mode!=='bite'){b.x+=(W/2+Math.sin(b.t*.5)*30-b.x)*Math.min(1,dt*1.5);b.y+=(70+Math.sin(b.t*1.2)*4-b.y)*Math.min(1,dt*2)}
  b.st-=dt*sp;
  if(b.mode==='idle'){if(b.st<=0){b.mode=['seeds','vine','spores','bite','minions'][b.ci++%5];b.at=0;b.cnt=0;b.st={seeds:2.6,vine:2.6,spores:1.6,bite:2.2,minions:1}[b.mode];
      if(b.mode==='vine'){b.vines=[-1,1].concat(p2?[0]:[]).map(d=>{const ox=d*26,oy=-14;return{ox,oy,a:Math.atan2(P.y-(b.y+oy),P.x-(b.x+ox))+d*.08,len:0,st:'tele',tt:0}});sfx(300,.6,'triangle',.05,120)}
      if(b.mode==='bite'){b.bx=P.x;b.by=Math.min(H*.62,P.y-14);sfx(180,.5,'sawtooth',.05,90)}}}
  else if(b.mode==='seeds'){tOpen=1;b.at-=dt;if(b.at<=0){b.at=.24/sp/D().dn;const n=p2?7:5,a0=aimA(b.x,b.y+6)+Math.sin(b.t*3)*.3;for(let i=0;i<n;i++)eshot(b.x,b.y+8,a0+(i-(n-1)/2)*.2,85,'eb');sfx(500,.05,'square',.02,300)}if(b.st<=0){b.mode='idle';b.st=1}}
  else if(b.mode==='vine'){for(const v of b.vines){v.tt+=dt*sp;if(v.st==='tele'&&v.tt>.9){v.st='hit';v.tt=0;noise(.3,.2,700)}else if(v.st==='hit'){v.len=Math.min(420,v.len+dt*1600);if(v.tt>.9)v.st='back'}else if(v.st==='back'){v.len=Math.max(0,v.len-dt*900)}
      if(v.st==='hit'&&P.inv<=0&&G.state==='play'){const x1=b.x+v.ox,y1=b.y+v.oy,dx=Math.cos(v.a),dy=Math.sin(v.a),u=Math.max(0,Math.min(v.len,(P.x-x1)*dx+(P.y-y1)*dy));if((P.x-x1-dx*u)**2+(P.y-y1-dy*u)**2<25)hurt()}}
    if(b.st<=0){b.mode='idle';b.st=.8;b.vines=[]}}
  else if(b.mode==='spores'){tOpen=.6;b.at-=dt;if(b.at<=0&&b.cnt<(p2?5:3)){b.at=.3;b.cnt++;G.eb.push({k:'pod',x:b.x,y:b.y+6,vx:(Math.random()-.5)*90,vy:(40+Math.random()*20)*D().bs,r:4.5,t:0})}if(b.st<=0){b.mode='idle';b.st=.9}}
  else if(b.mode==='bite'){const el=2.2-b.st;tOpen=1;if(el<.6){b.x+=(Math.random()-.5)*2}else if(el<1){b.x+=(b.bx-b.x)*Math.min(1,dt*10);b.y+=(b.by-b.y)*Math.min(1,dt*10);if(!b.chomp&&el>.85){b.chomp=1;G.shake=.3;noise(.25,.3,250)}tOpen=el<.85?1:0}else{tOpen=0}if(b.st<=0){b.mode='idle';b.st=1;b.chomp=0}}
  else if(b.mode==='minions'){if(b.cnt<(p2?5:3)){b.at-=dt;if(b.at<=0){b.at=.25;b.cnt++;const d=b.cnt%2?-1:1;en({k:'mini',x:b.x+d*34,y:b.y+10,hp:4,r:7,score:200,vx:d*50,vy:20,mv:(e,dt)=>{const a=aimA(e.x,e.y),s=e.t<.6?0:55;e.vx+=(Math.cos(a)*s-e.vx)*dt*1.2;e.vy+=(Math.sin(a)*s-e.vy)*dt*1.2;e.x+=e.vx*dt;e.y+=e.vy*dt;if(e.t>9)e.gone=1}})}}else if(b.st<=0){b.mode='idle';b.st=.8}}
  b.open+=(tOpen-b.open)*Math.min(1,dt*10)}
function genTerrain2(){
  {const c=mk(W*TQ,TH*TQ),g=c.getContext('2d');g.scale(TQ,TQ);const r=R(57);g.fillStyle='#173a1c';g.fillRect(0,0,W,TH);
    const rx=y=>W*.3+Math.sin(y/TH*6.283+2)*30+Math.sin(y/TH*18.85)*8;g.lineJoin='round';g.lineCap='round';for(const[lw,col]of[[22,'#2a2a14'],[16,'#5a4a2a'],[11,'#6e5c34'],[3,'rgba(255,240,200,.15)']]){g.beginPath();for(let y=-10;y<=TH+10;y+=5){const x=rx(y);y===-10?g.moveTo(x,y):g.lineTo(x,y)}g.lineWidth=lw;g.strokeStyle=col;g.stroke()}
    const cols=['#2f6b2a','#3d7f30','#4f8f34','#2a5a2a','#5a9a3a','#376e2c'],cr=[];for(let i=0;i<560;i++){const x=r()*W,y=r()*TH,rad=4+r()*9,c2=cols[r()*cols.length|0];if(Math.abs(x-rx(y))<9+rad*.4)continue;cr.push([x,y,rad,c2])}cr.sort((a,b)=>a[2]-b[2]);
    for(const[x,y,rad]of cr)tri(y,rad+4,o=>{g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.arc(x+2,y+o+2.5,rad,0,7);g.fill()});
    for(const[x,y,rad,c2]of cr)tri(y,rad+4,o=>{const gg=g.createRadialGradient(x-rad*.35,y+o-rad*.35,1,x,y+o,rad);gg.addColorStop(0,'#9be06a');gg.addColorStop(.35,c2);gg.addColorStop(1,'#14301a');g.fillStyle=gg;g.beginPath();for(let k=0;k<9;k++){const a=k/9*6.283,rr=rad*(k%2?.86:1);g.lineTo(x+Math.cos(a)*rr,y+o+Math.sin(a)*rr)}g.closePath();g.fill()});
    grain(g,W,TH,.09,13);TER.push(c)}
  {const c=mk(W*TQ,TH*TQ),g=c.getContext('2d');g.scale(TQ,TQ);const r=R(71);g.fillStyle='#3a2e20';g.fillRect(0,0,W,TH);
    for(let i=0;i<50;i++){const x=r()*W,y=r()*TH,rad=15+r()*35,col=r()<.6?'rgba(70,120,40,.45)':'rgba(30,20,10,.4)';tri(y,rad,o=>{const gg=g.createRadialGradient(x,y+o,0,x,y+o,rad);gg.addColorStop(0,col);gg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gg;g.fillRect(x-rad,y+o-rad,rad*2,rad*2)})}
    for(let i=0;i<7;i++){const x=r()*W,y=40+r()*(TH-80),a=r()*3,l=30+r()*30;g.save();g.translate(x,y);g.rotate(a);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(-l/2+2,-3,l,8);g.fillStyle='#6a4a2a';g.fillRect(-l/2,-4,l,8);g.fillStyle='rgba(0,0,0,.25)';for(let k=-l/2;k<l/2;k+=3)g.fillRect(k,-4,.6,8);g.beginPath();g.ellipse(l/2,0,2.5,4,0,0,7);g.fillStyle='#c9a06a';g.fill();g.strokeStyle='#6a4a2a';g.lineWidth=.5;g.beginPath();g.ellipse(l/2,0,1.2,2,0,0,7);g.stroke();g.restore()}
    for(let i=0;i<60;i++){const x=r()*W,y=r()*TH,rr=3+r()*4;tri(y,rr+2,o=>{g.strokeStyle='#4f9a34';g.lineWidth=.8;for(let k=0;k<6;k++){const a=k*1.05;g.beginPath();g.moveTo(x,y+o);g.quadraticCurveTo(x+Math.cos(a+.3)*rr*.6,y+o+Math.sin(a+.3)*rr*.6,x+Math.cos(a)*rr,y+o+Math.sin(a)*rr);g.stroke()}})}
    const capc=[['#9b3fd1','#3a0f5a'],['#c0503a','#4a1414'],['#2fa8a0','#0f3a3a'],['#d9a521','#5a3a0a']];for(let i=0;i<14;i++){const x=r()*W,y=r()*TH,rad=9+r()*14,[c1,c2]=capc[r()*4|0],spots=[...Array(7)].map(()=>[(r()-.5)*rad*1.3,(r()-.5)*rad*1.3,.8+r()*2]);
      tri(y,rad+6,o=>{g.fillStyle='rgba(0,0,0,.4)';g.beginPath();g.arc(x+3,y+o+4,rad,0,7);g.fill();const gg=g.createRadialGradient(x-rad*.3,y+o-rad*.3,1,x,y+o,rad);gg.addColorStop(0,'#fff');gg.addColorStop(.2,c1);gg.addColorStop(1,c2);g.fillStyle=gg;g.beginPath();g.arc(x,y+o,rad,0,7);g.fill();g.lineWidth=.8;g.strokeStyle=INK;g.stroke();g.fillStyle='rgba(255,250,230,.85)';for(const[a,b,sr]of spots){if(a*a+b*b<rad*rad*.7){g.beginPath();g.arc(x+a,y+o+b,sr,0,7);g.fill()}}})}
    g.globalCompositeOperation='lighter';for(let i=0;i<40;i++){const x=r()*W,y=r()*TH;for(let k=0;k<5;k++){const a=x+(r()-.5)*8,b=y+(r()-.5)*8,rr=.8+r();const gg=g.createRadialGradient(a,b,0,a,b,rr*3);gg.addColorStop(0,'rgba(120,255,230,.8)');gg.addColorStop(1,'rgba(60,200,255,0)');g.fillStyle=gg;g.fillRect(a-rr*3,b-rr*3,rr*6,rr*6)}}g.globalCompositeOperation='source-over';
    grain(g,W,TH,.1,17);TER.push(c)}
  {const c=mk(W*TQ,TH*TQ),g=c.getContext('2d');g.scale(TQ,TQ);const r=R(83);const gr=g.createLinearGradient(0,0,W,0);gr.addColorStop(0,'#26402c');gr.addColorStop(.5,'#355a3a');gr.addColorStop(1,'#26402c');g.fillStyle=gr;g.fillRect(0,0,W,TH);
    for(let i=0;i<40;i++){const x=r()*W,y=r()*TH,rad=10+r()*30,col=r()<.5?'rgba(140,160,40,.25)':'rgba(10,30,20,.35)';tri(y,rad,o=>{const gg=g.createRadialGradient(x,y+o,0,x,y+o,rad);gg.addColorStop(0,col);gg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gg;g.fillRect(x-rad,y+o-rad,rad*2,rad*2)})}
    for(let i=0;i<9;i++){const cx=r()*W,cy=r()*TH,rad=12+r()*18,pts=[...Array(14)].map((_,k)=>{const a=k/14*6.283;return[Math.cos(a)*rad*(.7+r()*.5),Math.sin(a)*rad*(.7+r()*.5)]});tri(cy,rad*1.4,o=>{for(const[k,col]of[[1.25,'#3f6a2a'],[1,'#5a4a2a'],[.8,'#6a5a34']]){g.beginPath();pts.forEach(([a,b],j)=>j?g.lineTo(cx+a*k,cy+o+b*k):g.moveTo(cx+a*k,cy+o+b*k));g.closePath();g.fillStyle=col;g.fill()}})}
    for(let i=0;i<140;i++){const x=r()*W,y=r()*TH,rr=2+r()*3.5,a=r()*6,fl=r()<.18;tri(y,rr+2,o=>{g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.arc(x+.8,y+o+1,rr,0,7);g.fill();g.beginPath();g.moveTo(x,y+o);g.arc(x,y+o,rr,a+.4,a+6.0);g.closePath();g.fillStyle='#4f9a34';g.fill();g.strokeStyle='#2a5a20';g.lineWidth=.4;g.stroke();if(fl){for(let k=0;k<6;k++){g.beginPath();g.ellipse(x+Math.cos(k)*1.2,y+o+Math.sin(k)*1.2,1.2,.6,k,0,7);g.fillStyle='#ffb0d8';g.fill()}g.fillStyle='#ffd23f';g.beginPath();g.arc(x,y+o,.6,0,7);g.fill()}})}
    for(let i=0;i<30;i++){const x=r()*W,y=r()*TH;tri(y,8,o=>{g.strokeStyle='#7a8a3a';g.lineWidth=.7;for(let k=0;k<7;k++){g.beginPath();g.moveTo(x+k*.8,y+o+4);g.lineTo(x+k*.8+(k-3)*.9,y+o-4-k%3);g.stroke()}})}
    g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=.4;for(let i=0;i<70;i++){const x=r()*W,y=r()*TH;g.beginPath();g.ellipse(x,y,3+r()*4,1.2,0,0,7);g.stroke()}
    grain(g,W,TH,.08,19);TER.push(c)}}

/* ====================== 遊戲狀態 ====================== */
const D=()=>DIFFS[diffI];
function newRun(){const d=D();G={state:'title',t:0,st:0,scroll:0,score:0,lives:d.lives,bombs:d.bombs,pl:{x:W/2,y:H-48,r:d.hr,inv:2,wpn:'fire',lv:1,ft:0,bank:0,px:W/2},bul:[],eb:[],en:[],it:[],pt:[],fx:[],tx:[],tl:0,boss:null,warn:0,shake:0,flash:0,banner:null,
  clouds:[...Array(5)].map((_,i)=>({x:Math.random()*W,y:i*90-60,k:i%CL.length,s:.8+Math.random()*.6,v:1.4+Math.random()*.5})),hi:+(localStorage.getItem('shmHi')||0),stage:1,ter:0,terA:1,terP:0}}
const TLN=[[1.5,'line'],[4.5,'swoopL'],[7.5,'carrier'],[9.5,'swoopR'],[12,'zap1'],[15,'line'],[17.5,'rain'],[20,'spin'],[23,'swoopL'],[24.5,'swoopR'],[27,'carrier'],[29,'zap2'],[33,'rain'],[35,'line'],[37,'spin'],[40,'mother'],[42,'carrier'],[45,'swoopR'],[47,'zap2'],[50,'rain'],[52,'spin'],[55,'swoopL'],[56.5,'line'],[59,'carrier'],[61,'zap2'],[64,'rain'],[66,'spin'],[68,'swoopR'],[70,'zap1'],[73,'line'],[75,'carrier'],[79,'boss']];
const pl=()=>G.pl;
function en(o){const e=Object.assign({m:G.stage===2,t:0,hp:2,r:8,sc:1+Math.random()*2,score:100,flash:0,frz:0,delay:0},o);e.max=e.hp;G.en.push(e);return e}
function eshot(x,y,a,v,k='eb'){if(G.stage===2)k={eb:'sp1',eb2:'sp2',eb3:'sp3'}[k]||k;const sp=v*D().bs*(1+loopN*.12);G.eb.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,k,r:(k==='eb2'||k==='sp2')?3.2:2.4,t:0})}
const aimA=(x,y)=>Math.atan2(pl().y-y,pl().x-x);
function aimShot(e,v,n=1,sp=.25){const a=aimA(e.x,e.y);for(let i=0;i<n;i++)eshot(e.x,e.y+3,a+(i-(n-1)/2)*sp,v)}
function ring(e,v,n,off=0,k='eb2'){for(let i=0;i<n;i++)eshot(e.x,e.y,off+i*6.283/n,v,k)}
const SP={
  line(){const n=5;for(let i=0;i<n;i++){const x0=W*(.15+.7*i/(n-1));en({k:'saucer',x:x0,y:-10-Math.abs(i-2)*12,x0,hp:2,mv:(e,dt)=>{e.y+=46*dt;e.x=e.x0+Math.sin(e.t*2+i)*12},rate:2.8,shoot:e=>Math.random()<.5*D().dn&&aimShot(e,70)})}},
  swoopL(){SP.swoop(-1)},swoopR(){SP.swoop(1)},
  swoop(sd){for(let i=0;i<6;i++){const a=[sd<0?-14:W+14,24],b=[W/2-sd*30,H*.75],c=[sd<0?W+16:-16,40];en({k:'saucer',x:a[0],y:a[1],hp:2,delay:i*.3,col:'#d9c08a',mv:(e,dt)=>{const u=Math.min(1,e.t/3.4),v=1-u;e.x=v*v*a[0]+2*v*u*b[0]+u*u*c[0];e.y=v*v*a[1]+2*v*u*b[1]+u*u*c[1];if(u>=1)e.gone=1},rate:2.2,shoot:e=>Math.random()<.35*D().dn&&aimShot(e,75)})}},
  zap1(){SP.zap([W/2])},zap2(){SP.zap([W*.28,W*.72])},
  zap(xs){for(const x of xs)en({k:'zap',x,y:-16,hp:14,r:11,score:500,mv:(e,dt)=>{if(e.t<5)e.y+=(56-e.y)*Math.min(1,dt*2.2);else e.y-=40*dt;e.x+=Math.sin(e.t*1.2)*10*dt;if(e.t>7)e.gone=1},rate:1.25,sc:1,shoot:e=>e.t<5&&aimShot(e,82,3,.22)})},
  spin(){for(const x of[W*.25,W*.75])en({k:'spin',x,y:-14,hp:8,r:9,score:300,mv:(e,dt)=>{e.y+=22*dt},rate:1.7,sc:1.2,shoot:e=>ring(e,52,Math.round(8*D().dn+loopN*2),e.t)})},
  carrier(){const sd=Math.random()<.5?-1:1;en({k:'carrier',x:sd<0?-14:W+14,y:46+Math.random()*30,hp:6,score:300,col:'#ff8a8a',glow:'rgba(255,120,80,.6)',mv:(e,dt)=>{e.x-=sd*38*dt;e.y+=Math.sin(e.t*3)*10*dt;if(e.t>7)e.gone=1},drop:1})},
  rain(){for(let i=0;i<8;i++){const x=12+Math.random()*(W-24);en({k:'saucer',x,y:-12,hp:1,delay:i*.22,col:'#a8f0b8',glow:'rgba(255,80,80,.5)',score:80,mv:(e,dt)=>{e.y+=(e.t<.6?30:150)*dt},rate:9})}},
  mother(){banner(G.stage===2?'蘑菇大王出現!':'大型母艦出現!',2);const e=en({k:'mother',x:W/2,y:-40,hp:260*D().bh,r:30,score:5000,mv:(e,dt)=>{if(e.t<3)e.y+=(70-e.y)*Math.min(1,dt*1.5);else e.x=W/2+Math.sin((e.t-3)*.6)*40},rate:.11,sc:3,ph:0,
    shoot:e=>{e.ph+=dt0;const c=(e.t%9);if(c<3){if((e.t*10|0)%2===0)eshot(e.x,e.y,e.t*2.4,62,'eb');eshot(e.x,e.y,-e.t*2.4+3.14,62,'eb3')}else if(c<5){if((e.t*4|0)!==e.lastR){e.lastR=e.t*4|0;ring(e,58,14,e.t)}}else if(c<8){if((e.t*3|0)!==e.lastA){e.lastA=e.t*3|0;for(const d of[-24,24])aimShot({x:e.x+d,y:e.y+8},90,3,.18)}}}});G.mother=e},
  boss(){G.warn=3;sfx(220,.4,'sawtooth',.06,110);setTimeout(()=>sfx(220,.4,'sawtooth',.06,110),500);setTimeout(()=>sfx(220,.4,'sawtooth',.06,110),1000)}};
let dt0=0;
const BS=.82;
function startBoss(){if(G.stage===2)return startPlant();const hp=1100*D().bh*(1+loopN*.25);const b={k:'moth',boss:1,x:W/2,y:-90,hp,max:hp,r:20,t:0,mode:'enter',st:3,ci:0,flash:0,frz:0,score:30000,drop:0};G.en.push(b);G.boss=b;banner('最終BOSS 鋼鐵巨蛾!',2.5)}
function bossHit(b,x,y,r){const s=b.y<-60?0:1;if(!s)return false;if(b.k==='plant')return (x-b.x)**2+(y-b.y)**2<(30+r)**2;const hb=[[0,0,20],[-40,-14,20],[40,-14,20],[-26,22,12],[26,22,12]].map(([a,c,d])=>[b.x+a*BS,b.y+c*BS,d*BS]);return hb.some(([hx,hy,hr])=>(x-hx)**2+(y-hy)**2<(hr+r)**2)}
function bossAI(b,dt){b.t+=dt;const p2=b.hp<b.max/2;b.p2=p2;const sp=p2?1.4:1;
  if(b.mode==='enter'){b.y+=(72-b.y)*Math.min(1,dt*1.2);if(b.t>3){b.mode='idle';b.st=1}return}
  b.x+=(W/2+Math.sin(b.t*.55)*34-b.x)*Math.min(1,dt*1.5);b.y=72+Math.sin(b.t*1.3)*5;b.st-=dt*sp;
  if(b.mode==='idle'){if(b.st<=0){b.mode=['scale','laser','spiral','drones'][b.ci++%4];b.st=b.mode==='laser'?2.4:b.mode==='drones'?1:3.4;b.at=0;b.cnt=0;if(b.mode==='laser'){b.las=[[-42,-17],[42,-17],[-30,24],[30,24]].map(([dx,dy])=>({dx:dx*BS,dy:dy*BS,a:aimA(b.x+dx,b.y+dy)+(Math.random()-.5)*.1}));sfx(400,.9,'sawtooth',.04,1200)}}}
  else if(b.mode==='scale'){b.at-=dt;if(b.at<=0){b.at=.07/D().dn/sp;for(const d of[-1,1]){const x=b.x+d*(20+Math.random()*50),y=b.y-10+Math.random()*30;G.eb.push({k:'scale',x,y,vx:d*(10+Math.random()*20),vy:(30+Math.random()*30)*D().bs,r:2,t:0,sw:Math.random()*6})}}if(b.st<=0){b.mode='idle';b.st=1.1}}
  else if(b.mode==='laser'){const tt=2.4/sp-b.st/sp;b.lasOn=b.st<1.1;if(b.lasOn&&!b.lasS){b.lasS=1;G.shake=.3;noise(.6,.2,1500)}if(b.st<=0){b.mode='idle';b.st=1;b.lasOn=0;b.lasS=0;b.las=null}}
  else if(b.mode==='spiral'){b.at-=dt;if(b.at<=0){b.at=.07/sp;const n=p2?3:2;for(let i=0;i<n;i++)eshot(b.x,b.y-2,b.t*3.1+i*6.283/n,58,'eb2');if(p2)eshot(b.x,b.y-2,-b.t*2.3,50,'eb')}if(b.st<=0){b.mode='idle';b.st=1}}
  else if(b.mode==='drones'){if(b.cnt<(p2?6:4)){b.at-=dt;if(b.at<=0){b.at=.18;b.cnt++;const d=b.cnt%2?-1:1;en({k:'mini',x:b.x+d*30,y:b.y,hp:4,r:7,score:200,vx:d*60,vy:-10,mv:(e,dt)=>{const a=aimA(e.x,e.y),s=e.t<.8?0:55;e.vx+=(Math.cos(a)*s-e.vx)*dt*1.2;e.vy+=(Math.sin(a)*s-e.vy)*dt*1.2+(e.t<.8?40*dt:0);e.x+=e.vx*dt;e.y+=e.vy*dt;if(e.t>9)e.gone=1}})}}else if(b.st<=0){b.mode='idle';b.st=.8}}
  if(b.lasOn&&b.las&&pl().inv<=0){const P=pl();for(const L of b.las){const x1=b.x+L.dx,y1=b.y+L.dy,dx=Math.cos(L.a),dy=Math.sin(L.a),u=Math.max(0,(P.x-x1)*dx+(P.y-y1)*dy),cx=x1+dx*u,cy=y1+dy*u;if((P.x-cx)**2+(P.y-cy)**2<16){hurt();break}}}}
function banner(s,d=2){G.banner={s,t:0,d}}
function ono(x,y,big){const w=big?['轟!!','爆!!','碰!!']:['碰!','砰!','咚!','嘣!'];G.tx.push({s:w[Math.random()*w.length|0],x,y,t:0,c:['#ffd23f','#ff8a1a','#ff4d6d','#7cf0ff'][Math.random()*4|0],big:!!big,r:(Math.random()-.5)*.5,k:'ono'})}
function boom(x,y,s=1){G.fx.push({k:'boom',x,y,t:0,life:.55*Math.sqrt(s),s});for(let i=0;i<10*s;i++){const a=Math.random()*6.283,v=30+Math.random()*90*s;G.pt.push({k:'spark',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,life:.3+Math.random()*.4,c:Math.random()<.5?'#ffd23f':'#ff7a1a'})}for(let i=0;i<4*s;i++)G.pt.push({k:'smoke',x:x+(Math.random()-.5)*8*s,y:y+(Math.random()-.5)*8*s,vx:(Math.random()-.5)*20,vy:20+Math.random()*20,t:0,life:.8+Math.random()*.6,s:3+Math.random()*4*s});noise(.25+.1*s,.12+.04*s,300+Math.random()*300)}
function kill(e){e.dead=1;G.score+=e.score;boom(e.x,e.y,e.k==='mother'?3:e.k==='zap'?1.6:1);if(e.k!=='saucer'||Math.random()<.25)ono(e.x,e.y-6,e.k==='mother');G.tx.push({s:'+'+e.score,x:e.x,y:e.y,t:0,c:'#fff'});
  if(e.drop){const q=Math.random();G.it.push({k:q<.55?'P':q<.78?'G':'S',x:e.x,y:e.y,vx:20,vy:30,t:0,ci:Math.random()*4|0})}else if(e.k==='zap'&&Math.random()<.4)G.it.push({k:['B','P','G','S'][Math.random()*4|0],x:e.x,y:e.y,vx:-20,vy:30,t:0,ci:Math.random()*4|0});
  if(e.k==='mother'){G.mother=null;G.shake=.6;G.flash=.3;for(let i=0;i<6;i++)setTimeout(()=>G&&boom(e.x+(Math.random()-.5)*60,e.y+(Math.random()-.5)*30,1.5),i*120);G.it.push({k:'B',x:e.x-10,y:e.y,vx:-25,vy:25,t:0},{k:'H',x:e.x+10,y:e.y,vx:25,vy:25,t:0},{k:'S',x:e.x,y:e.y+6,vx:0,vy:30,t:0},{k:'G',x:e.x,y:e.y-6,vx:10,vy:20,t:0})}
  if(e.boss){G.state='bossdie';G.bd=0;G.eb.length=0;G.shake=1;banner(e.k==='plant'?'擊敗食人花!':'擊敗鋼鐵巨蛾!',3)}}
function dmg(e,d,frz){if(e.dead||e.delay>0||e.y<-20)return;if(e.boss&&e.mode==='enter')return;e.hp-=d;e.flash=.06;if(frz)e.frz=Math.max(e.frz,.5);if(e.hp<=0)kill(e)}
function hurt(){const P=pl();if(P.inv>0||P.stealth>0||G.state!=='play')return;G.lives--;P.inv=2.6;G.shake=.5;G.flash=.25;boom(P.x,P.y,1.4);P.lv=Math.max(1,P.lv-1);sfx(160,.5,'sawtooth',.07,50);for(const b of G.eb)if(Math.hypot(b.x-P.x,b.y-P.y)<60)b.dead=1;if(G.lives<=0){G.state='over';setTimeout(()=>G&&G.state==='over'&&showOv('over'),1300)}}
function bomb(){if(G.state!=='play'||G.bombs<=0)return;G.bombs--;G.fx.push({k:'tornado',t:0,life:1.6,x:pl().x});G.flash=.35;G.shake=.6;pl().inv=Math.max(pl().inv,2);for(const b of G.eb)b.dead=1;for(const e of G.en)if(!e.dead&&e.y>-10)dmg(e,e.boss?40:25);noise(1.2,.25,500,undefined,0,.5);sfx(110,1,'sawtooth',.06,440);G.tx.push({s:'龍捲風炸彈!',x:W/2,y:H*.45,t:0,c:'#d9b8ff',big:true,k:'ono',r:-.1})}

/* ====================== 更新 ====================== */
const K={};let drag=null,lastTap=0;
function fire(dt){const P=pl();P.ft-=dt;if(P.ft>0)return;const L=P.lv;
  if(P.wpn==='fire'){P.ft=.085;const n=[2,3,4,5][L-1];for(let i=0;i<n;i++){const off=(i-(n-1)/2)*5,sp=L>=3?(i-(n-1)/2)*.05:0;G.bul.push({k:'fire',x:P.x+off,y:P.y-12,vx:sp*400,vy:-430,d:L>=4?1.2:1,r:3})}if(L>=4)G.bul.push({k:'fireB',x:P.x,y:P.y-16,vx:0,vy:-380,d:2.4,r:5});if(Math.random()<.3)sfx(900+Math.random()*200,.04,'square',.012)}
  else if(P.wpn==='thunder'){P.ft=.2;const n=L+1;for(let i=0;i<n;i++){const side=i%2?1:-1,a=-Math.PI/2+side*(.6+.25*(i>>1));G.bul.push({k:'th',x:P.x+side*6,y:P.y-6,vx:Math.cos(a)*260,vy:Math.sin(a)*260,d:1.9,r:4,tr:[],life:1.3,t:0})}sfx(1500,.08,'sawtooth',.015,400)}
  else if(P.wpn==='ice'){P.ft=.15;const n=[3,5,7,9][L-1],span=[.3,.55,.8,1.05][L-1];for(let i=0;i<n;i++){const a=-Math.PI/2+(i-(n-1)/2)*span/(n-1||1);G.bul.push({k:'ice',x:P.x,y:P.y-12,vx:Math.cos(a)*340,vy:Math.sin(a)*340,d:.85,r:3})}sfx(1800,.05,'triangle',.02,2600)}
  else{P.ft=.13;const n=L+1;for(let i=0;i<n;i++){const off=(i-(n-1)/2)*7;G.bul.push({k:'leaf',x:P.x+off,y:P.y-10,x0:P.x+off,vx:(i-(n-1)/2)*14,vy:-290,d:.9,r:3.6,ph:i*1.7+G.t*3,amp:5+L*2,hit:new Set(),t:0,rot:Math.random()*6})}sfx(700,.05,'triangle',.015,1100)}}
function grenade(g,x,y,s){g.save();g.translate(x,y);g.scale(s,s);g.lineJoin='round';g.beginPath();g.ellipse(0,1,3.4,4.2,0,0,7);const gg=g.createRadialGradient(-1.2,-.5,.3,0,1,4.5);gg.addColorStop(0,'#b8c86a');gg.addColorStop(.6,'#6a7a2a');gg.addColorStop(1,'#33400f');g.fillStyle=gg;g.fill();g.lineWidth=.7;g.strokeStyle=INK;g.stroke();
  g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=.35;g.beginPath();g.moveTo(-3.3,1);g.lineTo(3.3,1);g.moveTo(-2.6,-1.4);g.lineTo(2.6,-1.4);g.moveTo(-2.6,3.4);g.lineTo(2.6,3.4);g.moveTo(0,-3.2);g.lineTo(0,5.1);g.stroke();
  g.fillStyle='#8a8f99';g.fillRect(-1.4,-4.6,2.8,1.6);g.strokeStyle=INK;g.lineWidth=.5;g.strokeRect(-1.4,-4.6,2.8,1.6);g.beginPath();g.moveTo(1.4,-4);g.lineTo(3.4,-2.2);g.lineWidth=.7;g.strokeStyle='#5a5f69';g.stroke();g.beginPath();g.arc(-2.2,-4.6,1.1,0,7);g.lineWidth=.5;g.strokeStyle='#c9ced6';g.stroke();g.restore()}
function grenades(dt){if(!(G.gren>0))return;G.gt=(G.gt||0)-dt;if(G.gt>0)return;let tg=null,bd=-1;for(const e of G.en){if(e.dead||e.delay>0||e.y<8||e.y>H*.8)continue;const v=e.boss?1e6:e.k==='mother'?1e5:e.hp;if(v>bd){bd=v;tg=e}}if(!tg){G.gt=.3;return}
  const P=pl();G.gr=G.gr||[];G.gr.push({x0:P.x,y0:P.y-6,tx:tg.x+(tg.vx||0)*.3,ty:tg.y+(tg.boss?6:0),t:0,dur:.75});G.gren--;G.gt=1.05;sfx(500,.12,'triangle',.04,220)}
function updGren(dt){if(!G.gr)return;for(const q of G.gr){q.t+=dt;if(q.t>=q.dur){q.dead=1;boom(q.tx,q.ty,2.4);G.shake=Math.max(G.shake,.35);G.fx.push({k:'ring',x:q.tx,y:q.ty,t:0,life:.35});ono(q.tx,q.ty-8,true);for(const e of G.en){if(e.dead||e.delay>0)continue;const hit=e.boss?bossHit(e,q.tx,q.ty,22):(e.x-q.tx)**2+(e.y-q.ty)**2<(26+e.r)**2;if(hit)dmg(e,e.boss?14:10)}for(const b of G.eb)if((b.x-q.tx)**2+(b.y-q.ty)**2<26*26)b.dead=1}}G.gr=G.gr.filter(q=>!q.dead)}
function drawGren(g,t){if(!G.gr)return;for(const q of G.gr){const k=q.t/q.dur,x=q.x0+(q.tx-q.x0)*k,y=q.y0+(q.ty-q.y0)*k,h=Math.sin(k*Math.PI)*34,sc=1+Math.sin(k*Math.PI)*.7;g.globalAlpha=.3;g.fillStyle='#000';g.beginPath();g.ellipse(x+3,y+3,3,1.6,0,0,7);g.fill();g.globalAlpha=1;
  g.save();g.translate(x,y-h);g.rotate(q.t*14);grenade(g,0,0,sc);g.restore();g.globalAlpha=.6;g.strokeStyle='#fff';g.setLineDash([2,3]);g.lineWidth=.6;g.beginPath();g.arc(q.tx,q.ty,8+Math.sin(t*20)*1.5,0,7);g.stroke();g.setLineDash([]);g.globalAlpha=1}}
function petals(){const P=pl();if(P.wpn!=='leaf'||P.lv<2)return[];const n=[0,0,3,4,6][P.lv];return[...Array(n)].map((_,i)=>{const a=G.t*4+i*6.283/n;return[P.x+Math.cos(a)*17,P.y+Math.sin(a)*15,a]})}
function aura(dt){const P=pl(),L=P.lv,w=P.wpn,rate=dt*(10+L*8);
  if(w==='fire'){for(const d of[-13,13,-3,3])if(Math.random()<rate*(Math.abs(d)>5?.6:.5))G.pt.push({k:'flame',x:P.x+d,y:P.y+(Math.abs(d)>5?8:13),vx:(Math.random()-.5)*14,vy:60+Math.random()*40,t:0,life:.25+L*.05,s:1.2+L*.35})}
  else if(w==='thunder'){if(Math.random()<rate*.4)G.pt.push({k:'spark',x:P.x+(Math.random()-.5)*26,y:P.y+(Math.random()-.5)*24,vx:(Math.random()-.5)*60,vy:(Math.random()-.5)*60,t:0,life:.15,c:'#fff7a0'})}
  else if(w==='ice'){if(Math.random()<rate*.6)G.pt.push({k:'snow',x:P.x+(Math.random()-.5)*30,y:P.y+(Math.random()-.5)*20,vx:(Math.random()-.5)*10,vy:40+Math.random()*30,t:0,life:.6})}
  else{if(Math.random()<rate*.35)G.pt.push({k:'leafp',x:P.x+(Math.random()-.5)*30,y:P.y+(Math.random()-.5)*20,vx:(Math.random()-.5)*20,vy:50,t:0,life:.7,a:Math.random()*6,c:Math.random()<.5?'#ff8fc8':'#7ee06a'});
    for(const[x,y]of petals()){for(const b of G.eb)if(!b.dead&&(b.x-x)**2+(b.y-y)**2<20){b.dead=1;G.pt.push({k:'leafp',x,y,vx:0,vy:20,t:0,life:.3,a:0,c:'#fff'})}
      for(const e of G.en){if(e.dead||e.delay>0)continue;e.pc=(e.pc||0)-dt/4;if(e.pc>0)continue;const hit=e.boss?bossHit(e,x,y,3):(e.x-x)**2+(e.y-y)**2<(e.r+3)**2;if(hit){dmg(e,1.5);e.pc=.25}}}}}
function drawAura(g,P,t,front){const w=P.wpn,L=P.lv,c=WPN[w].c;
  if(!front){g.save();g.globalCompositeOperation='lighter';const r=16+L*3+Math.sin(t*8)*1.5,gr=g.createRadialGradient(P.x,P.y,2,P.x,P.y,r);gr.addColorStop(0,c+'66');gr.addColorStop(1,c+'00');g.globalAlpha=.35+L*.12;g.fillStyle=gr;g.beginPath();g.arc(P.x,P.y,r,0,7);g.fill();g.restore();
    if(w==='ice'){g.save();g.strokeStyle='rgba(200,245,255,.85)';g.lineWidth=.6;const n=2+L;for(let i=0;i<n;i++){const a=t*1.5+i*6.283/n,x=P.x+Math.cos(a)*15,y=P.y+Math.sin(a)*12;g.save();g.translate(x,y);g.rotate(t*2);for(let k=0;k<3;k++){g.rotate(Math.PI/3);g.beginPath();g.moveTo(-2.2,0);g.lineTo(2.2,0);g.moveTo(1.3,-.7);g.lineTo(1.8,0);g.lineTo(1.3,.7);g.stroke()}g.restore()}g.restore()}
    return}
  if(w==='thunder'){g.save();g.globalCompositeOperation='lighter';g.lineJoin='round';const n=1+L;for(let i=0;i<n;i++){if(Math.random()<.35)continue;const a=Math.random()*6.283,a2=a+.8+Math.random();const x1=P.x+Math.cos(a)*7,y1=P.y+Math.sin(a)*8,x2=P.x+Math.cos(a2)*(13+L),y2=P.y+Math.sin(a2)*(12+L);bolt(g,x1,y1,x2,y2,(t*60|0)+i*7,5);g.lineWidth=2.2;g.strokeStyle='rgba(255,230,90,.45)';g.stroke();g.lineWidth=.8;g.strokeStyle='#fffbe0';g.stroke()}g.restore()}
  else if(w==='fire'&&L>=3){g.save();g.globalCompositeOperation='lighter';for(const d of[-1,1]){const f=g.createRadialGradient(P.x+d*13,P.y+7,0,P.x+d*13,P.y+7,4+L);f.addColorStop(0,'rgba(255,240,180,.9)');f.addColorStop(1,'rgba(255,90,20,0)');g.fillStyle=f;g.beginPath();g.arc(P.x+d*13,P.y+7,4+L,0,7);g.fill()}g.restore()}
  else if(w==='leaf'){for(const[x,y,a]of petals()){g.save();g.translate(x,y);g.rotate(a*2);g.drawImage(SPR.leaf,-4.5,-4.5,9,9);g.restore()}}}
function nearest(x,y){let best=null,bd=1e9;for(const e of G.en){if(e.dead||e.delay>0||e.y<-10||e.y>H)continue;const d=(e.x-x)**2+(e.y-y)**2;if(d<bd){bd=d;best=e}}return best}
function step(dt){dt0=dt;G.t+=dt;const P=pl();G.shake=Math.max(0,G.shake-dt);G.flash=Math.max(0,G.flash-dt);if(G.banner){G.banner.t+=dt;if(G.banner.t>G.banner.d)G.banner=null}
  const spd=G.boss?40:60;G.scroll+=spd*dt;for(const c of G.clouds){c.y+=spd*c.v*dt;if(c.y>H+60){c.y=-90-Math.random()*60;c.x=Math.random()*W;c.k=Math.random()*CL.length|0}}
  const tg=(G.stage-1)*3+(G.st<22?0:G.st<50?1:2);if(tg!==G.ter){G.terP=G.ter;G.ter=tg;G.terA=0}G.terA=Math.min(1,G.terA+dt/2.5);
  if(G.state==='play'||G.state==='bossdie'){
    if(!G.mother&&!G.boss&&G.warn<=0)G.st+=dt;while(G.tl<TLN.length&&G.st>=TLN[G.tl][0]){SP[TLN[G.tl][1]]();G.tl++}
    if(G.warn>0){G.warn-=dt;if(G.warn<=0)startBoss()}
    const kx=(K.ArrowRight||K.KeyD?1:0)-(K.ArrowLeft||K.KeyA?1:0),ky=(K.ArrowDown||K.KeyS?1:0)-(K.ArrowUp||K.KeyW?1:0);if(kx||ky){P.tx=undefined;P.x+=kx*130*dt;P.y+=ky*130*dt}
    if(P.tx!==undefined&&G.state==='play'){P.x+=(P.tx-P.x)*Math.min(1,dt*28);P.y+=(P.ty-P.y)*Math.min(1,dt*28)}
    P.x=Math.max(8,Math.min(W-8,P.x));P.y=Math.max(20,Math.min(H-14,P.y));P.bank+=((P.x-P.px)/Math.max(dt,.001)/150-P.bank)*Math.min(1,dt*10);P.bank=Math.max(-1,Math.min(1,P.bank));P.px=P.x;P.inv=Math.max(0,P.inv-dt);
    if(G.state==='play'){fire(dt);aura(dt);grenades(dt)}updGren(dt);if(P.stealth>0){P.stealth-=dt;if(Math.random()<dt*40)G.pt.push({k:'psmoke',x:P.x+(Math.random()-.5)*22,y:P.y+(Math.random()-.5)*18+4,vx:(Math.random()-.5)*16,vy:30+Math.random()*30,t:0,life:.8,s:2+Math.random()*3})}
  }
  for(const b of G.bul){b.t=(b.t||0)+dt;
    if(b.k==='th'){b.life-=dt;const tg=nearest(b.x,b.y);if(tg){const da=Math.atan2(tg.y-b.y,tg.x-b.x),ca=Math.atan2(b.vy,b.vx);let d=da-ca;while(d>Math.PI)d-=6.283;while(d<-Math.PI)d+=6.283;const na=ca+Math.max(-1,Math.min(1,d))*Math.min(1,dt*8),v=Math.min(420,Math.hypot(b.vx,b.vy)+300*dt);b.vx=Math.cos(na)*v;b.vy=Math.sin(na)*v}b.tr.push([b.x,b.y]);if(b.tr.length>9)b.tr.shift();if(b.life<=0)b.dead=1}
    if(b.k==='leaf'){b.x0+=b.vx*dt;b.y+=b.vy*dt;b.x=b.x0+Math.sin(b.t*9+b.ph)*b.amp;b.rot+=dt*14}else{b.x+=b.vx*dt;b.y+=b.vy*dt}if(b.y<-20||b.y>H+20||b.x<-20||b.x>W+20)b.dead=1;
    
    if(b.dead)continue;for(const e of G.en){if(e.dead||e.delay>0)continue;const hit=e.boss?bossHit(e,b.x,b.y,b.r):(e.x-b.x)**2+(e.y-b.y)**2<(e.r+b.r)**2;if(hit&&b.k==='leaf'){if(b.hit.has(e))continue;b.hit.add(e);dmg(e,b.d);for(let i=0;i<3;i++)G.pt.push({k:'leafp',x:b.x,y:b.y,vx:(Math.random()-.5)*60,vy:(Math.random()-.5)*60,t:0,life:.5,a:Math.random()*6,c:Math.random()<.5?'#ff8fc8':'#7ee06a'});continue}
      if(hit){dmg(e,b.d,b.k==='ice');b.dead=1;
      if(b.k==='ice'){for(let i=0;i<4;i++)G.pt.push({k:'ice',x:b.x,y:b.y,vx:(Math.random()-.5)*80,vy:(Math.random()-.5)*80,t:0,life:.3,a:Math.random()*6})}
      else if(b.k==='th'){for(let i=0;i<5;i++)G.pt.push({k:'spark',x:b.x,y:b.y,vx:(Math.random()-.5)*120,vy:(Math.random()-.5)*120,t:0,life:.18,c:'#fff7a0'});let n=null,nd=1600;for(const o of G.en){if(o===e||o.dead||o.delay>0)continue;const d=(o.x-b.x)**2+(o.y-b.y)**2;if(d<nd){nd=d;n=o}}if(n){dmg(n,.8);G.fx.push({k:'arc',x1:b.x,y1:b.y,x2:n.x,y2:n.y,t:0,life:.12})}}
      else G.pt.push({k:'spark',x:b.x,y:b.y,vx:(Math.random()-.5)*60,vy:-30-Math.random()*40,t:0,life:.15,c:'#ffd23f'});break}}}
  for(const e of G.en){if(e.dead)continue;if(e.delay>0){e.delay-=dt;continue}const sd=e.frz>0?dt*.5:dt;e.frz=Math.max(0,e.frz-dt);e.flash=Math.max(0,e.flash-dt);e.t+=e.boss?0:sd;
    if(e.boss){if(G.state==='play')(e.k==='plant'?plantAI:bossAI)(e,sd)}else e.mv(e,sd);
    if(e.gone||e.y>H+30){e.dead=1;continue}
    if(e.shoot&&G.state==='play'&&e.y>4&&e.y<H*.72){e.sc-=sd;if(e.sc<=0){e.sc=e.rate/(e.k==='mother'?1:D().dn);e.shoot(e)}}
    if(G.state==='play'&&P.inv<=0){const hit=e.boss?bossHit(e,P.x,P.y,2):(e.x-P.x)**2+(e.y-P.y)**2<(e.r*.8+P.r)**2;if(hit){hurt();if(!e.boss&&e.k!=='mother')dmg(e,5)}}}
  for(const b of G.eb){b.t+=dt;if(b.k==='pod'&&b.t>1.3){b.dead=1;for(let i=0;i<8;i++)eshot(b.x,b.y,i*.785+b.t,55,'eb3');G.pt.push({k:'smoke',x:b.x,y:b.y,vx:0,vy:10,t:0,life:.5,s:5});continue}if(b.k==='pod'){b.vx*=.98;b.vy*=.985}if(b.k==='scale'){b.x+=(b.vx+Math.sin(b.t*3+b.sw)*25)*dt;b.y+=b.vy*dt}else{b.x+=b.vx*dt;b.y+=b.vy*dt}if(b.y<-30||b.y>H+20||b.x<-20||b.x>W+20)b.dead=1;
    if(!b.dead&&G.state==='play'&&P.inv<=0&&!(P.stealth>0)&&(b.x-P.x)**2+(b.y-P.y)**2<(b.r*.75+P.r)**2){b.dead=1;hurt()}}
  for(const it of G.it){it.t+=dt;it.x+=it.vx*dt;it.y+=it.vy*dt;if(it.x<8||it.x>W-8)it.vx*=-1;if(it.y<16&&it.vy<0)it.vy*=-1;if(it.t>9)it.vy=40;if(it.y>H+20)it.dead=1;
    if(G.state==='play'&&(it.x-P.x)**2+(it.y-P.y)**2<150){it.dead=1;const nm=pick(it);G.tx.push({s:nm,x:it.x,y:it.y-8,t:0,c:'#fff',k:'ono',r:0})}}
  for(const p of G.pt){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.k==='spark'){p.vx*=.92;p.vy*=.92}if(p.t>p.life)p.dead=1}
  for(const f of G.fx){f.t+=dt;if(f.t>f.life)f.dead=1}for(const t of G.tx){t.t+=dt;if(t.t>(t.k==='ono'?.9:.7))t.dead=1}
  for(const k of['bul','eb','en','it','pt','fx','tx'])G[k]=G[k].filter(o=>!o.dead);if(G.pt.length>500)G.pt.splice(0,G.pt.length-500);
  if(G.state==='bossdie'){G.bd+=dt;const b=G.boss;if(Math.random()<dt*14)boom(b.x+(Math.random()-.5)*120,b.y+(Math.random()-.5)*60,1+Math.random());if(G.bd>2.6&&!G.won){G.won=1;G.flash=.6;boom(b.x,b.y,4);ono(b.x,b.y,true);G.en=G.en.filter(e=>!e.boss);setTimeout(()=>{if(!G)return;if(G.stage===1){Object.assign(G,{stage:2,st:0,tl:0,boss:null,won:0,mother:null,state:'play'});G.en.length=0;G.eb.length=0;banner('第二關:食人花森林!',2.6);sfx(523,.15);setTimeout(()=>sfx(784,.2),120)}else{G.state='win';showOv('win')}},1500)}}
}
function pick(it){const P=pl();sfx(880,.08,'square',.05);setTimeout(()=>sfx(1320,.12,'square',.05),70);G.score+=500;
  if(it.k==='B'){G.bombs=Math.min(6,G.bombs+1);return '炸彈+1'}if(it.k==='G'){G.gren=Math.min(9,(G.gren||0)+3);G.gt=.3;return '手榴彈+3'}if(it.k==='S'){P.stealth=8;for(let i=0;i<24;i++){const a=Math.random()*6.283;G.pt.push({k:'psmoke',x:P.x,y:P.y,vx:Math.cos(a)*50,vy:Math.sin(a)*50,t:0,life:.9,s:3+Math.random()*3})}noise(.6,.15,400);return '隱形 8 秒!'}if(it.k==='H'){G.lives=Math.min(8,G.lives+1);return '生命+1'}
  const w=WK[(it.ci+Math.floor(it.t/1.6))%4];if(P.wpn===w){P.lv=Math.min(4,P.lv+1)}else{P.wpn=w;P.lv=Math.max(P.lv,1)}return WPN[w].n+' Lv'+P.lv}

/* ====================== 繪製 ====================== */
function drawBG(g,t){const ty=(G.scroll*.5)%TH;const lay=(ci,a)=>{if(a<=0)return;g.globalAlpha=a;const c=TER[ci];for(let y=ty-TH;y<H;y+=TH)g.drawImage(c,0,y,W,TH+.5)};
  lay(G.terP,1);lay(G.ter,G.terA);g.globalAlpha=1;
  if(G.ter===0||G.terP===0){const a=G.ter===0?G.terA:1-G.terA;g.globalCompositeOperation='lighter';g.fillStyle=`rgba(255,255,255,${.5*a})`;for(let i=0;i<30;i++){const x=(i*61.7)%W,y=((i*97.3)+G.scroll*.5)%H,s=(Math.sin(t*4+i)+1)*.6;if(s>.9)g.fillRect(x,y,s,s*.4)}g.globalCompositeOperation='source-over'}
  for(const c of G.clouds){const s=CL[c.k];g.globalAlpha=.22;g.drawImage(s.s,c.x-s.w*c.s/2+22,c.y-s.h*c.s/2+40,s.w*c.s,s.h*c.s)}g.globalAlpha=1;
  const hz=g.createLinearGradient(0,0,0,H);hz.addColorStop(0,'rgba(180,215,255,.28)');hz.addColorStop(.35,'rgba(180,215,255,0)');hz.addColorStop(1,'rgba(0,10,30,.15)');g.fillStyle=hz;g.fillRect(0,0,W,H)}
function drawClouds(g,over){for(const c of G.clouds){const s=CL[c.k];if(over!==(c.k===0))continue;g.globalAlpha=over?.38:.85;g.drawImage(s.c,c.x-s.w*c.s/2,c.y-s.h*c.s/2,s.w*c.s,s.h*c.s)}g.globalAlpha=1}
function drawEnemy(g,e,t){if(e.delay>0)return;const o={flash:e.flash,frz:e.frz};
  if(e.m&&e.k!=='plant'){const sk={saucer:{s:.8,cap:['#c0503a','#3f7fd8','#d98a1a'][(e.x*7|0)%3],seed:e.x|0},carrier:{s:.9,cap:'#ffd23f',dark:'#7a5a0a',P:1},zap:{s:1.1,cap:'#9b3fd1',dark:'#2a0a4a',kind:'big',glow:'rgba(120,255,230,.9)'},spin:{s:.9,kind:'puff'},mini:{s:.7,cap:'#e5333b'},mother:{s:2.6,cap:'#7a3fb0',dark:'#1f0a3a',kind:'king',glow:'rgba(120,255,230,.9)'}}[e.k]||{s:.8};drawShroom(g,e.x,e.y,sk.s,t*1.3+e.x,{...o,...sk});if(e.k==='mother')hpbar(g,e.x-24,e.y-34,48,e.hp/e.max);return}
  if(e.k==='plant'){g.globalAlpha=.22;g.fillStyle='#000';g.beginPath();g.ellipse(e.x+20,e.y+40,46,18,0,0,7);g.fill();g.globalAlpha=1;for(const v of e.vines)drawVine(g,v,e,G.t);drawPlant(g,e.x,e.y,.95,G.t,{open:e.open,p2:e.p2});return}
  if(e.k==='saucer')drawSaucer(g,e.x,e.y,.75,t+e.x,{...o,col:e.col,glow:e.glow});else if(e.k==='carrier'){drawSaucer(g,e.x,e.y,.85,t,{...o,col:'#ff8a8a',glow:'rgba(255,140,60,.7)'});g.font=`900 6px ${FONT}`;g.textAlign='center';g.fillStyle='#fff';g.fillText('P',e.x,e.y+1.8)}
  else if(e.k==='zap')drawSaucer(g,e.x,e.y,1.15,t,{...o,col:'#9fe0a0',alien:1,glow:'rgba(120,255,140,.6)'});else if(e.k==='spin')drawSpinner(g,e.x,e.y,.9,t,o);
  else if(e.k==='mini')drawMoth(g,e.x,e.y,.16,t*1.6+e.x,{flash:e.flash});
  else if(e.k==='mother'){g.globalAlpha=.25;g.fillStyle='#000';g.beginPath();g.ellipse(e.x+18,e.y+34,40,14,0,0,7);g.fill();g.globalAlpha=1;drawSaucer(g,e.x,e.y,3.6,t*.5,{...o,col:'#c0c8d4',alien:1,glow:'rgba(255,90,160,.5)'});for(let i=0;i<5;i++){const a=t*.8+i*1.2566;g.beginPath();g.arc(e.x+Math.cos(a)*30,e.y+Math.sin(a)*8+3,2.4,0,7);g.fillStyle='#ff4d6d';g.fill();g.lineWidth=.6;g.strokeStyle=INK;g.stroke()}hpbar(g,e.x-24,e.y-24,48,e.hp/e.max)}
  else if(e.k==='moth'){g.globalAlpha=.22;g.save();g.translate(e.x+26,e.y+44);g.scale(1,.6);g.fillStyle='#000';g.beginPath();g.ellipse(0,0,70,26,0,0,7);g.fill();g.restore();g.globalAlpha=1;drawMoth(g,e.x,e.y,BS,G.t,{p2:e.p2});
    if(e.las){for(const L of e.las){const x1=e.x+L.dx,y1=e.y+L.dy,x2=x1+Math.cos(L.a)*500,y2=y1+Math.sin(L.a)*500;if(!e.lasOn){g.setLineDash([4,3]);g.lineWidth=.8;g.strokeStyle=`rgba(255,80,80,${.5+.5*Math.sin(G.t*30)})`;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();g.setLineDash([])}else{g.globalCompositeOperation='lighter';g.lineCap='round';for(const[w,c]of[[9,'rgba(255,60,90,.25)'],[5,'rgba(255,120,150,.6)'],[2,'#fff']]){g.lineWidth=w*(1+Math.sin(G.t*60)*.1);g.strokeStyle=e.p2?c:c.replace('255,60,90','90,200,255').replace('255,120,150','150,230,255');g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()}g.globalCompositeOperation='source-over'}}}}}
function hpbar(g,x,y,w,f){g.fillStyle=INK;g.fillRect(x-1,y-1,w+2,4);g.fillStyle='#ff4d6d';g.fillRect(x,y,w*Math.max(0,f),2)}
function drawBullets(g,t){for(const b of G.bul){if(b.k==='fire'||b.k==='fireB'){const s=b.k==='fireB'?1.6:1;g.drawImage(SPR.fire,b.x-3*s,b.y-4*s,6*s,13*s)}
    else if(b.k==='leaf'){g.save();g.translate(b.x,b.y);g.rotate(b.rot);g.drawImage(SPR.leaf,-4,-4,8,8);g.restore()}
    else if(b.k==='ice'){g.save();g.translate(b.x,b.y);g.rotate(Math.atan2(b.vy,b.vx)+Math.PI/2);g.drawImage(SPR.ice,-2.5,-4,5,8);g.restore()}
    else if(b.k==='th'&&b.tr.length>1){g.globalCompositeOperation='lighter';g.lineCap='round';g.lineJoin='round';const pts=b.tr.concat([[b.x,b.y]]);const r=R((t*30|0)+b.x|0);const path=()=>{g.beginPath();pts.forEach(([x,y],i)=>{const o=i===pts.length-1?0:(r()-.5)*4;i?g.lineTo(x+o,y+o*.5):g.moveTo(x,y)})};path();g.lineWidth=4.5;g.strokeStyle='rgba(255,200,40,.55)';g.stroke();path();g.lineWidth=1.6;g.strokeStyle='#fff3a0';g.stroke();g.beginPath();g.arc(b.x,b.y,2.4,0,7);g.fillStyle='#fff';g.fill();g.globalCompositeOperation='source-over'}}
  for(const b of G.eb){if(b.k==='pod'){const pu=1+Math.sin(b.t*20)*.12*(b.t/1.3);g.save();g.translate(b.x,b.y);g.scale(pu,pu);g.beginPath();g.arc(0,0,4.5,0,7);g.fillStyle='#d9e85a';g.fill();g.lineWidth=.9;g.strokeStyle=INK;g.stroke();g.fillStyle='#8aa020';for(let k=0;k<6;k++){g.beginPath();g.arc(Math.cos(k)*2.6,Math.sin(k)*2.6,.8,0,7);g.fill()}g.restore();continue}if(b.k==='scale'){g.save();g.translate(b.x,b.y);g.rotate(b.t*6+b.sw);g.drawImage(SPR.scale,-3,-2.4,6,4.8);g.restore()}else{const s=SPR[b.k],sz=b.r*6;g.drawImage(s,b.x-sz/2,b.y-sz/2,sz,sz)}}}
function drawItems(g,t){for(const it of G.it){const bob=Math.sin(it.t*5)*1.2;g.save();g.translate(it.x,it.y+bob);
  if(it.k==='P'){const w=WK[(it.ci+Math.floor(it.t/1.6))%4],c=WPN[w].c;g.globalCompositeOperation='lighter';const gl=g.createRadialGradient(0,0,0,0,0,12);gl.addColorStop(0,c);gl.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=.6;g.fillStyle=gl;g.fillRect(-12,-12,24,24);g.globalAlpha=1;g.globalCompositeOperation='source-over';
    g.beginPath();g.roundRect(-6.5,-4.5,13,9,4.5);g.fillStyle=c;g.fill();g.lineWidth=1;g.strokeStyle=INK;g.stroke();g.fillStyle='rgba(255,255,255,.5)';g.fillRect(-4.5,-3.5,9,2);g.font=`900 6.5px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.lineWidth=1.6;g.strokeText(WCH[w],0,.6);g.fillStyle='#fff';g.fillText(WCH[w],0,.6)}
  else if(it.k==='G'){g.globalCompositeOperation='lighter';g.globalAlpha=.5;g.fillStyle='#ffd23f';g.beginPath();g.arc(0,0,9,0,7);g.fill();g.globalAlpha=1;g.globalCompositeOperation='source-over';g.rotate(Math.sin(it.t*4)*.3);grenade(g,0,0,1.15)}
  else if(it.k==='S'){const pu=1+Math.sin(it.t*6)*.08;for(let i=0;i<5;i++){const a=it.t*2+i*1.256;g.globalAlpha=.45;g.fillStyle='#b77ce8';g.beginPath();g.arc(Math.cos(a)*5,Math.sin(a)*5,3.5,0,7);g.fill()}g.globalAlpha=1;g.scale(pu,pu);g.beginPath();g.arc(0,0,5.5,0,7);g.fillStyle='#6a2fb0';g.fill();g.lineWidth=1;g.strokeStyle=INK;g.stroke();g.beginPath();g.moveTo(-3,2.5);g.lineTo(-3,-1);g.arc(0,-1,3,Math.PI,0);g.lineTo(3,2.5);g.lineTo(1.5,1.5);g.lineTo(0,2.5);g.lineTo(-1.5,1.5);g.closePath();g.fillStyle='rgba(255,255,255,.9)';g.fill();g.fillStyle='#6a2fb0';g.beginPath();g.arc(-1.1,-1,.6,0,7);g.arc(1.1,-1,.6,0,7);g.fill()}
  else{g.beginPath();g.arc(0,0,5.5,0,7);g.fillStyle=it.k==='B'?'#9b5de5':'#ff4d6d';g.fill();g.lineWidth=1;g.strokeStyle=INK;g.stroke();g.font=`900 6px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText(it.k==='B'?'B':'♥',0,.5)}g.restore()}}
function drawFX(g,t){for(const p of G.pt){const k=1-p.t/p.life;if(p.k==='spark'){g.strokeStyle=p.c;g.globalAlpha=k;g.lineWidth=1;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x-p.vx*.03,p.y-p.vy*.03);g.stroke()}
    else if(p.k==='smoke'){g.globalAlpha=k*.5;g.fillStyle='#5a5560';g.beginPath();g.arc(p.x,p.y,p.s*(1.5-k*.5),0,7);g.fill()}
    else if(p.k==='flame'){g.globalCompositeOperation='lighter';g.globalAlpha=k*.7;g.fillStyle='#ff8a2a';g.beginPath();g.arc(p.x,p.y,p.s*k,0,7);g.fill();g.globalCompositeOperation='source-over'}
    else if(p.k==='psmoke'){const kk=p.t/p.life;g.globalAlpha=(1-kk)*.55;g.fillStyle=kk<.3?'#c9a0ff':'#7a3fc0';g.beginPath();g.arc(p.x,p.y,p.s*(1+kk*1.6),0,7);g.fill()}
    else if(p.k==='leafp'){g.globalAlpha=k;g.save();g.translate(p.x,p.y);g.rotate(p.a+p.t*8);g.beginPath();g.ellipse(0,0,1.8,.9,0,0,7);g.fillStyle=p.c;g.fill();g.restore()}
    else if(p.k==='snow'){g.globalAlpha=k*.9;g.fillStyle='#e8fbff';g.beginPath();g.arc(p.x,p.y,.8,0,7);g.fill()}
    else if(p.k==='ice'){g.globalAlpha=k;g.save();g.translate(p.x,p.y);g.rotate(p.a+p.t*10);g.fillStyle='#c8f4ff';g.fillRect(-1,-1,2,2);g.restore()}}g.globalAlpha=1;
  for(const f of G.fx){const k=f.t/f.life;
    if(f.k==='boom'){const r=(6+18*k)*f.s;g.globalCompositeOperation='lighter';const bg=g.createRadialGradient(f.x,f.y,0,f.x,f.y,r);bg.addColorStop(0,`rgba(255,255,230,${1-k})`);bg.addColorStop(.4,`rgba(255,190,60,${.9*(1-k)})`);bg.addColorStop(1,'rgba(255,60,20,0)');g.fillStyle=bg;g.beginPath();g.arc(f.x,f.y,r,0,7);g.fill();g.globalCompositeOperation='source-over';
      g.globalAlpha=1-k;g.strokeStyle='#fff';g.lineWidth=2*(1-k);g.beginPath();g.arc(f.x,f.y,r*1.3,0,7);g.stroke();g.globalAlpha=1}
    else if(f.k==='ring'){g.globalAlpha=1-k;g.lineWidth=3*(1-k);g.strokeStyle='#ffe9a0';g.beginPath();g.arc(f.x,f.y,6+30*k,0,7);g.stroke();g.globalAlpha=1}
    else if(f.k==='arc'){g.globalCompositeOperation='lighter';bolt(g,f.x1,f.y1,f.x2,f.y2,(t*50|0),6);g.lineWidth=1.4;g.strokeStyle='#fff6a0';g.stroke();g.globalCompositeOperation='source-over'}
    else if(f.k==='tornado'){g.save();g.globalAlpha=Math.min(1,(1-k)*2);for(let i=0;i<14;i++){const yy=H-(k*1.4*H)+i*18,w=10+i*4+Math.sin(t*20+i)*3;g.beginPath();g.ellipse(f.x+Math.sin(t*6+i*.6)*10,yy,w,4,0,0,7);g.lineWidth=3;g.strokeStyle=i%2?'#b77ce8':'#e2c8ff';g.stroke()}g.globalCompositeOperation='lighter';g.fillStyle=`rgba(190,140,255,${.25*(1-k)})`;g.fillRect(0,0,W,H);g.restore()}}}
function drawTexts(g){for(const t of G.tx){const a=Math.min(1,(t.k==='ono'?.9:.7)-t.t)*1.5;g.save();g.globalAlpha=Math.max(0,Math.min(1,a));g.translate(t.x,t.y-t.t*16);
  if(t.k==='ono'){const s=Math.min(1,t.t*8)*(t.big?1.6:1);g.rotate(t.r||0);g.scale(s,s);g.font=`900 11px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=4;g.strokeStyle=INK;g.strokeText(t.s,1,1.5);g.strokeText(t.s,0,0);g.fillStyle=t.c;g.fillText(t.s,0,0)}
  else{g.font=`900 6px ${FONT}`;g.textAlign='center';g.lineWidth=2;g.strokeStyle=INK;g.strokeText(t.s,0,0);g.fillStyle=t.c;g.fillText(t.s,0,0)}g.restore()}}
function heart(g,x,y,s,f){g.beginPath();g.moveTo(x,y+s*.3);g.bezierCurveTo(x,y,x-s*.5,y-s*.05,x-s*.5,y+s*.3);g.bezierCurveTo(x-s*.5,y+s*.6,x,y+s*.8,x,y+s);g.bezierCurveTo(x,y+s*.8,x+s*.5,y+s*.6,x+s*.5,y+s*.3);g.bezierCurveTo(x+s*.5,y-s*.05,x,y,x,y+s*.3);g.fillStyle=f;g.fill();g.lineWidth=.8;g.strokeStyle=INK;g.stroke()}
const txt=(g,s,x,y,sz,c,al='left')=>{g.font=`900 ${sz}px ${FONT}`;g.textAlign=al;g.textBaseline='alphabetic';g.lineJoin='round';g.lineWidth=sz*.3;g.strokeStyle=INK;g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y)};
function hud(g){const P=pl();txt(g,'分數 '+G.score,5,11,7.5,'#fff');txt(g,'最高 '+Math.max(G.hi,G.score)+'  '+D().n,5,19,5.5,'#ffd23f');
  for(let i=0;i<G.lives;i++)heart(g,8+i*7,22,6,'#ff4757');
  g.save();g.translate(W-10,10);g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.roundRect(-7,-7,14,14,3);g.fill();g.fillStyle='#fff';g.fillRect(-3,-4,2,8);g.fillRect(1,-4,2,8);g.restore();
  const wy=H-10;g.beginPath();g.roundRect(4,wy-9,46,12,3);g.fillStyle='rgba(0,0,0,.4)';g.fill();g.beginPath();g.arc(11,wy-3,3.6,0,7);g.fillStyle=WPN[P.wpn].c;g.fill();g.lineWidth=.8;g.strokeStyle=INK;g.stroke();txt(g,WPN[P.wpn].n,17,wy,6.5,'#fff');for(let i=0;i<4;i++){g.fillStyle=i<P.lv?WPN[P.wpn].c:'rgba(255,255,255,.25)';g.fillRect(36+i*3.2,wy-6,2.4,5)}
  if(G.gren>0){grenade(g,58,H-6,1);txt(g,'×'+G.gren,63,H-3,6.5,'#fff')}if(P.stealth>0)txt(g,'隱形 '+Math.ceil(P.stealth),W/2,H-6,8,'#d9b8ff','center');
  const bx=W-20,by=H-22;g.beginPath();g.arc(bx,by,13,0,7);g.fillStyle=G.bombs>0?'rgba(155,93,229,.85)':'rgba(80,80,90,.6)';g.fill();g.lineWidth=1.5;g.strokeStyle=INK;g.stroke();g.lineWidth=1.2;g.strokeStyle='#fff';for(let i=0;i<3;i++){g.beginPath();g.ellipse(bx,by-4+i*4,6-i*1.5,1.6,0,0,7);g.stroke()}txt(g,'×'+G.bombs,bx,by+10,6.5,'#fff','center');
  const b=G.boss;if(b&&!b.dead&&G.state!=='win'){const w=W-60;g.fillStyle=INK;g.fillRect(29,31,w+2,6);g.fillStyle=b.p2?'#ff3b4a':'#ffb13d';g.fillRect(30,32,w*Math.max(0,b.hp/b.max),4);txt(g,b.k==='plant'?'食人花':'鋼鐵巨蛾',W/2,44,6,'#fff','center')}
  if(G.warn>0){const a=(G.warn*3|0)%2;g.fillStyle=`rgba(255,0,40,${a?.25:.1})`;g.fillRect(0,0,W,H);g.save();g.translate(0,H*.4);g.fillStyle='#ffd23f';g.fillRect(0,-14,W,28);g.fillStyle=INK;for(let x=-20+((G.t*40)%16);x<W;x+=16){g.beginPath();g.moveTo(x,-14);g.lineTo(x+8,-14);g.lineTo(x,-6);g.closePath();g.fill();g.beginPath();g.moveTo(x+8,14);g.lineTo(x+16,14);g.lineTo(x+16,6);g.closePath();g.fill()}txt(g,'WARNING!',W/2,4,14,'#ff2a3a','center');txt(g,G.stage===2?'食人花 甦醒中':'鋼鐵巨蛾 接近中',W/2,12,6,'#fff','center');g.restore()}
  if(G.banner){const bn=G.banner,k=Math.min(1,bn.t*5,(bn.d-bn.t)*4);g.save();g.translate(W/2,H*.3);g.scale(k,k);g.rotate(-.05);g.font=`900 10px ${FONT}`;const w=g.measureText(bn.s).width+16;g.fillStyle=INK;g.fillRect(-w/2+3,-9,w,20);g.fillStyle='#ffe94d';g.fillRect(-w/2,-12,w,20);g.lineWidth=1.5;g.strokeStyle=INK;g.strokeRect(-w/2,-12,w,20);g.fillStyle=INK;g.textAlign='center';g.textBaseline='middle';g.fillText(bn.s,0,-1.5);g.restore()}}
function render(t){dc.setTransform(1,0,0,1,0,0);dc.fillStyle='#05070d';dc.fillRect(0,0,CW,CH);if(!G)return;
  if(OX>4){const sg=dc.createLinearGradient(0,0,CW,0);sg.addColorStop(0,'#0b1730');sg.addColorStop(.5,'#16305a');sg.addColorStop(1,'#0b1730');dc.fillStyle=sg;dc.fillRect(0,0,CW,CH)}
  const sh=G.shake>0?(Math.random()-.5)*G.shake*8:0;dc.save();dc.beginPath();dc.rect(OX,OY,W*SC,H*SC);dc.clip();dc.setTransform(SC,0,0,SC,OX+sh*SC,OY);const g=dc;
  drawBG(g,t);drawClouds(g,false);
  for(const e of G.en)drawEnemy(g,e,t);
  const P=pl();if(G.state!=='over'||P.inv>2){g.globalAlpha=.25;g.save();g.translate(P.x+14,P.y+24);g.scale(.55,.55);g.fillStyle='#000';g.beginPath();g.moveTo(0,-16);g.lineTo(4,-2);g.lineTo(15,6);g.lineTo(15,9);g.lineTo(4,8);g.lineTo(7,13);g.lineTo(-7,13);g.lineTo(-4,8);g.lineTo(-15,9);g.lineTo(-15,6);g.lineTo(-4,-2);g.closePath();g.fill();g.restore();g.globalAlpha=1}
  drawItems(g,t);drawBullets(g,t);
  drawGren(g,t);
  if(G.state!=='over'&&!(P.inv>0&&(t*14|0)%2)){if(P.stealth>0){g.save();g.globalCompositeOperation='lighter';const sr=22+Math.sin(t*6)*2,sg=g.createRadialGradient(P.x,P.y,2,P.x,P.y,sr);sg.addColorStop(0,'rgba(170,100,255,.45)');sg.addColorStop(1,'rgba(120,40,200,0)');g.fillStyle=sg;g.beginPath();g.arc(P.x,P.y,sr,0,7);g.fill();g.restore();g.globalAlpha=(P.stealth<2&&(t*10|0)%2)?.65:.38+Math.sin(t*9)*.08}drawAura(g,P,t,false);drawJet(g,P.x,P.y,1,t,P.bank,{fire:G.state==='play'&&P.ft>.04});drawAura(g,P,t,true);g.globalAlpha=1;if(P.tx!==undefined||P.inv>0){g.beginPath();g.arc(P.x,P.y,P.r,0,7);g.fillStyle='#fff';g.fill();g.lineWidth=.6;g.strokeStyle='#ff2a5a';g.stroke()}}
  drawFX(g,t);drawClouds(g,true);
  if(window.HD2D&&HD2D.on){const X=v=>OX+(v+sh)*SC,Y=v=>OY+v*SC,gl=[],s2=G.stage===2;
    for(const b of G.bul)gl.push([X(b.x),Y(b.y),7*SC,'255,190,90',.55]);for(const b of G.eb)gl.push([X(b.x),Y(b.y),6*SC,'255,70,150',.5]);
    for(const f of G.fx)if(f.k==='boom')gl.push([X(f.x),Y(f.y),34*(f.s||1)*SC,'255,160,60',1-f.t/f.life]);
    if(G.state!=='over')gl.push([X(P.x),Y(P.y+13),11*SC,'120,200,255',.7]);
    const bw=W*SC,bh=H*SC,sun=s2?'210,255,170':'255,240,200';
    HD2D.post(dc,{x:OX,y:OY,w:bw,h:bh,t,bloom:.6,pow:2,glows:gl,dof:[.05,.15,.9,.97],vig:.45,
      beams:[[OX,OY,OX+bw*.6,OY+bh*.7,[OX,OY,OX+bw*.18,OY,OX+bw*.75,OY+bh,OX+bw*.45,OY+bh],sun,.07+.02*Math.sin(t*.7)],[OX,OY,OX+bw*.4,OY+bh*.8,[OX,OY+bh*.05,OX,OY+bh*.2,OX+bw*.3,OY+bh,OX+bw*.12,OY+bh],sun,.05]],
      grade:s2?['rgba(40,120,80,.5)','rgba(255,190,110,.4)']:['rgba(70,140,255,.45)','rgba(255,180,100,.4)'],
      motes:{n:22,key:'shm'+G.stage,col:s2?'200,255,150':'255,250,230',vy:s2?-3:8,a:.3,r:.007}})}
  drawTexts(g);
  if(G.flash>0){g.fillStyle=`rgba(255,250,230,${Math.min(.8,G.flash*2)})`;g.fillRect(0,0,W,H)}
  if(G.state==='play'||G.state==='bossdie'||G.state==='pause')hud(g);
  dc.restore();dc.lineWidth=Math.max(3,SC*1.2);dc.strokeStyle=INK;dc.strokeRect(OX,OY,W*SC,H*SC)}

/* ====================== 迴圈與介面 ====================== */
function resize(){DPR=Math.min(2,devicePixelRatio||1);CW=cv.width=innerWidth*DPR|0;CH=cv.height=innerHeight*DPR|0;H=Math.round(Math.max(300,Math.min(400,W*innerHeight/innerWidth)));SC=Math.min(CW/W,CH/H);OX=(CW-W*SC)/2;OY=(CH-H*SC)/2;if(G){const P=G.pl;P.y=Math.min(P.y,H-14)}}
function loop(now){if(!SHM.on)return;const dt=Math.min(.05,(now-last)/1000);last=now;if(G&&G.state!=='pause'&&G.state!=='title')step(dt);else if(G){G.scroll+=40*dt;G.t+=dt;for(const c of G.clouds){c.y+=55*c.v*dt;if(c.y>H+60){c.y=-90;c.x=Math.random()*W}}}
  render(now/1000);const lg=ovEl.querySelector('.slogo');if(lg&&!ovEl.hidden)drawLogo(lg,now/1000);raf=requestAnimationFrame(loop)}
const btn=(id,cls,txt)=>`<button class="sbtn ${cls}" id="${id}">${txt}</button>`;
function showOv(k){ovEl.hidden=false;const sc=G?G.score:0;
  if(k==='title'){ovEl.innerHTML=`<div class="sbox"><canvas class="slogo" width="1000" height="700"></canvas><p>外星幽浮大舉入侵!藍浪和小波開著閃電戰鬥機升空迎戰,第一關魔王「鋼鐵巨蛾」,第二關魔王「食人花」。</p>
    <div class="wl"><span style="background:#ff5a1f">火=連射</span><span style="background:#e0a800">雷=追蹤</span><span style="background:#2f8fd8">冰=散彈</span><span style="background:#2fa84f">草=穿透+護盾</span></div>
    <p style="margin:4px 0 0;font-weight:900">難度(遊戲中按暫停也能調整)</p>${diffUI()}
    <p style="font-size:12px">單手玩:手指在畫面任何地方拖曳就能移動,會自動射擊。撿到手榴彈會自動丟向最強的敵人;撿到紫色隱形道具會冒出紫色煙霧,8 秒內不會受傷。點兩下或按右下角紫色按鈕放「龍捲風炸彈」。撿彩色膠囊換武器,同顏色會升級。</p>${btn('sGo','o','起飛!')}${btn('sBack','w','回到選單')}</div>`;
    bindDiff(false);
    $('#sGo').onclick=()=>{TD.audio();loopN=0;newRun();G.state='play';ovEl.hidden=true;banner('第一關:幽浮大進攻!',1.8);sfx(523,.1);setTimeout(()=>sfx(784,.15),90)};$('#sBack').onclick=stop}
  else if(k==='pause'){ovEl.innerHTML=`<div class="sbox"><h2>暫停</h2><p style="font-weight:900;margin:2px">調整難度(馬上生效)</p>${diffUI()}${btn('sRes','o','繼續')}${btn('sRe','b','重新開始')}${btn('sBack','w','回到選單')}</div>`;bindDiff(true);$('#sRes').onclick=()=>{ovEl.hidden=true;G.state='play'};$('#sRe').onclick=()=>{newRun();showOv('title')};$('#sBack').onclick=stop}
  else if(k==='over'||k==='win'){if(sc>G.hi){G.hi=sc;try{localStorage.setItem('shmHi',sc)}catch(e){}}
    ovEl.innerHTML=`<div class="sbox"><h2 style="color:${k==='win'?'#ffd23f':'#ff6b6b'}">${k==='win'?'任務完成!':'飛機被擊落了…'}</h2><p>${k==='win'?'鋼鐵巨蛾和食人花都被打倒了!天空和森林恢復和平!':'再試一次!記得撿膠囊升級武器。'}</p><p style="font-size:20px;color:#111">分數 ${sc}${sc>=G.hi&&sc>0?' 🏆新紀錄':''}</p>
    ${k==='win'?btn('sNext','o','下一輪(更難)'):''}${btn('sRe','b','再玩一次')}${btn('sBack','w','回到選單')}</div>`;
    if(k==='win')$('#sNext').onclick=()=>{const s=G.score,l=G.lives,b=G.bombs,w=G.pl.wpn,lv=G.pl.lv;loopN++;newRun();Object.assign(G,{score:s,lives:l,bombs:Math.max(3,b),state:'play'});G.pl.wpn=w;G.pl.lv=lv;ovEl.hidden=true;banner('第 '+(loopN+1)+' 輪!',2)};
    $('#sRe').onclick=()=>{loopN=0;newRun();G.state='play';ovEl.hidden=true};$('#sBack').onclick=stop}}
const $=s=>root.querySelector(s);
function toL(e){const r=cv.getBoundingClientRect();return[((e.clientX-r.left)*DPR-OX)/SC,((e.clientY-r.top)*DPR-OY)/SC]}
cv.addEventListener('pointerdown',e=>{if(!G||G.state!=='play')return;e.preventDefault();const[x,y]=toL(e);
  if(x>W-20&&y<20){G.state='pause';showOv('pause');return}if((x-(W-20))**2+(y-(H-22))**2<16*16){bomb();return}
  const now=performance.now();if(now-lastTap<280){bomb();lastTap=0}else lastTap=now;
  drag={id:e.pointerId,sx:x,sy:y,px:G.pl.x,py:G.pl.y};try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId||!G)return;const[x,y]=toL(e);const s=1.25;G.pl.tx=Math.max(8,Math.min(W-8,drag.px+(x-drag.sx)*s));G.pl.ty=Math.max(20,Math.min(H-14,drag.py+(y-drag.sy)*s));if(G.pl.tx<=8||G.pl.tx>=W-8){drag.sx=x;drag.px=G.pl.tx}if(G.pl.ty<=20||G.pl.ty>=H-14){drag.sy=y;drag.py=G.pl.ty}});
const up=e=>{if(drag&&drag.id===e.pointerId){drag=null;if(G)G.pl.tx=undefined}};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
addEventListener('keydown',e=>{if(!SHM.on)return;K[e.code]=1;if(!G)return;if((e.code==='Space'||e.code==='KeyX')&&G.state==='play'){bomb();e.preventDefault()}if((e.code==='KeyP'||e.code==='Escape')){if(G.state==='play'){G.state='pause';showOv('pause')}else if(G.state==='pause'){G.state='play';ovEl.hidden=true}}if(e.code.startsWith('Arrow'))e.preventDefault()});
addEventListener('keyup',e=>{K[e.code]=0});
addEventListener('resize',()=>SHM.on&&resize());
document.addEventListener('visibilitychange',()=>{if(document.hidden&&SHM.on&&G&&G.state==='play'){G.state='pause';showOv('pause')}});
let inited=false;
function start(){if(!inited){genSprites();inited=true}try{TD.audio()}catch(e){}root.hidden=false;document.body.classList.add('shm');SHM.on=true;
  const el=document.documentElement;try{if(!(document.fullscreenElement||document.webkitFullscreenElement)){const f=el.requestFullscreen||el.webkitRequestFullscreen;const p=f&&f.call(el,{navigationUI:'hide'});p&&p.then&&p.then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('portrait').catch(()=>{})).catch(()=>{})}}catch(e){}
  resize();newRun();showOv('title');last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
function stop(){SHM.on=false;cancelAnimationFrame(raf);root.hidden=true;document.body.classList.remove('shm');for(const k in K)K[k]=0;try{screen.orientation&&screen.orientation.unlock&&screen.orientation.unlock()}catch(e){}G=null;TD.showTitle()}
const art={CL,TER,plant:drawPlant,shroom:drawShroom,jet:drawJet,saucer:drawSaucer,moth:drawMoth,spinner:drawSpinner,logo:drawLogo,init:()=>{if(!inited){genSprites();inited=true}}};
const SHM=window.SHM={on:false,start,stop,art,_g:()=>G};
})();
