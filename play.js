// The little vault on the first screen, the hats, the clock and the cable down the page.
{
const $=q=>document.querySelector(q),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,pic={};
for(const n of['robot','claw','diamond','gem','cube','guard','saw','bollard'])(pic[n]=new Image).src=`art/${n}.webp`;
const cv=$('#game'),c=cv.getContext('2d'),say=$('#say'),sum=$('#sum');
let W,H,k,home,pegs,loot,guard,saw,claw,line,aim=null,state='home',held=[],bits=[],coins=0,shown=0,auto=!calm,plan=null,rest=1,t=0,left=[],shake=0,near=false;
const D=Math.hypot,cross=(a,b,p)=>(b.x-a.x)*(p.y-a.y)-(b.y-a.y)*(p.x-a.x);

function lay(){
 const r=cv.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1);if(r.width<50&&W)return;W=Math.max(50,r.width);H=r.height;cv.width=W*dpr;cv.height=H*dpr;c.setTransform(dpr,0,0,dpr,0,0);
 const tall=W<H*.95;k=tall?Math.min(W/390,1.35)*.8:Math.min(W/1280,H/760,1.25);
 const at=(x,y)=>({x:x*W,y:y*H});home={x:W/2,y:H-(tall?236:225)*Math.max(k,.75)};
 pegs=(tall?[[.3,.595],[.7,.595]]:[[.29,.5],[.71,.5]]).map(([x,y])=>{const p=at(x,y),R=46*k;p.r=R;p.v=Array.from({length:16},(_,i)=>({x:p.x+(R+8*k)*Math.cos(i*Math.PI/8),y:p.y+(R+8*k)*Math.sin(i*Math.PI/8)}));return p});
 loot=(tall?[['diamond',.14,.38,50],['cube',.85,.38,20],['gem',.5,.47,10],['cube',.13,.73,20],['gem',.87,.73,10]]:[['diamond',.13,.27,50],['cube',.12,.66,20],['gem',.36,.68,10],['cube',.87,.27,20],['gem',.9,.68,10],['diamond',.63,.62,50]]).map(([n,x,y,v])=>({n,v,...at(x,y),hx:x*W,hy:y*H,s:1}));
 saw={...(tall?at(.25,.465):at(.205,.31)),r:30*k};guard=tall?{a:.66*W,b:.92*W,y:.485*H,r:34*k}:{a:.76*W,b:.96*W,y:.45*H,r:38*k};
 reset();
}
function reset(){claw={x:home.x,y:home.y-34*k};line=[{...home}];held=[];aim=null;state='home'}
const warden=()=>{const w=guard.b-guard.a,p=(t*70*k)%(2*w);return{x:guard.a+(p<w?p:2*w-p),y:guard.y,r:guard.r}};
function go(x,y){ // one small step of the claw; the cable bends round the posts it meets
 for(const p of pegs){const d=D(x-p.x,y-p.y),m=p.r+22*k;if(d<m){x=p.x+(x-p.x)/(d||1)*m;y=p.y+(y-p.y)/(d||1)*m}}
 const to={x:Math.max(24*k,Math.min(W-24*k,x)),y:Math.max(24*k,Math.min(H-24*k,y))};let from=claw;
 for(let n=0;n<8;n++){const a=line.at(-1);let best=null,low=9;
  for(const p of pegs)for(const v of p.v){if(D(v.x-a.x,v.y-a.y)<.5)continue;const s=Math.sign(cross(a,from,to));if(!s||cross(a,from,v)*s<=1e-6||cross(a,to,v)*s>=-1e-6||cross(from,to,v)*s<=0&&D(v.x-a.x,v.y-a.y)>D(to.x-a.x,to.y-a.y))continue;
   const ang=Math.abs(Math.atan2(cross(a,from,v),(from.x-a.x)*(v.x-a.x)+(from.y-a.y)*(v.y-a.y)));if(ang<low){low=ang;best={...v,s}}}
  if(!best)break;line.push(best);from={x:best.x+(from.x-best.x)*1e-3+(best.x-a.x)*.01,y:best.y+(best.y-a.y)*.01}}
 while(line.length>1){const a=line.at(-1),b=line.at(-2);if(cross(b,a,to)*a.s<=0)line.pop();else break}
 claw=to;
}
function touches(h){const q=[...line,claw];for(let i=1;i<q.length;i++){const a=q[i-1],b=q[i],l=(b.x-a.x)**2+(b.y-a.y)**2,u=Math.max(0,Math.min(1,((h.x-a.x)*(b.x-a.x)+(h.y-a.y)*(b.y-a.y))/(l||1))),x=a.x+(b.x-a.x)*u,y=a.y+(b.y-a.y)*u;if(D(h.x-x,h.y-y)<h.r)return{x,y}}}
const burst=(x,y,col,n)=>{for(let i=0;i<n;i++){const a=Math.random()*6.3,v=90+Math.random()*260;bits.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.7,col,r:3+Math.random()*5})}};
function snap(p){burst(p.x,p.y,'#91cec5',18);burst(p.x,p.y,'#ef6262',10);left=[...line,claw].map(q=>({...q}));shake=1;for(const l of held){l.back=1}held=[];state='cut';rest=1.1;aim=null;if(!auto)say.textContent='Snap! Keep the cable away from the red robot and the saw'}
function step(dt){
 t+=dt;shake=Math.max(0,shake-dt*2.6);
 for(const l of loot){if(l.back){l.x+=(l.hx-l.x)*Math.min(1,dt*9);l.y+=(l.hy-l.y)*Math.min(1,dt*9);if(D(l.x-l.hx,l.y-l.hy)<1)l.back=0}if(l.gone){l.gone-=dt;if(l.gone<=0){l.gone=0;l.x=l.hx;l.y=l.hy;l.s=0}}else l.s=Math.min(1,l.s+dt*3)}
 for(const b of bits){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=500*dt;b.l-=dt}bits=bits.filter(b=>b.l>0);
 if(state==='cut'){rest-=dt;if(rest<=0){left=[];reset();rest=.9}return}
 if(auto)pilot(dt);
 if(state==='out'&&aim){let d=D(aim.x-claw.x,aim.y-claw.y),m=Math.min(d,Math.max(420*k,d*16)*dt);if(auto)m=Math.min(d,300*k*dt);for(let n=Math.ceil(m/5),i=0;i<n;i++){d=D(aim.x-claw.x,aim.y-claw.y);if(d<.5)break;const s=Math.min(d,m/n);go(claw.x+(aim.x-claw.x)/d*s,claw.y+(aim.y-claw.y)/d*s)}
  for(const l of loot)if(!l.gone&&!l.back&&!held.includes(l)&&D(l.x-claw.x,l.y-claw.y)<44*k){held.push(l);burst(l.x,l.y,'#fff',6)}}
 if(state==='reel'){let m=980*k*dt;while(m>0){const a=line.at(-1),d=D(a.x-claw.x,a.y-claw.y);if(d<=m){claw={x:a.x,y:a.y};m-=d;if(line.length>1)line.pop();else{for(const l of held){coins+=l.v;l.gone=auto?3:6;burst(home.x,home.y,'#ffc247',9)}if(held.length&&!auto)say.textContent=held.length>1?`${held.length} at once. Now try it with lasers`:'Got it! You can carry more than one';reset();rest=.9;break}}else{claw={x:claw.x+(a.x-claw.x)/d*m,y:claw.y+(a.y-claw.y)/d*m};m=0}}}
 held.forEach((l,i)=>{const a=line.at(-1),d=D(claw.x-a.x,claw.y-a.y)||1,f=state==='reel'?-1:1;l.x=claw.x+(claw.x-a.x)/d*(26+i*20)*k;l.y=claw.y+(claw.y-a.y)/d*(26+i*20)*k});
 if(state==='out'||state==='reel'){const p=touches(saw)||touches(warden());if(p)snap(p)}
 shown+=(coins-shown)*Math.min(1,dt*8);if(Math.abs(coins-shown)<.6)shown=coins;sum.textContent=Math.round(shown);
}
// until somebody takes over, the robot shows how it is done
let turn=0;
function pilot(dt){
 if(state==='home'){rest-=dt;if(rest>0)return;const tall=W<H*.95,P=pegs[0],routes=tall?[[4],[3],[2]]:[[2],[1],[5,2]];
  plan=routes[turn++%routes.length].map(i=>loot[i]).filter(l=>!l.gone).map(l=>({x:l.x,y:l.y}));if(!plan.length){rest=.5;return}
  if(!tall&&turn%3===1)plan=[{x:P.x+90*k,y:P.y-10*k},{x:P.x-10*k,y:P.y-90*k},{x:P.x+100*k,y:P.y-30*k},...plan];state='out';aim=plan.shift()}
 else if(state==='out'&&D(aim.x-claw.x,aim.y-claw.y)<6*k||state==='out'&&auto&&held.length&&!plan.length){if(plan.length)aim=plan.shift();else state='reel'}
}
const put=(im,x,y,w,a=0)=>{if(!im.naturalWidth)return;const h=w*im.naturalHeight/im.naturalWidth;c.save();c.translate(x,y);if(a)c.rotate(a);c.drawImage(im,-w/2,-h/2,w,h);c.restore()};
const shade=(x,y,rx,ry)=>{c.fillStyle='rgba(42,27,61,.28)';c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill()};
function rope(q,cut){if(q.length<2)return;c.lineJoin=c.lineCap='round';for(const[w,col,dy]of[[15,'rgba(42,27,61,.25)',9],[15,'#2a1b3d',0],[9,'#6fafaa',0],[5,'#91cec5',-1]]){c.lineWidth=w*k;c.strokeStyle=col;c.beginPath();q.forEach((p,i)=>i?c.lineTo(p.x,p.y+dy*k):c.moveTo(p.x,p.y+dy*k));c.stroke()}}
function draw(){
 c.save();if(shake)c.translate(Math.sin(t*70)*7*shake,0);
 c.fillStyle='#46548f';c.fillRect(-20,0,W+40,H);c.strokeStyle='#3f4c84';c.lineWidth=3;const g=124*Math.max(k,.7);c.beginPath();for(let x=W/2%g-g;x<W+g;x+=g){c.moveTo(x,0);c.lineTo(x,H)}for(let y=H%g-g;y<H+g;y+=g){c.moveTo(-20,y);c.lineTo(W+20,y)}c.stroke();
 const w=warden();c.setLineDash([14*k,14*k]);c.lineWidth=6*k;c.lineCap='butt';c.strokeStyle='#7f8abd';c.beginPath();c.moveTo(guard.a,guard.y);c.lineTo(guard.b,guard.y);c.stroke();c.setLineDash([]);
 const b=74*k;c.lineWidth=5*k;c.strokeStyle='#5cd6b4';c.fillStyle='rgba(92,214,180,.2)';c.beginPath();c.roundRect(home.x-b*1.35,home.y+4*k,b*2.7,b*1.95,16*k);c.fill();c.stroke();
 for(const p of pegs){shade(p.x+5*k,p.y+13*k,p.r,p.r);put(pic.bollard,p.x,p.y,p.r*2.1)}
 for(const h of[saw,w]){const gl=c.createRadialGradient(h.x,h.y,0,h.x,h.y,h.r*2);gl.addColorStop(0,'rgba(239,98,98,.6)');gl.addColorStop(1,'rgba(239,98,98,0)');c.fillStyle=gl;c.beginPath();c.arc(h.x,h.y,h.r*2,0,7);c.fill()}
 put(pic.saw,saw.x,saw.y,66*k,t*5);
 for(const l of loot)if(!l.gone&&!held.includes(l)){const f=l.back?0:Math.sin(t*2+l.hx)*4*k,z=(l.n==='diamond'?74:56)*k*l.s;if(z<2)continue;shade(l.x+3*k,l.y+z*.42,z*.4,z*.13);put(pic[l.n],l.x,l.y+f,z);c.font=`800 ${Math.max(14,17*k)}px ui-rounded,"Segoe UI",system-ui,sans-serif`;c.textAlign='center';c.fillStyle='#f3e4d2';if(!l.back&&l.s===1)c.fillText(l.v,l.x,l.y+z*.42+24*k)}
 put(pic.robot,home.x,home.y+64*k,150*k);
 if(state==='cut'){const n=left.length;const mid=Math.max(1,Math.floor(n/2)),f=Math.max(0,rest/1.1);c.globalAlpha=Math.min(1,f*1.6);const A=left.slice(0,mid),B=left.slice(mid);if(A.length)rope([...A,{x:A.at(-1).x+(B[0].x-A.at(-1).x)*.42*f,y:A.at(-1).y+(B[0].y-A.at(-1).y)*.42*f+30*k*(1-f)}]);const e=B.at(-1),s=B.length>1?B[0]:A.at(-1);rope([{x:e.x+(s.x-e.x)*.4*f,y:e.y+(s.y-e.y)*.4*f+30*k*(1-f)},e]);put(pic.claw,e.x,e.y,56*k);c.globalAlpha=1}
 else{rope([...line,claw]);const a=line.at(-1),d=D(claw.x-a.x,claw.y-a.y),r=d<2?0:Math.atan2(claw.y-a.y,claw.x-a.x)+Math.PI/2;for(const l of held)put(pic[l.n],l.x,l.y,(l.n==='diamond'?68:50)*k);if(state==='home'){c.lineWidth=5*k;c.strokeStyle=`rgba(255,194,71,${.45+.45*Math.sin(t*4)})`;c.beginPath();c.arc(claw.x,claw.y-6*k,(46+5*Math.sin(t*4))*k,0,7);c.stroke()}put(pic.claw,claw.x,claw.y,58*k,r)}
 put(pic.guard,w.x,w.y,74*k);
 for(const p of bits){c.globalAlpha=Math.min(1,p.l*2);c.fillStyle=p.col;c.beginPath();c.arc(p.x,p.y,p.r*k,0,7);c.fill()}c.globalAlpha=1;c.restore();
}
const spot=e=>{const r=cv.getBoundingClientRect(),q=e.touches?e.touches[0]:e;return{x:q.clientX-r.left,y:q.clientY-r.top}};
const grip=p=>D(p.x-claw.x,p.y-claw.y)<Math.max(64,80*k);
cv.addEventListener('touchstart',e=>{if(state!=='cut'&&grip(spot(e)))e.preventDefault()},{passive:false}); // dragging the claw must not scroll the page
cv.addEventListener('pointerdown',e=>{const p=spot(e);if(state==='cut'||!grip(p))return;if(auto){auto=false;coins=0}cv.setPointerCapture(e.pointerId);state='out';aim=p;cv.classList.add('hold');say.textContent='Let go to reel it home'});
cv.addEventListener('pointermove',e=>{if(!auto&&state==='out'&&cv.hasPointerCapture(e.pointerId))aim=spot(e)});
const drop=()=>{cv.classList.remove('hold');if(!auto&&state==='out')state='reel'};cv.addEventListener('pointerup',drop);cv.addEventListener('pointercancel',drop);
let last=0,seen=true;new IntersectionObserver(e=>seen=e[0].isIntersecting).observe(cv);
const tick=n=>{const dt=Math.min(.05,(n-last)/1000||0);last=n;if(seen){for(let i=0;i<2;i++)step(dt/2);draw()}requestAnimationFrame(tick)};
lay();let wide=innerWidth;addEventListener('resize',()=>{if(innerWidth!==wide||Math.abs(cv.getBoundingClientRect().height-H)>90){wide=innerWidth;lay()}});requestAnimationFrame(tick);

for(const b of document.querySelectorAll('.rack button'))b.onclick=()=>{document.querySelector('.rack [aria-pressed=true]').setAttribute('aria-pressed','false');b.setAttribute('aria-pressed','true');const g=$('#big');g.src=`art/hat_${b.dataset.h}.webp`;g.alt='The robot with: '+b.getAttribute('aria-label');g.classList.remove('pop');void g.offsetWidth;g.classList.add('pop')};

const clock=()=>{const s=86400-Math.floor(Date.now()/1000)%86400;$('#clock').textContent=[s/3600,s/60%60,s%60].map(v=>String(Math.floor(v)).padStart(2,'0')).join(':')};clock();setInterval(clock,1000);

// One long cable from the vault to the last button. It is measured from the top of <main>, so nothing above can move it.
// Phones get it fully drawn and it is never touched again; only a mouse-sized screen lets it grow while scrolling.
const svg=$('#line'),ways=[...svg.querySelectorAll('path')],hook=$('#hook'),prize=$('#prize'),grows=!calm&&matchMedia('(min-width:900px) and (hover:hover) and (pointer:fine)').matches;let dots=[],len=0,top0=0,was=-1;
function route(){
 const main=$('main'),w=main.clientWidth,o=main.getBoundingClientRect().top,y=e=>e.getBoundingClientRect().top-o,tall=w<900,e=tall?8:Math.max(36,Math.min((w-1160)/4,w*.03)),L=e,R=w-e,b=['#mind','#courses','#hats','#daily','#join'].map(q=>y($(q))),end=y($('footer'))-(tall?66:84),stop=w*(tall?.5:.72);
 let x=R,r=tall?16:44,d=`M-20 0H${R-r}Q${R} 0 ${R} ${r}`;const run=(yy,nx)=>{const s=Math.sign(nx-x);d+=`V${yy-r}Q${x} ${yy} ${x+s*r} ${yy}H${nx-s*r}Q${nx} ${yy} ${nx} ${yy+r}`;x=nx};
 run(b[1],L);run(b[2],R);run(b[3],L);run(b[4],R);d+=`V${end-r}Q${x} ${end} ${x-r} ${end}H${stop}`;const z=tall?.6:1;
 prize.setAttribute('transform',`translate(${stop-(tall?98:172)} ${end-61*z}) scale(${z})`);svg.setAttribute('height',end+60);ways.forEach(p=>p.setAttribute('d',d));top0=o+scrollY;
 if(!grows){claws(stop,end,-90);return}
 len=ways[0].getTotalLength();dots=[];for(let a=0;a<=len;a+=12){const p=ways[0].getPointAtLength(a);dots.push([p.x,p.y,a])}{const p=ways[0].getPointAtLength(len);dots.push([p.x,p.y,len])}ways.forEach(p=>p.style.strokeDasharray=len+' '+len);was=-1;slide()}
const claws=(x,y,r)=>hook.setAttribute('transform',`translate(${x} ${y}) rotate(${r}) scale(${grows?.85:.55}) translate(-37 -72)`);
function slide(){const room=document.documentElement.scrollHeight-innerHeight,want=scrollY>=room-4?1e9:scrollY-top0+innerHeight*(.72+.2*scrollY/room);let a=0,z=dots.length-1;while(a<z){const m=(a+z+1)>>1;if(dots[m][1]<=want)a=m;else z=m-1}
 if(a===was)return;was=a;const p=dots[a],q=dots[Math.max(0,a-1)];ways.forEach(w=>w.style.strokeDashoffset=len-p[2]);claws(p[0],p[1],a?Math.atan2(p[1]-q[1],p[0]-q[0])*180/Math.PI+90:180);hook.style.display=a<2?'none':''}
if(grows){let due=false;addEventListener('scroll',()=>{if(!due){due=true;requestAnimationFrame(()=>{due=false;slide()})}},{passive:true})}
route();new ResizeObserver(route).observe($('main'));
}
