import React,{useEffect,useState} from "react";
import {useLocation} from "react-router-dom";
const routes={"/":"home","/index.html":"home","/about.html":"about","/services.html":"services","/clients.html":"clients","/insights.html":"insights","/partner.html":"partner","/contact.html":"contact"};
function slugFromPath(path){return routes[path]||"home";}
export default function LegacyPage(){
 const location=useLocation(),slug=slugFromPath(location.pathname);
 const [page,setPage]=useState(null),[error,setError]=useState("");
 useEffect(()=>{let alive=true;setPage(null);setError("");fetch(`/api/public/pages/${slug}`).then(r=>{if(!r.ok)throw Error("Could not load page");return r.json()}).then(d=>{if(alive)setPage(d)}).catch(e=>{if(alive)setError(e.message)});return()=>{alive=false}},[slug]);
 useEffect(()=>{
  if(!page)return;
  document.title=`${page.title} | Zaware`;
  const root=document.getElementById("legacy-root");
  if(!root)return;
  // React does not execute scripts inserted through innerHTML. Re-create them in their
  // original order so the original navigation, animation and interactive sections work.
  const originals=[...root.querySelectorAll("script")];
  const inserted=[];
  let cancelled=false;
  const runScript=async original=>{
    if(cancelled)return;
    const script=document.createElement("script");
    for(const attr of original.attributes){script.setAttribute(attr.name,attr.value)}
    if(original.src){
      script.src=new URL(original.getAttribute("src"),window.location.origin+"/").href;
      script.async=false;
      await new Promise(resolve=>{script.onload=resolve;script.onerror=resolve;document.body.appendChild(script);inserted.push(script)});
    } else {
      script.textContent=original.textContent;
      original.parentNode.replaceChild(script,original);
      inserted.push(script);
    }
  };
  (async()=>{
    for(const original of originals)await runScript(original);
    if(cancelled)return;
    // Override the legacy PHP/Web3Forms sender with the new database-backed API.
    window.zSend=async form=>{
      const data=Object.fromEntries(new FormData(form).entries());
      const r=await fetch("/api/public/enquiries",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
      const result=await r.json().catch(()=>({}));
      return r.ok?{ok:true}:{ok:false,error:result.error||"Unable to send your enquiry."};
    };
  })();
  // Feed managed database content into the original card containers without changing
  // their visual card classes or the rest of the original page layout.
  const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const load=async type=>{try{const r=await fetch(`/api/public/items/${type}`);return r.ok?await r.json():[]}catch{return []}};
  Promise.all([load("clients"),load("services"),load("insights")]).then(([clients,services,insights])=>{
    if(cancelled)return;
    const clientCards=clients.map(x=>{const parts=String(x.description||"").split("\n"),features=(parts.slice(1).join("\n")).split("|").map(v=>v.trim()).filter(Boolean);return `<article class="ven"><div class="vh"><span class="mono">${esc((x.title||"Z").slice(0,2).toUpperCase())}</span><div><h3>${esc(x.title)}</h3><small>${esc(x.subtitle)}</small></div></div><p>${esc(parts[0])}</p>${features.length?`<ul>${features.map(v=>`<li>${esc(v)}</li>`).join("")}</ul>`:""}${x.url?`<a class="vl" href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.url.replace(/^https?:\/\//,""))}</a>`:""}</article>`}).join("");
    if(clientCards)root.querySelectorAll(".vens").forEach(el=>el.innerHTML=clientCards);
    const insightCards=insights.map((x,i)=>`<article class="in" data-cat="${esc(x.category||"General")}"><div class="ib ${i%2?"a":"s"}"><span aria-hidden="true" style="font-size:36px;font-weight:800">Z</span></div><small>${esc(x.category||"Insight")}</small><h3>${esc(x.title)}</h3><p>${esc(x.description)}</p><a href="${esc(x.url||"contact.html")}">Ask us about this →</a></article>`).join("");
    if(insightCards)root.querySelectorAll(".ins").forEach(el=>el.innerHTML=insightCards);
    const serviceCards=services.map((x,i)=>`<a class="eco ${i%2?"a":"s"}" href="/services.html"><span class="ei">✦</span><h3>${esc(x.title)}</h3><p>${esc(x.description||x.subtitle)}</p><span class="go">→</span></a>`).join("");
    if(serviceCards)root.querySelectorAll(".ecos").forEach(el=>el.innerHTML=serviceCards);
    if(location.pathname==="/services.html"){
      root.querySelectorAll(".sv").forEach((panel,i)=>{
        const item=services[i];if(!item)return;
        const heading=panel.querySelector(".svl h2");if(heading)heading.textContent=item.title;
        const description=panel.querySelector(".svl p:not(.via)");if(description)description.textContent=item.description||item.subtitle;
        const link=panel.querySelector(".svl a.btn");if(link){link.href=`contact.html?topic=${encodeURIComponent(item.title)}`;}
      });
    }
  });
  return()=>{cancelled=true;inserted.forEach(s=>s.remove());delete window.zSend;};
 },[page,location.pathname,location.search]);
 if(error)return <div className="load-error"><h2>Website is starting</h2><p>{error}. Please make sure the backend server is running.</p></div>;
 if(!page)return <div className="loading">Loading Zaware…</div>;
 return <main id="legacy-root" dangerouslySetInnerHTML={{__html:page.html}}/>;
}
