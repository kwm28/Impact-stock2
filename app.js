// Units per case for each product (used to calculate Total Units).
// [name, units per case, minimum cases]. Below the minimum = Low (red), at or above = Sufficient (green). Use 0 for no gauge.
const PRODUCTS=[["Bull Brand",6,1166],["Fish",24,583],["Beacon",12,20],["Cutlery",500,14],["Fruit Rolls",25,280],["Zip Bags",1000,7],["Water",12,583],["Boxes",10,700],["Lids",25,280],["Provita",24,875],["Energade",24,291],["Trailmix",50,140]];
const KEY="impactReports",$=id=>document.getElementById(id),page=document.body.dataset.page;
const num=v=>Number(v)||0,msg=t=>{$("msg").textContent=t};
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fmt=d=>{const t=new Date(d+"T00:00:00");return isNaN(t)?d:t.toLocaleDateString("en-ZA",{day:"numeric",month:"long",year:"numeric"})};
const local=()=>{try{return JSON.parse(localStorage.getItem(KEY))||[]}catch(e){return[]}};
const saveLocal=a=>{try{localStorage.setItem(KEY,JSON.stringify(a));return true}catch(e){return false}};
async function allReports(){
  let pubList=[];try{const r=await fetch("reports.json",{cache:"no-store"});if(r.ok)pubList=await r.json()}catch(e){}
  const pub=new Map(pubList.map(r=>[r.id,r])),loc=new Map(local().map(r=>[r.id,r])),all=new Map([...pub,...loc]);
  return{reports:[...all.values()].sort((a,b)=>b.id.localeCompare(a.id)),pub,loc};
}
function chrome(t,s){
  const viewing=new URLSearchParams(location.search).has("id");
  $("hdr").innerHTML=`<div class="brand"><svg viewBox="0 0 64 80" fill="none" stroke="#003a8f" stroke-width="4" stroke-linecap="round" aria-hidden="true"><path d="M6 12v22c0 14 12 20 26 20s26-6 26-20V12M32 12v52M19 12v26c0 8 6 12 13 12s13-4 13-12V12"/><path d="M32 64v8M16 74h32"/></svg><div><h1>IMPACT <span>GROUP</span></h1><div class="sub">STORES</div></div></div><div class="title"><svg viewBox="0 0 44 52" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="8" width="36" height="40" rx="5"/><rect x="14" y="3" width="16" height="9" rx="3" fill="#003a8f"/><path d="M13 28l7 7 12-14"/></svg><div><h2>${t}</h2><p>${s}</p></div></div>`;
  $("nav").innerHTML=`<a href="index.html" class="${page==="list"||viewing?"on":""}">Past reports</a><a href="report.html" class="${page==="form"&&!viewing?"on":""}">New report</a>`;
}

if(page==="form"){
  chrome("STOCK-TAKING<br>REPORT","Weekly Stock Count");
  const tb=$("rows");
  PRODUCTS.forEach(([n,per,min],i)=>{
    const tr=document.createElement("tr");tr.dataset.per=per;tr.dataset.min=min;
    tr.innerHTML=`<td class="no">${i+1}.</td><td class="prod">${n}<small>${per} per case${min?" · min "+min.toLocaleString("en-ZA"):""}</small></td>
    <td class="lvl" title="${min?"Minimum: "+min+" cases":"No minimum set"}"><svg class="dial" viewBox="0 0 80 46" role="img" aria-label="${n} stock level"><path class="lo" d="M10 40A30 30 0 0 1 40 10"/><path class="hi" d="M40 10A30 30 0 0 1 70 40"/><line class="needle" x1="40" y1="40" x2="40" y2="16"/><circle cx="40" cy="40" r="4.5"/></svg><span>–</span></td>
    <td class="num"><input class="c" inputmode="numeric" aria-label="${n} cases"></td>
    <td class="num"><input class="l" inputmode="numeric" aria-label="${n} loose units"></td>
    <td class="num"><input class="t" readonly tabindex="-1" aria-label="${n} total units"></td>
    <td class="num"><input class="r" aria-label="${n} remarks"></td>`;
    tb.appendChild(tr);
  });
  const rows=[...tb.children],q=(tr,s)=>tr.querySelector(s);
  const gauge=tr=>{
    const m=+tr.dataset.min,c=q(tr,".c").value,svg=q(tr,".dial"),nd=q(tr,".needle"),txt=q(tr,".lvl span");
    if(!m||c===""){svg.classList.remove("on");nd.style.transform="rotate(-90deg)";txt.textContent="–";txt.style.color="";return}
    const v=num(c),ok=v>=m;
    svg.classList.add("on");nd.style.transform=`rotate(${-90+Math.min(v/(2*m),1)*180}deg)`;
    txt.textContent=ok?"Sufficient":"Low";txt.style.color=ok?"#137a39":"#b42318";
  };
  const calc=tr=>{const c=q(tr,".c").value,l=q(tr,".l").value;q(tr,".t").value=(c===""&&l==="")?"":num(c)*tr.dataset.per+num(l);gauge(tr)};
  rows.forEach(gauge);
  tb.addEventListener("input",e=>{if(e.target.matches(".c,.l"))calc(e.target.closest("tr"))});
  const collect=()=>({id:$("date").value,date:$("date").value,store:$("store").value,
    rows:rows.map(tr=>({c:q(tr,".c").value,l:q(tr,".l").value,r:q(tr,".r").value})),
    shortages:$("shortages").value,taker:$("taker").value,signature:$("sig").value,signDate:$("sdate").value,savedAt:new Date().toISOString()});
  const fill=r=>{$("date").value=r.date;$("store").value=r.store;$("shortages").value=r.shortages||"";$("taker").value=r.taker||"";$("sig").value=r.signature||"";$("sdate").value=r.signDate||r.date;
    rows.forEach((tr,i)=>{const x=r.rows[i]||{};q(tr,".c").value=x.c??"";q(tr,".l").value=x.l??"";q(tr,".r").value=x.r??"";calc(tr)})};
  const lock=on=>{document.querySelectorAll(".page input:not(.t),.page textarea").forEach(e=>e.disabled=on);$("save").hidden=on;$("edit").hidden=!on};
  const today=new Date().toISOString().slice(0,10);
  $("date").value=$("sdate").value=today;$("store").value="stores";
  const id=new URLSearchParams(location.search).get("id");
  if(id)allReports().then(({reports})=>{const r=reports.find(x=>x.id===id);if(r){fill(r);lock(true)}else msg("That report was not found.")});
  $("save").onclick=()=>{
    const r=collect();if(!r.id)return msg("Choose the date of the stock take first.");
    const a=local(),i=a.findIndex(x=>x.id===r.id);
    if(i>=0&&!confirm("A report for "+fmt(r.id)+" is already saved on this device. Replace it?"))return;
    i>=0?a[i]=r:a.push(r);
    msg(saveLocal(a)?"Saved on this device. Open Past reports to publish it.":"Could not save. Your browser may be blocking storage.");
  };
  $("edit").onclick=()=>{lock(false);msg("Editing. Click Save report to keep your changes.")};
}

if(page==="list"){
  chrome("PAST<br>REPORTS","Stock Count History");
  allReports().then(({reports,pub,loc})=>{
    $("list").innerHTML=reports.length?reports.map(r=>{
      const ok=pub.has(r.id)&&(!loc.has(r.id)||loc.get(r.id).savedAt===pub.get(r.id).savedAt);
      return`<tr><td class="prod">${esc(fmt(r.date))}</td><td>${esc(r.store)}</td><td>${esc(r.taker)}</td>
      <td><span class="tag ${ok?"":"warn"}">${ok?"Published":"On this device only"}</span></td>
      <td><a href="report.html?id=${encodeURIComponent(r.id)}">View report</a></td></tr>`}).join(""):`<tr><td colspan="5">No reports yet. Fill in a report and click Save report.</td></tr>`;
    $("export").onclick=()=>{
      const b=new Blob([JSON.stringify(reports,null,2)],{type:"application/json"}),a=document.createElement("a");
      a.href=URL.createObjectURL(b);a.download="reports.json";a.click();
      msg("Downloaded. Put reports.json in your website folder and upload the folder again to publish.");
    };
  });
}
