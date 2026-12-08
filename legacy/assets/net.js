
(()=>{
const $=q=>document.querySelector(q),RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cv=$('#nc'),box=$('#nw');if(!cv)return;const g=cv.getContext('2d');
const NAVY='#102033',NAVY2='#16304A',TEAL='#10B7A5',ORG='#F26A3D';
let W=0,H=0,dpr=1,mx=-1e3,my=-1e3,hov=null,vis=true;
const divs=[{n:'Software',a:135,c:TEAL},{n:'Education',a:-135,c:TEAL},{n:'E-commerce',a:45,c:TEAL},{n:'AI & Automation',a:-45,c:TEAL}];
const ven=[{n:'HCA London',p:1,a:-150,u:'https://hcalondon.co.uk/',c:ORG},{n:'ZevIQ AI',p:3,a:-62,u:'https://zeviqai.co.uk/',c:ORG},
{n:'Inspire Click',p:2,a:12,u:'https://inspireclick.co.uk/',c:ORG},{n:'ShadBaad Virsa',p:2,a:44,u:'https://shadbaad.pk/',c:ORG},{n:'Inclick',p:2,a:76,u:'https://inclicks.co.uk/',c:ORG},
{n:'Your project →',p:0,a:128,u:'#contact',c:ORG,cta:1}];
const stars=Array.from({length:70},()=>({x:Math.random(),y:Math.random(),r:Math.random()*1.4+.3,s:Math.random()*.4+.1}));
const rad=d=>d*Math.PI/180;
function layout(){const r=box.getBoundingClientRect();W=r.width;H=r.height;dpr=Math.min(devicePixelRatio||1,2);cv.width=W*dpr;cv.height=H*dpr;g.setTransform(dpr,0,0,dpr,0,0);
const cx=W/2,cy=H/2,m=W<700;
if(m){const sx={'Software':-1,'Education':-1,'E-commerce':1,'AI & Automation':1},sy={'Software':1,'Education':-1,'E-commerce':1,'AI & Automation':-1},ma={'HCA London':-100,'ZevIQ AI':-80,'Your project →':100,'Inspire Click':55,'ShadBaad Virsa':90,'Inclick':125},mdn={'Inspire Click':88,'ShadBaad Virsa':128,'Inclick':88},md=Math.min(112,W*.3);
divs.forEach(d=>{d.x=cx+sx[d.n]*W*.23;d.y=cy+sy[d.n]*H*.15;d.r=26});
ven.forEach(v=>{const p=divs[v.p];v.px=p.x;v.py=p.y;const dd=mdn[v.n]||md;v.x=p.x+Math.cos(rad(ma[v.n]))*dd;v.y=p.y+Math.sin(rad(ma[v.n]))*dd;v.r=20})}
else{const rx1=W*.19,ry1=H*.25,rx2=W*.37,ry2=H*.4;
divs.forEach(d=>{d.x=cx+Math.cos(rad(d.a))*rx1;d.y=cy+Math.sin(rad(d.a))*ry1;d.r=34});
ven.forEach(v=>{v.x=cx+Math.cos(rad(v.a))*rx2;v.y=cy+Math.sin(rad(v.a))*ry2;v.r=25;v.px=divs[v.p].x;v.py=divs[v.p].y})}
core.x=cx;core.y=cy;core.r=m?42:56}
const core={};
const L1=new Path2D('M166 178 510 178 202 522 118 522 364 232 122 232Z'),L2=new Path2D('M520 192 538 192 538 282 478 352 578 352 550 410 420 410 384 458 540 458 540 522 244 522Z');
function line(x1,y1,x2,y2,c,t,k,w){g.strokeStyle=c;g.lineWidth=w;g.globalAlpha=k;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();g.globalAlpha=1;
const n=2;for(let i=0;i<n;i++){const u=((t*.18+i/n+x1*.0013)%1);const x=x1+(x2-x1)*u,y=y1+(y2-y1)*u;g.fillStyle=c;g.shadowColor=c;g.shadowBlur=14;g.beginPath();g.arc(x,y,2.8,0,7);g.fill();g.shadowBlur=0}}
function node(o,t,lab,sz){const h=o===hov,r=o.r*(h?1.15:1);
g.shadowColor=o.c;g.shadowBlur=h?34:18;g.fillStyle=NAVY2;g.strokeStyle=o.c;g.lineWidth=h?3:2;
if(o.cta){g.setLineDash([5,5])}g.beginPath();g.arc(o.x,o.y,r,0,7);g.fill();g.stroke();g.setLineDash([]);g.shadowBlur=0;
g.fillStyle=o.c;g.beginPath();g.arc(o.x,o.y,r*.34,0,7);g.fill();
g.font=(sz||'700 15px')+' Urbanist,Arial,sans-serif';g.textAlign='center';g.fillStyle='#fff';const tw=g.measureText(lab).width/2+6,lx=Math.max(tw,Math.min(W-tw,o.x));g.fillText(lab,lx,o.y+r+20)}
function draw(ts){requestAnimationFrame(draw);if(!vis)return;const t=RM?0:ts/1000;g.clearRect(0,0,W,H);
stars.forEach(s=>{g.fillStyle='rgba(255,255,255,'+(.25+.25*Math.sin(t*s.s*4+s.x*9))+')';g.beginPath();g.arc(s.x*W,s.y*H,s.r,0,7);g.fill()});
/* links */
divs.forEach(d=>line(core.x,core.y,d.x,d.y,d.c,t,.55,2));
ven.forEach(v=>line(v.px,v.py,v.x,v.y,v.c,t+1.3,v===hov?1:.45,v===hov?2.5:1.5));
/* core */
const pr=core.r+10+Math.sin(t*2)*5;g.strokeStyle=TEAL;g.globalAlpha=.35;g.lineWidth=2;g.beginPath();g.arc(core.x,core.y,pr+16,0,7);g.stroke();g.globalAlpha=.6;g.strokeStyle=ORG;g.beginPath();g.arc(core.x,core.y,pr+36+Math.sin(t*1.4)*4,0,7);g.setLineDash([2,10]);g.stroke();g.setLineDash([]);g.globalAlpha=1;
g.shadowColor=TEAL;g.shadowBlur=50;g.fillStyle='#fff';const s=core.r*2;g.beginPath();g.roundRect?g.roundRect(core.x-core.r,core.y-core.r,s,s,s*.2):g.rect(core.x-core.r,core.y-core.r,s,s);g.fill();g.shadowBlur=0;
g.save();g.translate(core.x-core.r*.78,core.y-core.r*.78);const k=core.r*1.56/700;g.scale(k,k);g.fillStyle=NAVY;g.fill(L1);g.fillStyle=TEAL;g.fill(L2);g.restore();
divs.forEach(d=>node(d,t,(W<700&&d.n==='AI & Automation')?'AI':d.n,'700 15px'));ven.forEach(v=>node(v,t,v.n,'600 14px'))}
function hit(){hov=null;[...ven,...divs].forEach(o=>{if(Math.hypot(mx-o.x,my-o.y)<o.r+8)hov=o});cv.style.cursor=hov&&hov.u?'pointer':'default'}
cv.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top;hit()});
cv.addEventListener('pointerleave',()=>{mx=my=-1e3;hov=null});
cv.addEventListener('click',()=>{if(hov&&hov.u){hov.u[0]==='#'?(document.getElementById(hov.u.slice(1))?location.hash=hov.u:location.href=hov.u.slice(1)+'.html'):window.open(hov.u,'_blank','noopener')}});
new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(box);
layout();addEventListener('resize',layout);if(matchMedia('(hover:none)').matches){const h=document.querySelector('.hint');if(h)h.textContent='Tap a client to open its website';}requestAnimationFrame(draw);
/* counters */
const io=new IntersectionObserver(es=>es.forEach(x=>{if(!x.isIntersecting)return;io.unobserve(x.target);const n=+x.target.dataset.n,t0=performance.now();
const f=now=>{const p=Math.min((now-t0)/1400,1);x.target.textContent=Math.round(n*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)};RM?x.target.textContent=n:requestAnimationFrame(f)}),{threshold:.6});
document.querySelectorAll('[data-n]').forEach(e=>io.observe(e));
})();
