/* ── CURSOR ── */
const curDot = document.getElementById('cur-dot');
const curRing = document.getElementById('cur-ring');
let mx=0,my=0,rx=0,ry=0;
document.addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY;});
(function loopCur(){
  curDot.style.left=mx+'px'; curDot.style.top=my+'px';
  rx+=(mx-rx)*.1; ry+=(my-ry)*.1;
  curRing.style.left=rx+'px'; curRing.style.top=ry+'px';
  requestAnimationFrame(loopCur);
})();

/* ── LOADING ── */
window.addEventListener('load',()=>{
  setTimeout(()=>{
    document.getElementById('loading').classList.add('done');
    setTimeout(showIntro, 1200);
  }, 4400);
});

/* ── INTRO CANVAS (flowers + hearts) ── */
function showIntro(){
  const intro = document.getElementById('intro');
  intro.classList.add('show');
  requestAnimationFrame(()=>requestAnimationFrame(()=>intro.classList.add('vis')));
  initIntroCanvas();
}

function initIntroCanvas(){
  const cv = document.getElementById('introCanvas');
  const ctx = cv.getContext('2d');
  cv.width=innerWidth; cv.height=innerHeight;

  const emojis=['🌸','🌺','🌹','🪷','🌷','🌼','❤️','🩷','💕','💖','💗','★','✦','✨'];
  const particles=[];
  let frame;

  function spawn(){
    const e=emojis[Math.floor(Math.random()*emojis.length)];
    const isHeart=['❤️','🩷','💕','💖','💗'].includes(e);
    particles.push({
      x:Math.random()*cv.width,
      y:isHeart?cv.height+20:-20,
      vy:isHeart?-(1+Math.random()*1.5):(1+Math.random()*1.8),
      vx:(Math.random()-.5)*.6,
      rot:Math.random()*Math.PI*2,
      vr:(Math.random()-.5)*.03,
      s:12+Math.random()*16,
      a:0, e
    });
  }

  for(let i=0;i<40;i++) setTimeout(spawn,i*160);
  const si=setInterval(spawn,400);

  function draw(){
    ctx.clearRect(0,0,cv.width,cv.height);
    for(let i=particles.length-1;i>=0;i--){
      const p=particles[i];
      p.y+=p.vy; p.x+=p.vx; p.rot+=p.vr;
      p.a=Math.min(p.a+.025,.8);
      ctx.save();
      ctx.globalAlpha=p.a;
      ctx.translate(p.x,p.y);
      ctx.rotate(p.rot);
      ctx.font=p.s+'px serif';
      ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.fillText(p.e,0,0);
      ctx.restore();
      if(p.y<-60||p.y>cv.height+60) particles.splice(i,1);
    }
    frame=requestAnimationFrame(draw);
  }
  draw();
  window._stopIntro=()=>{cancelAnimationFrame(frame);clearInterval(si);};
}

/* ── ENTER MAIN ── */
document.getElementById('enterBtn').addEventListener('click',()=>{
  const intro=document.getElementById('intro');
  intro.classList.add('out');
  if(window._stopIntro)window._stopIntro();
  setTimeout(()=>{
    intro.style.display='none';
    document.getElementById('main').classList.add('on');
    initBgCanvas();
    startTimer();
    initReveal();
    spawnFloaters();
  },900);
});

/* ── BG CANVAS — deep galaxy ── */
function initBgCanvas(){
  const cv=document.getElementById('bgCanvas');
  const ctx=cv.getContext('2d');
  const resize=()=>{cv.width=innerWidth;cv.height=innerHeight;};
  resize(); window.addEventListener('resize',resize);

  // Stars
  const stars=Array.from({length:300},()=>({
    x:Math.random()*innerWidth,
    y:Math.random()*innerHeight,
    r:Math.random()*1.8+.1,
    a:Math.random(),
    sp:Math.random()*.004+.001,
    c:Math.random()>.65?'rgba(255,214,160,':'rgba(168,212,255,'
  }));

  // Nebula clouds
  const nebulas=[
    {x:innerWidth*.2,y:innerHeight*.3,r:300,c:'rgba(168,212,255,0.015)'},
    {x:innerWidth*.8,y:innerHeight*.6,r:250,c:'rgba(255,214,160,0.018)'},
    {x:innerWidth*.5,y:innerHeight*.8,r:200,c:'rgba(120,80,200,0.012)'},
  ];

  function draw(){
    ctx.clearRect(0,0,cv.width,cv.height);
    const t=Date.now()*.001;

    // nebula glow
    nebulas.forEach(n=>{
      const g=ctx.createRadialGradient(n.x,n.y,0,n.x,n.y,n.r);
      g.addColorStop(0,n.c); g.addColorStop(1,'transparent');
      ctx.fillStyle=g; ctx.fillRect(0,0,cv.width,cv.height);
    });

    // stars
    stars.forEach(s=>{
      const alpha=.08+.7*(.5+.5*Math.sin(t*s.sp*60+s.x));
      ctx.beginPath();
      ctx.arc(s.x,s.y,s.r,0,Math.PI*2);
      ctx.fillStyle=s.c+alpha+')';
      ctx.fill();
    });

    requestAnimationFrame(draw);
  }
  draw();
}

/* ── TIMER ── */
function startTimer(){
  const start=new Date('2021-02-23T00:00:00');
  function upd(){
    const now=new Date();
    let y=now.getFullYear()-start.getFullYear();
    let mo=now.getMonth()-start.getMonth();
    let d=now.getDate()-start.getDate();
    if(d<0){mo--;d+=new Date(now.getFullYear(),now.getMonth(),0).getDate();}
    if(mo<0){y--;mo+=12;}
    const tot=Math.floor((now-start)/1000);
    const s=tot%60,m=Math.floor(tot/60)%60,h=Math.floor(tot/3600)%24;
    document.getElementById('ty').textContent=y;
    document.getElementById('tmo').textContent=String(mo).padStart(2,'0');
    document.getElementById('td').textContent=String(d).padStart(2,'0');
    document.getElementById('th').textContent=String(h).padStart(2,'0');
    document.getElementById('tm').textContent=String(m).padStart(2,'0');
    document.getElementById('ts').textContent=String(s).padStart(2,'0');
  }
  upd(); setInterval(upd,1000);
}

/* ── SCROLL REVEAL ── */
function initReveal(){
  const els=document.querySelectorAll('.rv');
  const obs=new IntersectionObserver(entries=>
    entries.forEach(e=>{if(e.isIntersecting)e.target.classList.add('in');}),
    {threshold:.1}
  );
  els.forEach(e=>obs.observe(e));
}

/* ── FLOATING EMOJIS ── */
function spawnFloaters(){
  const pool=['🌸','💕','❤️','★','✦','✨','🌹','💖','🌷'];
  function one(){
    const el=document.createElement('div');
    el.className='fp';
    el.textContent=pool[Math.floor(Math.random()*pool.length)];
    const dur=14+Math.random()*14;
    el.style.cssText=`left:${Math.random()*100}vw;font-size:${.6+Math.random()*.9}rem;animation-duration:${dur}s;animation-delay:${Math.random()*6}s;`;
    document.body.appendChild(el);
    setTimeout(()=>el.remove(),(dur+8)*1000);
  }
  for(let i=0;i<10;i++) setTimeout(one,i*700);
  setInterval(one,4000);
}