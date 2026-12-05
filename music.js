/* 原創背景音樂:主選單 / 雷電空戰(第一關、第二關森林、魔王戰)
   依目前畫面自動切換曲目;走 TD 的音樂音量(右上 🔊 按鈕切換靜音也會生效) */
(()=>{
const mf=m=>440*2**((m-69)/12);
/* 每首 4 小節 × 16 格;chords 每小節一個和弦(midi),lead 64 格(0=休止,-1=延長) */
const L=s=>s.trim().split(/\s+/).map(x=>x==='.'?0:x==='-'?-1:+x);
const SONGS={
 menu:{bpm:100,wave:'triangle',lv:.07,swing:.06,
  chords:[[50,53,57],[46,50,53],[41,45,48],[48,52,55]],
  lead:L(`74 - - 72 74 - 77 - 76 - 74 - 72 - 69 -
          70 - - 69 70 - 74 - 72 - - - 69 - - -
          69 - 72 - 77 - 76 - 74 - 72 - 76 - 79 -
          77 - - 76 74 - 72 - 76 - - - - - . .`),
  drum:'chill',arp:1,pad:1,bass:'half'},
 sky1:{bpm:152,wave:'square',lv:.045,
  chords:[[52,55,59],[48,52,55],[50,54,57],[47,51,54]],
  lead:L(`76 . 79 . 83 - 81 79 78 - 76 . 78 . 79 .
          76 . 72 . 76 - 79 - 81 - 79 76 74 - 72 .
          74 . 78 . 81 - 79 78 76 - 74 . 72 . 74 .
          75 - 78 - 81 - 83 - 82 - 78 - 75 - - .`),
  drum:'rock',arp:1,bass:'oct'},
 sky2:{bpm:144,wave:'square',lv:.04,
  chords:[[45,48,52],[41,45,48],[43,47,50],[40,44,47]],
  lead:L(`69 . 72 76 - 74 72 . 71 . 72 . 74 - - .
          72 . 69 . 65 - 69 72 77 - 76 - 74 - 72 .
          71 . 74 . 79 - 77 76 74 - 71 . 74 . 79 .
          76 - - 74 76 - 80 - 83 - - - 80 - - .`),
  drum:'tribal',arp:1,bass:'oct'},
 boss:{bpm:172,wave:'sawtooth',lv:.035,
  chords:[[50,53,57],[51,55,58],[50,53,57],[49,52,56]],
  lead:L(`74 74 . 77 . 74 81 - 80 - 77 . 74 . 73 .
          75 75 . 79 . 75 82 - 81 - 79 . 75 . 74 .
          74 74 . 77 . 74 86 - 84 - 81 . 77 . 74 .
          73 . 76 . 80 . 85 - 83 - 80 - 76 - 73 .`),
  drum:'boss',arp:1,bass:'gallop'}};

let AC=null,bus=null,cur=null,step=0,nextT=0,fade=0;
function ensure(){try{const a=TD.ac();if(!a.AC||!a.MG)return false;if(AC!==a.AC){AC=a.AC;bus=AC.createGain();bus.gain.value=0;bus.connect(a.MG)}return AC.state==='running'}catch(e){return false}}
function osc(f,d,type,v,at,slide){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,at);if(slide)o.frequency.exponentialRampToValueAtTime(slide,at+d);
  g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(v,at+.008);g.gain.exponentialRampToValueAtTime(.0001,at+d);o.connect(g);g.connect(bus);o.start(at);o.stop(at+d+.05)}
let NB=null;function nz(d,v,freq,at,type='bandpass',q=1){if(!NB){NB=AC.createBuffer(1,AC.sampleRate*.5,AC.sampleRate);const c=NB.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=Math.random()*2-1}
  const b=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();b.buffer=NB;f.type=type;f.frequency.value=freq;f.Q.value=q;g.gain.setValueAtTime(v,at);g.gain.exponentialRampToValueAtTime(.0001,at+d);b.connect(f);f.connect(g);g.connect(bus);b.start(at);b.stop(at+d+.05)}
const kick=(t,v=.5)=>osc(150,.16,'sine',v,t,40),snare=(t,v=.16)=>{nz(.13,v,1900,t,'bandpass',.7);osc(220,.06,'triangle',v*.6,t,120)},hat=(t,v=.04)=>nz(.035,v,8000,t,'highpass');

function play1(s,i,t,dur){
  const bar=(i>>4)%4,k=i%16,ch=s.chords[bar];
  /* 主旋律(-1 = 延長前一個音) */
  const n=s.lead[i%64];if(n>0){let len=1;while(s.lead[(i+len)%64]===-1&&len<8)len++;osc(mf(n),dur*len*.92,s.wave,s.lv,t);if(s.wave!=='triangle')osc(mf(n)*1.005,dur*len*.9,'triangle',s.lv*.6,t)}
  /* 貝斯 */
  const r=ch[0]-12;
  if(s.bass==='half'){if(k%8===0)osc(mf(r),dur*7,'triangle',.16,t)}
  else if(s.bass==='oct'){if(k%2===0)osc(mf(k%4===0?r:r+12),dur*1.6,'triangle',.15,t)}
  else if(s.bass==='gallop'){if(k%4!==1)osc(mf(k%8===6?r+12:r),dur*.9,'sawtooth',.06,t),osc(mf(r),dur*.9,'triangle',.12,t)}
  /* 琶音 */
  if(s.arp&&(s.bass==='half'?k%2===0:true)){const a=ch[(k>>(s.bass==='half'?1:0))%3]+(s.bass==='half'?24:12+(k%8>=4?12:0));osc(mf(a),dur*.8,'square',s.bass==='half'?.016:.014,t)}
  /* 和弦墊音 */
  if(s.pad&&k===0)for(const c of ch)osc(mf(c+12),dur*15,'sine',.035,t);
  /* 鼓 */
  const d=s.drum;
  if(d==='chill'){if(k===0||k===10)kick(t,.32);if(k===4||k===12)nz(.08,.06,2400,t,'bandpass',.8);if(k%2===0)hat(t,k%4===2?.03:.015)}
  else if(d==='rock'){if(k%8===0||k===10)kick(t);if(k%8===4)snare(t);if(k%2===0)hat(t,k%4===2?.05:.025)}
  else if(d==='tribal'){if(k%4===0||k===14)kick(t,.42);if(k===6||k===12)osc(330,.12,'sine',.12,t,180);if(k%8===4)snare(t,.12);if(k%2===1)hat(t,.025)}
  else if(d==='boss'){if(k%4===0||k===7||k===14)kick(t,.55);if(k%8===4)snare(t,.2);hat(t,k%2?.02:.045);if(k===15&&bar===3)nz(.4,.12,3000,t,'highpass')}}

/* 依畫面決定曲目 */
function want(){
  if(window.SHM&&SHM.on){const G=SHM._g&&SHM._g();if(!G||G.state!=='play')return null;
    if(G.warn>0||(G.boss&&!G.boss.dead))return'boss';return G.stage===2?'sky2':'sky1'}
  if((window.BB&&BB.on)||(window.ADV&&ADV.on))return null;
  const m=document.getElementById('menu');if(m&&!m.hidden&&!muted)return'menu';return null}
let muted=false;
setInterval(()=>{
  if(!ensure()){nextT=0;return}
  const w=want(),now=AC.currentTime;
  if(w!==cur){ /* 換曲:淡出再淡入 */
    bus.gain.cancelScheduledValues(now);bus.gain.setValueAtTime(bus.gain.value,now);bus.gain.linearRampToValueAtTime(0,now+.25);
    if(fade<=0){fade=now+.3}else if(now>=fade){cur=w;step=0;nextT=now+.05;fade=0;if(w){bus.gain.cancelScheduledValues(now);bus.gain.setValueAtTime(0,now);bus.gain.linearRampToValueAtTime(1,now+.4)}}
    return}
  if(fade>0){fade=0;bus.gain.cancelScheduledValues(now);bus.gain.setValueAtTime(bus.gain.value,now);bus.gain.linearRampToValueAtTime(1,now+.2)}
  if(!cur)return;const s=SONGS[cur],dur=60/s.bpm/4;if(nextT<now)nextT=now+.05;
  while(nextT<now+.15){const sw=s.swing&&step%2?dur*s.swing*2:0;play1(s,step,nextT+sw,dur);nextT+=dur;step++}},25);
window.BGM={get cur(){return cur},songs:SONGS,mute(m){muted=m}};
})();
