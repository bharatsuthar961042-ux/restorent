const menu = [
  {id:1,name:"Truffle Mushroom Toast",category:"Starters",price:289,desc:"Sourdough, wild mushrooms, herbs",tag:"HOUSE FAVOURITE",emoji:"🍄"},
  {id:2,name:"Burrata Garden Salad",category:"Starters",price:329,desc:"Creamy burrata, heirloom tomato",tag:"FRESH",emoji:"🥗"},
  {id:3,name:"Creamy Tuscan Pasta",category:"Mains",price:449,desc:"Silky parmesan sauce, sun-dried tomato",tag:"POPULAR",emoji:"🍝"},
  {id:4,name:"Smoked Paneer Bowl",category:"Mains",price:399,desc:"Charred paneer, herbed rice, greens",tag:"CHEF'S PICK",emoji:"🍲"},
  {id:5,name:"Dark Chocolate Tart",category:"Desserts",price:249,desc:"70% cocoa, vanilla cream",tag:"SWEET FINISH",emoji:"🍫"},
  {id:6,name:"Saffron Pistachio Kulfi",category:"Desserts",price:189,desc:"Slow-set kulfi, roasted pistachio",tag:"CLASSIC",emoji:"🍨"}
];
const money = n => "₹" + n.toLocaleString("en-IN");
const params = new URLSearchParams(location.search);
const tableNo = Math.max(1, Math.min(99, parseInt(params.get("table") || "1", 10) || 1));
document.getElementById("table-pill").textContent = `TABLE ${String(tableNo).padStart(2,"0")}`;
let cart = {};
let category = "All";
let adminTab = "orders";
let orders = JSON.parse(localStorage.getItem("luxedine-orders") || "[]");
let enabled = JSON.parse(localStorage.getItem("luxedine-menu") || "null") || menu.map(x=>x.id);
function renderCategories(){
  const cats = ["All","Starters","Mains","Desserts"];
  document.getElementById("categories").innerHTML = cats.map(c=>`<button class="category ${category===c?"selected":""}" data-category="${c}">${c}</button>`).join("");
  document.querySelectorAll("[data-category]").forEach(b=>b.onclick=()=>{category=b.dataset.category;renderCategories();renderMenu();});
}
function renderMenu(){
  const items=menu.filter(x=>enabled.includes(x.id)&&(category==="All"||x.category===category));
  document.getElementById("menu-count").textContent=`${items.length} ITEMS`;
  document.getElementById("menu-grid").innerHTML=items.map(x=>`<article class="menu-card"><div class="food-art art-${x.id}"><span>${x.emoji}</span><small>${x.tag}</small></div><div class="food-info"><div class="food-category">${x.category}</div><h3>${x.name}</h3><p>${x.desc}</p><div class="food-bottom"><strong>${money(x.price)}</strong><button class="add-btn" data-add="${x.id}">＋ Add</button></div></div></article>`).join("") || `<p class="muted">No dishes in this category yet.</p>`;
  document.querySelectorAll("[data-add]").forEach(b=>b.onclick=()=>{const id=+b.dataset.add;cart[id]=(cart[id]||0)+1;renderCart();toast("Added to your order");});
}
function renderCart(){
  const count=Object.values(cart).reduce((a,b)=>a+b,0);
  document.getElementById("cart-count").textContent=count;
  const lines=menu.filter(x=>cart[x.id]);
  document.getElementById("cart-lines").innerHTML=lines.length?lines.map(x=>`<div class="cart-line"><div><strong>${x.name}</strong><small>${money(x.price)} each</small></div><div class="qty"><button data-dec="${x.id}">−</button><b>${cart[x.id]}</b><button data-inc="${x.id}">＋</button></div></div>`).join(""):`<div class="empty-cart"><span>✦</span><h3>Your table is waiting.</h3><p>Add something delicious from the menu.</p></div>`;
  const total=lines.reduce((s,x)=>s+x.price*cart[x.id],0);
  document.getElementById("subtotal").textContent=money(total);
  document.querySelectorAll("[data-dec]").forEach(b=>b.onclick=()=>{let id=+b.dataset.dec;cart[id]--;if(cart[id]<=0)delete cart[id];renderCart();});
  document.querySelectorAll("[data-inc]").forEach(b=>b.onclick=()=>{cart[+b.dataset.inc]++;renderCart();});
}
function openOverlay(id){document.getElementById(id).classList.add("open");document.getElementById(id).setAttribute("aria-hidden","false");}
function closeOverlay(id){document.getElementById(id).classList.remove("open");document.getElementById(id).setAttribute("aria-hidden","true");}
document.getElementById("cart-open").onclick=()=>openOverlay("cart-overlay");
document.getElementById("admin-open").onclick=()=>openOverlay("admin-overlay");
document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>closeOverlay(b.dataset.close));
document.querySelectorAll(".overlay").forEach(o=>o.addEventListener("click",e=>{if(e.target===o)closeOverlay(o.id);}));
document.getElementById("place-order").onclick=()=>{
  const items=menu.filter(x=>cart[x.id]).map(x=>({id:x.id,name:x.name,qty:cart[x.id],price:x.price}));
  if(!items.length){toast("Your cart is empty");return;}
  const payment=document.querySelector('input[name="payment"]:checked').value;
  const order={id:"LD"+Date.now().toString().slice(-6),table:tableNo,name:document.getElementById("customer-name").value.trim()||"Guest",payment,items,total:items.reduce((s,x)=>s+x.qty*x.price,0),status:"Received",time:new Date().toISOString()};
  orders.unshift(order);localStorage.setItem("luxedine-orders",JSON.stringify(orders));
  cart={};renderCart();closeOverlay("cart-overlay");toast(`Order ${order.id} sent!`);
};
document.getElementById("admin-login-btn").onclick=()=>{
  if(document.getElementById("admin-pin").value!=="1234"){toast("Incorrect demo PIN");return;}
  document.getElementById("admin-login").hidden=true;document.getElementById("admin-panel").hidden=false;renderAdmin();
};
document.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{adminTab=b.dataset.tab;document.querySelectorAll("[data-tab]").forEach(x=>x.classList.toggle("active",x===b));renderAdmin();});
function renderAdmin(){
  const el=document.getElementById("admin-content");
  if(adminTab==="orders"){
    el.innerHTML=orders.length?orders.map(o=>`<article class="order-card"><div class="order-top"><strong>${o.id}</strong><span class="status">${o.status}</span></div><p>Table ${String(o.table).padStart(2,"0")} · ${o.name} · ${o.payment}</p><ul>${o.items.map(i=>`<li>${i.qty} × ${i.name}</li>`).join("")}</ul><div class="order-bottom"><b>${money(o.total)}</b><select data-status="${o.id}"><option ${o.status==="Received"?"selected":""}>Received</option><option ${o.status==="Preparing"?"selected":""}>Preparing</option><option ${o.status==="Ready"?"selected":""}>Ready</option><option ${o.status==="Served"?"selected":""}>Served</option></select></div></article>`).join(""):`<div class="empty-cart"><h3>No orders yet</h3><p>New table orders will appear here on this device.</p></div>`;
    el.querySelectorAll("[data-status]").forEach(s=>s.onchange=()=>{const o=orders.find(x=>x.id===s.dataset.status);o.status=s.value;localStorage.setItem("luxedine-orders",JSON.stringify(orders));toast("Order updated");renderAdmin();});
  } else {
    el.innerHTML=`<p class="muted admin-help">Toggle dishes to show or hide them on the customer menu.</p>`+menu.map(x=>`<label class="menu-toggle"><span><b>${x.name}</b><small>${money(x.price)}</small></span><input type="checkbox" data-menu="${x.id}" ${enabled.includes(x.id)?"checked":""}></label>`).join("");
    el.querySelectorAll("[data-menu]").forEach(c=>c.onchange=()=>{const id=+c.dataset.menu;enabled=c.checked?[...enabled,id]:enabled.filter(x=>x!==id);localStorage.setItem("luxedine-menu",JSON.stringify(enabled));renderMenu();});
  }
}
let toastTimer;
function toast(msg){const t=document.getElementById("toast");t.textContent=msg;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2400);}
renderCategories();renderMenu();renderCart();
if("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("/sw.js").catch(()=>{});
