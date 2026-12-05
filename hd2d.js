/* HD-2D 共用後製:光照圖、自動泛光、移軸景深、調色、漂浮粒子、暗角
   在「裝置像素座標」運作:post(ctx,{x,y,w,h,...}) 只處理該矩形 */
(()=>{
const C={},GL={};
function buf(k,w,h){w=Math.max(2,Math.round(w));h=Math.max(2,Math.round(h));let c=C[k];if(!c)c=C[k]=document.createElement('canvas');
  if(c.width!==w||c.height!==h){c.width=w;c.height=h}const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.imageSmoothingEnabled=true;g.clearRect(0,0,w,h);return[c,g]}
function glow(c){if(GL[c])return GL[c];const k=document.createElement('canvas');k.width=k.height=64;const g=k.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);
  gr.addColorStop(0,`rgba(${c},1)`);gr.addColorStop(.3,`rgba(${c},.5)`);gr.addColorStop(1,`rgba(${c},0)`);g.fillStyle=gr;g.fillRect(0,0,64,64);return GL[c]=k}
const S={on:(()=>{try{return localStorage.getItem('hd2d')!=='0'}catch(e){return true}})(),q:2,ft:0,fn:0,lt:0,motes:{}};
/* 太慢就自動降畫質:2 = 全開,1 = 關景深,0 = 只留調色 */
function perf(){const n=performance.now();if(S.lt){const d=n-S.lt;if(d<200){S.ft+=d;S.fn++}}S.lt=n;if(S.fn>=90){if(S.ft/S.fn>34&&S.q>0)S.q--;S.ft=0;S.fn=0}}
function post(g,o){
  if(!S.on)return;perf();const{x,y,w,h}=o,src=g.canvas,t=o.t||0;
  g.save();g.setTransform(1,0,0,1,0,0);g.beginPath();g.rect(x,y,w,h);g.clip();g.imageSmoothingEnabled=true;g.globalAlpha=1;
  const toB=(c)=>[c.width/w,0,0,c.height/h,-x*c.width/w,-y*c.height/h];
  /* 1. 光照圖(乘法):環境色 + 光源 */
  if(o.amb){const[c,l]=buf('L',w/8,h/8);l.fillStyle=o.amb;l.fillRect(0,0,c.width,c.height);l.globalCompositeOperation='lighter';l.setTransform(...toB(c));
    for(const[lx,ly,r,col,a]of o.lights||[]){l.globalAlpha=Math.min(1,a);l.drawImage(glow(col),lx-r,ly-r,r*2,r*2)}
    g.globalCompositeOperation='multiply';g.drawImage(c,x,y,w,h);g.globalCompositeOperation='source-over'}
  /* 2. 體積光束 */
  if(o.beams){g.globalCompositeOperation='lighter';for(const b of o.beams){const gr=g.createLinearGradient(b[0],b[1],b[2],b[3]);gr.addColorStop(0,`rgba(${b[5]},${b[6]})`);gr.addColorStop(1,`rgba(${b[5]},0)`);g.fillStyle=gr;g.beginPath();const p=b[4];g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()}g.globalCompositeOperation='source-over'}
  /* 3. 自動泛光:縮小 → 自乘取亮部 → 加光源 → 放大疊加 */
  if(o.bloom&&S.q>=1){const[c1,a1]=buf('B1',w/4,h/4);a1.drawImage(src,x,y,w,h,0,0,c1.width,c1.height);const[c2,a2]=buf('B2',w/14,h/14);a2.drawImage(c1,0,0,c2.width,c2.height);
    a2.globalCompositeOperation='multiply';for(let i=0;i<(o.pow||2);i++)a2.drawImage(c2,0,0);
    a2.globalCompositeOperation='lighter';a2.setTransform(...toB(c2));for(const[lx,ly,r,col,a]of o.glows||[]){a2.globalAlpha=Math.min(1,a);a2.drawImage(glow(col),lx-r,ly-r,r*2,r*2)}
    g.globalCompositeOperation='lighter';g.globalAlpha=o.bloom;g.drawImage(c2,x,y,w,h);g.globalAlpha=1;g.globalCompositeOperation='source-over'}
  /* 4. 移軸景深:上下邊緣模糊 */
  if(o.dof&&S.q>=2){const[d1,b1]=buf('D1',w/4,h/4);b1.drawImage(src,x,y,w,h,0,0,d1.width,d1.height);const[d2,b2]=buf('D2',w/14,h/14);b2.drawImage(d1,0,0,d2.width,d2.height);
    b1.clearRect(0,0,d1.width,d1.height);b1.drawImage(d2,0,0,d1.width,d1.height);const[t0,t1,u0,u1]=o.dof,gr=b1.createLinearGradient(0,0,0,d1.height);
    gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(t0,'rgba(0,0,0,.65)');gr.addColorStop(t1,'rgba(0,0,0,0)');gr.addColorStop(u0,'rgba(0,0,0,0)');gr.addColorStop(u1,'rgba(0,0,0,.75)');gr.addColorStop(1,'rgba(0,0,0,1)');
    b1.globalCompositeOperation='destination-in';b1.fillStyle=gr;b1.fillRect(0,0,d1.width,d1.height);g.drawImage(d1,x,y,w,h)}
  /* 5. 漂浮粒子(塵埃 / 火星 / 螢火) */
  if(o.motes){const m=o.motes,k=m.key||'m';let A=S.motes[k];if(!A||A.length!==m.n){A=S.motes[k]=[...Array(m.n)].map(()=>({x:Math.random(),y:Math.random(),s:.3+Math.random()*.7,p:Math.random()*6}))}
    const vy=m.vy||0,vx=m.vx||0;g.globalCompositeOperation='lighter';
    for(const q of A){q.y+=vy*q.s*.0016;q.x+=(vx+Math.sin(t*1.3+q.p)*.6)*.0008;if(q.y>1)q.y-=1;if(q.y<0)q.y+=1;if(q.x>1)q.x-=1;if(q.x<0)q.x+=1;
      const r=(m.r||.006)*w*q.s,a=(m.a||.5)*q.s*(.55+.45*Math.sin(t*3+q.p*3));g.globalAlpha=a;g.drawImage(glow(m.col),x+q.x*w-r*3,y+q.y*h-r*3,r*6,r*6)}
    g.globalAlpha=1;g.globalCompositeOperation='source-over'}
  /* 6. 調色:上下兩色柔光 */
  if(o.grade){const gr=g.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,o.grade[0]);gr.addColorStop(1,o.grade[1]);g.globalCompositeOperation='soft-light';g.fillStyle=gr;g.fillRect(x,y,w,h);g.globalCompositeOperation='source-over'}
  /* 7. 暗角 */
  if(o.vig){const cx=x+w/2,cy=y+h/2,R=Math.hypot(w,h)/2,gr=g.createRadialGradient(cx,cy,R*.45,cx,cy,R);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,`rgba(0,0,0,${o.vig})`);g.fillStyle=gr;g.fillRect(x,y,w,h)}
  g.restore()}
window.HD2D={post,glow,get on(){return S.on},set(v){S.on=!!v;S.q=2;try{localStorage.setItem('hd2d',v?'1':'0')}catch(e){}},get q(){return S.q}};
})();
