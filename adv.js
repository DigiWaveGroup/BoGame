/* 忍者龜小波龍捲風・卷軸冒險模式(卡通風格) */
(()=>{
const TD=window.TD,$=s=>document.querySelector(s);
const VH=100,LH=192,TL=16,ROWS=12,LEN=240,CASTLE=200,ARENA=214;
const root=$('#adv'),disp=$('#ac'),dc=disp.getContext('2d');
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
let DW=0,DH=0,SC=1,LW=320,OX=0,OY=0;
const sfx=(...a)=>TD.sfx(...a),noise=(...a)=>TD.noise(...a);

/* ---------- 光暈貼圖 ---------- */
const GLOW={};
function glow(col){if(GLOW[col])return GLOW[col];const c=mk(128,128),g=c.getContext('2d'),gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,col);gr.addColorStop(.35,col.replace(/[\d.]+\)$/,'0.45)'));gr.addColorStop(1,col.replace(/[\d.]+\)$/,'0)'));g.fillStyle=gr;g.fillRect(0,0,128,128);return GLOW[col]=c}
const LC={warm:'rgba(255,205,130,1)',fire:'rgba(255,140,50,1)',ice:'rgba(150,230,255,1)',bolt:'rgba(255,245,170,1)',slime:'rgba(120,230,110,1)',gold:'rgba(255,215,90,1)',blue:'rgba(110,170,255,1)',white:'rgba(255,255,255,1)',purple:'rgba(200,120,255,1)',red:'rgba(255,90,90,1)',moon:'rgba(150,170,255,1)'};

const WC={none:'#d8b070',fire:'#ff8a3a',ice:'#9fe8ff',thunder:'#ffe35a'};
const WN={none:'長棍',fire:'火焰刀',ice:'冰刀',thunder:'雷刀'};
const CHARS=[
 {id:'blue',name:'藍浪',mk:'#2f7fe0',w:'katana',wn:'日本刀',wc:'#e6f2ff',reach:26,dmg:2,cd:.3,kb:0,fx:'slash',desc:'一刀 2 傷害,攻守平衡',stat:[3,3,3]},
 {id:'red',name:'紅焰',mk:'#e5333b',w:'twin',wn:'雙刀',wc:'#ffd0d0',reach:20,dmg:1,cd:.15,kb:0,fx:'slash',desc:'出手超快,連續砍',stat:[2,5,2]},
 {id:'orange',name:'橘風',mk:'#ff8c1a',w:'spear',wn:'長槍',wc:'#ffd9a0',reach:42,dmg:1,cd:.36,kb:10,fx:'thrust',desc:'攻擊距離最遠,還能擊退',stat:[2,2,5]},
 {id:'purple',name:'小波',mk:'#8a3fd1',w:'staff',wn:'長棍',wc:'#d8b070',reach:32,dmg:1,cd:.28,kb:8,fx:'thrust',desc:'打得遠、擊退老鼠',stat:[2,3,4]}];
const DIFFS={easy:{id:'easy',name:'簡單',hp:8,spd:.8,boss:.7},normal:{id:'normal',name:'普通',hp:6,spd:1,boss:1},hard:{id:'hard',name:'困難',hp:4,spd:1.2,boss:1.3}};
let DIFF=DIFFS[(()=>{try{return localStorage.getItem('turtleDiff')}catch(e){}})()]||DIFFS.normal;
let HERO=CHARS[0];function setHero(i){HERO=CHARS[i];WN.none=HERO.wn;WC.none=HERO.wc}setHero(0);
const WL={none:LC.warm,fire:LC.fire,ice:LC.ice,thunder:LC.bolt};

/* ---------- 關卡 ---------- */
let M,levelTex,midS,midC,farS,farCa,G,pl;
const BI={};
function buildLevel(){
  M=[...Array(ROWS)].map(()=>Array(LEN).fill('.'));
  const fill=(c0,c1,r0,r1,ch)=>{for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++)if(c>=0&&c<LEN&&r>=0&&r<ROWS)M[r][c]=ch};
  fill(0,LEN-1,10,11,'#');
  for(const[s,l]of[[16,3],[33,4],[51,3],[69,5],[94,4],[117,3],[131,6],[159,4],[177,5],[193,3]]){fill(s,s+l-1,10,11,'.');fill(s,s+l-1,11,11,'W')}
  for(const[c,w,h]of[[24,4,8],[42,3,9],[58,6,8],[84,4,7],[102,5,8],[122,3,8],[148,6,7],[166,4,8],[184,3,9],[206,2,8]])fill(c,c+w-1,h,9,'#');
  for(const[c,w,r]of[[11,3,7],[31,3,7],[34,3,5],[50,4,7],[67,3,6],[71,3,7],[89,4,5],[96,3,7],[110,3,6],[130,3,7],[134,3,5],[154,4,5],[158,3,7],[175,3,6],[180,3,7],[192,4,7]])fill(c,c+w-1,r,r,'=');
  fill(LEN-1,LEN-1,0,9,'#');fill(ARENA-2,ARENA-2,0,3,'#');
  for(const k in BI)delete BI[k];
  for(const[c,r,t]of[[8,6,'apple'],[20,6,'candy'],[38,5,'flame'],[56,5,'candy'],[76,6,'apple'],[92,3,'candy'],[113,5,'flame'],[127,5,'apple'],[145,4,'candy'],[163,5,'apple'],[188,6,'candy'],[203,5,'apple']]){M[r][c]='?';BI[c+','+r]=t}
}
const solidT=(c,r)=>{if(c<0)return true;if(c>=LEN||r<0||r>=ROWS)return false;const t=M[r][c];return t==='#'||t==='?'||t==='B'};
const solid=(c,r)=>solidT(c,r)||(G&&G.bossOn&&c===ARENA-2&&r>=4&&r<=9);
const plat=(c,r)=>c>=0&&c<LEN&&r>=0&&r<ROWS&&M[r][c]==='=';
const surf=c=>{for(let r=0;r<ROWS;r++)if(solidT(c,r)||plat(c,r))return r;return ROWS};

const OUT='#2b2238',FONT='"Arial Rounded MT Bold","PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif';
const BQ=4,TQ=8,T={};
function vnoise(w,h,cell,oct,seed,col,lo,hi,amax){const c=mk(w,h),x=c.getContext('2d'),id=x.createImageData(w,h),d=id.data,R=rng(seed),gs=[];
  for(let o=0;o<oct;o++){const cs=Math.max(1,cell>>o),gw=Math.max(1,Math.round(w/cs)),gh=Math.max(1,Math.round(h/cs)),a=new Float32Array(gw*gh);for(let i=0;i<a.length;i++)a[i]=R();gs.push({cs,gw,gh,a})}
  for(let y=0;y<h;y++)for(let X=0;X<w;X++){let v=0,amp=1,tot=0;for(const q of gs){const fx=X/q.cs,fy=y/q.cs,ix=fx|0,iy=fy|0,tx=fx-ix,ty=fy-iy,sx=tx*tx*(3-2*tx),sy=ty*ty*(3-2*ty),a=q.a,gw=q.gw,i0=(iy%q.gh)*gw,i1=((iy+1)%q.gh)*gw,x0=ix%gw,x1=(ix+1)%gw;
      const v0=a[i0+x0]+(a[i0+x1]-a[i0+x0])*sx,v1=a[i1+x0]+(a[i1+x1]-a[i1+x0])*sx;v+=(v0+(v1-v0)*sy)*amp;tot+=amp;amp*=.5}
    v/=tot;const t=Math.max(0,Math.min(1,(v-lo)/(hi-lo))),k=(y*w+X)*4;d[k]=col[0];d[k+1]=col[1];d[k+2]=col[2];d[k+3]=t*t*(3-2*t)*amax*255}
  x.putImageData(id,0,0);return c}
let GRP=null;function grain(g,W,H,a,comp='overlay'){if(!GRP){const c=mk(96,96),x=c.getContext('2d'),id=x.createImageData(96,96);for(let i=0;i<id.data.length;i+=4){const v=Math.random()*255|0;id.data[i]=id.data[i+1]=id.data[i+2]=v;id.data[i+3]=255}x.putImageData(id,0,0);GRP=c}
  g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation=comp;g.globalAlpha=a;g.fillStyle=g.createPattern(GRP,'repeat');g.fillRect(0,0,W,H);g.restore()}
const Rr=(g,x,y,w,h,r)=>{g.beginPath();g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h)};
function bevelBlock(g,x,y,w,h,col,R){const gr=g.createLinearGradient(x,y,x,y+h);gr.addColorStop(0,mixc(col,'#ffffff',.1));gr.addColorStop(1,mixc(col,'#000000',.22));Rr(g,x,y,w,h,Math.min(w,h)*.18);g.fillStyle=gr;g.fill();
  g.lineWidth=.5;g.strokeStyle='rgba(255,255,255,.13)';g.beginPath();g.moveTo(x+.6,y+h-.8);g.lineTo(x+.6,y+.6);g.lineTo(x+w-.8,y+.6);g.stroke();g.strokeStyle='rgba(0,0,0,.4)';g.beginPath();g.moveTo(x+w-.4,y+1);g.lineTo(x+w-.4,y+h-.4);g.lineTo(x+1,y+h-.4);g.stroke();
  for(let i=0;i<(w*h/90|0);i++){g.fillStyle=R()<.5?'rgba(0,0,0,.22)':'rgba(255,255,255,.07)';g.beginPath();g.ellipse(x+1+R()*(w-2),y+1+R()*(h-2),.3+R()*.9,.2+R()*.6,R()*3,0,7);g.fill()}}
function bricks(g,W,H,rowH,wmin,wmax,cols,R,top=0){for(let y=top;y<H;y+=rowH){let x=-R()*wmax;while(x<W){const w=wmin+R()*(wmax-wmin),c=mixc(cols[R()*cols.length|0],R()<.5?'#000000':'#ffffff',R()*.08);for(const ox of[0,-W,W])if(x+ox<W&&x+ox+w>0)bevelBlock(g,x+ox+.5,y+.5,w-1,rowH-1,c,rng(Math.abs((x*97+y*31)|0)+7));x+=w}}}
function innerShadow(g,path,blur,col){g.save();path();g.clip();g.shadowColor=col;g.shadowBlur=blur*BQ;g.beginPath();g.rect(-2000,-2000,5000,5000);path(true);g.fillStyle='#000';g.fill('evenodd');g.restore()}
function pipeGrad(g,x0,y0,x1,y1,base){const gr=g.createLinearGradient(x0,y0,x1,y1);gr.addColorStop(0,'#1a1816');gr.addColorStop(.18,mixc(base,'#000000',.2));gr.addColorStop(.38,mixc(base,'#ffffff',.45));gr.addColorStop(.55,base);gr.addColorStop(1,'#141210');return gr}
function buildTex(){
  const dirt=s=>{const c=mk(16*TQ,16*TQ),g=c.getContext('2d'),R=rng(s);g.scale(TQ,TQ);g.fillStyle='#86684a';g.fillRect(0,0,16,16);
    g.drawImage(vnoise(32,32,8,3,s,[60,40,24],.35,.75,.7),0,0,16,16);g.drawImage(vnoise(32,32,8,3,s+9,[170,140,100],.6,.85,.45),0,0,16,16);
    for(let i=0;i<5;i++){const x=2+R()*12,y=2+R()*12,r=.6+R()*1.3,cc=['#9a9086','#7a6e64','#b0a494','#8a7a66'][R()*4|0];g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(x+.3,y+.4,r,r*.75,0,0,7);g.fill();
      const gr=g.createRadialGradient(x-r*.3,y-r*.3,.05,x,y,r);gr.addColorStop(0,mixc(cc,'#ffffff',.35));gr.addColorStop(1,mixc(cc,'#000000',.25));g.fillStyle=gr;g.beginPath();g.ellipse(x,y,r,r*.75,R(),0,7);g.fill()}
    g.strokeStyle='rgba(60,36,20,.55)';g.lineWidth=.3;for(let i=0;i<2;i++){g.beginPath();let x=R()*16,y=R()*16;g.moveTo(x,y);for(let k=0;k<4;k++){x+=(R()-.5)*4;y+=R()*2.5;g.lineTo(x,y)}g.stroke()}
    grain(g,c.width,c.height,.25);return c};
  const stone=s=>{const c=mk(16*TQ,16*TQ),g=c.getContext('2d'),R=rng(s);g.scale(TQ,TQ);g.fillStyle='#2a2434';g.fillRect(0,0,16,16);
    const cols=['#7d7590','#736b86','#857d98','#6c6680'];bevelBlock(g,.4,.4,s%2?9:15.2,7.2,cols[R()*4|0],R);if(s%2)bevelBlock(g,9.8,.4,5.8,7.2,cols[R()*4|0],R);bevelBlock(g,.4,8.4,s%2?15.2:6,7.2,cols[R()*4|0],R);if(!(s%2))bevelBlock(g,6.8,8.4,8.8,7.2,cols[R()*4|0],R);
    g.drawImage(vnoise(32,32,8,3,s,[30,26,40],.5,.85,.5),0,0,16,16);
    if(R()<.5){g.strokeStyle='rgba(20,16,30,.6)';g.lineWidth=.3;g.beginPath();let x=2+R()*12,y=1+R()*4;g.moveTo(x,y);for(let k=0;k<4;k++){x+=(R()-.5)*3;y+=1+R()*2;g.lineTo(x,y)}g.stroke()}
    grain(g,c.width,c.height,.22);return c};
  const grass=s=>{const c=mk(16*TQ,16*TQ),g=c.getContext('2d'),R=rng(s);g.scale(TQ,TQ);g.translate(0,6);
    const sh=g.createLinearGradient(0,3,0,8);sh.addColorStop(0,'rgba(20,10,0,.45)');sh.addColorStop(1,'rgba(20,10,0,0)');g.fillStyle=sh;g.fillRect(0,3,16,5);
    g.beginPath();g.moveTo(0,-.6);g.lineTo(16,-.6);g.lineTo(16,3.4);for(let x=16;x>=0;x-=2){g.quadraticCurveTo(x-1,3.4+R()*2.4,x-2,3.2+R()*.8)}g.closePath();
    const tg=g.createLinearGradient(0,-1,0,5);tg.addColorStop(0,'#7cc84a');tg.addColorStop(.5,'#4f9a34');tg.addColorStop(1,'#2f6a24');g.fillStyle=tg;g.fill();
    g.save();g.clip();g.drawImage(vnoise(32,16,8,3,s,[30,70,20],.45,.8,.6),0,-1,16,6);g.drawImage(vnoise(32,16,4,2,s+5,[170,230,110],.6,.85,.4),0,-1,16,6);g.restore();
    g.strokeStyle='rgba(50,30,10,.6)';g.lineWidth=.25;for(let i=0;i<4;i++){const x=R()*16;g.beginPath();g.moveTo(x,3.5);g.quadraticCurveTo(x+(R()-.5)*2,5,x+(R()-.5)*2,5.5+R()*2);g.stroke()}
    const blade=(x,h,lean,col)=>{for(const ox of[0,-16,16]){const bx=x+ox;if(bx<-2||bx>18)continue;g.beginPath();g.moveTo(bx-.45,1.2);g.quadraticCurveTo(bx+lean*.4,-h*.5,bx+lean,-h);g.quadraticCurveTo(bx+lean*.4+.2,-h*.5,bx+.45,1.2);g.closePath();
      const gr=g.createLinearGradient(0,1.2,0,-h);gr.addColorStop(0,mixc(col,'#000000',.45));gr.addColorStop(1,mixc(col,'#ffffff',.25));g.fillStyle=gr;g.fill()}};
    for(let i=0;i<60;i++)blade(R()*16,1.5+R()*3.2,(R()-.5)*2.6,['#4f9a34','#62b23e','#3e8a2c','#78c44c','#5aa83a'][R()*5|0]);
    for(let i=0;i<30;i++)blade(R()*16,1+R()*2,(R()-.5)*2,['#86d256','#9ae066','#6cbc44'][R()*3|0]);
    if(s%3===0)for(let i=0;i<2;i++){const x=2+R()*12,y=-1-R()*2;g.fillStyle=R()<.5?'#fff6d0':'#ffe060';for(let k=0;k<5;k++){g.beginPath();g.arc(x+Math.cos(k*1.26)*.5,y+Math.sin(k*1.26)*.5,.35,0,7);g.fill()}g.fillStyle='#e0a020';g.beginPath();g.arc(x,y,.3,0,7);g.fill()}
    return c};
  const ledge=s=>{const c=mk(16*TQ,6*TQ),g=c.getContext('2d'),R=rng(s);g.scale(TQ,TQ);bevelBlock(g,0,.3,16,4.6,'#a59cc0',R);g.drawImage(vnoise(32,8,8,2,s,[40,30,60],.5,.85,.45),0,0,16,5);grain(g,c.width,c.height,.2);return c};
  const plank=(s,base)=>{const c=mk(16*TQ,6*TQ),g=c.getContext('2d'),R=rng(s);g.scale(TQ,TQ);const gr=g.createLinearGradient(0,0,0,5.5);gr.addColorStop(0,mixc(base,'#ffffff',.2));gr.addColorStop(1,mixc(base,'#000000',.3));Rr(g,0,0,16,5.5,1.6);g.fillStyle=gr;g.fill();
    g.save();g.clip();g.strokeStyle=mixc(base,'#000000',.35);g.globalAlpha=.55;g.lineWidth=.22;for(let i=0;i<7;i++){const y=.6+i*.7+R()*.3;g.beginPath();g.moveTo(0,y);for(let x=0;x<=16;x+=2)g.lineTo(x,y+Math.sin(x*.6+i+s)*.25);g.stroke()}
    const kx=3+R()*10;g.globalAlpha=.8;g.beginPath();g.ellipse(kx,2.8,1,.6,0,0,7);g.stroke();g.beginPath();g.ellipse(kx,2.8,.4,.25,0,0,7);g.fillStyle=mixc(base,'#000000',.45);g.fill();g.restore();
    for(const nx of[2.6,13.4]){const ng=g.createRadialGradient(nx-.2,2.6,.05,nx,2.8,.7);ng.addColorStop(0,'#e8e8f0');ng.addColorStop(1,'#4a4a56');g.fillStyle=ng;g.beginPath();g.arc(nx,2.8,.6,0,7);g.fill()}
    grain(g,c.width,c.height,.2);return c};
  T.dirt=[1,2,3,4].map(dirt);T.stone=[1,2,3,4].map(stone);T.grass=[3,5,6,7].map(grass);T.ledge=[1,2].map(ledge);T.plank=[1,2].map(s=>plank(s,'#c8915a'));T.plankC=[1,2].map(s=>plank(s,'#9a8ab8'));
}
function buildBG(){if(!T.dirt)buildTex();
  const W1=512,W2=640;
  const vign=(g,W)=>{const gr=g.createLinearGradient(0,0,0,LH);gr.addColorStop(0,'rgba(0,0,0,.45)');gr.addColorStop(.3,'rgba(0,0,0,0)');gr.addColorStop(.8,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.35)');g.fillStyle=gr;g.fillRect(0,0,W,LH)};
  const archPath=(g,cx,top,r,bot)=>nb=>{if(!nb)g.beginPath();g.arc(cx,top+r,r,Math.PI,0);g.lineTo(cx+r,bot);g.lineTo(cx-r,bot);g.closePath()};
  const voussoir=(g,cx,cy,r1,r2,bot,cols,R)=>{const n=13;for(let i=0;i<n;i++){const a0=Math.PI+i*Math.PI/n+.012,a1=Math.PI+(i+1)*Math.PI/n-.012,c=cols[R()*cols.length|0];g.beginPath();g.arc(cx,cy,r2,a0,a1);g.arc(cx,cy,r1,a1,a0,true);g.closePath();
      const gr=g.createRadialGradient(cx,cy,r1,cx,cy,r2);gr.addColorStop(0,mixc(c,'#000000',.25));gr.addColorStop(.5,mixc(c,'#ffffff',.08));gr.addColorStop(1,mixc(c,'#000000',.15));g.fillStyle=gr;g.fill()}
    for(let y=cy;y<bot;y+=10)for(const sx of[-1,1]){const x=sx<0?cx-r2:cx+r1;bevelBlock(g,x+.3,y+.3,r2-r1-.6,9.4,cols[R()*cols.length|0],R)}};
  const mkMid=cs=>{const c=mk(W1*BQ,LH*BQ),g=c.getContext('2d'),R=rng(cs?31:17);g.scale(BQ,BQ);
    if(!cs){g.fillStyle='#232b28';g.fillRect(0,0,W1,LH);bricks(g,W1,LH,10,20,32,['#56645c','#4e5c55','#5d6a60','#4a5650','#606a5e','#53605a'],R);
      g.drawImage(vnoise(256,96,32,4,11,[18,24,20],.4,.85,.75),0,0,W1,LH);
      g.drawImage(vnoise(256,96,16,4,12,[64,104,44],.62,.85,.75),0,0,W1,LH);
      for(let i=0;i<46;i++){const x=R()*W1,y0=R()*60,l=20+R()*90,w=.4+R()*1.6,gr=g.createLinearGradient(0,y0,0,y0+l);gr.addColorStop(0,'rgba(12,18,14,.5)');gr.addColorStop(1,'rgba(12,18,14,0)');g.fillStyle=gr;g.fillRect(x,y0,w,l)}
      for(let i=0;i<14;i++){const x=R()*W1,y0=30+R()*40,l=30+R()*60,gr=g.createLinearGradient(0,y0,0,y0+l);gr.addColorStop(0,'rgba(190,230,215,0)');gr.addColorStop(.5,'rgba(190,230,215,.09)');gr.addColorStop(1,'rgba(190,230,215,0)');g.fillStyle=gr;g.fillRect(x,y0,.6,l)}
      const AR=[[128,46,54],[384,46,54]];
      g.globalCompositeOperation='destination-out';for(const[cx,top,r]of AR){archPath(g,cx,top,r,LH)();g.fill()}g.globalCompositeOperation='source-over';
      for(const[cx,top,r]of AR){innerShadow(g,archPath(g,cx,top-1,r+1,LH+20),10,'rgba(0,0,0,.95)');voussoir(g,cx,top+r,r,r+10,LH,['#6a766c','#5e6a62','#707a6e','#646e66'],R)}
      for(const[cx,top,r]of AR){g.drawImage(vnoise(64,48,16,3,cx|0,[18,24,20],.45,.85,.6),cx-r-12,top-12,2*r+24,90)}
      // 水管
      g.save();Rr(g,-4,24,W1+8,11,0);g.fillStyle=pipeGrad(g,0,24,0,35,'#8a7460');g.fill();g.clip();g.drawImage(vnoise(256,8,8,3,21,[150,70,30],.55,.8,.85),0,24,W1,11);g.drawImage(vnoise(256,8,4,2,22,[40,30,20],.6,.85,.6),0,24,W1,11);g.restore();
      for(let x=30;x<W1;x+=64){g.fillStyle=pipeGrad(g,0,21.5,0,37.5,'#7a6650');g.fillRect(x,21.5,8,16);g.fillStyle='rgba(0,0,0,.4)';g.fillRect(x+8,22,1,15);for(const yy of[24,35]){const bg=g.createRadialGradient(x+3.6,yy-.4,.1,x+4,yy,1.1);bg.addColorStop(0,'#d8c8b0');bg.addColorStop(1,'#3a3028');g.fillStyle=bg;g.beginPath();g.arc(x+4,yy,1,0,7);g.fill()}}
      g.save();g.fillStyle=pipeGrad(g,246,0,258,0,'#8a7460');g.fillRect(246,35,12,96);g.beginPath();g.rect(246,35,12,96);g.clip();g.drawImage(vnoise(8,64,8,3,23,[150,70,30],.5,.8,.85),246,35,12,96);g.restore();
      g.fillStyle=pipeGrad(g,243,0,261,0,'#6a5a48');g.fillRect(243,128,18,6);
      const wg=g.createLinearGradient(248,0,256,0);wg.addColorStop(0,'rgba(150,200,170,.15)');wg.addColorStop(.5,'rgba(210,240,220,.5)');wg.addColorStop(1,'rgba(150,200,170,.15)');g.fillStyle=wg;g.fillRect(248,134,8,LH);
      for(const gx of[150,410]){g.fillStyle='#0c1210';g.fillRect(gx,2,30,12);for(let i=0;i<6;i++){g.fillStyle=pipeGrad(g,gx+i*5,0,gx+i*5+2.6,0,'#5a5e5a');g.fillRect(gx+1+i*5,2,2.6,12)}
        g.save();g.globalCompositeOperation='lighter';const lg=g.createLinearGradient(0,14,0,150);lg.addColorStop(0,'rgba(255,240,190,.22)');lg.addColorStop(1,'rgba(255,240,190,0)');g.fillStyle=lg;g.beginPath();g.moveTo(gx,14);g.lineTo(gx+30,14);g.lineTo(gx+62,150);g.lineTo(gx+8,150);g.closePath();g.fill();g.restore()}
      vign(g,W1);grain(g,c.width,c.height,.18);
    }else{g.fillStyle='#1a1622';g.fillRect(0,0,W1,LH);bricks(g,W1,LH,16,22,46,['#5a5466','#4f4a5c','#635c70','#56505f','#4a4556','#5e5868'],R);
      g.drawImage(vnoise(256,96,32,4,41,[16,12,24],.4,.85,.7),0,0,W1,LH);g.drawImage(vnoise(256,96,16,3,42,[60,80,50],.7,.88,.5),0,0,W1,LH);
      g.strokeStyle='rgba(15,10,25,.6)';g.lineWidth=.35;for(let i=0;i<18;i++){g.beginPath();let x=R()*W1,y=R()*LH;g.moveTo(x,y);for(let k=0;k<5;k++){x+=(R()-.5)*6;y+=1+R()*4;g.lineTo(x,y)}g.stroke()}
      const WN2=[[112,40,22],[368,40,22]];
      g.globalCompositeOperation='destination-out';for(const[cx,top,r]of WN2){archPath(g,cx,top,r,126)();g.fill()}g.globalCompositeOperation='source-over';
      for(const[cx,top,r]of WN2){innerShadow(g,archPath(g,cx,top,r,126),6,'rgba(0,0,0,.9)');voussoir(g,cx,top+r,r,r+7,126,['#6e6880','#625c74','#767088'],R);
        for(let i=-2;i<=2;i++){g.fillStyle=pipeGrad(g,cx+i*8-1.2,0,cx+i*8+1.2,0,'#4a4650');g.fillRect(cx+i*8-1.2,top+(Math.abs(i)>1?14:2),2.4,126-top)}g.fillStyle=pipeGrad(g,0,86,0,89,'#4a4650');g.fillRect(cx-r,86,2*r,3);
        g.fillStyle=pipeGrad(g,0,124,0,132,'#8a8298');g.fillRect(cx-r-10,124,2*r+20,7);g.fillStyle='rgba(0,0,0,.4)';g.fillRect(cx-r-10,131,2*r+20,2)}
      for(const bx of[230,486]){g.save();g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=6*BQ;g.shadowOffsetX=2*BQ;g.shadowOffsetY=2*BQ;g.beginPath();g.moveTo(bx,22);g.lineTo(bx+24,22);g.lineTo(bx+24,94);g.lineTo(bx+12,84);g.lineTo(bx,94);g.closePath();g.fillStyle='#8a1a26';g.fill();g.restore();
        g.save();g.beginPath();g.moveTo(bx,22);g.lineTo(bx+24,22);g.lineTo(bx+24,94);g.lineTo(bx+12,84);g.lineTo(bx,94);g.closePath();g.clip();const fg3=g.createLinearGradient(bx,0,bx+24,0);[0,.2,.4,.6,.8,1].forEach((t,i)=>fg3.addColorStop(t,i%2?'#a82434':'#6a1018'));g.fillStyle=fg3;g.fillRect(bx,22,24,72);
        const sg=g.createLinearGradient(0,22,0,94);sg.addColorStop(0,'rgba(0,0,0,.35)');sg.addColorStop(.3,'rgba(0,0,0,0)');sg.addColorStop(1,'rgba(0,0,0,.25)');g.fillStyle=sg;g.fillRect(bx,22,24,72);
        g.fillStyle='rgba(230,180,70,.85)';g.fillRect(bx+1.5,22,1.2,70);g.fillRect(bx+21.3,22,1.2,70);g.beginPath();g.arc(bx+12,50,7,0,7);const eg=g.createRadialGradient(bx+10,48,.5,bx+12,50,7);eg.addColorStop(0,'#fff0a0');eg.addColorStop(1,'#a07010');g.fillStyle=eg;g.fill();g.fillStyle='#4a0c14';g.beginPath();g.arc(bx+12,50,4.4,0,7);g.fill();g.restore();
        g.fillStyle=pipeGrad(g,0,19,0,23,'#a08040');g.fillRect(bx-4,19,32,3.6)}
      vign(g,W1);grain(g,c.width,c.height,.18)}
    return c};
  midS=mkMid(0);midC=mkMid(1);
  const mkFar=cs=>{const c=mk(W2*BQ,LH*BQ),g=c.getContext('2d'),R=rng(cs?77:55);g.scale(BQ,BQ);
    if(!cs){const gr=g.createLinearGradient(0,0,0,LH);gr.addColorStop(0,'#0a100e');gr.addColorStop(.6,'#131d1a');gr.addColorStop(1,'#0c1412');g.fillStyle=gr;g.fillRect(0,0,W2,LH);
      for(const vx of[160,480]){for(let i=0;i<9;i++){const s=1-i*.1,r=70*s,top=150-r*2.1,lit=mixc('#4a5a54','#16201d',i/9);g.beginPath();g.arc(vx,top+r,r,Math.PI,0);g.lineTo(vx+r,LH);g.lineTo(vx-r,LH);g.closePath();g.fillStyle=lit;g.fill();
          g.beginPath();g.arc(vx,top+r+4*s,r-8*s,Math.PI,0);g.lineTo(vx+r-8*s,LH);g.lineTo(vx-r+8*s,LH);g.closePath();g.fillStyle=mixc('#1a2421','#0a0f0e',i/9);g.fill()}
        const lg=g.createRadialGradient(vx,118,1,vx,118,46);lg.addColorStop(0,'rgba(255,220,150,.55)');lg.addColorStop(1,'rgba(255,220,150,0)');g.fillStyle=lg;g.fillRect(vx-50,70,100,100)}
      g.drawImage(vnoise(320,96,32,3,61,[10,16,14],.4,.8,.5),0,0,W2,LH);
      const wg=g.createLinearGradient(0,LH-30,0,LH);wg.addColorStop(0,'#24403a');wg.addColorStop(1,'#0e1c18');g.fillStyle=wg;g.fillRect(0,LH-30,W2,30);
      g.strokeStyle='rgba(200,240,220,.18)';g.lineWidth=.4;for(let i=0;i<40;i++){const x=R()*W2,y=LH-28+R()*26;g.beginPath();g.moveTo(x,y);g.lineTo(x+4+R()*12,y);g.stroke()}
      grain(g,c.width,c.height,.15);
    }else{const gr=g.createLinearGradient(0,0,0,LH);gr.addColorStop(0,'#070b24');gr.addColorStop(.55,'#22204a');gr.addColorStop(1,'#4a3462');g.fillStyle=gr;g.fillRect(0,0,W2,LH);
      for(let i=0;i<220;i++){const x=R()*W2,y=R()*120,r=R()<.95?.15+R()*.35:.5+R()*.5;g.globalAlpha=.3+R()*.7;g.fillStyle='#fff';g.beginPath();g.arc(x,y,r,0,7);g.fill();if(r>.5){const sg=g.createRadialGradient(x,y,0,x,y,r*5);sg.addColorStop(0,'rgba(200,210,255,.5)');sg.addColorStop(1,'rgba(200,210,255,0)');g.fillStyle=sg;g.fillRect(x-r*5,y-r*5,r*10,r*10)}}g.globalAlpha=1;
      const mg=g.createRadialGradient(500,46,10,500,46,90);mg.addColorStop(0,'rgba(255,245,210,.4)');mg.addColorStop(1,'rgba(255,245,210,0)');g.fillStyle=mg;g.fillRect(400,0,200,140);
      const mo=g.createRadialGradient(494,40,2,500,46,20);mo.addColorStop(0,'#fffcec');mo.addColorStop(.7,'#ece2c0');mo.addColorStop(1,'#bcb08a');g.fillStyle=mo;g.beginPath();g.arc(500,46,20,0,7);g.fill();
      g.save();g.beginPath();g.arc(500,46,20,0,7);g.clip();g.drawImage(vnoise(40,40,10,3,71,[140,128,96],.5,.75,.55),480,26,40,40);g.restore();
      g.drawImage(vnoise(320,64,64,4,72,[150,140,190],.55,.85,.35),0,10,W2,90);
      const ridge=(base,amp,col,seed)=>{const r2=rng(seed);g.beginPath();g.moveTo(0,LH);let y=base;for(let x=0;x<=W2;x+=8){y=base-Math.abs(Math.sin(x*.012+seed))*amp-r2()*amp*.3;g.lineTo(x,y)}g.lineTo(W2,LH);g.closePath();g.fillStyle=col;g.fill()};
      ridge(140,40,'#2e2850',3);ridge(155,26,'#221e3e',7);
      for(const[x,w,h]of[[30,40,100],[96,64,74],[180,30,128],[250,84,70],[372,40,118],[452,72,90],[566,46,132]]){g.fillStyle='#14102a';g.fillRect(x,LH-h,w,h);g.beginPath();g.moveTo(x-4,LH-h);g.lineTo(x+w/2,LH-h-24);g.lineTo(x+w+4,LH-h);g.fill();for(let k=0;k<w;k+=6)g.fillRect(x+k,LH-h-3,3.4,3);
        for(let k=0;k<3;k++){if(R()<.4)continue;const wx=x+4+R()*(w-8),wy=LH-h+10+R()*(h-30);const wgl=g.createRadialGradient(wx+1,wy+1.5,0,wx+1,wy+1.5,6);wgl.addColorStop(0,'rgba(255,200,100,.5)');wgl.addColorStop(1,'rgba(255,200,100,0)');g.fillStyle=wgl;g.fillRect(wx-5,wy-5,12,12);g.fillStyle='#ffd27a';g.fillRect(wx,wy,2,3)}}
      const fgm=g.createLinearGradient(0,LH-50,0,LH);fgm.addColorStop(0,'rgba(120,100,160,0)');fgm.addColorStop(1,'rgba(120,100,160,.35)');g.fillStyle=fgm;g.fillRect(0,LH-50,W2,50);
      grain(g,c.width,c.height,.12)}
    return c};
  farS=mkFar(0);farCa=mkFar(1);
}

/* ---------- 遊戲狀態 ---------- */
function newRun(){
  buildLevel();if(!midS)buildBG();
  G={shur:[],time:0,camX:0,camY:LH-VH,en:[],pr:[],hp:[],it:[],pt:[],tx:[],bolts:[],fx:[],flash:0,shake:0,score:0,cpi:0,bossOn:false,boss:null,state:'intro',slash:0,dust:[],bump:{},start:performance.now()};
  pl={rocket:0,wing:0,hamT:0,x:40,y:-40,vx:0,vy:0,w:10,h:14,face:1,on:false,coy:0,hp:DIFF.hp,max:DIFF.hp,en:40,wpn:null,atk:0,cd:0,inv:0,poison:0,ptick:0,fire:0,anim:0,glide:false};
  const E=(k,c,row)=>{const d={rat:[12,7,2,40],fire:[12,7,3,42],ice:[12,7,3,42],thunder:[12,7,3,42],armor:[16,9,8,26],bat:[12,8,1,52]}[k];const y=row!=null?row*TL:surf(c)*TL-d[1];G.en.push({k,x:c*TL+2,y,x0:c*TL,y0:y,w:d[0],h:d[1],hp:d[2],max:d[2],spd:d[3]*DIFF.spd,dir:-1,vx:0,vy:0,on:false,anim:Math.random(),t2:Math.random()*6,vxb:d[3]*DIFF.spd})};
  for(const c of[13,22,27,30,40,44,48,55,61,63,74,77,82,90,93,100,106,110,115,125,128,138,146,150,156,164,168,172,182,186,190,198,201])E('rat',c);
  for(const c of[36,60])E('fire',c);for(const c of[78,112])E('ice',c);for(const c of[128,170])E('thunder',c);for(const c of[96,144,186,204])E('armor',c);
  for(const[c,r]of[[19,5],[45,5],[54,4],[73,4],[98,5],[108,4],[120,4],[136,3],[147,4],[162,4],[180,4],[196,4]])E('bat',c,r);for(const c of[66,124,174])E('armor',c);
  const I=(k,c,el)=>{const y=surf(c)*TL-9;G.it.push({k,el,x:c*TL+8,y,t:Math.random()*6})};
  for(const c of[14,47,80,107,137,152,172,198])I('candy',c);for(const c of[29,45,62,79,99,118,140,157,170,189])I('poison',c);for(const c of[65,142])I('apple',c);
  I('orb',26,'fire');I('orb',86,'ice');I('orb',151,'thunder');
  I('shoes',33);I('wings',70);I('hammer',97);I('shuriken',53);I('shuriken',133);I('shoes',143);I('wings',165);I('hammer',181);I('shuriken',195);I('hammer',212);
  G.mount={x:108*TL,y:surf(108)*TL-30,w:18,h:30,taken:false};G.run=null;G.cps=[0,64,120,176,208].map(c=>({x:c*TL+8,lit:c===0}));
  for(let i=0;i<46;i++)G.dust.push({x:Math.random()*480,y:Math.random()*LH,vx:(Math.random()-.5)*6,vy:-2-Math.random()*5,s:Math.random()*.8+.3});
}

/* ---------- 工具 ---------- */
const ov=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
let bt;function banner(s,d=2.2){const b=$('#aBanner');b.textContent=s;b.classList.add('on');clearTimeout(bt);bt=setTimeout(()=>b.classList.remove('on'),d*1000)}
const ONO=['砰!','碰!','咚!','BAM!','POW!','啪!'];function ono(x,y,s,c,big=1){G.fx.push({k:'pow',x,y,t:0,life:.6,s:s||ONO[Math.random()*ONO.length|0],c:c||['#ffe94d','#ffffff','#ffb13d'][Math.random()*3|0],r:(Math.random()-.5)*.6,big})}
function speed(t=.6){G.speed=Math.max(G.speed||0,t)}
function txt(x,y,s,c){G.tx.push({x,y,s,c,t:0})}
function burst(x,y,c,n=8,sp=60,g=0,life=.5){for(let i=0;i<n;i++){const a=Math.random()*6.28,v=sp*(.4+Math.random()*.6);G.pt.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,life:life*(.6+Math.random()*.6),c,g,s:Math.random()<.4?2:1})}}
function collideX(o){const t=Math.floor(o.y/TL),b=Math.floor((o.y+o.h-1)/TL);if(o.vx>0){const c=Math.floor((o.x+o.w)/TL);for(let r=t;r<=b;r++)if(solid(c,r)){o.x=c*TL-o.w-.01;return true}}else if(o.vx<0){const c=Math.floor(o.x/TL);for(let r=t;r<=b;r++)if(solid(c,r)){o.x=(c+1)*TL+.01;return true}}return false}
function collideY(o,pb){o.on=false;const l=Math.floor(o.x/TL),rr=Math.floor((o.x+o.w-.01)/TL);
  if(o.vy>=0){const r=Math.floor((o.y+o.h)/TL);for(let c=l;c<=rr;c++)if(solid(c,r)||(plat(c,r)&&pb<=r*TL+.5)){o.y=r*TL-o.h;o.vy=0;o.on=true;return}}
  else{const r=Math.floor(o.y/TL);for(let c=l;c<=rr;c++)if(solid(c,r)){o.y=(r+1)*TL;o.vy=0;if(o===pl)bump(c,r);return}}}
const PWR=['orb','orb','shoes','wings','hammer','shuriken'];
function bump(c,r){if(M[r][c]!=='?')return;M[r][c]='B';G.bump[c+','+r]=.15;sfx(160,.1,'square',.05);const rw=Math.random()<.45,k=rw?PWR[Math.random()*PWR.length|0]:BI[c+','+r];G.it.push({k,el:['fire','ice','thunder'][Math.random()*3|0],x:c*TL+8,y:r*TL-2,vy:-170,rest:r*TL-9,t:0});burst(c*TL+8,r*TL,'#ffd27a',6,50)}

/* ---------- 玩家 ---------- */
function mountUp(){pl.ride=true;G.mount.taken=true;pl.x-=4;pl.y-=16;pl.w=18;pl.h=30;G.run=null;banner('騎上長頸鹿!跳更高・踩扁老鼠',2.4);ono(pl.x+9,pl.y-30,'嘿!','#ffe94d',1.2);speed(.6);[523,659,784,1046].forEach((f,i)=>setTimeout(()=>sfx(f,.12,'square',.05),i*80));burst(pl.x+9,pl.y,'#ff7a9a',16,90)}
function dismount(scared){if(!pl.ride)return;pl.ride=false;pl.y+=16;pl.h=14;pl.x+=4;pl.w=10;G.mount.taken=false;if(scared){G.run={x:pl.x+5,y:pl.y+pl.h,dir:-pl.face,t:0};banner('長頸鹿被嚇跑了!回去找牠吧',1.8);sfx(500,.3,'square',.05,200)}}
function hurt(n,quiet){if(pl.fire>0||pl.inv>0&&!quiet||G.state!=='play')return;if(DIFF.id==='easy')n=1;if(!quiet)ono(pl.x+5,pl.y-6,'哎呀!','#ffffff',.8);if(pl.ride&&!quiet){dismount(true);pl.inv=1.3;pl.vy=-170;G.shake=.2;return}pl.hp-=n;if(!quiet){pl.inv=1.3;pl.vx=-pl.face*130;pl.vy=-170;G.shake=.2}sfx(320,.25,'square',.06,90);txt(pl.x+5,pl.y-4,'-'+n,'#ff6a6a');burst(pl.x+5,pl.y+7,'#ff9a9a',8,70);if(pl.hp<=0)die()}
function die(){G.state='dead';pl.hp=0;sfx(260,.9,'sawtooth',.06,50);setTimeout(()=>showOv('dead'),900)}
function respawn(){const cp=[...G.cps].reverse().find(c=>c.lit);pl.x=cp.x;pl.y=surf(Math.floor(cp.x/TL))*TL-pl.h-1;pl.vx=pl.vy=0;pl.inv=1.5}
function fall(){if(G.state!=='play')return;dismount(false);pl.inv=0;const f=pl.fire;pl.fire=0;hurt(1,true);pl.fire=f;if(G.state==='play'){txt(pl.x,pl.y-10,'掉進污水!','#9be15d');respawn()}}
function attack(){
  if(pl.cd>0||G.state!=='play')return;const w=pl.wpn,col=WC[w||'none'];pl.cd=w?.3:HERO.cd;pl.atk=.18;G.slash++;
  const reach=w?22:HERO.reach,hb=pl.ride?{x:pl.face>0?pl.x+pl.w-4:pl.x-reach-10,y:pl.y-16,w:reach+14,h:pl.h+16}:{x:pl.face>0?pl.x+pl.w-2:pl.x-reach+2,y:pl.y-4,w:reach,h:22};if(pl.ride)pl.neckT=.3;G.fx.push({k:w||HERO.fx==='slash'?'slash':'thrust',x:pl.x+pl.w/2+pl.face*8,y:pl.ride?pl.y-15:pl.y+7,f:pl.face,t:0,life:.2,c:col});
  const d=pl.fire>0?3:w?2:HERO.dmg;for(const e of G.en)if(!e.dead&&ov(hb,e)){dmgE(e,d,w||null);if(!w&&HERO.kb&&!e.boss&&e.k!=='armor'&&!e.dead){e.x+=pl.face*HERO.kb}}
  const cost={fire:12,ice:12,thunder:18}[w];noise(.08,.14,3500,undefined,0,2);
  if(w&&pl.en>=cost){pl.en-=cost;const ox=pl.x+5+pl.face*8,oy=pl.y+6;
    if(w==='fire'){G.pr.push({k:'fire',x:ox,y:oy,vx:pl.face*190,vy:-70,t:0,life:1.7});noise(.35,.2,700);sfx(220,.25,'sawtooth',.03,90)}
    else if(w==='ice'){for(const a of[-55,0,55])G.pr.push({k:'ice',x:ox,y:oy,vx:pl.face*250,vy:a,t:0,life:.75});sfx(1400,.18,'triangle',.05,2800);noise(.15,.1,8000)}
    else{const ts=G.en.filter(e=>!e.dead&&Math.hypot(e.x-pl.x,e.y-pl.y)<160).sort((a,b)=>Math.hypot(a.x-pl.x,a.y-pl.y)-Math.hypot(b.x-pl.x,b.y-pl.y)).slice(0,3);
      if(ts.length)for(const e of ts){G.bolts.push({x1:ox,y1:oy,x2:e.x+e.w/2,y2:e.y+e.h/2,t:0,life:.28});dmgE(e,4,'thunder')}
      else G.bolts.push({x1:pl.x+pl.face*50,y1:0,x2:pl.x+pl.face*50,y2:surf(Math.floor((pl.x+pl.face*50)/TL))*TL,t:0,life:.28});
      G.flash=.14;G.shake=.12;ono(ox+pl.face*30,oy-12,'轟!','#ffe94d',1.1);noise(.5,.3,2200,undefined,0,.7);sfx(90,.4,'sawtooth',.05,40)}
  }
  if(pl.fire>0){burst(pl.x+5,pl.y+7,'#ffb347',14,110,0,.4);for(const e of G.en)if(!e.dead&&Math.hypot(e.x-pl.x,e.y-pl.y)<34)dmgE(e,3,'fire')}
}
function dmgE(e,d,el){
  if(e.dead||e.hurtT>0)return;e.hurtT=e.boss?.25:.12;
  if(e.k==='armor'&&!el)d=1;e.hp-=d;e.flash=.12;txt(e.x+e.w/2,e.y-2,''+d,el?WC[el]:'#fff');
  if(el==='ice'&&!e.boss){e.frozen=2.6;sfx(1800,.1,'triangle',.04)}if(el==='fire')e.burn=2.2;if(el==='thunder'&&!e.boss)e.stun=.7;
  burst(e.x+e.w/2,e.y+e.h/2,el?WC[el]:'#fff',6,70);sfx(220,.06,'square',.04,120);if(e.boss&&e.hp>0&&Math.random()<.5)ono(e.x+e.w/2+(Math.random()-.5)*16,e.y+4,['鏘!','咚!','BAM!'][Math.random()*3|0],'#ffffff',.8);
  if(e.hp<=0)kill(e);
}
function kill(e){
  e.dead=true;ono(e.x+e.w/2,e.y+e.h/2-(e.boss?18:4),e.boss?'KO!!':null,null,e.boss?2:1);if(e.boss)speed(1);G.score+=e.boss?5000:e.k==='armor'?400:100;burst(e.x+e.w/2,e.y+e.h/2,e.frozen>0?'#cfefff':'#d8cfc0',12,90,200,.6);
  sfx(880,.06,'square',.04);setTimeout(()=>sfx(1320,.08,'square',.04),50);
  if(['fire','ice','thunder'].includes(e.k)){G.it.push({k:'orb',el:e.k,x:e.x+e.w/2,y:e.y,vy:-150,rest:null,t:0});txt(e.x,e.y-10,'掉落'+WN[e.k]+'!',WC[e.k])}
  else if(!e.boss&&Math.random()<.07)G.it.push({k:PWR[2+Math.random()*4|0],x:e.x+e.w/2,y:e.y,vy:-150,rest:null,t:0});
  else if(!e.boss&&Math.random()<.1)G.it.push({k:'orb',el:['fire','ice','thunder'][Math.random()*3|0],x:e.x+e.w/2,y:e.y,vy:-150,rest:null,t:0});
  else if(!e.boss&&Math.random()<.12)G.it.push({k:'candy',x:e.x+e.w/2,y:e.y,vy:-140,rest:null,t:0});
  if(e.k==='croc'){const g0=G;banner('鐵顎倒下了!…等等,有馬蹄聲!',2.2);G.it.push({k:'apple',x:e.x+e.w/2,y:e.y,vy:-160,rest:null,t:0},{k:'candy',x:e.x+e.w/2+12,y:e.y,vy:-150,rest:null,t:0});setTimeout(()=>{if(G===g0&&ADV.on)startCaptain()},2200)}
  else if(e.boss)win();
}
function pickup(it){
  it.dead=true;const x=it.x,y=it.y-8;
  if(it.k==='apple'){pl.hp=Math.min(pl.max,pl.hp+1);txt(x,y,'+1 生命','#ff7a7a');[660,880].forEach((f,i)=>setTimeout(()=>sfx(f,.1,'square',.05),i*70))}
  else if(it.k==='candy'){pl.en=Math.min(100,pl.en+40);txt(x,y,'+能量','#ffe35a');[784,988,1175,1568].forEach((f,i)=>setTimeout(()=>sfx(f,.07,'square',.04),i*50))}
  else if(it.k==='poison'){if(pl.fire>0){txt(x,y,'火人不怕毒!','#ffb347');return}pl.poison=6;pl.ptick=1.2;txt(x,y,'中毒了!','#9be15d');banner('吃到毒糖果!會慢慢扣血,走路變慢',1.8);sfx(200,.5,'sawtooth',.05,80)}
  else if(it.k==='flame'){pl.fire=9;speed(.7);ono(x,y-8,'燃燒!','#ff8a3a',1.2);pl.poison=0;banner('吃到火焰!變身火人・無敵 9 秒!',2.2);[523,659,784,1046,1318].forEach((f,i)=>setTimeout(()=>sfx(f,.12,'square',.05),i*70));burst(x,y,'#ffb347',20,120)}
  else if(it.k==='shoes'){pl.rocket=10;banner('火箭鞋!跑超快 10 秒!',2);ono(x,y-6,'咻!','#ff8a3a',1.2);speed(.5);[600,900,1300].forEach((f,i)=>setTimeout(()=>sfx(f,.1,'sawtooth',.04,f*1.5),i*60))}
  else if(it.k==='wings'){pl.wing=10;banner('翅膀!按住跳就能一直飛 10 秒',2.2);ono(x,y-6,'啪噠!','#ffffff',1.2);speed(.5);[784,1046,1318].forEach((f,i)=>setTimeout(()=>sfx(f,.12,'triangle',.05),i*80))}
  else if(it.k==='hammer'){pl.hamT=.55;G.shake=.6;G.flash=.15;speed(1);ono(pl.x+5,pl.y-20,'咚!!!','#ffe94d',2.2);banner('玩具錘子!全部敵人都暈倒了!',2);sfx(1400,.12,'square',.05,300);setTimeout(()=>{sfx(90,.4,'sawtooth',.07,40);noise(.4,.35,200)},80);
    for(const e of G.en)if(!e.dead&&Math.abs(e.x-pl.x)<LW+40){e.stun=e.boss?2.5:4.5;e.vx=0;if(e.boss&&e.mode)e.mode=e.k==='cap'?'idle':'walk';burst(e.x+e.w/2,e.y,'#ffe94d',6,60)}}
  else if(it.k==='shuriken'){const ts=G.en.filter(e=>!e.dead&&!e.boss&&Math.abs(e.x-pl.x)<LW);banner(ts.length?'飛鏢!所有小怪都受傷!':'飛鏢!',1.8);speed(.4);
    if(ts.length)ts.forEach((e,i)=>G.shur.push({x:pl.x+5,y:pl.y+4,e,t:-i*.04}));else for(let i=0;i<4;i++)G.shur.push({x:pl.x+5,y:pl.y+4,vx:pl.face*300,vy:(i-1.5)*40,t:0});
    for(let i=0;i<5;i++)setTimeout(()=>noise(.06,.12,6000,undefined,0,3),i*50)}
  else if(it.k==='orb'){pl.wpn=it.el;pl.en=Math.min(100,pl.en+20);banner('拿到 '+WN[it.el]+'!按攻擊放出'+(it.el==='fire'?'火球':it.el==='ice'?'冰刃':'閃電'),2);sfx(988,.1,'square',.05);setTimeout(()=>sfx(1480,.15,'square',.05),90);burst(x,y,WC[it.el],18,100)}
  G.score+=50;
}
function win(){G.state='win';for(const e of G.en)if(!e.dead){e.dead=true;burst(e.x,e.y,'#fff',6,60)}G.hp=[];[523,659,784,1046,1318,1568].forEach((f,i)=>setTimeout(()=>sfx(f,.2,'square',.05),i*140));setTimeout(()=>showOv('win'),1500)}
function startBoss(){G.bossOn=true;const b={k:'croc',boss:true,x:(LEN-8)*TL,y:6*TL,w:40,h:18,hp:Math.round(60*DIFF.boss),max:Math.round(60*DIFF.boss),vx:0,vy:0,on:false,dir:-1,mode:'walk',st:2,sm:7,anim:0};G.en.push(b);G.boss=b;banner('大BOSS 鱷魚大王「鐵顎」!',2.6);speed(1.2);sfx(90,.8,'sawtooth',.07,50);G.shake=.4}
function bossAI(b,dt){
  const enr=b.hp<=b.max/2;b.st-=dt;b.sm-=dt;
  if(b.sm<=0){b.sm=enr?4.5:6.5;for(const x of[(ARENA+1)*TL,(LEN-3)*TL])G.en.push({k:'rat',x,y:2*TL,x0:x,y0:0,w:12,h:7,hp:1,max:1,spd:34,dir:x<b.x?1:-1,vx:0,vy:0,on:false,anim:0,t2:0})}
  const next=()=>{const m=['walk','tele','spit','jump'][b.ci=((b.ci||0)+1)%4];b.mode=m;if(m==='walk')b.st=enr?1:1.6;if(m==='tele'){b.st=.55;b.dir=pl.x<b.x?-1:1}if(m==='spit'){b.st=1.5;b.cnt=enr?5:3;b.sp=.2}if(m==='jump'){b.vy=-310;b.vx=Math.max(-160,Math.min(160,(pl.x-b.x)*.9));b.st=2.2;b.air=true;sfx(140,.3,'sawtooth',.05,300)}};
  if(b.mode==='walk'){b.dir=pl.x+5<b.x+20?-1:1;b.vx=b.dir*(enr?60:42);if(b.st<=0)next()}
  else if(b.mode==='tele'){b.vx=0;if(b.st<=0){b.mode='dash';b.st=.9;b.vx=b.dir*(enr?275:225);sfx(90,.5,'sawtooth',.06,45)}}
  else if(b.mode==='dash'){if(b.st<=0)next()}
  else if(b.mode==='spit'){b.vx=0;b.sp-=dt;if(b.sp<=0&&b.cnt>0){b.cnt--;b.sp=.32;const sx=b.x+(b.dir>0?b.w:0),sy=b.y+4;G.hp.push({k:'mud',x:sx,y:sy,vx:Math.max(-170,Math.min(170,(pl.x-sx)*.9+(Math.random()-.5)*40)),vy:-210,t:0});noise(.15,.15,500)}if(b.st<=0)next()}
  else if(b.mode==='jump'){if(b.on&&b.air&&b.st<2.1){b.air=false;b.vx=0;G.shake=.35;noise(.4,.35,180,undefined,0,.6);for(const d of[-1,1])G.hp.push({k:'wave',x:b.x+b.w/2,y:b.y+b.h-8,vx:d*150,t:0});next()}}
  b.vy+=820*dt;b.x+=b.vx*dt;const lo=(ARENA-1)*TL,hi=(LEN-1)*TL-b.w;if(b.x<lo||b.x>hi){b.x=Math.max(lo,Math.min(hi,b.x));if(b.mode==='dash'){b.mode='walk';b.st=1;b.stun=.8;G.shake=.3;noise(.3,.3,250)}}
  const pb=b.y+b.h;b.y+=b.vy*dt;collideY(b,pb);
}

function startCaptain(){if(!G||G.state==='win')return;const b={k:'cap',boss:true,x:(LEN-6)*TL,y:2*TL,w:36,h:44,hp:Math.round(70*DIFF.boss),max:Math.round(70*DIFF.boss),vx:0,vy:0,on:false,dir:-1,mode:'idle',st:1.8,sm:8,anim:0,neck:0,ci:0,air:true};
  G.en.push(b);G.boss=b;banner('最終BOSS!紅面隊長 騎著長頸鹿登場!',2.8);speed(1.4);ono(b.x+b.w/2,b.y+40,'轟隆!','#ff8a3a',1.8);G.shake=.5;sfx(140,.5,'sawtooth',.07,420);setTimeout(()=>sfx(520,.6,'square',.05,180),300)}
function capAI(b,dt){
  const enr=b.hp<=b.max/2;b.st-=dt;b.sm-=dt;b.throwT=(b.throwT||0)-dt;
  if(b.sm<=0){b.sm=enr?5:7.5;for(const x of[(ARENA+1)*TL,(LEN-3)*TL])G.en.push({k:Math.random()<.4?'bat':'rat',x,y:x<b.x?4*TL:3*TL,x0:x,y0:3*TL,w:12,h:7,hp:1,max:1,spd:36,dir:x<b.x?1:-1,vx:0,vy:0,on:false,anim:0,t2:0})}
  const face=()=>{b.dir=pl.x+5<b.x+b.w/2?-1:1};
  const idle=()=>{b.mode='idle';b.st=enr?.45:.85;b.vx=0};
  if(b.mode==='idle'){face();if(b.st<=0){const m=['gallop','disc','neck','leap'][b.ci=(b.ci+1)%4];b.mode='tele';b.nm=m;face();b.st=(m==='gallop'?.65:m==='neck'?.6:.35)*(enr?.7:1);
      if(m==='gallop'){sfx(700,.35,'square',.05,1100);setTimeout(()=>sfx(900,.3,'square',.04,500),180)}else if(m==='neck')sfx(300,.4,'triangle',.05,160)}}
  else if(b.mode==='tele'){b.vx=0;if(b.nm==='neck')b.neck=Math.max(-1,b.neck-dt*4);
    if(b.st<=0){b.mode=b.nm;
      if(b.nm==='gallop'){b.vx=b.dir*(enr?220:170);b.st=3;noise(.3,.2,400)}
      else if(b.nm==='disc'){b.cnt=enr?3:2;b.sp=0;b.st=enr?1.6:1.4}
      else if(b.nm==='neck'){b.st=.5;noise(.25,.25,900,undefined,0,1.5)}
      else{b.vy=-360;b.vx=Math.max(-200,Math.min(200,(pl.x-b.x-b.w/2)*1.1));b.air=true;b.st=2.6;sfx(160,.35,'sawtooth',.05,420)}}}
  else if(b.mode==='gallop'){if(Math.random()<.5)G.pt.push({x:b.x+b.w/2-b.dir*14,y:b.y+b.h-1,vx:-b.dir*30,vy:-20-Math.random()*20,t:0,life:.4,c:'#d8c9a0',g:60,s:2});if(b.st<=0)idle()}
  else if(b.mode==='disc'){b.sp-=dt;if(b.sp<=0&&b.cnt>0){b.cnt--;b.sp=.42;b.throwT=.25;face();const sx=b.x+b.w/2+b.dir*4,sy=b.y-8;
      G.hp.push({k:'disc',x:sx,y:sy,vx:b.dir*(enr?240:210),vy:Math.max(-60,Math.min(140,(pl.y+6-sy)*1.3)),dir:b.dir,t:0});sfx(900,.15,'square',.04,500)}
    if(b.st<=0)idle()}
  else if(b.mode==='neck'){b.neck=Math.min(1,b.neck+dt*7);if(b.neck>.45&&G.state==='play'){const hb={x:b.dir>0?b.x+b.w-4:b.x-34,y:b.y+b.h-26,w:38,h:26};if(ov(hb,pl))hurt(2)}if(b.st<=0)idle()}
  else if(b.mode==='leap'){if(b.on&&b.air&&b.st<2.5){b.air=false;b.vx=0;G.shake=.4;noise(.4,.35,180,undefined,0,.6);for(const d of[-1,1])G.hp.push({k:'wave',x:b.x+b.w/2,y:b.y+b.h-8,vx:d*(enr?170:140),t:0});idle()}}
  if(b.mode!=='neck'&&!(b.mode==='tele'&&b.nm==='neck'))b.neck+=(0-b.neck)*Math.min(1,dt*6);
  b.vy+=820*dt;b.x+=b.vx*dt;const lo=(ARENA-1)*TL,hi=(LEN-1)*TL-b.w;
  if(b.x<lo||b.x>hi){b.x=Math.max(lo,Math.min(hi,b.x));if(b.mode==='gallop'){idle();b.stun=.6;G.shake=.3;noise(.3,.3,250)}else if(b.mode==='leap')b.vx=0}
  const pb=b.y+b.h;b.y+=b.vy*dt;collideY(b,pb);
}
/* ---------- 更新 ---------- */
const K={l:0,r:0,j:0,a:0};let jp=0,ap=0;
function step(dt){
  G.time+=dt;jp-=dt;G.flash-=dt;G.shake-=dt;for(const k in G.bump)if((G.bump[k]-=dt)<=0)delete G.bump[k];
  const p=pl;
  if(G.state==='play'){
    p.inv-=dt;p.cd-=dt;p.neckT=(p.neckT||0)-dt;if(G.run&&(G.run.t+=dt)>1.4)G.run=null;p.atk-=dt;p.coy-=dt;p.anim+=dt;p.en=Math.min(100,p.en+dt*.5);
    if(p.fire>0){p.fire-=dt;if(Math.random()<.7)G.pt.push({x:p.x+Math.random()*p.w,y:p.y+p.h-Math.random()*6,vx:(Math.random()-.5)*20,vy:-40-Math.random()*40,t:0,life:.45,c:Math.random()<.5?'#ffde59':'#ff7b22',g:0,s:2});if(p.fire<=0)banner('火人模式結束',1.2)}
    if(p.poison>0){p.poison-=dt;p.ptick-=dt;if(Math.random()<.15)G.pt.push({x:p.x+Math.random()*p.w,y:p.y,vx:0,vy:-20,t:0,life:.7,c:'#9be15d',g:0,s:2});if(p.ptick<=0){p.ptick=2;hurt(1,true)}}
    p.rocket-=dt;p.wing-=dt;p.hamT-=dt;if(p.rocket>0&&p.rocket<dt*1.5)banner('火箭鞋沒電了',1);if(p.wing>0&&p.wing<dt*1.5)banner('翅膀消失了',1);
    if(p.rocket>0&&Math.abs(p.vx)>20&&Math.random()<.8)G.pt.push({x:p.x+p.w/2-Math.sign(p.vx)*5,y:p.y+p.h-1,vx:-Math.sign(p.vx)*60,vy:-10-Math.random()*20,t:0,life:.35,c:Math.random()<.5?'#ffde59':'#ff5a1a',g:0,s:2});
    const spd=(p.fire>0?128:96)*(p.poison>0?.6:1)*(p.ride?1.25:1)*(p.rocket>0?1.9:1),tv=(K.r-K.l)*spd,acc=(p.on?950:620)*(p.rocket>0?1.8:1);
    p.vx+=Math.sign(tv-p.vx)*Math.min(Math.abs(tv-p.vx),acc*dt);
    if(K.r&&!K.l)p.face=1;else if(K.l&&!K.r)p.face=-1;
    if(jp>0&&(p.on||p.coy>0)){p.vy=p.ride?-340:-295;p.on=false;p.coy=0;jp=0;sfx(380,.12,'square',.04,760);burst(p.x+5,p.y+p.h,'#9fb0a8',5,40)}
    if(!K.j&&p.vy<-110)p.vy=-110;
    p.vy+=830*dt;p.glide=!p.on&&K.j&&p.vy>0;if(p.glide)p.vy=Math.min(p.vy,40);p.vy=Math.min(p.vy,380);if(p.wing>0){p.glide=false;if(K.j){p.vy=Math.max(-150,p.vy-1500*dt);p.on=false}else p.vy=Math.min(p.vy,70)}
    p.x+=p.vx*dt;if(collideX(p))p.vx=0;const pb=p.y+p.h;p.y+=p.vy*dt;collideY(p,pb);if(p.on)p.coy=.1;
    p.x=Math.max(0,Math.min(LEN*TL-p.w-TL,p.x));if(p.y<16){p.y=16;p.vy=Math.max(0,p.vy)}
    if(p.y>LH-4||(M[11][Math.floor((p.x+5)/TL)]==='W'&&p.y+p.h>11*TL+4))fall();
    if(G.mount&&!G.mount.taken&&!p.ride&&!G.run&&ov(p,G.mount))mountUp();
    G.cps.forEach((c,i)=>{if(!c.lit&&p.x>c.x){c.lit=true;banner('存檔點',1);sfx(660,.08,'square',.04);setTimeout(()=>sfx(990,.12,'square',.04),80)}});
    if(ap>0){ap=0;attack()}
    if(!G.bossOn&&p.x>ARENA*TL+8)startBoss();
  }else if(G.state==='enter'){p.anim+=dt;G.enterT=(G.enterT||0)+dt;p.vy+=830*dt;const pb=p.y+p.h;p.y+=p.vy*dt;collideY(p,pb);
    if(p.on&&!G.landed){G.landed=true;G.shake=.35;burst(p.x+5,p.y+p.h,'#d8c9a0',16,110,200,.6);ono(p.x+5,p.y-10,'咚!!','#ffe94d',1.5);speed(.8);noise(.3,.3,300);sfx(523,.1,'square',.05);setTimeout(()=>sfx(784,.18,'square',.05),90);p.atk=.6;banner(HERO.name+' 登場!',1.8);G.enterEnd=G.enterT+1}
    if(G.landed){p.atk-=dt;if(G.enterT>G.enterEnd){G.state='play';p.atk=0;G.start=performance.now();hintT=5}}}
  // 敵人
  for(const e of G.en){if(e.dead)continue;e.anim+=dt;e.flash-=dt;e.hurtT=(e.hurtT||0)-dt;
    if(!e.boss&&Math.abs(e.x-p.x)>(LW+120))continue;
    if(e.burn>0){e.burn-=dt;e.btk=(e.btk||.5)-dt;if(Math.random()<.4)G.pt.push({x:e.x+Math.random()*e.w,y:e.y,vx:0,vy:-30,t:0,life:.4,c:'#ff8a3a',g:0,s:1});if(e.btk<=0){e.btk=.6;e.hp-=1;if(e.hp<=0){kill(e);continue}}}
    if(e.frozen>0){e.frozen-=dt;continue}
    if(e.stun>0){e.stun-=dt;if(e.boss){e.vy+=830*dt;const pb=e.y+e.h;e.y+=e.vy*dt;collideY(e,pb)}continue}
    if(e.k==='croc')bossAI(e,dt);else if(e.k==='cap')capAI(e,dt);
    else if(e.k==='bat'){e.t2+=dt;e.x+=e.dir*e.spd*dt;if(e.x<e.x0-56)e.dir=1;if(e.x>e.x0+56)e.dir=-1;e.y=e.y0+Math.sin(e.t2*3)*14}
    else{e.vy+=830*dt;e.vx=e.dir*e.spd;e.x+=e.vx*dt;if(collideX(e))e.dir*=-1;const pb=e.y+e.h;e.y+=e.vy*dt;collideY(e,pb);
      if(e.on){const ax=e.dir>0?e.x+e.w+1:e.x-1,r=Math.floor((e.y+e.h+2)/TL),c=Math.floor(ax/TL);if(!solid(c,r)&&!plat(c,r))e.dir*=-1}
      if(e.y>LH)e.dead=true}
    if(G.state==='play'&&ov(p,e)){if(p.ride&&p.vy>30&&p.y+p.h-e.y<10){dmgE(e,e.boss?2:3,null);p.vy=-260;burst(p.x+9,p.y+p.h,'#fff',8,70);ono(e.x+e.w/2,e.y-4,'啪!','#ffffff',.9);sfx(300,.1,'square',.05,600)}else if(p.fire>0)dmgE(e,e.boss?1:99,'fire');else hurt(e.boss||e.k==='armor'?2:1)}
  }
  // 子彈
  for(const b of G.pr){b.t+=dt;if(b.t>b.life){b.dead=1;continue}
    if(b.k==='fire'){b.vy+=520*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;const c=Math.floor(b.x/TL),r=Math.floor((b.y+3)/TL);if(solid(c,r)||plat(c,r)&&b.vy>0){if(b.vy>0&&!solid(c,Math.floor((b.y-4)/TL))){b.y=r*TL-3;b.vy=-175}else{b.dead=1;burst(b.x,b.y,'#ff8a3a',10,80)}}if(Math.random()<.6)G.pt.push({x:b.x,y:b.y,vx:(Math.random()-.5)*30,vy:-20,t:0,life:.3,c:Math.random()<.5?'#ffde59':'#ff5a1a',g:0,s:1})}
    else{b.x+=b.vx*dt;b.y+=b.vy*dt;if(solid(Math.floor(b.x/TL),Math.floor(b.y/TL))){b.dead=1;burst(b.x,b.y,'#cfefff',6,60)}if(Math.random()<.4)G.pt.push({x:b.x,y:b.y,vx:0,vy:0,t:0,life:.25,c:'#e8fbff',g:0,s:1})}
    for(const e of G.en)if(!e.dead&&!b.dead&&ov({x:b.x-3,y:b.y-3,w:6,h:6},e)){dmgE(e,b.k==='fire'?3:2,b.k);b.dead=1;if(b.k==='fire')burst(b.x,b.y,'#ffb347',12,90)}}
  for(const h of G.hp){h.t+=dt;if(h.k==='mud'){h.vy+=520*dt;h.x+=h.vx*dt;h.y+=h.vy*dt;if(solid(Math.floor(h.x/TL),Math.floor((h.y+3)/TL))){h.dead=1;burst(h.x,h.y,'#7a5a3a',8,60,200)}}
    else if(h.k==='disc'){h.vx-=h.dir*300*dt;h.x+=h.vx*dt;h.y+=h.vy*dt;h.vy*=Math.pow(.15,dt);if(h.t>2.1)h.dead=1}
    else{h.x+=h.vx*dt;if(h.t>1.6||solid(Math.floor(h.x/TL),Math.floor(h.y/TL)))h.dead=1;if(Math.random()<.5)G.pt.push({x:h.x,y:h.y+6,vx:(Math.random()-.5)*30,vy:-30,t:0,life:.3,c:'#a08060',g:200,s:1})}
    if(G.state==='play'&&!h.dead&&ov({x:h.x-4,y:h.y-4,w:8,h:h.k==='wave'?10:8},p)){hurt(1);h.dead=1}}
  // 道具
  for(const it of G.it){if(it.dead)continue;it.t+=dt;if(it.vy!=null){it.vy+=520*dt;it.y+=it.vy*dt;if(it.rest!=null){if(it.vy>0&&it.y>=it.rest){it.y=it.rest;it.vy=null}}else{const r=Math.floor((it.y+5)/TL),c=Math.floor(it.x/TL);if(it.vy>0&&(solid(c,r)||plat(c,r))){it.y=r*TL-6;it.vy=null}if(it.y>LH)it.dead=1}}
    if(G.state==='play'&&ov({x:it.x-6,y:it.y-6,w:12,h:12},p))pickup(it)}
  for(const q of G.pt){q.t+=dt;q.vy+=(q.g||0)*dt;q.x+=q.vx*dt;q.y+=q.vy*dt}
  for(const s of G.shur){s.t+=dt;if(s.t<0)continue;if(s.e){const e=s.e,tx=e.x+e.w/2,ty=e.y+e.h/2,d=Math.hypot(tx-s.x,ty-s.y);if(e.dead){s.dead=1;continue}const v=420*dt;if(d<=v+3){s.dead=1;e.hurtT=0;dmgE(e,3,null);ono(tx,ty-6,'咻咻!','#ffffff',.7)}else{s.x+=(tx-s.x)/d*v;s.y+=(ty-s.y)/d*v}}
    else{s.x+=s.vx*dt;s.y+=s.vy*dt;if(s.t>1.2)s.dead=1;for(const e of G.en)if(!e.dead&&!s.dead&&ov({x:s.x-3,y:s.y-3,w:6,h:6},e)){s.dead=1;dmgE(e,3,null)}}}
  G.shur=G.shur.filter(s=>!s.dead);
  for(const f of G.fx)f.t+=dt;for(const b of G.bolts)b.t+=dt;for(const t of G.tx)t.t+=dt;
  G.en=G.en.filter(e=>!e.dead||e.boss);G.pr=G.pr.filter(b=>!b.dead);G.hp=G.hp.filter(h=>!h.dead);G.it=G.it.filter(i=>!i.dead);G.pt=G.pt.filter(q=>q.t<q.life);G.fx=G.fx.filter(f=>f.t<f.life);G.bolts=G.bolts.filter(b=>b.t<b.life);G.tx=G.tx.filter(t=>t.t<1);
  if(G.pt.length>500)G.pt.splice(0,G.pt.length-500);
  // 鏡頭
  let tx=p.x-LW*.42;if(G.boss&&!G.boss.dead)tx=(p.x+G.boss.x+G.boss.w/2)/2-LW/2;const mx=LEN*TL-LW;if(G.bossOn)tx=Math.max((ARENA-2)*TL-8,tx);tx=Math.max(0,Math.min(mx,tx));G.camX+=(tx-G.camX)*Math.min(1,dt*7);const ty=Math.max(0,Math.min(LH-VH,p.y-VH*.6));G.camY+=(ty-G.camY)*Math.min(1,dt*5);
}

/* ---------- 繪圖(卡通風) ---------- */
let g=dc;let HTP=null;function halftone(){if(HTP&&HTP.d===DW)return HTP.p;const s=Math.max(5,Math.round(DH/90)),c=mk(s,s),x=c.getContext('2d');x.fillStyle='#000';x.beginPath();x.arc(s/2,s/2,s*.22,0,7);x.fill();HTP={d:DW,p:dc.createPattern(c,'repeat')};return HTP.p}
const addL=()=>{};
const rr=(x,y,w,h,r)=>{g.beginPath();g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h)};
const ell=(x,y,rx,ry,a=0)=>{g.beginPath();g.ellipse(x,y,Math.abs(rx),Math.abs(ry),a,0,7)};
const fs=(f,lw=.7)=>{g.fillStyle=f;g.fill();if(lw){g.lineWidth=lw;g.strokeStyle=OUT;g.stroke()}};
const halo=(x,y,r,c,a)=>{g.globalCompositeOperation='lighter';g.globalAlpha=Math.min(1,a);g.drawImage(glow(c),x-r,y-r,r*2,r*2);g.globalAlpha=1;g.globalCompositeOperation='source-over'};
const hsh=(c,r)=>((c*73856093^r*19349663)>>>0)%1000/1000;
function star(x,y,n,r1,r2,rot){g.beginPath();for(let i=0;i<n*2;i++){const a=rot+i*Math.PI/n,r=i%2?r2:r1;g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}g.closePath()}
function bolt(x,y,s){g.beginPath();g.moveTo(x+.5*s,y-3*s);g.lineTo(x-1.6*s,y+.4*s);g.lineTo(x,y+.4*s);g.lineTo(x-.6*s,y+3*s);g.lineTo(x+1.7*s,y-.6*s);g.lineTo(x,y-.6*s);g.closePath()}
function flameP(x,y,s,t){const w=Math.sin(t)*.6*s;g.beginPath();g.moveTo(x,y+2.5*s);g.bezierCurveTo(x-3*s,y+2.5*s,x-3*s,y-.5*s,x+w,y-4*s);g.bezierCurveTo(x+3*s,y-.5*s,x+3*s,y+2.5*s,x,y+2.5*s);g.closePath()}

function drawItem(it){const x=it.x,y=it.y+(it.vy==null?Math.sin(it.t*3)*1.5:0),t=it.t;g.lineJoin='round';
  if(it.k==='apple'){ell(x,y+.5,4.6,4.2);fs('#e5323c',.7);ell(x-1.6,y-1,1.2,1.5);g.fillStyle='#ff9a9a';g.fill();g.strokeStyle=OUT;g.lineWidth=.8;g.beginPath();g.moveTo(x,y-3.4);g.lineTo(x+.6,y-5.8);g.stroke();ell(x+2.4,y-5,2,1,-.5);fs('#6fcf4a',.5)}
  else if(it.k==='candy'||it.k==='poison'){const po=it.k==='poison';
    for(const d of[-1,1]){g.beginPath();g.moveTo(x+d*3.5,y);g.lineTo(x+d*7.5,y-3);g.lineTo(x+d*7.5,y+3);g.closePath();fs(po?'#7a2c9e':'#ffffff',.6)}
    g.beginPath();g.arc(x,y,4.4,0,7);fs(po?'#7bd13a':'#ff5a7a',.7);
    if(po){g.fillStyle='#fff';ell(x,y-.6,2.2,1.9);g.fill();g.fillStyle=OUT;g.beginPath();g.arc(x-.8,y-.7,.55,0,7);g.arc(x+.8,y-.7,.55,0,7);g.fill();g.fillRect(x-1,y+1.1,2,.8)}
    else{const cols=['#ffb13d','#ffe94d','#5ddc5d','#4db8ff','#a46bff'];for(let i=0;i<5;i++){g.beginPath();g.arc(x,y,3.6-i*.7,t*3+i,t*3+i+2.2);g.strokeStyle=cols[i];g.lineWidth=.8;g.stroke()}ell(x-1.5,y-1.8,1.1,.7);g.fillStyle='#fff';g.fill()}}
  else if(it.k==='flame'){halo(x,y,16,LC.fire,.7);flameP(x,y,1.7,t*8);fs('#ff6a1a',.7);flameP(x,y+1.2,1,t*8+1);fs('#ffd84a',0);ell(x,y+2,1,1.2);g.fillStyle='#fff7d0';g.fill()}
  else if(it.k==='shoes'){halo(x,y,14,LC.fire,.5);g.save();g.translate(x,y);g.rotate(Math.sin(t*4)*.1);rr(-4.5,-4.5,5,6,1.6);fs('#e5333b',.6);g.beginPath();g.moveTo(-4.5,0);g.lineTo(4.5,0);g.quadraticCurveTo(5.5,2.4,3,2.6);g.lineTo(-4.5,2.6);g.closePath();fs('#e5333b',.6);rr(-4.8,2,10.2,1.6,.7);fs('#ffe35a',.5);rr(-4,-3.6,3.6,1.2,.4);fs('#fff',.3);
    flameP(-6.4,1,.7,t*16);fs('#ff8a3a',.4);g.restore()}
  else if(it.k==='wings'){halo(x,y,14,LC.white,.5);const fl=Math.sin(t*8)*.25;for(const d of[-1,1]){g.save();g.translate(x+d*1.2,y);g.scale(d,1);g.rotate(-fl);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(3,-6,8,-6);g.quadraticCurveTo(7,-4,8.2,-3.4);g.quadraticCurveTo(6.6,-2,7.4,-1);g.quadraticCurveTo(5,0,6,1.4);g.quadraticCurveTo(3,2,0,1);g.closePath();fs('#ffffff',.6);g.strokeStyle='#b8c8e0';g.lineWidth=.3;g.beginPath();g.moveTo(1.5,-.5);g.lineTo(6,-3);g.moveTo(1.5,.2);g.lineTo(5.4,-.6);g.stroke();g.restore()}}
  else if(it.k==='hammer'){halo(x,y,14,LC.gold,.5);g.save();g.translate(x,y);g.rotate(-.5+Math.sin(t*5)*.2);rr(-.9,-1,1.8,8,.8);fs('#4db8ff',.5);rr(-5,-5,10,5,2.2);fs('#e5333b',.6);rr(-2.4,-5,1.4,5,.3);fs('#ffe35a',.3);rr(1,-5,1.4,5,.3);fs('#ffe35a',.3);shine(-3,-3.8,1.2,.6,0,.6);g.restore()}
  else if(it.k==='shuriken'){halo(x,y,12,LC.white,.4);g.save();g.translate(x,y);g.rotate(t*3);star(0,0,4,5,1.6,0);fg('#b8c2cc',0,0,5,.6);g.beginPath();g.arc(0,0,1,0,7);fs('#4a4a56',.3);g.restore()}
  else if(it.k==='orb'){const c=WC[it.el];halo(x,y,14,WL[it.el],.6);g.beginPath();g.arc(x,y,5.2,0,7);fs(c,.8);g.fillStyle='rgba(255,255,255,.6)';ell(x-1.8,y-2,1.6,1);g.fill();
    g.save();g.translate(x,y);g.rotate(-.7+Math.sin(t*4)*.15);rr(-.6,-1,1.2,5,.5);fs('#6b4a2a',.4);g.beginPath();g.moveTo(-.9,-1);g.lineTo(0,-4.6);g.lineTo(.9,-1);g.closePath();fs('#fff',.4);g.restore()}
}
const hx=c=>{c=c.slice(1);if(c.length===3)c=[...c].map(x=>x+x).join('');return[0,2,4].map(i=>parseInt(c.substr(i,2),16))};
const mixc=(c,t,k)=>{const a=hx(c),b=hx(t);return'#'+a.map((v,i)=>Math.round(v+(b[i]-v)*k).toString(16).padStart(2,'0')).join('')};
const CCH={},lt=(c,k=.4)=>CCH[c+'l'+k]||(CCH[c+'l'+k]=mixc(c,'#ffffff',k)),dk=(c,k=.3)=>CCH[c+'d'+k]||(CCH[c+'d'+k]=mixc(c,'#1a1030',k));
function fg(base,x,y,r,lw=.7){const gr=g.createRadialGradient(x-r*.35,y-r*.45,r*.05,x,y,r*1.2);gr.addColorStop(0,lt(base,.45));gr.addColorStop(.45,base);gr.addColorStop(1,dk(base,.35));fs(gr,lw)}
function shine(x,y,rx,ry,a=-.5,al=.55){ell(x,y,rx,ry,a);g.fillStyle=`rgba(255,255,255,${al})`;g.fill()}
function drawWeapon(p,ride){const w=p.wpn,atk=p.atk>0;
  if(!w&&HERO.w!=='staff'){g.save();g.translate(4,-9);const silver=(y0,y1)=>{const gr=g.createLinearGradient(0,y0,0,y1);gr.addColorStop(0,'#ffffff');gr.addColorStop(.5,'#c8d2dc');gr.addColorStop(1,'#7a8694');return gr};
    if(HERO.w==='katana'){if(!atk)g.rotate(-1.25);rr(-4.5,-.9,5.4,1.8,.6);fs('#1d2a4a',.4);g.strokeStyle='#fff';g.lineWidth=.25;g.beginPath();for(let i=-4;i<.5;i+=1.2){g.moveTo(i,-.9);g.lineTo(i+.6,.9);g.moveTo(i+.6,-.9);g.lineTo(i,.9)}g.stroke();
      ell(1.3,0,.7,2.2);fg('#ffc83d',1.3,0,2,.4);g.beginPath();g.moveTo(2,-.9);g.quadraticCurveTo(10,-1.2,18.6,-2.6);g.quadraticCurveTo(17.6,-.8,16.5,-.1);g.quadraticCurveTo(10,.6,2,.8);g.closePath();fs(silver(-1.5,.8),.5);g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=.3;g.beginPath();g.moveTo(3,-.5);g.quadraticCurveTo(10,-.8,17,-1.9);g.stroke()}
    else if(HERO.w==='twin'){const blade=a2=>{g.save();g.rotate(a2);rr(-3,-.75,3.6,1.5,.5);fs('#8a1a20',.35);rr(.5,-1.6,1,3.2,.4);fs('#ffc83d',.3);g.beginPath();g.moveTo(1.5,-.8);g.lineTo(10,-.6);g.lineTo(11.6,0);g.lineTo(10,.6);g.lineTo(1.5,.8);g.closePath();fs(silver(-.8,.8),.45);g.restore()};
      if(atk){blade(-.12);blade(.12)}else{blade(-1.35);blade(-.5)}}
    else{if(!atk)g.rotate(-1.2);const L0=atk?-8:-14,L1=atk?28:16;rr(L0,-.9,L1-L0,1.8,.9);const lg=g.createLinearGradient(0,-.9,0,.9);lg.addColorStop(0,'#d8a060');lg.addColorStop(1,'#7a4a20');fs(lg,.45);
      g.beginPath();g.moveTo(L1,-1.5);g.quadraticCurveTo(L1+4,-1.6,L1+7,0);g.quadraticCurveTo(L1+4,1.6,L1,1.5);g.closePath();fs(silver(-1.5,1.5),.45);rr(L1-1.2,-1.4,1.6,2.8,.5);fs('#ffc83d',.35);
      const tw=Math.sin(G.time*10)*.6;g.beginPath();g.moveTo(L1-.6,1);g.quadraticCurveTo(L1-2,3+tw,L1-3.4,4.4+tw);g.lineTo(L1-1.6,4.6+tw);g.quadraticCurveTo(L1-.8,3,L1+.4,1);g.closePath();fs('#e5333b',.35)}
    g.restore();return}
  if(!w){g.save();g.translate(4,-9);if(!atk)g.rotate(-1.05);const L=atk?(ride?20:15):12;rr(-L+(atk?8:0),-1.15,L*2,2.3,1.15);
    const gr=g.createLinearGradient(0,-1.2,0,1.2);gr.addColorStop(0,'#f0c080');gr.addColorStop(1,'#9a6030');fs(gr,.55);
    g.fillStyle='#f6dca0';g.fillRect(L+(atk?8:0)-3,-.9,2.4,1.8);g.fillRect(-L+(atk?8:0)+.6,-.9,2.4,1.8);g.fillStyle='#5a3a1a';g.fillRect(-2.2,-1.15,1,2.3);g.fillRect(1.6,-1.15,1,2.3);g.restore();return}
  const c=WC[w];g.save();g.translate(4,-9);if(!atk)g.rotate(-1.25);
  rr(-2.8,-1,4.4,2,.7);fs('#5a3a1a',.4);g.strokeStyle='#a87040';g.lineWidth=.35;g.beginPath();for(let i=-2;i<1.5;i+=1){g.moveTo(i,-1);g.lineTo(i+.8,1)}g.stroke();
  rr(1.2,-2.4,1.5,4.8,.7);fs('#ffd23f',.4);
  g.beginPath();g.moveTo(2.7,-1.5);g.lineTo(13.5,-1.4);g.quadraticCurveTo(16,-.6,16.6,0);g.lineTo(13.5,1.3);g.lineTo(2.7,1.25);g.closePath();
  const gr=g.createLinearGradient(0,-1.5,0,1.3);gr.addColorStop(0,lt(c,.6));gr.addColorStop(.5,c);gr.addColorStop(1,dk(c,.25));fs(gr,.55);
  g.strokeStyle='#fff';g.lineWidth=.45;g.beginPath();g.moveTo(3.5,-.8);g.lineTo(13.4,-.7);g.stroke();
  if(w==='fire'){flameP(9,-2.6,.55,G.time*14);g.fillStyle='rgba(255,180,60,.85)';g.fill()}
  if(w==='ice'){g.fillStyle='#fff';for(const xx of[6,10,13]){star(xx,-.1,4,.9,.25,G.time*2);g.fill()}}
  if(w==='thunder'&&(G.time*10|0)%2){bolt(10,-3.5,.6);fs('#fff8a0',.3)}g.restore()}
function drawTurtle(X,Y,face,fire,run,seat){const p=pl,C=fire?{sk:'#ffb347',sh:'#d0461f',shl:'#ff8a3a',bel:'#ffe08a',mk:'#fff1a8'}:{sk:'#7ccf4f',sh:'#8a5a2b',shl:'#b8834a',bel:'#f6d873',mk:HERO.mk};
  const ph=p.anim*15,b=run?-Math.abs(Math.sin(ph))*1.1:0,atk=p.atk>0;
  g.save();g.translate(X,Y);g.scale(face,1);if(!p.on&&!seat)g.scale(.94,1.06);g.lineJoin='round';g.lineCap='round';
  const leg=(x,col,ang)=>{g.save();g.translate(x+2.2,-5);g.rotate(ang);rr(-2.2,0,4.4,4.6,1.9);fg(col,0,2,3,.6);ell(.6,4.3,2.8,1.25);fg(dk(col,.15),.6,4.3,2.4,.5);ell(0,1.2,1.7,1.05);fs('#9a6232',.35);g.restore()};
  const l1=seat?0:run?Math.sin(ph)*2.6:p.on?0:1.5;
  leg(-4.5+l1,dk(C.sk,.18),seat?-.9:l1*.08);
  const wv=Math.sin(G.time*9)*1.2;for(const[o,len]of[[0,1],[1.6,.8]]){g.beginPath();g.moveTo(-1,-18.6+b+o*.6);g.quadraticCurveTo(-5,-19+wv+b+o,-9*len-1,-16+wv*1.4+b+o*1.6);g.lineTo(-8.6*len-1,-14.6+wv+b+o*1.6);g.quadraticCurveTo(-5,-16.6+b+o,-1,-16.8+b+o*.6);g.closePath();fs(o?dk(C.mk,.2):C.mk,.45)}
  ell(-3,-10.5+b,6.4,6.9);fg(C.sh,-3,-10.5+b,7,.75);ell(-3.1,-10.5+b,5.2,5.7);g.strokeStyle=lt(C.sh,.25);g.lineWidth=.45;g.stroke();
  g.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3+Math.PI/6;g.lineTo(-3.4+Math.cos(a)*2.3,-10.6+b+Math.sin(a)*2.5)}g.closePath();fg(C.shl,-3.4,-10.6+b,2.6,.4);
  g.strokeStyle=OUT;g.lineWidth=.35;g.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3+Math.PI/6;g.moveTo(-3.4+Math.cos(a)*2.3,-10.6+b+Math.sin(a)*2.5);g.lineTo(-3.1+Math.cos(a)*5.2,-10.5+b+Math.sin(a)*5.7)}g.stroke();
  shine(-5.6,-14.4+b,1.8,.9,-.6,.35);
  ell(1.8,-9.6+b,4.1,5.5);fg(C.bel,1.2,-10+b,5.5,.6);g.strokeStyle=dk(C.bel,.3);g.lineWidth=.35;g.beginPath();for(const yy of[-12.2,-9.8])g.moveTo(-1.2,yy+b),g.lineTo(5.3,yy+b);g.moveTo(2,-14.6+b);g.lineTo(2,-8.4+b);g.stroke();
  rr(-1.8,-7.4+b,7.8,1.6,.8);fs('#7a4a24',.35);rr(1.6,-7.8+b,2,2.4,.5);fs('#ffc83d',.3);
  leg(.8-l1,C.sk,seat?-1.2:-l1*.08);
  ell(7.2,-15.8+b,2.3,2.3);fg(C.sk,7.2,-15.8+b,2.4,.6);
  ell(3.6,-17.2+b,5.3,4.9);fg(C.sk,3.4,-17.6+b,5.6,.7);ell(4.3,-15.2+b,1.2,.65);g.fillStyle='rgba(255,110,140,.45)';g.fill();
  rr(-1.4,-19.9+b,10.8,3.9,1.9);const mg=g.createLinearGradient(0,-20+b,0,-16+b);mg.addColorStop(0,lt(C.mk,.35));mg.addColorStop(1,dk(C.mk,.2));fs(mg,.5);
  ell(5.9,-18.1+b,1.75,2.15);fs('#fff',.35);ell(6.4,-17.9+b,1.1,1.4);g.fillStyle=fire?'#c0391b':'#4a2c14';g.fill();ell(6.6,-17.8+b,.62,.88);g.fillStyle='#0e0b14';g.fill();
  g.fillStyle='#fff';g.beginPath();g.arc(6.9,-18.5+b,.38,0,7);g.arc(6.1,-17.2+b,.2,0,7);g.fill();
  g.strokeStyle=OUT;g.lineWidth=.75;g.beginPath();g.moveTo(4,-20.5+b);g.lineTo(7.8,-19.8+b);g.stroke();
  g.fillStyle=OUT;g.beginPath();g.arc(8.9,-16.5+b,.28,0,7);g.fill();
  if(atk){ell(6.9,-14.7+b,1.3,.9);fs('#8a2030',.4);ell(6.9,-14.3+b,.7,.35);g.fillStyle='#ff8a9a';g.fill()}else{g.strokeStyle=OUT;g.lineWidth=.45;g.beginPath();g.moveTo(5.2,-14.9+b);g.quadraticCurveTo(6.8,-13.9+b,8.2,-15+b);g.stroke()}
  const hw=Math.sin(G.time*5)*.8;g.beginPath();g.moveTo(-1.2,-20.8+b);g.quadraticCurveTo(1,-29.5+b,-5.5+hw,-27.6+b);g.quadraticCurveTo(3.4,-27.8+b,8.2,-20.8+b);g.closePath();
  const hg=g.createLinearGradient(-4,-28+b,6,-21+b);hg.addColorStop(0,'#ff5a5a');hg.addColorStop(1,'#b0141e');fs(hg,.6);
  g.beginPath();for(let i=0;i<7;i++)g.arc(-1.5+i*1.72,-21.1+b,1.2,0,7);g.fillStyle='#fff';g.fill();g.strokeStyle=OUT;g.lineWidth=.45;g.stroke();g.fillStyle='#fff';g.fillRect(-1.5,-21.9+b,10.3,1.6);
  g.beginPath();for(const[ox,oy]of[[0,0],[1,-.9],[-1,-.7],[.2,.9],[-1,.6]])g.arc(-5.8+hw+ox,-27.3+b+oy,1.15,0,7);g.fillStyle='#fff';g.fill();g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(-5.8+hw,-27.3+b,1.3,0,7);g.fill();
  if(p.glide&&!seat){g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=.7;g.beginPath();g.moveTo(-10,-14);g.lineTo(-14,-14);g.moveTo(-10,-10);g.lineTo(-15,-10);g.moveTo(-10,-6);g.lineTo(-13,-6);g.stroke()}
  ell(3.2,-11+b,1.7,2.5,-.5);fg(C.sk,3.2,-11+b,2.5,.5);ell(2.8,-10.6+b,1.2,.9);fs('#9a6232',.3);
  drawWeapon(p,seat);ell(4.4,-9+b,1.95,2.15);fg(C.sk,4.2,-9.3+b,2.3,.5);rr(2.6,-8+b,3.6,.9,.4);fs('#9a6232',.3);
  g.restore()}
function drawGiraffe(o){const{gal,ph,by,neck}=o;
  const leg=(hx,off,col)=>{g.save();g.translate(hx,-23+by);g.rotate(gal?Math.sin(ph+off)*.55:o.air?.4*(off>1.5?1:-1):Math.sin(ph+off)*.06);rr(-1.8,0,3.6,23,1.7);
    const lg=g.createLinearGradient(-1.8,0,1.8,0);lg.addColorStop(0,lt(col,.25));lg.addColorStop(1,dk(col,.2));fs(lg,.6);ell(0,11,2,1.4);fs(lt(col,.15),.45);rr(-2.1,20.2,4.2,3,1.1);fs('#4a3020',.5);shine(-1,21,.6,.4,0,.5);g.restore()};
  leg(-10,0,'#d8a038');leg(9,2,'#d8a038');
  g.strokeStyle=OUT;g.lineWidth=1.1;g.beginPath();g.moveTo(-15,-30+by);g.quadraticCurveTo(-19,-26+by,-18.5,-19+by+Math.sin(ph)*1);g.stroke();g.strokeStyle='#e8b84a';g.lineWidth=.5;g.stroke();ell(-18.5,-18+by,1.5,2.4);fs('#6a3d1a',.4);
  ell(0,-29+by,16,8.5);fg('#f6c445',-1,-30+by,16,.9);
  g.fillStyle='#c46a24';for(const[sx,sy,r,a]of[[-9,-31,2.6,.3],[-3,-25.8,2.3,-.4],[4,-31.5,2.8,.6],[10,-27,2.1,.1],[-12,-26,1.6,.8],[1,-34.4,1.5,0],[-5,-33.6,1.4,.5],[7,-23.6,1.3,0]]){g.beginPath();for(let i=0;i<6;i++){const q=i/6*6.28+a,rr2=r*(.85+((i*37)%5)/16);g.lineTo(sx+Math.cos(q)*rr2*1.2,sy+by+Math.sin(q)*rr2)}g.closePath();g.fill()}
  shine(-6,-34+by,5,1.4,-.1,.3);
  if(o.saddle){g.beginPath();g.moveTo(-9,-36.5+by);g.quadraticCurveTo(-2,-39+by,6,-36.5+by);g.lineTo(5,-30+by);g.quadraticCurveTo(-2,-28.6+by,-8,-30+by);g.closePath();fg(o.saddle,-2,-34+by,7,.6);g.strokeStyle=o.trim;g.lineWidth=.7;g.beginPath();g.moveTo(-8,-30.8+by);g.quadraticCurveTo(-2,-29.4+by,5,-30.8+by);g.stroke();g.beginPath();g.arc(-2,-33.5+by,1.2,0,7);fs(o.trim,.35)}
  leg(-6,3.1,'#f6c445');leg(13,1.1,'#f6c445');
  const na=-.35+(neck>0?neck*2.55:neck*.45);g.save();g.translate(11,-32+by);g.rotate(na);
  g.beginPath();g.moveTo(-3.6,-25);g.lineTo(-6,-23);g.lineTo(-3.8,-21);g.lineTo(-6,-18.5);g.lineTo(-3.8,-16);g.lineTo(-6,-13.5);g.lineTo(-3.8,-11);g.lineTo(-5.6,-8.5);g.lineTo(-3.6,-6);g.closePath();fs('#a0521e',.45);
  rr(-3.7,-27,7.4,29,3.5);const ng=g.createLinearGradient(-3.7,0,3.7,0);ng.addColorStop(0,'#fde08a');ng.addColorStop(.5,'#f6c445');ng.addColorStop(1,'#d8a038');fs(ng,.85);
  g.fillStyle='#c46a24';for(const[sx,sy,r]of[[-.6,-6,1.9],[1,-14,1.7],[-1,-21,1.5],[1.4,-2,1.3]]){g.beginPath();g.ellipse(sx,sy,r,r*.8,.4,0,7);g.fill()}
  for(const ox of[-1.6,1.4]){g.strokeStyle=OUT;g.lineWidth=1.1;g.beginPath();g.moveTo(ox,-30);g.lineTo(ox-.4,-34.2);g.stroke();g.strokeStyle='#f6c445';g.lineWidth=.5;g.stroke();g.beginPath();g.arc(ox-.4,-34.6,1.25,0,7);fg('#8a4a1a',ox-.4,-34.6,1.3,.45)}
  ell(-3.6,-30.4,2.4,1.2,-.5);fs('#f6c445',.5);ell(-3.4,-30.4,1.3,.55,-.5);g.fillStyle='#f6a4b4';g.fill();
  ell(2.4,-29,6.4,3.8,.15);fg('#f6c445',1.6,-29.6,6.4,.8);ell(7.4,-27.9,2.7,2.5);fg('#f2dcae',7.2,-28,2.7,.5);g.fillStyle=OUT;g.beginPath();g.arc(8.5,-28.6,.45,0,7);g.arc(7.5,-28.9,.35,0,7);g.fill();
  ell(5.2,-26.8,1.2,.55);g.fillStyle='rgba(255,120,140,.5)';g.fill();g.strokeStyle=OUT;g.lineWidth=.4;g.beginPath();g.moveTo(6.6,-26.6);g.quadraticCurveTo(8,-26,9.4,-26.9);g.stroke();
  ell(2.7,-30.4,1.45,1.7);fs('#fff',.35);ell(3.2,-30.2,.85,1.05);g.fillStyle=o.angry?'#5a1a10':'#3a2414';g.fill();g.fillStyle='#fff';g.beginPath();g.arc(3.5,-30.7,.3,0,7);g.fill();
  g.strokeStyle=OUT;g.lineWidth=.45;g.beginPath();if(o.angry){g.lineWidth=.7;g.moveTo(1,-32.8);g.lineTo(4.6,-31.8)}else{g.moveTo(1.4,-31.9);g.lineTo(.6,-32.7);g.moveTo(2.2,-32.2);g.lineTo(1.8,-33.1);g.moveTo(3,-32.2);g.lineTo(3,-33.1)}g.stroke();
  g.restore();return na}
function drawPlayer(){const p=pl;if(p.inv>0&&((G.time*16|0)%2)&&p.fire<=0)return;
  const fire=p.fire>0,run=p.on&&Math.abs(p.vx)>10,cx=p.x+p.w/2,sy=surf(Math.floor(cx/TL))*TL;
  if(sy<LH&&sy-p.y<90){ell(cx,sy,p.ride?12:7,1.6);g.fillStyle='rgba(0,0,0,.22)';g.fill()}
  if(fire)halo(cx,p.y+4,36+Math.sin(G.time*20)*3,LC.fire,.55);
  if(p.ride){const ph=p.anim*(run?15:3),by=run?-Math.abs(Math.sin(ph))*1.6:Math.sin(ph)*.4,nk=p.neckT>0?Math.sin((1-p.neckT/.3)*Math.PI)*.75:0;
    g.save();g.translate(cx,p.y+p.h);g.scale(p.face*.72,.72);g.lineJoin='round';g.lineCap='round';drawGiraffe({gal:run,ph,by,neck:nk,air:!p.on,saddle:'#2f7fe0',trim:'#ffc83d'});g.restore();
    drawTurtle(cx-p.face*1.5,p.y+p.h-26.5+by*.72,p.face,fire,false,true)}
  else if(G.state==='enter'&&!p.on){const cy=p.y+p.h-10;g.save();g.translate(cx,cy);g.rotate(G.time*16);g.translate(-cx,-cy);drawTurtle(cx,p.y+p.h,p.face,fire,false,false);g.restore()}
  else{if(p.wing>0){const fl=Math.sin(G.time*(K.j?26:10))*.5,wx=cx-p.face*3,wy=p.y+p.h-16;for(const d of[0,1]){g.save();g.translate(wx-p.face*d*1.5,wy);g.scale(-p.face,1);g.rotate(-.3-fl+d*.25);g.globalAlpha=d?.75:1;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(4,-9,12,-9);g.quadraticCurveTo(10,-6,12,-5);g.quadraticCurveTo(9.6,-3,10.6,-1.6);g.quadraticCurveTo(7,0,8.4,2);g.quadraticCurveTo(4,2.6,0,1.4);g.closePath();fs('#ffffff',.6);g.strokeStyle='#b8c8e0';g.lineWidth=.35;g.beginPath();g.moveTo(2,-.6);g.lineTo(9,-4.6);g.moveTo(2,.3);g.lineTo(8,-1);g.stroke();g.restore()}g.globalAlpha=1}
    drawTurtle(cx,p.y+p.h,p.face,fire,run,false);
    if(p.rocket>0){for(const d of[-2,3]){const fx=cx+d*p.face-p.face*2;flameP(fx-p.face*3,p.y+p.h+.5,.6,G.time*20+d);fs('#ff8a3a',.3);rr(fx-2.4,p.y+p.h-2.2,5,2.4,1);fs('#e5333b',.4)}}
    if(p.hamT>0){const k=1-p.hamT/.55,a=-2.2+Math.min(1,k*3)*2.6;g.save();g.translate(cx+p.face*3,p.y+p.h-10);g.scale(p.face,1);g.rotate(a);rr(-1.2,-22,2.4,22,1);fs('#4db8ff',.6);rr(-8,-30,16,9,3.5);fs('#e5333b',.8);rr(-4,-30,2,9,.4);fs('#ffe35a',.4);rr(2,-30,2,9,.4);fs('#ffe35a',.4);shine(-5,-28,2,1,0,.6);g.restore()}}
  if(fire)for(let i=0;i<3;i++){flameP(cx+(i-1)*5,p.y-2+Math.sin(G.time*14+i)*1.5,.9,G.time*14+i*2);g.globalAlpha=.85;fs(i%2?'#ffd84a':'#ff7b22',0);g.globalAlpha=1}
}
function drawMount(){const m=G.mount;if(m&&!m.taken&&m.x>G.camX-60&&m.x<G.camX+LW+60){const ph=G.time*3,by=Math.sin(ph)*.4;
    ell(m.x+m.w/2,m.y+m.h,12,1.6);g.fillStyle='rgba(0,0,0,.22)';g.fill();
    g.save();g.translate(m.x+m.w/2,m.y+m.h);g.scale(-.72,.72);g.lineJoin='round';g.lineCap='round';drawGiraffe({gal:false,ph,by,neck:Math.sin(G.time*2)*.12,saddle:'#2f7fe0',trim:'#ffc83d'});g.restore();
    const bx=m.x-6,byy=m.y-30+Math.sin(G.time*4)*1.5;rr(bx-12,byy-6,24,10,5);fs('#fff',.7);g.beginPath();g.moveTo(bx+2,byy+4);g.lineTo(bx+5,byy+8);g.lineTo(bx+6,byy+4);fs('#fff',0);
    g.fillStyle=OUT;g.font=`900 6px ${FONT}`;g.textAlign='center';g.fillText('騎我!',bx,byy+1.6)}
  if(G.run){const r=G.run;g.save();g.globalAlpha=Math.max(0,1-r.t/1.4);g.translate(r.x,r.y);g.scale(r.dir*.72,.72);drawGiraffe({gal:true,ph:r.t*18,by:-Math.abs(Math.sin(r.t*18))*1.6,neck:0,saddle:'#2f7fe0',trim:'#ffc83d'});g.restore()}}
const RC={rat:'#a3958a',fire:'#ee6440',ice:'#86cfee',thunder:'#f2cb3a',armor:'#8d7d74',bat:'#8a7aaa'};
function drawRat(e){const s=e.k==='armor'?1.3:1,col=RC[e.k],ph=e.anim*16,mv=!(e.frozen>0)&&!(e.stun>0);
  g.save();g.translate(e.x+e.w/2,e.y+e.h);g.scale(e.dir*s,s);if(e.flash>0)g.globalAlpha=.55;g.lineJoin='round';g.lineCap='round';
  const by=e.k==='bat'?-1:0;
  g.strokeStyle=OUT;g.lineWidth=1.5;g.beginPath();g.moveTo(-6,-3+by);g.quadraticCurveTo(-11,-1+by,-13,-6+by+Math.sin(ph*.5));g.stroke();g.strokeStyle='#f3a5b5';g.lineWidth=.7;g.stroke();
  if(e.k==='bat'){const fl=Math.sin(G.time*22)*3;for(const d of[-1,1]){g.beginPath();g.moveTo(-1,-6);g.lineTo(-6+d,-12-fl);g.quadraticCurveTo(-4+d,-9.5-fl*.6,-2+d*2,-9.6-fl*.5);g.quadraticCurveTo(-.5+d,-10-fl*.7,1,-12-fl);g.closePath();fg('#5a4a72',-2,-10-fl,4,.5)}}
  else{const f=mv?Math.sin(ph)*1.5:0;for(const[fx,c2]of[[-3+f,'#5a4040'],[3-f,'#6a4c4c']]){ell(fx,-.8,1.9,1.05);fs(c2,.4);g.fillStyle='#f3a5b5';g.fillRect(fx+.6,-.6,.9,.5)}}
  ell(-.5,-4.3+by,7.2,4.4);fg(col,-1,-5+by,7,.7);
  {g.save();ell(-.5,-4.3+by,7.2,4.4);g.clip();const R=rng(e.k.length*31+7);g.lineWidth=.28;for(let i=0;i<46;i++){const a=R()*6.283,r=Math.sqrt(R()),x=-.5+Math.cos(a)*7*r,y=-4.3+by+Math.sin(a)*4.2*r;g.strokeStyle=R()<.5?dk(col,.22):lt(col,.25);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x-.8,y-.3,x-1.6,y+.1+(R()-.5)*.6);g.stroke()}
    const rg=g.createLinearGradient(0,-9+by,0,-1+by);rg.addColorStop(0,'rgba(255,240,210,.35)');rg.addColorStop(.35,'rgba(255,240,210,0)');rg.addColorStop(.7,'rgba(0,0,0,0)');rg.addColorStop(1,'rgba(0,0,0,.28)');g.fillStyle=rg;g.fillRect(-8,-9+by,15,9);g.restore()}
  g.strokeStyle=dk(col,.25);g.lineWidth=.4;g.beginPath();for(const[x1,y1]of[[-5,-6.5],[-3,-7.6],[-1,-8]]){g.moveTo(x1,y1+by);g.lineTo(x1-1.2,y1+by-.6)}g.stroke();
  ell(1,-2.4+by,4,2);g.fillStyle=lt(col,.45);g.fill();
  ell(5.6,-5.4+by,4.2,3.7);fg(col,5,-6+by,4.2,.7);g.beginPath();g.moveTo(8,-7+by);g.quadraticCurveTo(11.6,-5.6+by,11.2,-4.2+by);g.lineTo(8,-3+by);g.closePath();fg(col,9,-5+by,3,.6);
  g.beginPath();g.moveTo(3,-8.4+by);g.lineTo(3.4,-10.4+by);g.lineTo(4.3,-8.6+by);g.lineTo(5,-10.2+by);g.lineTo(5.6,-8.5+by);fs(col,.45);
  g.beginPath();g.arc(11.1,-4.6+by,1.1,0,7);fg('#ff7a9a',11.1,-4.6+by,1.2,.4);
  rr(8.4,-3.5+by,1.1,1.5,.3);fs('#fff',.3);rr(9.5,-3.5+by,1.1,1.4,.3);fs('#fff',.3);
  ell(2.8,-8.4+by,2.6,2.8);fg(col,2.6,-8.8+by,2.8,.6);ell(2.9,-8.3+by,1.5,1.7);g.fillStyle='#f6a4b4';g.fill();
  ell(7.1,-6.4+by,1.3,1.55);fs('#fff',.3);ell(7.5,-6.3+by,.68,.9);g.fillStyle=e.k==='fire'?'#c0201a':'#16121c';g.fill();g.fillStyle='#fff';g.beginPath();g.arc(7.7,-6.7+by,.25,0,7);g.fill();
  g.strokeStyle=OUT;g.lineWidth=.6;g.beginPath();g.moveTo(5.8,-8.3+by);g.lineTo(8.6,-7.4+by);g.stroke();g.lineWidth=.35;g.beginPath();g.moveTo(10.4,-4.2+by);g.lineTo(13.4,-5.4+by);g.moveTo(10.4,-3.8+by);g.lineTo(13.4,-3.4+by);g.moveTo(10.2,-4.6+by);g.lineTo(12.8,-6.6+by);g.stroke();
  ell(4.6,-2.2+by,1.2,1);fg(col,4.6,-2.2+by,1.2,.4);
  if(e.k==='armor'){g.beginPath();g.moveTo(-6.6,-5);g.quadraticCurveTo(-6,-10.6,1,-10.4);g.quadraticCurveTo(7.6,-10.6,8.2,-7);g.lineTo(-6.6,-5);g.closePath();fg('#b5bec8',0,-8.6,7,.7);shine(-1.5,-9.2,3,.7,-.1,.6);g.fillStyle='#6d7680';for(const xx of[-3,1,5]){g.beginPath();g.arc(xx,-7.6,.6,0,7);g.fill()}rr(-6.8,-6,15.2,1.4,.6);fs('#8a939d',.4);g.beginPath();g.moveTo(.2,-10.4);g.lineTo(1.2,-13.6);g.lineTo(2.2,-10.4);fg('#ffd23f',1.2,-11.5,1.6,.5)}
  g.restore();
  const ix=e.x+e.w/2,iy=e.y-6*s+(e.k==='bat'?-6:0);
  if(e.k==='fire'){flameP(ix,iy,.9,G.time*10);fg('#ff6a1a',ix,iy,2.4,.45)}else if(e.k==='ice'){g.strokeStyle='#fff';g.lineWidth=.8;g.beginPath();for(let i=0;i<3;i++){const a=i*Math.PI/3;g.moveTo(ix-Math.cos(a)*2.6,iy-Math.sin(a)*2.6);g.lineTo(ix+Math.cos(a)*2.6,iy+Math.sin(a)*2.6)}g.stroke();g.strokeStyle='#4aa8d8';g.lineWidth=.35;g.stroke()}else if(e.k==='thunder'){bolt(ix,iy,.8);fg('#ffe35a',ix,iy,2.4,.4)}
  if(e.frozen>0){rr(e.x-3,e.y-6*s-2,e.w+6,e.h+6*s+3,2.5);g.fillStyle='rgba(170,230,255,.55)';g.fill();g.lineWidth=.7;g.strokeStyle='#e8fbff';g.stroke();g.fillStyle='#fff';g.fillRect(e.x-1,e.y-6*s,1,3)}
  if(e.stun>0)for(let i=0;i<2;i++){const a=G.time*8+i*Math.PI;star(ix+Math.cos(a)*4,iy-2+Math.sin(a)*1.2,5,1.4,.6,a);fs('#ffe35a',.35)}
}
function drawCroc(b){const ph=b.anim*(b.mode==='dash'?14:6),open=b.mode==='spit'||b.mode==='tele'?.35+Math.sin(G.time*20)*.08:.08,GR='#4caf50';
  ell(b.x+b.w/2,b.y+b.h,26,2.5);g.fillStyle='rgba(0,0,0,.25)';g.fill();
  g.save();g.translate(b.x+b.w/2,b.y+b.h);g.scale(b.dir,1);if(b.mode==='tele'&&(G.time*20|0)%2)g.globalAlpha=.65;if(b.flash>0)g.globalAlpha=.5;g.lineJoin='round';g.lineCap='round';
  g.beginPath();g.moveTo(-14,-12.5);g.quadraticCurveTo(-26,-12,-35,-4+Math.sin(ph)*1.5);g.quadraticCurveTo(-24,-2,-14,-3);g.closePath();fg(GR,-22,-8,10,.8);
  for(let i=0;i<4;i++){g.beginPath();g.moveTo(-17-i*4.4,-11.6+i*1.6);g.lineTo(-18.6-i*4.4,-14+i*1.6);g.lineTo(-20.4-i*4.4,-11+i*1.7);fs('#2e7d32',.45)}
  for(const[lx,o]of[[-11,0],[-4,1],[5,0],[11,1]]){const f=Math.sin(ph+o*3)*1.6;rr(lx-2.3+f,-5.4,4.8,5.4,1.9);fg(o?'#3b8f3e':GR,lx+f,-3,3.5,.6);g.fillStyle='#fff';for(let k=0;k<3;k++){g.beginPath();g.arc(lx-1.2+f+k*1.4+1.2,-.1,.45,0,7);g.fill()}}
  ell(-2,-10,18,8);fg(GR,-4,-12,18,.9);ell(-1,-5.5,14,3.4);fg('#e2ef9e',-1,-6,10,0);g.strokeStyle='#b6c86a';g.lineWidth=.4;g.beginPath();for(let i=-10;i<10;i+=3.4){g.moveTo(i,-8.4);g.lineTo(i+.6,-2.6)}g.stroke();
  {g.save();ell(-2,-10,18,8);g.clip();g.strokeStyle='rgba(20,70,25,.45)';g.lineWidth=.3;for(let r=0;r<5;r++)for(let c=0;c<14;c++){const x=-19+c*2.6+(r%2)*1.3,y=-17+r*2;g.beginPath();g.arc(x,y,1.3,.2,Math.PI-.2);g.stroke()}
    const rg=g.createLinearGradient(0,-18,0,-3);rg.addColorStop(0,'rgba(230,255,200,.3)');rg.addColorStop(.3,'rgba(230,255,200,0)');rg.addColorStop(1,'rgba(0,30,0,.3)');g.fillStyle=rg;g.fillRect(-20,-18,36,16);g.restore()}
  g.fillStyle='#3d9640';for(const[sx,sy]of[[-12,-12],[-6,-14],[0,-13],[6,-14],[-9,-9],[3,-10]]){g.beginPath();g.ellipse(sx,sy,1.4,1,0,0,7);g.fill()}
  for(let i=0;i<5;i++){g.beginPath();g.moveTo(-15+i*6,-16.4);g.lineTo(-12+i*6,-20.4);g.lineTo(-9+i*6,-16.4);fg('#2e7d32',-12+i*6,-18,3,.6)}
  shine(-8,-15,6,1.4,-.08,.3);
  g.save();g.translate(12,-11);g.rotate(open);rr(-1,-1,22,6,3);fg('#3fa043',8,1,10,.7);g.fillStyle='#fff';for(let i=0;i<5;i++){g.beginPath();g.moveTo(3+i*3.6,5);g.lineTo(4.6+i*3.6,7.8);g.lineTo(6.2+i*3.6,5);g.fill()}rr(1,4.4,18,2,.9);fg('#c0cbd4',10,5,8,.4);g.fillStyle='#7d8690';for(let i=0;i<4;i++){g.beginPath();g.arc(3+i*4.6,5.4,.4,0,7);g.fill()}g.restore();
  g.save();g.translate(12,-11);g.rotate(-open);rr(-1,-7,26,7.5,3.5);fg(GR,9,-5,12,.8);g.fillStyle='#fff';for(let i=0;i<6;i++){g.beginPath();g.moveTo(2+i*3.6,.5);g.lineTo(3.6+i*3.6,3.2);g.lineTo(5.2+i*3.6,.5);g.fill()}
  ell(22.5,-6.3,1.6,1.1);fs('#3fa043',.45);g.fillStyle=OUT;g.beginPath();g.arc(22.6,-6.2,.55,0,7);g.fill();g.fillStyle='#3d9640';for(let i=0;i<4;i++){g.beginPath();g.arc(6+i*4,-4,.6,0,7);g.fill()}shine(10,-5.6,6,1,0,.3);g.restore();
  g.beginPath();g.arc(15,-19,4.8,0,7);fg(GR,14.4,-20,5,.7);ell(16,-19.4,3,3.2);fs('#fff8d0',.4);ell(17,-19.2,1.4,2.2);g.fillStyle='#e8a020';g.fill();ell(17.1,-19.2,.5,1.8);g.fillStyle='#111';g.fill();g.fillStyle='#fff';g.beginPath();g.arc(16.2,-20.4,.5,0,7);g.fill();
  g.strokeStyle=OUT;g.lineWidth=1;g.beginPath();g.moveTo(12.2,-23.8);g.lineTo(19.6,-21.6);g.stroke();
  g.beginPath();g.moveTo(9,-22);g.lineTo(10,-28.4);g.lineTo(12.5,-24.5);g.lineTo(14.5,-29.6);g.lineTo(16.5,-24.5);g.lineTo(19,-28.4);g.lineTo(19.6,-22.4);g.closePath();const cg=g.createLinearGradient(0,-29,0,-22);cg.addColorStop(0,'#fff0a0');cg.addColorStop(1,'#e0a020');fs(cg,.6);
  for(const[gx,gc]of[[11.4,'#4db8ff'],[14.4,'#e53950'],[17.6,'#5ddc5d']]){g.beginPath();g.arc(gx,-23.6,.8,0,7);fs(gc,.3)}
  g.restore();
}
function drawCap(b){const gal=b.mode==='gallop',ph=b.anim*(gal?17:b.mode==='tele'?10:3),enr=b.hp<=b.max/2;
  ell(b.x+b.w/2,b.y+b.h,22,2.5);g.fillStyle='rgba(0,0,0,.25)';g.fill();
  g.save();g.translate(b.x+b.w/2,b.y+b.h);g.scale(b.dir,1);if(b.flash>0)g.globalAlpha=.55;g.lineJoin='round';g.lineCap='round';
  g.rotate(b.mode==='tele'&&b.nm==='gallop'?-.12:0);const by=gal?-Math.abs(Math.sin(ph))*1.6:Math.sin(ph)*.5;
  const cw=Math.sin(G.time*8),cy=by,RED='#e53935';
  g.beginPath();g.moveTo(-5,-49+cy);g.quadraticCurveTo(-14,-46+cy+cw,-23,-37+cy+cw*2);g.lineTo(-19,-35+cy+cw*1.6);g.lineTo(-17,-32.5+cy+cw);g.quadraticCurveTo(-8,-38+cy,-1,-41+cy);g.closePath();
  const kg=g.createLinearGradient(-5,-49,-20,-34);kg.addColorStop(0,'#e8303c');kg.addColorStop(1,'#7a0e18');fs(kg,.7);g.strokeStyle='#ffc83d';g.lineWidth=.5;g.beginPath();g.moveTo(-22,-37.4+cy+cw*2);g.lineTo(-19,-35.4+cy+cw*1.6);g.lineTo(-17.2,-33+cy+cw);g.stroke();
  const na=drawGiraffe({gal,ph,by,neck:b.neck,air:b.air,saddle:'#8f1420',trim:'#ffc83d',angry:true});
  g.beginPath();g.moveTo(-4,-51.5+cy);g.quadraticCurveTo(-10,-53.4+cy+cw,-17.5,-50+cy+cw*1.6);g.lineTo(-16.4,-47.6+cy+cw);g.quadraticCurveTo(-10,-49.5+cy,-3,-49+cy);g.closePath();fg('#ffffff',-8,-51+cy,6,.55);g.strokeStyle='#cfd6dd';g.lineWidth=.35;g.beginPath();g.moveTo(-6,-51+cy);g.quadraticCurveTo(-11,-51.4+cy+cw,-15,-49.4+cy+cw);g.stroke();
  rr(-4,-41+cy,10,4.2,2);fg(RED,1,-39+cy,5,.6);rr(4.4,-41.4+cy,3.8,7.4,1.6);fg('#2a2638',6,-38+cy,4,.55);shine(5.6,-39.5+cy,.6,1.8,0,.45);rr(4,-41.6+cy,4.6,1.4,.6);fs('#ffc83d',.35);
  rr(-6,-52.5+cy,10.4,13,3.4);fg(RED,-1.5,-47+cy,8,.75);
  ell(-.4,-51.6+cy,3.2,1.6);fg('#ffc83d',-.4,-51.6+cy,3,.45);
  rr(-6,-43.6+cy,10.4,2.3,1);fs('#4a3020',.4);rr(-1,-44.1+cy,3.2,3.3,.8);fg('#ffc83d',.6,-42.5+cy,2,.4);
  star(-.8,-47.8+cy,5,2.1,.9,-Math.PI/2);fg('#ffffff',-.8,-47.8+cy,2.2,.4);
  const thr=b.mode==='disc'&&b.throwT>0;if(thr){g.save();g.translate(2,-49+cy);g.rotate(-1.2);rr(-1.3,0,2.8,8,1.3);fg(RED,0,4,3,.55);g.beginPath();g.arc(0,9,1.7,0,7);fg('#ffffff',0,9,1.8,.45);g.restore()}
  else{g.strokeStyle=OUT;g.lineWidth=3;g.beginPath();g.moveTo(1,-48+cy);g.lineTo(8,-42+cy);g.stroke();g.strokeStyle=RED;g.lineWidth=1.8;g.stroke();ell(.8,-48.6+cy,2,1.6);fg('#ffc83d',.8,-48.6+cy,2,.4);g.beginPath();g.arc(8.4,-41.6+cy,1.6,0,7);fg('#ffffff',8.2,-42+cy,1.7,.45);
    g.strokeStyle='#5a3a22';g.lineWidth=.5;g.beginPath();g.moveTo(9,-41+cy);g.quadraticCurveTo(14,-40+cy,13+Math.sin(na)*6,-45+cy);g.stroke()}
  ell(-.6,-57.6+cy,5.5,5.7);fg(RED,-1.8,-59+cy,6,.75);shine(-3,-60.2+cy,1.6,2.6,.5,.55);
  g.beginPath();g.moveTo(-1.6,-58.6+cy);g.lineTo(5.1,-58.9+cy);g.quadraticCurveTo(5.7,-54+cy,2.5,-52.9+cy);g.lineTo(-1.6,-53.5+cy);g.closePath();const vg=g.createLinearGradient(0,-59+cy,0,-53+cy);vg.addColorStop(0,'#3a3658');vg.addColorStop(1,'#0e0c18');fs(vg,.5);
  g.beginPath();g.moveTo(.2,-57.4+cy);g.lineTo(2.7,-56.5+cy);g.lineTo(.4,-55.5+cy);g.closePath();g.moveTo(3.4,-56.3+cy);g.lineTo(5,-57.7+cy);g.lineTo(4.7,-55.7+cy);g.closePath();g.fillStyle=enr&&(G.time*8|0)%2?'#ff5a3a':'#ffd23f';g.fill();
  g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=.35;g.beginPath();g.moveTo(-.8,-58.2+cy);g.lineTo(1.6,-58.3+cy);g.stroke();
  rr(-.2,-54.8+cy,4,1.3,.6);fs('#cfd6dd',.35);
  g.beginPath();g.moveTo(-5.4,-60+cy);g.quadraticCurveTo(-3,-67+cy,2.8,-66.4+cy);g.quadraticCurveTo(-.4,-63.6+cy,1,-61.6+cy);g.closePath();const fg2=g.createLinearGradient(-5,-66+cy,2,-60+cy);fg2.addColorStop(0,'#fff0a0');fg2.addColorStop(1,'#e0a020');fs(fg2,.55);
  ell(-5.6,-57+cy,1.5,2);fg('#ffc83d',-5.6,-57+cy,1.8,.45);
  g.restore();
  if(enr&&Math.random()<.25)G.pt.push({x:b.x+b.w/2-b.dir*2,y:b.y-26,vx:(Math.random()-.5)*20,vy:-30,t:0,life:.5,c:'#ff7a5a',g:0,s:2});
}
function drawEnemy(e){if(e.dead)return;if(e.k==='croc')drawCroc(e);else if(e.k==='cap')drawCap(e);else return drawRat(e);if(e.stun>0)for(let i=0;i<3;i++){const a=G.time*6+i*2.1;star(e.x+e.w/2+Math.cos(a)*12,e.y-(e.k==='cap'?26:8)+Math.sin(a)*3,5,2.4,1,a);fs('#ffe35a',.45)}}
function drawLevel(c0,c1,t){g.lineJoin='round';g.lineCap='round';
  for(let c=c0;c<=c1;c++){const x=c*TL,cs=c>=CASTLE;
    for(let r=0;r<ROWS;r++){const tt=M[r][c],y=r*TL;
      if(tt==='#'){const h=hsh(c,r);g.drawImage((cs?T.stone:T.dirt)[h*4|0],x-.05,y-.05,TL+.1,TL+.1)}
      else if(tt==='='){g.drawImage((cs?T.plankC:T.plank)[c%2],x,y,TL,5.5);rr(x,y,TL,5.5,1.6);g.lineWidth=.6;g.strokeStyle=OUT;g.stroke()}
      else if(tt==='?'||tt==='B'){const y2=y+(G.bump[c+','+r]?-3:0);
        if(tt==='?'){rr(x+.6,y2+.6,TL-1.2,TL-1.2,3.2);fs('#ffb340',1.1);rr(x+2,y2+2,TL-4,2,1);g.fillStyle='#ffd88a';g.fill();
          ell(x+8,y2+9,4.6,4);fs('#6fbf4a',.6);rr(x+3.6,y2+7.2,8.8,2,1);fs('#2f7fe0',.35);g.fillStyle='#fff';g.font=`900 6px ${FONT}`;g.textAlign='center';g.fillText('?',x+8,y2+13.6);halo(x+8,y2+8,16,LC.gold,.2+.1*Math.sin(t*4))}
        else{rr(x+.6,y2+.6,TL-1.2,TL-1.2,3.2);fs('#a8713e',1.1);g.fillStyle=OUT;for(const[a,bb]of[[3.5,3.5],[12.5,3.5],[3.5,12.5],[12.5,12.5]]){g.beginPath();g.arc(x+a,y2+bb,.6,0,7);g.fill()}}}}
    // 外框
    g.strokeStyle=OUT;g.lineWidth=.8;g.beginPath();
    for(let r=0;r<ROWS;r++){if(M[r][c]!=='#')continue;const y=r*TL;
      if(!(r>0&&solidT(c,r-1))&&cs){g.moveTo(x,y);g.lineTo(x+TL,y)}
      if(!solidT(c-1,r)||M[r][c-1]==='?'||M[r][c-1]==='B'){g.moveTo(x,y);g.lineTo(x,y+TL)}
      if(c+1<LEN&&(!solidT(c+1,r)||M[r][c+1]==='?'||M[r][c+1]==='B')){g.moveTo(x+TL,y);g.lineTo(x+TL,y+TL)}
      if(r+1<ROWS&&!solidT(c,r+1)){g.moveTo(x,y+TL);g.lineTo(x+TL,y+TL)}}
    g.stroke();
    for(let r=0;r<ROWS;r++){if(M[r][c]!=='#'||(r>0&&solidT(c,r-1)))continue;const y=r*TL,h=hsh(c,r);
      if(cs)g.drawImage(T.ledge[c%2],x-.2,y-1.4,TL+.4,6);else g.drawImage(T.grass[(h*4|0)],x-.25,y-6,TL+.5,16)}
    if(M[11][c]==='W'){const w0=11*TL+4+Math.sin(t*3+c)*1.2,w1=11*TL+4+Math.sin(t*3+c+1)*1.2;g.beginPath();g.moveTo(x-.2,w0);g.quadraticCurveTo(x+8,w0-1.5,x+TL+.2,w1);g.lineTo(x+TL+.2,LH);g.lineTo(x-.2,LH);g.closePath();const sg2=g.createLinearGradient(0,11*TL+2,0,LH);sg2.addColorStop(0,'rgba(110,200,90,.95)');sg2.addColorStop(.4,'rgba(50,130,60,.95)');sg2.addColorStop(1,'rgba(20,60,30,1)');g.fillStyle=sg2;g.fill();g.fillStyle='rgba(220,255,200,.18)';g.fillRect(x+((c*7+t*6)%12),11*TL+7,3,.6);
      g.strokeStyle='#c8ffb0';g.lineWidth=1;g.beginPath();g.moveTo(x-.2,w0);g.quadraticCurveTo(x+8,w0-1.5,x+TL+.2,w1);g.stroke();
      const bb=(t*.8+c*.37)%1;g.beginPath();g.arc(x+4+(c*5)%8,11*TL+14-bb*8,.8+bb,0,7);g.strokeStyle='rgba(220,255,200,.8)';g.lineWidth=.5;g.stroke()}
    if(c%13===5&&!solidT(c,3)){const lx=x+8;
      if(cs){rr(lx-3,48,6,2.5,1);fs('#6a5a50',.6);rr(lx-1,42,2,7,.8);fs('#6a5a50',.5);flameP(lx,38,1.3,t*12+c);fs('#ff7b22',.6);flameP(lx,39,.7,t*12+c+1);fs('#ffe35a',0);halo(lx,38,34+Math.sin(t*13+c)*3,LC.fire,.45)}
      else{g.strokeStyle=OUT;g.lineWidth=.7;g.beginPath();g.moveTo(lx,0);g.lineTo(lx,38);g.stroke();rr(lx-3,37,6,3,1);fs('#4a5a60',.5);g.beginPath();g.arc(lx,43,3.4,0,7);fs('#fff1a8',.6);halo(lx,43,36,LC.warm,.5)}}
  }
}
function drawThrone(){const tx=(LEN-5)*TL;g.lineJoin='round';rr(tx+6,46,44,114,8);fs('#7a3c9e',1.2);rr(tx+12,54,32,60,6);fs('#a35ccc',.8);
  for(let i=0;i<5;i++){g.beginPath();g.moveTo(tx+8+i*9,46);g.lineTo(tx+12.5+i*9,36);g.lineTo(tx+17+i*9,46);g.closePath();fs('#ffc83d',.8)}
  rr(tx,112,56,12,4);fs('#ffc83d',1);rr(tx+4,124,48,36,4);fs('#5e2a7a',1);g.beginPath();g.arc(tx+28,80,9,0,7);fs('#ffc83d',.9);star(tx+28,80,5,5,2.2,-Math.PI/2);fs('#e53935',.6)}
function drawFX(){
  for(const b of G.pr){if(b.k==='fire'){halo(b.x,b.y,22,LC.fire,.7);g.beginPath();g.arc(b.x,b.y,3.6,0,7);fs('#ff6a1a',.7);g.beginPath();g.arc(b.x-.6,b.y-.6,2,0,7);g.fillStyle='#ffe35a';g.fill()}
    else{g.save();g.translate(b.x,b.y);g.rotate(Math.atan2(b.vy,b.vx));g.beginPath();g.moveTo(5,0);g.lineTo(0,-2.2);g.lineTo(-5,0);g.lineTo(0,2.2);g.closePath();fs('#bff0ff',.55);g.fillStyle='#fff';g.fillRect(-2,-.4,5,.8);g.restore()}}
  for(const h of G.hp){if(h.k==='mud'){g.beginPath();g.arc(h.x,h.y,3.4,0,7);fs('#7a5a3a',.7);g.beginPath();g.arc(h.x-1,h.y-1,1,0,7);g.fillStyle='#a8865a';g.fill()}
    else if(h.k==='disc'){g.save();g.translate(h.x,h.y);g.rotate(h.t*18);g.beginPath();g.arc(0,0,4.8,0,7);fs('#e53935',.8);g.beginPath();g.arc(0,0,3,0,7);g.strokeStyle='#ffc83d';g.lineWidth=.6;g.stroke();star(0,0,5,2.2,.9,0);fs('#fff',.3);g.restore()}
    else{g.beginPath();g.moveTo(h.x-5,h.y+6);g.quadraticCurveTo(h.x-4,h.y-4,h.x,h.y-5);g.quadraticCurveTo(h.x+4,h.y-4,h.x+5,h.y+6);g.closePath();fs('#e8d4a0',.8);g.beginPath();g.moveTo(h.x-2,h.y+5);g.quadraticCurveTo(h.x,h.y-2,h.x+2,h.y+5);fs('#fff7dc',0)}}
  for(const f of G.fx){const p=f.t/f.life;g.globalAlpha=1-p;
    if(f.k==='thrust'){g.strokeStyle='#fff';g.lineWidth=1.3;g.beginPath();for(let i=0;i<3;i++){const sx=f.x+f.f*(8+p*14),yy=f.y-4+i*4;g.moveTo(sx,yy);g.lineTo(sx+f.f*(16-i*4),yy)}g.stroke()}
    else if(f.k==='pow'){g.globalAlpha=p<.7?1:(1-p)/.3;const sc=(p<.15?p/.15*1.25:1.25-(p-.15)*.35)*f.big;g.save();g.translate(f.x,f.y-p*4);g.rotate(f.r);g.scale(sc,sc);g.beginPath();for(let i=0;i<24;i++){const a=i*Math.PI/12,r=i%2?5.4:9+((i*7)%3);g.lineTo(Math.cos(a)*r*1.25,Math.sin(a)*r*.85)}g.closePath();fs(f.c,1);g.font=`900 7px ${FONT}`;g.textAlign='center';g.lineJoin='round';g.lineWidth=1.6;g.strokeStyle=OUT;g.strokeText(f.s,0,2.4);g.fillStyle=f.c==='#ffffff'?'#e5333b':'#e5333b';g.fillText(f.s,0,2.4);g.restore()}
    else{const x=f.x+f.f*-6;g.beginPath();f.f>0?g.arc(x,f.y,12,-1.4+p*.4,1.4+p*.4):g.arc(x,f.y,12,1.74-p*.4,4.54-p*.4);g.strokeStyle=OUT;g.lineWidth=4.4;g.stroke();g.strokeStyle=f.c;g.lineWidth=3.2;g.stroke();g.strokeStyle='#fff';g.lineWidth=1;g.stroke()}
    g.globalAlpha=1}
  for(const b of G.bolts){const a=1-b.t/b.life,R=rng((b.x1*7+b.y2*13|0)+(G.time*30|0));g.globalAlpha=a;g.beginPath();g.moveTo(b.x1,b.y1);for(let i=1;i<7;i++){const q=i/7;g.lineTo(b.x1+(b.x2-b.x1)*q+(R()-.5)*12,b.y1+(b.y2-b.y1)*q+(R()-.5)*8)}g.lineTo(b.x2,b.y2);
    g.strokeStyle=OUT;g.lineWidth=3.4;g.stroke();g.strokeStyle='#ffe35a';g.lineWidth=2.2;g.stroke();g.strokeStyle='#fff';g.lineWidth=.8;g.stroke();g.globalAlpha=1;halo(b.x2,b.y2,30,LC.bolt,a*.8)}
  for(const q of G.pt){g.globalAlpha=1-q.t/q.life;g.fillStyle=q.c;g.beginPath();g.arc(q.x,q.y,q.s*.75,0,7);g.fill()}g.globalAlpha=1;
}
const toX=x=>OX+(x-G.camX)*SC,toY=y=>OY+(y-G.camY)*SC;

/* ---- 寫實光影:吊燈、光錐、陰暗環境光、前景剪影 ---- */
let LM=null;
function lampAt(i){return{x:i*112+40,y:G.camY*0+6}}
function drawLamps(cx,ct){const t=G.time;for(let i=Math.floor((cx-60)/112);i*112+40<cx+LW+60;i++){const x=i*112+40;if(x<0||x>LEN*TL)continue;const fl=(Math.sin(t*9+i*3)+Math.sin(t*23+i)>1.6)?.5:1,sw=Math.sin(t*1.3+i)*1.2;
    g.save();g.translate(x,G.camY);g.rotate(sw*.02);g.strokeStyle='#1a1a1a';g.lineWidth=.6;g.beginPath();g.moveTo(0,-4);g.lineTo(0,10);g.stroke();
    g.globalCompositeOperation='lighter';const cg=g.createLinearGradient(0,12,0,96);const wc=ct>.5?'255,150,80':'255,225,160';cg.addColorStop(0,`rgba(${wc},${.16*fl})`);cg.addColorStop(1,`rgba(${wc},0)`);g.fillStyle=cg;g.beginPath();g.moveTo(-3,12);g.lineTo(3,12);g.lineTo(26,96);g.lineTo(-26,96);g.closePath();g.fill();
    const hg=g.createRadialGradient(0,13,0,0,13,16);hg.addColorStop(0,`rgba(${wc},${.55*fl})`);hg.addColorStop(1,`rgba(${wc},0)`);g.fillStyle=hg;g.fillRect(-16,-3,32,32);g.globalCompositeOperation='source-over';
    rr(-3.4,9,6.8,2.2,.8);fg('#5a5a62',0,9,4,.4);g.beginPath();g.arc(0,13.2,2.4,0,7);g.fillStyle=fl<1?'#c9a860':'#fff6d0';g.fill();g.strokeStyle='#2a2a30';g.lineWidth=.35;for(const d of[-2.6,0,2.6]){g.beginPath();g.moveTo(d*.6,11);g.quadraticCurveTo(d,13.5,0,16.2);g.stroke()}g.restore()}}
function lighting(cx,ct){const w=Math.ceil(LW/2)+2,h=VH/2+2;if(!LM){LM=document.createElement('canvas')}if(LM.width!==w)LM.width=w;if(LM.height!==h)LM.height=h;const l=LM.getContext('2d'),cy=G.camY;
  l.globalCompositeOperation='source-over';l.clearRect(0,0,w,h);const ag=l.createLinearGradient(0,0,0,h);ag.addColorStop(0,ct>.5?'rgba(20,6,30,.62)':'rgba(4,12,20,.66)');ag.addColorStop(.6,ct>.5?'rgba(20,6,30,.4)':'rgba(4,12,20,.36)');ag.addColorStop(1,ct>.5?'rgba(20,6,30,.55)':'rgba(4,12,20,.5)');l.fillStyle=ag;l.fillRect(0,0,w,h);
  l.globalCompositeOperation='destination-out';const hole=(x,y,r,a)=>{const X=(x-cx)/2,Y=(y-cy)/2,R=r/2;if(X<-R||X>w+R)return;const gr=l.createRadialGradient(X,Y,0,X,Y,R);gr.addColorStop(0,`rgba(0,0,0,${a})`);gr.addColorStop(1,'rgba(0,0,0,0)');l.fillStyle=gr;l.fillRect(X-R,Y-R,R*2,R*2)};
  for(let i=Math.floor((cx-60)/112);i*112+40<cx+LW+60;i++){const x=i*112+40;hole(x,cy+14,36,1);hole(x,cy+64,70,.85)}
  hole(pl.x+pl.w/2,pl.y+pl.h/2,pl.fire>0?90:56,pl.fire>0?1:.7);for(const it of G.it)hole(it.x+5,it.y+5,24,.8);for(const p of G.hp)hole(p.x,p.y,30,.8);for(const p of G.pr)hole(p.x,p.y,40,1);for(const s of G.shur)hole(s.x,s.y,18,.6);
  for(const e of G.en)if(e.k==='fire'&&!e.dead)hole(e.x+e.w/2,e.y,34,.7);if(G.flash>0){l.fillStyle=`rgba(0,0,0,${Math.min(1,G.flash*4)})`;l.fillRect(0,0,w,h)}
  g.drawImage(LM,cx,cy,w*2,h*2)}
function foreground(cx,ct){const f=1.35,cy=G.camY;g.save();g.fillStyle=ct>.5?'#07040c':'#030807';for(let i=Math.floor(cx*f/230)-1;i*230-cx*f<LW+80;i++){const X=i*230+cx*(1-f)+60,r=rng(Math.abs(i*7919)+5);const k=r();
    if(k<.5){g.globalAlpha=.85;for(let j=0;j<12;j++){const yy=cy-6+j*5.5,sw=Math.sin(G.time*1.4+i)*j*.35;g.beginPath();g.ellipse(X+sw,yy,1.8,3,0,0,7);g.lineWidth=1.3;g.strokeStyle=g.fillStyle;g.stroke()}}
    else{g.globalAlpha=.9;g.beginPath();g.moveTo(X-30,cy+VH+4);for(let j=0;j<9;j++)g.lineTo(X-30+j*8,cy+VH-6-r()*14);g.lineTo(X+40,cy+VH+4);g.closePath();g.fill()}}
  g.restore();g.globalAlpha=1}
function render(){
  if(!G)return;const sh=G.shake>0?(Math.random()-.5)*G.shake*24*SC/4:0,ct=Math.max(0,Math.min(1,(G.camX-(CASTLE*TL-420))/360)),cx=G.camX;
  dc.setTransform(1,0,0,1,0,0);dc.globalCompositeOperation='source-over';dc.globalAlpha=1;dc.fillStyle='#000';dc.fillRect(0,0,DW,DH);
  dc.save();dc.beginPath();dc.rect(OX,OY,LW*SC,VH*SC);dc.clip();
  dc.setTransform(SC,0,0,SC,OX+sh-cx*SC,OY-G.camY*SC);dc.imageSmoothingEnabled=true;
  const lay=(a,b,W,f)=>{const s0=Math.floor(cx*f/W)*W;for(let wx=s0;wx-cx*f<LW;wx+=W){const X=wx+cx*(1-f);if(ct<1){g.globalAlpha=1-ct;g.drawImage(a,X-.3,0,W+.6,LH)}if(ct>0){g.globalAlpha=ct;g.drawImage(b,X-.3,0,W+.6,LH)}}g.globalAlpha=1};
  lay(farS,farCa,640,.2);lay(midS,midC,512,.5);g.fillStyle=ct>.5?'rgba(14,10,26,.22)':'rgba(8,16,14,.22)';g.fillRect(cx-2,G.camY-2,LW+4,VH+4);g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=.22;g.fillStyle=halftone();g.fillRect(OX,OY,LW*SC,VH*SC);g.restore();
  const c0=Math.max(0,Math.floor(cx/TL)-1),c1=Math.min(LEN-1,c0+Math.ceil(LW/TL)+2);
  drawLamps(cx,ct);
  if(c1>LEN-12)drawThrone();
  drawLevel(c0,c1,G.time);
  for(const cp of G.cps){if(cp.x<cx-20||cp.x>cx+LW+20)continue;const gy=surf(Math.floor(cp.x/TL))*TL,x=cp.x,w=Math.sin(G.time*6+x)*1;rr(x-.8,gy-30,1.8,30,.9);fs('#cfd6dd',.5);
    g.beginPath();g.moveTo(x+1,gy-30);g.quadraticCurveTo(x+6,gy-31+w,x+12,gy-28+w);g.lineTo(x+1,gy-23);g.closePath();fs(cp.lit?'#2f7fe0':'#8a8f99',.6);if(cp.lit){g.beginPath();g.arc(x+5,gy-27,1.6,0,7);fs('#7ccf4f',.4)}g.beginPath();g.arc(x+.1,gy-31,1.4,0,7);fs('#ffc83d',.4)}
  if(G.bossOn){const x=(ARENA-2)*TL;rr(x,62,TL,4,1.5);fs('#6a6476',.8);for(let i=0;i<4;i++){rr(x+1+i*4,64,2.4,96,1.2);fs('#8a8496',.5)}}
  drawMount();
  for(const it of G.it)drawItem(it);
  for(const e of G.en)drawEnemy(e);
  drawPlayer();
  for(const s of G.shur){if(s.t<0)continue;g.save();g.translate(s.x,s.y);g.rotate(G.time*25);star(0,0,4,4.2,1.4,0);fg('#c8d2dc',0,0,4,.55);g.beginPath();g.arc(0,0,.8,0,7);fs('#4a4a56',.25);g.restore()}
  drawFX();
  lighting(cx,ct);foreground(cx,ct);
  dc.setTransform(1,0,0,1,0,0);
  if(window.HD2D&&HD2D.on){const gl=[],wc=ct>.5?'255,150,80':'255,225,160';for(let i=Math.floor((cx-60)/112);i*112+40<cx+LW+60;i++){const x=i*112+40;gl.push([toX(x),toY(G.camY+13),24*SC,wc,.85])}
    for(const p of G.pr)gl.push([toX(p.x),toY(p.y),16*SC,'255,160,60',.8]);if(pl.fire>0)gl.push([toX(pl.x+pl.w/2),toY(pl.y+pl.h/2),44*SC,'255,140,40',.6]);
    for(const e of G.en)if(e.k==='fire'&&!e.dead)gl.push([toX(e.x+e.w/2),toY(e.y),20*SC,'255,120,40',.6]);for(const it of G.it)gl.push([toX(it.x+5),toY(it.y+5),9*SC,'255,230,120',.45]);
    HD2D.post(dc,{x:OX,y:OY,w:LW*SC,h:VH*SC,t:G.time,bloom:.4,pow:3,glows:gl,dof:[.05,.14,.88,.97],vig:.42,
      grade:ct>.5?['rgba(120,60,200,.45)','rgba(255,120,60,.4)']:['rgba(60,150,190,.45)','rgba(255,190,110,.35)']})}
  for(const d of G.dust){d.x+=d.vx/60;d.y+=d.vy/60;if(d.y<0){d.y=LH;d.x=Math.random()*LW}if(d.x<0)d.x+=LW;if(d.x>LW)d.x-=LW;dc.globalAlpha=.3*d.s;dc.strokeStyle='#fff';dc.lineWidth=SC*.25;dc.beginPath();dc.arc(OX+d.x*SC,OY+(d.y-G.camY*.5)*SC,(.8+d.s)*SC,0,7);dc.stroke()}
  dc.globalAlpha=1;
  if(G.flash>0){dc.fillStyle=`rgba(255,250,220,${G.flash*2.2})`;dc.fillRect(0,0,DW,DH)}
  if(pl.poison>0){dc.fillStyle='rgba(90,200,60,.12)';dc.fillRect(0,0,DW,DH)}
  if(pl.fire>0){dc.fillStyle=`rgba(255,140,40,${.06+.03*Math.sin(G.time*10)})`;dc.fillRect(0,0,DW,DH)}
  if(G.speed>0){G.speed-=1/60;const a=Math.min(1,G.speed*1.6)*.7,cxs=DW/2,cys=DH/2,R1=Math.min(DW,DH)*.42,R2=Math.hypot(DW,DH)*.6,Rn=rng((G.time*20|0)+3);dc.fillStyle=`rgba(10,8,20,${a})`;dc.beginPath();
    for(let i=0;i<64;i++){const a0=i/64*6.283+Rn()*.05,w=.012+Rn()*.02,r1=R1*(.85+Rn()*.4);dc.moveTo(cxs+Math.cos(a0)*r1,cys+Math.sin(a0)*r1);dc.lineTo(cxs+Math.cos(a0-w)*R2,cys+Math.sin(a0-w)*R2);dc.lineTo(cxs+Math.cos(a0+w)*R2,cys+Math.sin(a0+w)*R2);dc.closePath()}dc.fill()}
  dc.restore();
  {const bw=Math.max(4,DH/110);dc.lineWidth=bw;dc.strokeStyle='#111';dc.strokeRect(OX+bw/2,OY+bw/2,LW*SC-bw,VH*SC-bw)}
  drawTexts();hud();touchUI();
}
const otext=(s,x,y,c,sz)=>{dc.font=`900 ${Math.round(sz)}px ${FONT}`;dc.lineJoin='round';dc.lineWidth=Math.max(2,sz*.28);dc.strokeStyle=OUT;dc.strokeText(s,x,y);dc.fillStyle=c;dc.fillText(s,x,y)};
function drawTexts(){dc.textAlign='center';for(const t of G.tx){dc.globalAlpha=Math.min(1,(1-t.t)*2);otext(t.s,toX(t.x),toY(t.y-t.t*14),t.c,7*SC)}dc.globalAlpha=1}
function heart(x,y,s,f){dc.beginPath();dc.moveTo(x,y+s*.28);dc.bezierCurveTo(x,y-s*.08,x-s*.52,y-s*.1,x-s*.52,y+s*.26);dc.bezierCurveTo(x-s*.52,y+s*.55,x-s*.1,y+s*.7,x,y+s*.92);dc.bezierCurveTo(x+s*.1,y+s*.7,x+s*.52,y+s*.55,x+s*.52,y+s*.26);dc.bezierCurveTo(x+s*.52,y-s*.1,x,y-s*.08,x,y+s*.28);dc.closePath();dc.fillStyle=f;dc.fill();dc.lineJoin='round';dc.lineWidth=s*.13;dc.strokeStyle=OUT;dc.stroke()}
function hud(){const u=Math.max(2,DH/200),x0=Math.max(14,OX+8*u),y0=8*u;dc.textAlign='left';
  for(let i=0;i<pl.max;i++){heart(x0+5*u+i*12*u,y0,10*u,i<pl.hp?'#ff4757':'#4a3a4e');if(i<pl.hp){dc.fillStyle='rgba(255,255,255,.7)';dc.beginPath();dc.arc(x0+2.6*u+i*12*u,y0+2.6*u,1.2*u,0,7);dc.fill()}}
  const by=y0+12*u,bw=70*u;dc.beginPath();dc.roundRect?dc.roundRect(x0,by,bw,6*u,3*u):dc.rect(x0,by,bw,6*u);dc.fillStyle='#2b2238';dc.fill();
  if(pl.en>0){const gr=dc.createLinearGradient(x0,0,x0+bw,0);['#ff4d4d','#ffb13d','#ffe94d','#5ddc5d','#4db8ff','#a46bff'].forEach((c,i)=>gr.addColorStop(i/5,c));dc.beginPath();dc.roundRect?dc.roundRect(x0+u,by+u,Math.max(4*u,(bw-2*u)*pl.en/100),4*u,2*u):dc.rect(x0+u,by+u,(bw-2*u)*pl.en/100,4*u);dc.fillStyle=gr;dc.fill()}
  otext('能量',x0+bw+4*u,by+5.5*u,'#fff',7*u);
  const wy=by+16*u;dc.beginPath();dc.arc(x0+4*u,wy-2*u,4*u,0,7);dc.fillStyle=WC[pl.wpn||'none'];dc.fill();dc.lineWidth=1.2*u;dc.strokeStyle=OUT;dc.stroke();otext(WN[pl.wpn||'none'],x0+11*u,wy+.5*u,'#fff',7*u);
  let sy=wy+10*u;if(pl.rocket>0){otext(`火箭鞋 ${Math.ceil(pl.rocket)}`,x0,sy,'#ff8a3a',7*u);sy+=9*u}if(pl.wing>0){otext(`翅膀飛行 ${Math.ceil(pl.wing)}`,x0,sy,'#ffffff',7*u);sy+=9*u}if(pl.ride){otext('騎乘長頸鹿',x0,sy,'#ffd23f',7*u);sy+=9*u}if(pl.fire>0){otext(`火人無敵 ${Math.ceil(pl.fire)}`,x0,sy,(G.time*6|0)%2?'#ffde59':'#ff7b22',7*u);sy+=9*u}if(pl.poison>0)otext(`中毒 ${Math.ceil(pl.poison)}`,x0,sy,'#9be15d',7*u);
  dc.textAlign='center';otext('分數 '+G.score,DW/2,y0+6*u,'#fff',7*u);
  const pw=Math.min(DW*.32,150*u),px=DW/2-pw/2,py=y0+10*u;
  if(G.boss&&!G.boss.dead){dc.beginPath();dc.roundRect?dc.roundRect(px-u,py-u,pw+2*u,7*u,3.5*u):dc.rect(px-u,py-u,pw+2*u,7*u);dc.fillStyle=OUT;dc.fill();const cap=G.boss.k==='cap';dc.fillStyle=cap?'#ff3b4a':'#4caf50';dc.fillRect(px+u,py+u,(pw-2*u)*Math.max(0,G.boss.hp/G.boss.max),3*u);otext(cap?'最終BOSS 紅面隊長 & 長頸鹿':'鱷魚大王「鐵顎」',DW/2,py+14*u,cap?'#ffd23f':'#b8f59a',7*u)}
  else if(!G.bossOn){dc.fillStyle='#0006';dc.fillRect(px,py,pw,2*u);const q=Math.min(1,pl.x/(ARENA*TL));dc.fillStyle='#7ccf4f';dc.fillRect(px,py,pw*q,2*u);dc.beginPath();dc.arc(px+pw*q,py+u,3*u,0,7);dc.fillStyle='#2f7fe0';dc.fill();dc.lineWidth=u;dc.strokeStyle=OUT;dc.stroke();dc.beginPath();dc.arc(px+pw,py+u,2.5*u,0,7);dc.fillStyle='#e53935';dc.fill();dc.stroke()}
}

/* ---------- 音樂(原創) ---------- */
const SONG=[{bpm:150,lead:[72,0,76,79,0,76,72,0,74,0,77,81,0,77,74,0,76,0,79,84,0,83,81,79,77,76,74,72,74,0,71,0],bass:[48,0,55,0,48,0,55,0,50,0,57,0,50,0,57,0,52,0,59,0,53,0,60,0,55,0,55,0,43,0,47,0]},
  {bpm:164,lead:[69,72,76,72,69,72,76,79,77,76,74,72,71,68,71,74,69,72,76,72,81,79,77,76,74,72,71,68,69,0,69,0],bass:[45,57,45,57,45,57,45,57,41,53,41,53,40,52,40,52,45,57,45,57,41,53,41,53,40,52,44,56,45,0,45,0]}];
let mStep=0,mNext=0;
setInterval(()=>{const A=TD.ac();if(!ADV.on||!A.AC||A.mode!==0||!G||G.state==='pause'||A.AC.state!=='running'){mNext=0;return}
  const s=SONG[G.bossOn||G.camX>CASTLE*TL-200?1:0],bpm=s.bpm*(pl.fire>0?1.25:1),dur=60/bpm/2,AC=A.AC;if(!mNext||mNext<AC.currentTime)mNext=AC.currentTime+.05;
  while(mNext<AC.currentTime+.25){const i=mStep%32,l=s.lead[i],b=s.bass[i];if(l)TD.tone(TD.mf(l+(pl.fire>0?12:0)),dur*.85,'square',.045,0,A.MG,mNext);if(b)TD.tone(TD.mf(b),dur*.9,'triangle',.15,0,A.MG,mNext);if(i%4===0)TD.tone(120,.12,'sine',.25,40,A.MG,mNext);if(i%2)TD.noise(.04,.05,7000,A.MG,mNext);if(i%8===4)TD.noise(.12,.12,1800,A.MG,mNext,.7);mNext+=dur;mStep++}},50);

/* ---------- 介面 ---------- */
const aov=$('#aOv');
function showOv(k){aov.hidden=false;
  if(k==='intro'){G.state='intro';aov.innerHTML=`<div class="box"><h2 style="color:${HERO.mk}">${HERO.name}的下水道大冒險</h2><p>鱷魚大王「鐵顎」和神秘的「紅面隊長」佔領了老鼠城堡!${HERO.name}獨自穿越下水道,一路打倒老鼠,攻進城堡最深處。小心——打倒鐵顎之後,騎著長頸鹿的紅面隊長會現身!</p>
    <div class="legend"><span><i style="background:#ff8a3a"></i>火焰刀:丟出會彈跳的火球</span><span><i style="background:#9fe8ff"></i>冰刀:三道冰刃,把老鼠冰凍</span><span><i style="background:#ffe35a"></i>雷刀:閃電連鎖打 3 隻</span><span><i style="background:linear-gradient(90deg,#ff4d4d,#ffe94d,#4db8ff)"></i>彩虹糖果:回能量</span><span><i style="background:#7bd13a;outline:2px solid #7a2c9e"></i>毒糖果:會中毒,別吃!</span><span><i style="background:#d8323a"></i>蘋果:回 1 格生命</span><span><i style="background:#ff5a1a"></i>火焰:變身火人,無敵</span><span><i style="background:#e0a23a"></i>龜殼方塊:從下面頂開</span><span><i style="background:#f6c445;outline:2px solid #c46a24"></i>坐騎長頸鹿:半路找到就能騎!</span><span><i style="background:#e5333b;outline:2px solid #ffe35a"></i>火箭鞋:跑超快 10 秒</span><span><i style="background:#fff;outline:2px solid #b8c8e0"></i>翅膀:按住跳一直飛</span><span><i style="background:#e5333b;outline:2px solid #4db8ff"></i>玩具錘子:全部敵人暈倒</span><span><i style="background:#b8c2cc"></i>飛鏢:所有小怪都受傷</span></div>
    <p class="ctlhelp">難易度:${DIFF.name}(♥×${DIFF.hp})・${HERO.name}的武器是${HERO.wn}:${HERO.desc}。打倒彩色老鼠、頂開方塊都可能掉出新武器。往上滑不放手可以龜殼滑翔。<br>手機:左半邊拖曳移動・右半邊點一下攻擊・往上滑跳躍・右上角暫停<br>電腦:← → 移動・空白鍵 跳・J 攻擊・P 暫停</p><button class="go" id="aGo">開始冒險</button></div>`;$('#aGo').onclick=()=>{aov.hidden=true;G.state='enter';G.enterT=0;G.landed=false;pl.x=40;pl.y=-40;pl.vy=0;sfx(900,.4,'triangle',.04,300)}}
  else if(k==='select'){G.state='select';aov.innerHTML=`<div class="box csel"><div class="ttl2">忍者龜小波龍捲風・卷軸冒險</div><h2>選擇你的忍者龜</h2><div class="diff">難易度:${Object.values(DIFFS).map(d=>`<button class="db${d===DIFF?' on':''}" data-d="${d.id}">${d.name}<small>♥×${d.hp}</small></button>`).join('')}</div><div class="cards">${CHARS.map((h,i)=>`<button class="card" data-i="${i}" style="--c:${h.mk}"><canvas></canvas><b>${h.name}</b><small>${h.wn}</small><span class="cst">${['力量','速度','距離'].map((n,j)=>`<i>${n}</i><u style="--v:${h.stat[j]*20}%"></u>`).join('')}</span><em>${h.desc}</em></button>`).join('')}</div><button class="go adv" id="aQuit">回主選單</button></div>`;
    aov.querySelectorAll('.db').forEach(b=>b.onclick=()=>{DIFF=DIFFS[b.dataset.d];try{localStorage.setItem('turtleDiff',DIFF.id)}catch(e){}aov.querySelectorAll('.db').forEach(x=>x.classList.toggle('on',x===b));sfx(520,.06,'square',.04)});
    aov.querySelectorAll('.card').forEach(b=>b.onclick=()=>{TD.audio();setHero(+b.dataset.i);newRun();G.state='select';sfx(660,.08,'square',.05);setTimeout(()=>sfx(990,.12,'square',.05),70);cancelAnimationFrame(selRAF);showOv('intro')});$('#aQuit').onclick=()=>{cancelAnimationFrame(selRAF);stop()};
    const dpr=Math.min(2,devicePixelRatio||1);aov.querySelectorAll('.card canvas').forEach(cv=>{const r=cv.getBoundingClientRect();cv.width=Math.max(60,r.width*dpr|0);cv.height=Math.max(40,r.height*dpr|0)});cancelAnimationFrame(selRAF);drawPreviews()}
  else if(k==='pause'){aov.innerHTML=`<div class="box"><h2>暫停</h2><div class="modes"><button class="go" id="aRes">繼續</button><button class="go adv" id="aQuit">回主選單</button></div></div>`;$('#aRes').onclick=togglePause;$('#aQuit').onclick=stop}
  else if(k==='dead'){aov.innerHTML=`<div class="box"><h2>${HERO.name}倒下了…</h2><p>分數 ${G.score}</p><div class="modes"><button class="go" id="aCp">從存檔點繼續</button><button class="go adv" id="aQuit">回主選單</button></div></div>`;$('#aCp').onclick=()=>{aov.hidden=true;pl.hp=pl.max;pl.poison=0;G.state='play';G.hp=[];if(G.bossOn&&G.boss&&!G.boss.dead){const cb=G.boss.k==='cap';G.boss.hp=G.boss.max;G.boss.x=cb?(LEN-6)*TL:(LEN-8)*TL;G.boss.mode=cb?'idle':'walk';G.boss.st=1.5;G.boss.vx=0;G.boss.neck=0}respawn()};$('#aQuit').onclick=stop}
  else if(k==='win'){const s=Math.round((performance.now()-G.start)/1000);aov.innerHTML=`<div class="box"><h2>冒險成功!</h2><p>紅面隊長和他的長頸鹿被打敗了!${HERO.name}奪回了下水道。</p><p>分數 ${G.score}・時間 ${Math.floor(s/60)} 分 ${s%60} 秒</p><div class="modes"><button class="go" id="aAgain">再玩一次</button><button class="go adv" id="aQuit">回主選單</button></div></div>`;$('#aAgain').onclick=()=>{newRun();showOv('select')};$('#aQuit').onclick=stop}
}
let selRAF=0;
function drawPreviews(){if(!ADV.on||G.state!=='select')return;const t=performance.now()/1000,sp=pl,sh=HERO,sg=g;
  aov.querySelectorAll('.card canvas').forEach((cv,i)=>{const x=cv.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cv.width,cv.height);const s=Math.min(cv.height/40,cv.width/58);x.setTransform(s,0,0,s,cv.width*.36,cv.height-4*s);
    g=x;HERO=CHARS[i];pl={anim:t,atk:((t+i*.45)%1.8)<.25?1:0,on:true,wpn:null,glide:false,fire:0};ell(0,0,9,1.8);g.fillStyle='rgba(0,0,0,.2)';g.fill();drawTurtle(0,0,1,false,false,false)});
  g=sg;pl=sp;HERO=sh;selRAF=requestAnimationFrame(drawPreviews)}
function togglePause(){if(!G)return;if(G.state==='play'){G.state='pause';showOv('pause')}else if(G.state==='pause'){G.state='play';aov.hidden=true}}
function resize(){const dpr=Math.min(2,window.devicePixelRatio||1);DW=disp.width=Math.max(320,Math.round(innerWidth*dpr));DH=disp.height=Math.max(200,Math.round(innerHeight*dpr));
  SC=Math.min(DH/VH,DW/170);LW=Math.min(520,Math.ceil(DW/SC));OX=Math.round((DW-LW*SC)/2);OY=Math.round((DH-VH*SC)/2)}
addEventListener('resize',()=>{if(ADV.on)resize()});
function key(e,d){const k=e.key.toLowerCase();let h=1;
  if(k==='arrowleft'||k==='a')K.l=d;else if(k==='arrowright'||k==='d')K.r=d;
  else if(k===' '||k==='arrowup'||k==='w'||k==='k'){if(d&&!K.j)jp=.12;K.j=d}
  else if(k==='j'||k==='x'||k==='z'){if(d&&!K.a)ap=1;K.a=d}
  else if((k==='p'||k==='escape')&&d)togglePause();else h=0;if(h)e.preventDefault()}
addEventListener('keydown',e=>{if(ADV.on&&!e.repeat)key(e,1);else if(ADV.on)e.preventDefault()});addEventListener('keyup',e=>{if(ADV.on)key(e,0)});
const bind=(id,k)=>{const el=$(id);const on=e=>{e.preventDefault();TD.audio();if(k==='j'&&!K.j)jp=.12;if(k==='a'&&!K.a)ap=1;K[k]=1;el.classList.add('on');try{el.setPointerCapture(e.pointerId)}catch(_){}};const off=()=>{K[k]=0;el.classList.remove('on')};
  el.addEventListener('pointerdown',on);el.addEventListener('pointerup',off);el.addEventListener('pointercancel',off);el.addEventListener('lostpointercapture',off);el.addEventListener('contextmenu',e=>e.preventDefault())};
bind('#bL','l');bind('#bR','r');bind('#bJ','j');bind('#bA','a');
/* 隱形觸控:左半邊拖曳移動、右半邊點擊攻擊、任一邊往上滑跳躍 */
const TCH={};let hintT=0;const COARSE=matchMedia('(pointer:coarse)').matches;
disp.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;e.preventDefault();TD.audio();const x=e.clientX,y=e.clientY;
  if(x>innerWidth-64&&y<64){togglePause();return}if(!G||G.state!=='play')return;
  const side=x<innerWidth*.45?'L':'R';TCH[e.pointerId]={side,x0:x,y0:y,x,y,jumped:false};if(side==='R')ap=1;try{disp.setPointerCapture(e.pointerId)}catch(_){}});
disp.addEventListener('pointermove',e=>{const t=TCH[e.pointerId];if(!t)return;t.x=e.clientX;t.y=e.clientY;let dx=t.x-t.x0;const dy=t.y-t.y0;
  if(t.side==='L'){if(Math.abs(dx)>50){t.x0=t.x-Math.sign(dx)*50;dx=Math.sign(dx)*50}K.l=dx<-12?1:0;K.r=dx>12?1:0}
  if(dy<-26&&!t.jumped){t.jumped=true;jp=.12;K.j=1}else if(t.jumped&&dy>-6&&t.side==='L'){t.jumped=false;t.y0=t.y;K.j=0}});
const tend=e=>{const t=TCH[e.pointerId];if(!t)return;if(t.side==='L'){K.l=K.r=0}if(t.jumped)K.j=0;delete TCH[e.pointerId]};
disp.addEventListener('pointerup',tend);disp.addEventListener('pointercancel',tend);disp.addEventListener('lostpointercapture',tend);
function touchUI(){if(!COARSE)return;const d=DW/innerWidth;dc.save();
  dc.globalAlpha=.35;dc.fillStyle='#fff';const px=DW-40*d,py=22*d;dc.fillRect(px,py,5*d,16*d);dc.fillRect(px+10*d,py,5*d,16*d);
  for(const id in TCH){const t=TCH[id];if(t.side!=='L')continue;dc.globalAlpha=.14;dc.strokeStyle='#fff';dc.lineWidth=3*d;dc.beginPath();dc.arc(t.x0*d,t.y0*d,46*d,0,7);dc.stroke();dc.globalAlpha=.25;dc.fillStyle='#fff';dc.beginPath();dc.arc(Math.max(t.x0-50,Math.min(t.x0+50,t.x))*d,t.y*d,20*d,0,7);dc.fill()}
  if(hintT>0){hintT-=1/60;const a=Math.min(1,hintT)*.8;dc.globalAlpha=a*.25;dc.fillStyle='#4db8ff';dc.fillRect(0,0,DW*.45,DH);dc.fillStyle='#ff8a3a';dc.fillRect(DW*.45,0,DW*.55,DH);
    dc.globalAlpha=a;dc.fillStyle='#fff';dc.textAlign='center';dc.font=`900 ${Math.round(18*d)}px ${FONT}`;dc.fillText('左邊:拖曳移動・往上滑跳',DW*.225,DH*.55);dc.fillText('右邊:點一下攻擊・往上滑跳',DW*.725,DH*.55)}
  dc.restore()}
$('#bPause').onclick=togglePause;$('#bMenu').onclick=stop;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&ADV.on&&G&&G.state==='play')togglePause()});

let last=0,acc=0,raf=0;
function loop(ts){if(!ADV.on)return;const dt=Math.min(.1,(ts-last)/1000||0);last=ts;acc+=dt;
  if(G.state!=='pause')while(acc>=1/60){step(1/60);acc-=1/60}else acc=0;
  render();raf=requestAnimationFrame(loop)}
function start(){TD.audio();root.hidden=false;document.body.classList.add('adv');ADV.on=true;
  const el=document.documentElement;try{if(!(document.fullscreenElement||document.webkitFullscreenElement)){const f=el.requestFullscreen||el.webkitRequestFullscreen;const p=f&&f.call(el,{navigationUI:'hide'});p&&p.then&&p.then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})).catch(()=>{})}}catch(e){}
  resize();newRun();showOv('select');last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
function stop(){ADV.on=false;cancelAnimationFrame(raf);root.hidden=true;document.body.classList.remove('adv');for(const k in K)K[k]=0;TD.showTitle()}
function paintWith(ctx,t,fn){const sg=g,sp=pl,sh=HERO,sG=G;g=ctx;G={time:t,bump:{},pt:[],fx:[]};try{fn()}finally{g=sg;pl=sp;HERO=sh;G=sG}}
const ART={
  turtle(ctx,i,x,y,s,o={}){const t=o.t||0;paintWith(ctx,t,()=>{HERO=CHARS[i];pl={anim:t,atk:o.atk?1:0,on:!o.air,wpn:null,glide:false,fire:0,ride:false};ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.lineJoin='round';ctx.lineCap='round';if(!o.air){ell(0,0,9,1.8);ctx.fillStyle='rgba(0,0,0,.28)';ctx.fill()}if(o.spin){ctx.translate(0,-10);ctx.rotate(o.spin);ctx.translate(0,10)}drawTurtle(0,0,o.face||1,false,!!o.run,false);ctx.restore()})},
  rat(ctx,k,x,y,s,o={}){const t=o.t||0;paintWith(ctx,t,()=>{const e=k==='armor'?{x:-8,y:-9,w:16,h:9}:{x:-6,y:-7,w:12,h:7};Object.assign(e,{k,dir:o.dir||1,anim:t,flash:0,frozen:0,stun:o.stun||0});ctx.save();ctx.translate(x,y);ctx.scale(s,s);ell(0,0,8,1.5);ctx.fillStyle='rgba(0,0,0,.25)';ctx.fill();drawRat(e);ctx.restore()})},
  croc(ctx,x,y,s,o={}){const t=o.t||0;paintWith(ctx,t,()=>{const b={x:-20,y:-18,w:40,h:18,dir:o.dir||-1,anim:t,mode:o.mode||'walk',flash:0};ctx.save();ctx.translate(x,y);ctx.scale(s,s);drawCroc(b);ctx.restore()})},
  cap(ctx,x,y,s,o={}){const t=o.t||0;paintWith(ctx,t,()=>{const b={x:-18,y:-44,w:36,h:44,dir:o.dir||-1,anim:t,mode:o.mode||'idle',flash:0,neck:o.neck||0,hp:9,max:9,throwT:0};ctx.save();ctx.translate(x,y);ctx.scale(s,s);drawCap(b);ctx.restore()})},
  giraffe(ctx,x,y,s,o={}){const t=o.t||0;paintWith(ctx,t,()=>{ctx.save();ctx.translate(x,y);ctx.scale(s*(o.dir||1),s);ctx.lineJoin='round';ctx.lineCap='round';const ph=t*(o.run?15:3);drawGiraffe({gal:!!o.run,ph,by:o.run?-Math.abs(Math.sin(ph))*1.6:Math.sin(ph)*.4,neck:0,saddle:'#2f7fe0',trim:'#ffc83d'});ctx.restore()})},
  CHARS};
window.ADV={on:false,start,stop,art:ART,_g:()=>G,_p:()=>pl};
})();
