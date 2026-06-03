/* ===== B2Cousins Panel ===== */
const USERS = [
  {id:"etka", name:"Etka",      role:"sales",  roleName:"Satış & AI",       av:"E", avc:"av-sales"},
  {id:"abi",  name:"Abi",       role:"social", roleName:"Sosyal Medya",     av:"A", avc:"av-social"},
  {id:"buyuk",name:"Büyük Abi", role:"prod",   roleName:"İmalat & Kargo",   av:"B", avc:"av-prod"}
];
const STAGES = [
  {id:"yeni",  label:"Yeni",     cls:"s-yeni",   next:"uretim", nextLabel:"Üretime al"},
  {id:"uretim",label:"Üretimde", cls:"s-uretim", next:"hazir",  nextLabel:"Hazır ✓"},
  {id:"hazir", label:"Hazır",    cls:"s-hazir",  next:"kargo",  nextLabel:"Kargola 🚚"},
  {id:"kargo", label:"Kargoda",  cls:"s-kargo",  next:"teslim", nextLabel:"Teslim edildi 📬"},
  {id:"teslim",label:"Teslim",   cls:"s-teslim", next:null}
];
const stage = id => STAGES.find(s=>s.id===id);

/* ---- state ---- */
const DEF = {orders:[], notifs:[], social:[], tasks:[], seeded:false};
let S = JSON.parse(localStorage.getItem("b2cp_state")||"null") || structuredClone(DEF);
let me = localStorage.getItem("b2cp_user") || null;
let tab = "home";
const save = ()=>localStorage.setItem("b2cp_state",JSON.stringify(S));
const user = ()=>USERS.find(u=>u.id===me);
const uid = ()=>Math.random().toString(36).slice(2,7);
const now = ()=>Date.now();

/* ---- seed demo ---- */
function seed(){
  if(S.seeded) return;
  const t=now();
  S.orders=[
    {id:"1042",product:"3D Şehir Haritası Tablo",customer:"Selin A.",channel:"Etsy",price:1290,note:"İstanbul, '2019' tarihi, ceviz renk",stage:"uretim",createdAt:t-86400000*2,updatedAt:t-3600000*5},
    {id:"1043",product:"Kişiye Özel LED Gece Lambası",customer:"Murat K.",channel:"Trendyol",price:549,note:"'Defne' + doğum tarihi",stage:"hazir",createdAt:t-86400000,updatedAt:t-3600000*2},
    {id:"1044",product:"Kurumsal Plaket / Ödül",customer:"Aksu Ltd.",channel:"WhatsApp",price:899,note:"Logo gönderildi, 5 adet",stage:"yeni",createdAt:t-3600000*3,updatedAt:t-3600000*3},
    {id:"1041",product:"Söz & Nişan Hediyelik Seti",customer:"Eda & Can",channel:"Instagram DM",price:459,note:"30 adet magnet",stage:"kargo",createdAt:t-86400000*3,updatedAt:t-3600000*20,tracking:"YK1234567890"}
  ];
  S.social=[
    {id:uid(),icon:"📈",title:"Reels patladı",body:"Litofani üretim videosu 14.2k izlenme, 320 kaydetme.",time:t-3600000*4},
    {id:uid(),icon:"💬",title:"Yeni DM siparişi",body:"Instagram'dan söz hediyeliği sorgusu geldi.",time:t-3600000*8}
  ];
  S.tasks=[
    {id:uid(),text:"Bugün 2 Reels paylaş (üretim + paketleme)",done:false},
    {id:uid(),text:"Pinterest'e 5 pin ekle (hediye fikirleri)",done:false},
    {id:uid(),text:"Haftalık içerik takvimini güncelle",done:true}
  ];
  S.notifs=[
    {id:uid(),ic:"📦",cls:"s-yeni",title:"Yeni sipariş #1044",body:"Kurumsal Plaket · Aksu Ltd. (5 adet)",time:t-3600000*3,read:false},
    {id:uid(),ic:"✅",cls:"s-hazir",title:"ÜRÜN HAZIR #1043",body:"LED Gece Lambası · kargoya hazır",time:t-3600000*2,read:false}
  ];
  S.seeded=true; save();
}

/* ---- helpers ---- */
function ago(t){
  const d=now()-t, m=Math.floor(d/60000), h=Math.floor(d/3600000), dd=Math.floor(d/86400000);
  if(m<1)return"az önce"; if(m<60)return m+" dk"; if(h<24)return h+" sa"; if(dd===1)return"dün"; return dd+" gün";
}
const money = n => "₺"+Number(n||0).toLocaleString("tr-TR");

/* ---- notifications ---- */
function pushNotif(ic,cls,title,body){
  S.notifs.unshift({id:uid(),ic,cls,title,body,time:now(),read:false});
  save(); updateBell();
  if("Notification" in window && Notification.permission==="granted"){
    try{ new Notification("B2Cousins · "+title,{body,icon:"icons/icon-192.png"}); }catch(e){}
  }
}
function updateBell(){
  const u=S.notifs.filter(n=>!n.read).length, dot=document.getElementById("bellDot");
  if(u>0){dot.textContent=u;dot.classList.remove("hidden");}else dot.classList.add("hidden");
}

/* ---- orders ---- */
function addOrder(o){
  const id=String(1044+S.orders.filter(x=>+x.id>1040).length+1);
  S.orders.unshift({id,...o,stage:"yeni",createdAt:now(),updatedAt:now()});
  pushNotif("📦","s-yeni","Yeni sipariş #"+id, o.product+" · "+o.customer);
  save();
}
function advance(id){
  const o=S.orders.find(x=>x.id===id); if(!o)return;
  const st=stage(o.stage); if(!st.next)return;
  if(st.next==="kargo"){
    const tk=prompt("Kargo takip no (opsiyonel):","");
    if(tk!==null) o.tracking=tk.trim();
  }
  o.stage=st.next; o.updatedAt=now();
  const ns=stage(o.stage);
  if(ns.id==="uretim") pushNotif("🔨","s-uretim","Üretime alındı #"+id,o.product);
  else if(ns.id==="hazir") pushNotif("✅","s-hazir","ÜRÜN HAZIR #"+id,o.product+" · kargoya hazırla");
  else if(ns.id==="kargo") pushNotif("🚚","s-kargo","KARGOYA VERİLDİ #"+id,o.product+(o.tracking?(" · "+o.tracking):""));
  else if(ns.id==="teslim") pushNotif("📬","s-teslim","Teslim edildi #"+id,o.product);
  save(); render();
}

/* ---- render: home ---- */
function viewHome(){
  const r=user().role;
  const c = {
    yeni:S.orders.filter(o=>o.stage==="yeni").length,
    uretim:S.orders.filter(o=>o.stage==="uretim").length,
    hazir:S.orders.filter(o=>o.stage==="hazir").length,
    kargo:S.orders.filter(o=>o.stage==="kargo").length,
    open:S.orders.filter(o=>o.stage!=="teslim").length,
    ciro:S.orders.reduce((s,o)=>s+(+o.price||0),0),
    tasks:S.tasks.filter(t=>!t.done).length
  };
  const lines=[];
  if(c.yeni)   lines.push(["#3b82c4",`${c.yeni} yeni sipariş üretim bekliyor`]);
  if(c.uretim) lines.push(["#a86f2c",`${c.uretim} ürün üretimde`]);
  if(c.hazir)  lines.push(["#2f9e6f",`${c.hazir} ürün HAZIR — kargoya verilmeli`]);
  if(c.kargo)  lines.push(["#7c4fe0",`${c.kargo} sipariş kargoda`]);
  if(c.tasks)  lines.push(["#8b5cf6",`${c.tasks} sosyal medya görevi bekliyor`]);
  if(!lines.length) lines.push(["#2f9e6f","Her şey güncel, tebrikler 🎉"]);

  let quick="";
  if(r==="sales") quick = `
    <div class="sec-t"><h3>Hızlı işlem</h3></div>
    <button class="btn btn-amber btn-block" id="newOrderBtn" style="margin-bottom:16px">＋ Yeni Sipariş Ekle</button>
    ${aiCard()}`;
  if(r==="prod"){
    const q=S.orders.filter(o=>o.stage==="yeni"||o.stage==="uretim"||o.stage==="hazir");
    quick = `<div class="sec-t"><h3>Üretim & kargo kuyruğu</h3></div>${q.length?q.map(orderCard).join(""):'<div class="empty">Kuyruk boş 👏</div>'}`;
  }
  if(r==="social"){
    quick = `<div class="sec-t"><h3>Bugünkü görevler</h3></div>${S.tasks.map(taskRow).join("")}
      <button class="btn btn-ghost btn-block" id="addTaskBtn" style="margin-top:6px">＋ Görev ekle</button>`;
  }

  document.getElementById("view-home").innerHTML = `
    <h2>Merhaba ${user().name} 👋</h2>
    <div class="sub">${user().roleName}</div>
    <div class="assist">
      <div class="t">✦ Asistan özeti</div>
      <ul>${lines.map(l=>`<li><span class="b" style="background:${l[0]}"></span>${l[1]}</li>`).join("")}</ul>
    </div>
    <div class="stats">
      <div class="stat"><span class="ic">📦</span><div class="n">${c.open}</div><div class="l">Açık sipariş</div></div>
      <div class="stat"><span class="ic">💰</span><div class="n">${money(c.ciro)}</div><div class="l">Toplam ciro</div></div>
      <div class="stat"><span class="ic">🔨</span><div class="n">${c.uretim}</div><div class="l">Üretimde</div></div>
      <div class="stat"><span class="ic">🚚</span><div class="n">${c.kargo}</div><div class="l">Kargoda</div></div>
    </div>
    ${quick}`;

  const nob=document.getElementById("newOrderBtn"); if(nob) nob.onclick=openModal;
  document.querySelectorAll("[data-adv]").forEach(b=>b.onclick=()=>advance(b.dataset.adv));
  const at=document.getElementById("addTaskBtn"); if(at) at.onclick=addTask;
  document.querySelectorAll("[data-task]").forEach(c=>c.onchange=()=>toggleTask(c.dataset.task));
  wireAi();
}

function aiCard(){
  return `<div class="order" style="box-shadow:none">
    <div class="o-prod">🤖 AI Asistan <span style="font-size:.72rem;color:var(--muted);font-weight:500">(şablon)</span></div>
    <div class="o-cust" style="margin-bottom:10px">Ürün açıklaması + etiket üret</div>
    <div class="field"><label>Ürün</label><input id="aiProd" placeholder="ör. 3D Şehir Haritası Tablo"></div>
    <div class="field"><label>Hangi durum/kime?</label><input id="aiOcc" placeholder="ör. yıldönümü hediyesi"></div>
    <button class="btn btn-dark btn-sm" id="aiGen">Üret</button>
    <textarea id="aiOut" class="hidden" style="width:100%;margin-top:10px;min-height:120px;border:1px solid var(--line);border-radius:11px;padding:10px;font-family:inherit"></textarea>
    <button class="btn btn-ghost btn-sm hidden" id="aiCopy" style="margin-top:8px">Kopyala</button>
  </div>`;
}
function wireAi(){
  const g=document.getElementById("aiGen"); if(!g)return;
  g.onclick=()=>{
    const p=(document.getElementById("aiProd").value||"ürün").trim();
    const o=(document.getElementById("aiOcc").value||"özel günler").trim();
    const tag=p.toLowerCase();
    const out=`✨ ${p} — sevdiklerine özel, lazerle işlenmiş el emeği bir hediye. ${o} için birebir.\n\n`+
      `🎁 İsim, tarih veya kısa mesajını ekle; biz milimetrik lazer hassasiyetiyle işleyip özenle paketleyelim. Dünya geneline kargo.\n\n`+
      `🔖 Etiketler: kişiye özel hediye, ${tag}, lazer kesim, ahşap hediye, ${o}, el yapımı, anlamlı hediye`;
    const ta=document.getElementById("aiOut"); ta.value=out; ta.classList.remove("hidden");
    document.getElementById("aiCopy").classList.remove("hidden");
  };
  const cp=document.getElementById("aiCopy"); if(cp) cp.onclick=()=>{
    navigator.clipboard?.writeText(document.getElementById("aiOut").value); toast("Kopyalandı ✓");
  };
}

/* ---- render: orders ---- */
let oFilter="aktif";
function viewOrders(){
  const tabs=[{id:"aktif",label:"Aktif"},...STAGES.map(s=>({id:s.id,label:s.label}))];
  const list = S.orders.filter(o=> oFilter==="aktif" ? o.stage!=="teslim" : o.stage===oFilter)
                       .sort((a,b)=>b.updatedAt-a.updatedAt);
  document.getElementById("view-orders").innerHTML=`
    <h2>Siparişler</h2><div class="sub">Sipariş hattını takip et</div>
    ${user().role==="sales"?'<button class="btn btn-amber btn-block" id="newOrderBtn2" style="margin-bottom:14px">＋ Yeni Sipariş</button>':''}
    <div class="stage-tabs">${tabs.map(t=>{
      const cnt = t.id==="aktif"?S.orders.filter(o=>o.stage!=="teslim").length:S.orders.filter(o=>o.stage===t.id).length;
      return `<button data-f="${t.id}" class="${oFilter===t.id?'active':''}">${t.label}<span class="c">${cnt}</span></button>`;
    }).join("")}</div>
    ${list.length?list.map(orderCard).join(""):'<div class="empty">Bu aşamada sipariş yok.</div>'}`;
  document.querySelectorAll("#view-orders [data-f]").forEach(b=>b.onclick=()=>{oFilter=b.dataset.f;viewOrders();});
  document.querySelectorAll("#view-orders [data-adv]").forEach(b=>b.onclick=()=>advance(b.dataset.adv));
  const n=document.getElementById("newOrderBtn2"); if(n) n.onclick=openModal;
}
function orderCard(o){
  const st=stage(o.stage);
  return `<div class="order">
    <div class="o-top">
      <div><div class="o-id">#${o.id} · ${o.channel||""} · ${ago(o.updatedAt)}</div>
        <div class="o-prod">${o.product}</div>
        <div class="o-cust">${o.customer||"—"}</div></div>
      <span class="o-price">${money(o.price)}</span>
    </div>
    ${o.note?`<div class="o-note">📝 ${o.note}</div>`:""}
    ${o.tracking?`<div class="o-note">🚚 Takip: ${o.tracking}</div>`:""}
    <div class="o-foot">
      <span class="chip ${st.cls}">${st.label}</span>
      ${st.next?`<button class="btn btn-dark btn-sm" data-adv="${o.id}">${st.nextLabel}</button>`:`<span style="color:var(--green);font-weight:700;font-size:.85rem">✓ Tamamlandı</span>`}
    </div>
  </div>`;
}

/* ---- render: social ---- */
function viewSocial(){
  document.getElementById("view-social").innerHTML=`
    <h2>Sosyal Medya</h2><div class="sub">Akış + görevler</div>
    ${user().role==="social"?'<button class="btn btn-amber btn-block" id="addEventBtn" style="margin-bottom:14px">＋ Sosyal olay ekle</button>':''}
    <div class="sec-t"><h3>Görevler</h3></div>
    ${S.tasks.length?S.tasks.map(taskRow).join(""):'<div class="empty">Görev yok.</div>'}
    ${user().role==="social"?'<button class="btn btn-ghost btn-block" id="addTaskBtn2" style="margin:6px 0 18px">＋ Görev ekle</button>':'<div style="height:14px"></div>'}
    <div class="sec-t"><h3>Akış</h3></div>
    ${S.social.length?S.social.map(f=>`<div class="feed-item"><div class="fi-ic">${f.icon}</div><div><h4>${f.title}</h4><p>${f.body}</p><div class="time">${ago(f.time)} önce</div></div></div>`).join(""):'<div class="empty">Henüz olay yok.</div>'}`;
  document.querySelectorAll("#view-social [data-task]").forEach(c=>c.onchange=()=>toggleTask(c.dataset.task));
  const ae=document.getElementById("addEventBtn"); if(ae) ae.onclick=addEvent;
  const at=document.getElementById("addTaskBtn2"); if(at) at.onclick=addTask;
}
function taskRow(t){return `<div class="task ${t.done?'done':''}"><input type="checkbox" data-task="${t.id}" ${t.done?'checked':''}><label>${t.text}</label></div>`;}
function toggleTask(id){const t=S.tasks.find(x=>x.id===id);if(t){t.done=!t.done;save();render();}}
function addTask(){const x=prompt("Yeni görev:");if(x&&x.trim()){S.tasks.push({id:uid(),text:x.trim(),done:false});save();render();}}
function addEvent(){const x=prompt("Sosyal olay (ör. 'Reels 20k izlendi'):");if(x&&x.trim()){S.social.unshift({id:uid(),icon:"📣",title:"Sosyal güncelleme",body:x.trim(),time:now()});pushNotif("📱","s-kargo","Sosyal: güncelleme",x.trim());save();render();}}

/* ---- render: notif ---- */
function viewNotif(){
  S.notifs.forEach(n=>n.read=true); save(); updateBell();
  document.getElementById("view-notif").innerHTML=`
    <h2>Bildirimler</h2><div class="sub">Tüm hareketler</div>
    ${S.notifs.length?S.notifs.map(n=>`<div class="notif"><div class="n-ic chip ${n.cls||''}" style="border-radius:10px">${n.ic}</div><div><h4>${n.title}</h4><p>${n.body}</p><div class="time">${ago(n.time)} önce</div></div></div>`).join(""):'<div class="empty">Bildirim yok.</div>'}`;
}

/* ---- router ---- */
function render(){
  if(tab==="home")viewHome(); if(tab==="orders")viewOrders(); if(tab==="social")viewSocial(); if(tab==="notif")viewNotif();
  updateBell();
}
function showTab(t){
  tab=t;
  ["home","orders","social","notif"].forEach(v=>document.getElementById("view-"+v).classList.toggle("hidden",v!==t));
  document.querySelectorAll("#tabbar button").forEach(b=>b.classList.toggle("active",b.dataset.tab===t));
  render(); scrollTo({top:0});
}

/* ---- modal ---- */
function openModal(){document.getElementById("modalBg").classList.add("open");}
function closeModal(){document.getElementById("modalBg").classList.remove("open");document.getElementById("orderForm").reset();}

/* ---- toast ---- */
let tt;
function toast(m){let e=document.getElementById("to");if(!e){e=document.createElement("div");e.id="to";e.style.cssText="position:fixed;bottom:96px;left:50%;transform:translateX(-50%);background:#221a13;color:#f3e9d9;padding:11px 20px;border-radius:50px;font-size:.88rem;z-index:300;opacity:0;transition:.3s;box-shadow:0 10px 26px -10px rgba(0,0,0,.5)";document.body.appendChild(e);}e.textContent=m;e.style.opacity="1";clearTimeout(tt);tt=setTimeout(()=>e.style.opacity="0",1700);}

/* ---- login ---- */
function renderLogin(){
  document.getElementById("roleList").innerHTML=USERS.map(u=>`
    <button class="role-card" data-u="${u.id}">
      <span class="av ${u.avc}">${u.av}</span>
      <span><b>${u.name}</b><span>${u.roleName}</span></span>
    </button>`).join("");
  document.querySelectorAll("[data-u]").forEach(b=>b.onclick=()=>login(b.dataset.u));
}
function login(id){
  me=id; localStorage.setItem("b2cp_user",id);
  document.getElementById("login").classList.add("hidden");
  document.getElementById("app").classList.remove("hidden");
  const u=user();
  document.getElementById("whoName").textContent=u.name;
  document.getElementById("whoAv").textContent=u.av;
  document.getElementById("whoAv").className="av "+u.avc;
  document.getElementById("tbRole").textContent=u.roleName;
  // social tab visible to all but emphasise; show/hide nothing for simplicity
  showTab("home");
  if("Notification" in window && Notification.permission==="default") Notification.requestPermission();
}
function logout(){ if(confirm("Kullanıcı değiştir?")){me=null;localStorage.removeItem("b2cp_user");document.getElementById("app").classList.add("hidden");document.getElementById("login").classList.remove("hidden");} }

/* ---- init ---- */
seed();
renderLogin();
document.querySelectorAll("#tabbar button").forEach(b=>b.onclick=()=>showTab(b.dataset.tab));
document.getElementById("bellBtn").onclick=()=>showTab("notif");
document.getElementById("whoBtn").onclick=logout;
document.getElementById("modalCancel").onclick=closeModal;
document.getElementById("modalBg").onclick=e=>{if(e.target.id==="modalBg")closeModal();};
document.getElementById("orderForm").onsubmit=e=>{
  e.preventDefault();
  addOrder({
    product:document.getElementById("fProduct").value,
    customer:document.getElementById("fCustomer").value.trim(),
    channel:document.getElementById("fChannel").value,
    price:+document.getElementById("fPrice").value||0,
    note:document.getElementById("fNote").value.trim()
  });
  closeModal(); toast("Sipariş eklendi ✓"); render();
};
if(me && user()) login(me); else { updateBell(); }

/* ---- PWA ---- */
if("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(()=>{});
