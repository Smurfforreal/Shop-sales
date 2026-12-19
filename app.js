const K='shopapp.v1',$=s=>document.querySelector(s),uid=()=>Math.random().toString(36).slice(2,9);
const n=v=>v===''||v==null||isNaN(+v)?0:+v,fmt=v=>Math.round(v).toLocaleString(),money=v=>db.s.cur+' '+fmt(v);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),today=()=>iso(new Date());
const LIST="#Drinks,Fanta orange,Fanta passion,Fanta pineapple,Coke,Sprite,Cocopina,#Water,Quench water,Cool drop water,#Drinks,Cherryplum,Pet,#Water,Nyika water,Vital water,#Drinks,Enjoy 1L,Enjoy 500ml,Enjoy 250ml,Embe big,Embe small,Ukwaju big,Ukwaju small,#Snacks,Fruitcake,#Drinks,Yess ginger,Tamutamu,Kombucha,Red bull,Dragon,Super maheu,Jumbo,Jimbo,Yonse bho,More,Sobo,#Groceries,Cooking oil 2L,Cooking oil Q,Soya pieces,#Household,Candle,#Snacks,Gogo gum,Roll gum,Janus,Adla,#Household,Tooth pick,Matches,Ball pen,#Groceries,Chombe tea,Peanut butter small,#Snacks,Coconut cookies,Sun snacks,Glucose,Shibobo,Sun bite,Tommy snacks,Tommy porp,Lays big,Lays small,#Drinks,Azam energy,Devine power,Shake & sip,#Groceries,Sugar,#Medicine,Panado,Bufen,Aspirin,#Personal care,Shaver,Manyuchi,Chishango,Kings,Methol,Azam soap,U-fresh,Boom,Protex,Butex,Young & only,Tooth brush,Blue seal big,Blue seal Q,Body lux,Skala active spray,Skala lotion,Skala glycerin,Body care,#Household,Mosquito repellent,#Personal care,Dawn lotion,Sure lotion,#Household,Puffs,Coil,Doom,#Personal care,Colgate big,Colgate small,#Household,Tissue,Ice blocks";
function seed(){let c='',items=[];LIST.split(',').forEach(t=>t[0]=='#'?c=t.slice(1):items.push({id:uid(),n:t,c,p:t=='Fanta orange'?1000:0,st:0}));return{s:{shop:'My Shop',cur:'MK',low:5,bk:0},items,days:{},debts:[]}}
function load(){try{const x=JSON.parse(localStorage.getItem(K));if(x&&x.items)return x}catch(e){}return seed()}
function save(){try{localStorage.setItem(K,JSON.stringify(db))}catch(e){alert('Could not save. Storage may be full or blocked. Download a backup now.')}}
let db=load(),view='day',date=today(),V={},P={},rep={f:today().slice(0,8)+'01',t:today()};
navigator.storage&&navigator.storage.persist&&navigator.storage.persist();
const day=d=>db.days[d]||(db.days[d]={r:{}});
function prevClose(id,d){const ds=Object.keys(db.days).filter(x=>x<d).sort().reverse();for(const x of ds){const r=db.days[x].r[id];if(r&&r.c!==''&&r.c!=null)return n(r.c)}const it=db.items.find(i=>i.id==id);return it?n(it.st):0}
function row(id,d){const r=(db.days[d]&&db.days[d].r[id])||{},it=db.items.find(i=>i.id==id),o=r.o!==undefined&&r.o!==''?n(r.o):prevClose(id,d),ord=n(r.ord),tot=o+ord,has=r.c!==undefined&&r.c!=='',c=has?n(r.c):null,p=r.p!==undefined&&r.p!==''?n(r.p):it.p,sold=has?tot-c:0;return{o,ord,tot,c,has,sold,p,amt:sold*p}}
function dsum(d){let s=0,k=0,cr=0,pd=0;db.items.forEach(it=>{const x=row(it.id,d);if(x.has){s+=x.amt;k+=x.sold}});db.debts.forEach(e=>{if(e.d==d)e.t=='c'?cr+=e.a:pd+=e.a});return{s,k,cr,pd,exp:s-cr+pd}}
const inp=(id,f,v)=>`<input type="number" inputmode="decimal" data-id="${id}" data-f="${f}" value="${v==null?'':v}">`;
const shift=k=>{const d=new Date(date+'T12:00:00');d.setDate(d.getDate()+k);date=iso(d);render()};
function render(){document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.v==view));$('#app').innerHTML=V[view]();P[view]&&P[view]();scrollTo(0,0)}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{view=b.dataset.v;render()});

// ---------- DAILY SHEET ----------
V.day=()=>{const D=db.days[date]||{r:{}};let h=`<div class="bar"><button onclick="shift(-1)">‹</button><input type="date" id="dt" value="${date}"><button onclick="shift(1)">›</button><button onclick="date=today();render()">Today</button><input id="q" placeholder="🔍 Search item…"></div>`;
if(!db.s.bk&&Object.keys(db.days).length>2)h+=`<div class="warn noprint">⚠️ No backup yet. Open Settings and tap “Download backup” regularly.</div>`;
h+=`<div class="tw"><table id="sh"><thead><tr><th>Item</th><th>Open</th><th>Order</th><th>Total</th><th>Close</th><th>Sold</th><th>Price</th><th>Amount</th></tr></thead><tbody>`;
db.items.forEach(it=>{const r=D.r[it.id]||{},x=row(it.id,date);h+=`<tr id="r${it.id}" data-n="${esc(it.n.toLowerCase())}"><td class="nm">${esc(it.n)}</td><td>${inp(it.id,'o',x.o)}</td><td>${inp(it.id,'ord',r.ord)}</td><td class="t"></td><td>${inp(it.id,'c',r.c)}</td><td class="sd"></td><td>${inp(it.id,'p',x.p)}</td><td class="am"></td></tr>`});
return h+`</tbody></table></div><div id="tot"></div><p class="m noprint">Tip: “Open” fills itself from yesterday’s closing. Type Closing stock, and Sold and Amount are worked out. Press Enter to jump to the next item.</p>`};
function upd(id){const x=row(id,date),tr=$('#r'+id),c=tr.children;c[3].textContent=x.tot;c[5].textContent=x.has?x.sold:'';c[7].textContent=x.has?fmt(x.amt):'';tr.classList.toggle('bad',x.has&&x.sold<0);tr.classList.toggle('nc',!x.has);c[4].classList.toggle('lo',x.has&&x.c<=db.s.low)}
function tot(){const t=dsum(date),D=db.days[date]||{};$('#tot').innerHTML=`<div class="cards"><div><b>${money(t.s)}</b><span>Total sales (${fmt(t.k)} items)</span></div><div><b>${money(t.cr)}</b><span>Debtors (credit today)</span></div><div><b>${money(t.pd)}</b><span>Paid debtors</span></div><div><b>${money(t.exp)}</b><span>Cash expected</span></div></div><div class="card"><div class="row"><label>Cash tendered <input type="number" id="cash" inputmode="decimal" value="${D.cash??''}"></label><span id="df"></span></div></div><div class="row noprint"><button class="p" onclick="pr(0)">🖨 Print filled sheet</button><button onclick="pr(1)">Print blank sheet</button><button onclick="view='debt';render()">+ Debtor entry</button></div>`;diff()}
function diff(){const t=dsum(date),c=(db.days[date]||{}).cash,e=n(c)-t.exp;$('#df').innerHTML=c===''||c==null?'':e==0?'<b class="g">Balanced ✓</b>':`<b class="r">${e>0?'Over':'Short'} by ${money(Math.abs(e))}</b>`}
function pr(all){document.body.classList.toggle('all',!!all);print();document.body.classList.remove('all')}
P.day=()=>{db.items.forEach(i=>upd(i.id));tot()};

// ---------- DEBTORS ----------
V.debt=()=>{const bal={};db.debts.forEach(e=>bal[e.nm]=(bal[e.nm]||0)+(e.t=='c'?e.a:-e.a));const ns=Object.keys(bal).filter(k=>Math.abs(bal[k])>0.001).sort((a,b)=>bal[b]-bal[a]),owed=ns.reduce((s,k)=>s+Math.max(0,bal[k]),0);
return `<form class="card noprint" onsubmit="addDebt(event)"><h3>Record debtor entry</h3><div class="g2"><input id="dn" list="dl" placeholder="Customer name" required><datalist id="dl">${Object.keys(bal).map(x=>`<option value="${esc(x)}">`).join('')}</datalist><input id="da" type="number" step="any" inputmode="decimal" placeholder="Amount" required><select id="dty"><option value="c">Took on credit</option><option value="p">Paid back</option></select><input id="dd" type="date" value="${date}"></div><button class="p">Save entry</button></form>
<div class="cards"><div><b>${money(owed)}</b><span>Total owed to shop</span></div><div><b>${ns.length}</b><span>Customers owing</span></div></div>
<div class="card"><h3>Who owes what</h3><table>${ns.map(k=>`<tr><td style="text-align:left">${esc(k)}</td><td class="${bal[k]>0?'r':'g'}"><b>${money(bal[k])}</b></td><td class="noprint"><button onclick="fillD('${esc(k).replace(/'/g,"\\'")}')">Pay</button></td></tr>`).join('')||'<tr><td class="m">No debts. 🎉</td></tr>'}</table></div>
<div class="card"><h3>Recent entries</h3><table>${db.debts.slice(-40).reverse().map(e=>`<tr><td style="text-align:left">${e.d}</td><td style="text-align:left">${esc(e.nm)}</td><td class="${e.t=='c'?'r':'g'}">${e.t=='c'?'Credit':'Paid'} ${fmt(e.a)}</td><td class="noprint"><button onclick="delD('${e.id}')">✕</button></td></tr>`).join('')}</table></div>`};
function addDebt(e){e.preventDefault();db.debts.push({id:uid(),d:$('#dd').value,nm:$('#dn').value.trim(),t:$('#dty').value,a:n($('#da').value)});save();render()}
function fillD(k){$('#dn').value=k;$('#dty').value='p';$('#da').focus()}
function delD(id){if(confirm('Delete this entry?')){db.debts=db.debts.filter(e=>e.id!=id);save();render()}}

// ---------- ITEMS ----------
V.items=()=>{const cats=[...new Set(db.items.map(i=>i.c))];return `<form class="card" onsubmit="addItem(event)"><h3>Add new item</h3><div class="g2"><input id="in" placeholder="Item name" required><input id="ic" list="cl" placeholder="Category"><input id="ip" type="number" step="any" placeholder="Price"><input id="is" type="number" placeholder="Stock now"></div><datalist id="cl">${cats.map(c=>`<option value="${esc(c)}">`).join('')}</datalist><button class="p">Add item</button></form>
<p class="m">Set each item’s selling price here. Starting stock is only used until the first closing stock is recorded.</p><div class="tw"><table class="items"><thead><tr><th>Item</th><th>Category</th><th>Price</th><th>Start</th><th></th></tr></thead><tbody>${db.items.map(i=>`<tr><td><input data-i="${i.id}" data-k="n" value="${esc(i.n)}"></td><td><input data-i="${i.id}" data-k="c" list="cl" value="${esc(i.c)}"></td><td><input type="number" step="any" data-i="${i.id}" data-k="p" value="${i.p}"></td><td><input type="number" data-i="${i.id}" data-k="st" value="${i.st}"></td><td><button onclick="delItem('${i.id}')">✕</button></td></tr>`).join('')}</tbody></table></div>`};
function addItem(e){e.preventDefault();db.items.push({id:uid(),n:$('#in').value.trim(),c:$('#ic').value.trim()||'Other',p:n($('#ip').value),st:n($('#is').value)});save();render();scrollTo(0,document.body.scrollHeight)}
function delItem(id){if(confirm('Remove this item from the list? Past sales records of it will no longer count in reports.')){db.items=db.items.filter(i=>i.id!=id);save();render()}}

// ---------- REPORTS ----------
function rdata(){const days=Object.keys(db.days).filter(d=>d>=rep.f&&d<=rep.t).sort(),per=[],ts={};let cr=0,pd=0;
days.forEach(d=>{per.push({d,...dsum(d)});db.items.forEach(it=>{const x=row(it.id,d);if(x.has&&x.sold){const a=ts[it.id]||(ts[it.id]={n:it.n,k:0,a:0});a.k+=x.sold;a.a+=x.amt}})});
db.debts.forEach(e=>{if(e.d>=rep.f&&e.d<=rep.t)e.t=='c'?cr+=e.a:pd+=e.a});const s=per.reduce((a,p)=>a+p.s,0);return{per,top:Object.values(ts).sort((a,b)=>b.a-a.a),s,cr,pd,exp:s-cr+pd}}
V.rep=()=>{const R=rdata(),mx=Math.max(1,...R.per.map(p=>p.s)),low=db.items.map(i=>({n:i.n,q:prevClose(i.id,'9999')})).filter(i=>i.q<=db.s.low).sort((a,b)=>a.q-b.q);
return `<div class="bar noprint"><input type="date" id="rf" value="${rep.f}"><span>to</span><input type="date" id="rt" value="${rep.t}"><button onclick="rq(0)">Today</button><button onclick="rq(7)">7 days</button><button onclick="rq(30)">30 days</button><button onclick="rq(-1)">This month</button></div>
<div class="cards"><div><b>${money(R.s)}</b><span>Total sales</span></div><div><b>${money(R.cr)}</b><span>Debtors (credit given)</span></div><div><b>${money(R.pd)}</b><span>Paid debtors</span></div><div><b>${money(R.exp)}</b><span>Cash expected</span></div><div><b>${money(R.per.length?R.s/R.per.length:0)}</b><span>Average per day</span></div></div>
<div class="card"><h3>Daily sales</h3>${R.per.length?`<div class="chart">${R.per.slice(-31).map(p=>`<div title="${p.d}: ${money(p.s)}"><i style="height:${p.s/mx*88}%"></i><small>${p.d.slice(8)}</small></div>`).join('')}</div>`:'<p class="m">No sheets recorded in this period.</p>'}</div>
<div class="card"><h3>Best sellers</h3><table><tr><th style="text-align:left;position:static">Item</th><th>Qty</th><th>Amount</th></tr>${R.top.slice(0,15).map(t=>`<tr><td style="text-align:left">${esc(t.n)}</td><td>${fmt(t.k)}</td><td><b>${fmt(t.a)}</b></td></tr>`).join('')}</table></div>
<div class="card"><h3>Day by day</h3><table><tr><th style="text-align:left;position:static">Date</th><th>Sales</th><th>Credit</th><th>Paid</th><th>Cash</th></tr>${R.per.map(p=>`<tr><td style="text-align:left">${p.d}</td><td>${fmt(p.s)}</td><td>${fmt(p.cr)}</td><td>${fmt(p.pd)}</td><td>${fmt(p.exp)}</td></tr>`).join('')}</table></div>
<div class="card"><h3>⚠️ Low stock (${low.length})</h3><p>${low.map(i=>`${esc(i.n)} <b class="r">(${i.q})</b>`).join(' · ')||'<span class="m">Nothing low.</span>'}</p></div>
<div class="row noprint"><button class="p" onclick="print()">🖨 Print report</button><button onclick="csv()">⬇ Download CSV (Excel)</button></div>`};
function rq(k){const d=new Date();rep.t=iso(d);if(k==-1)rep.f=rep.t.slice(0,8)+'01';else{d.setDate(d.getDate()-k);rep.f=iso(d)}render()}
function csv(){const L=[['Date','Item','Opening','Order','Total','Closing','Sold','Price','Amount']];Object.keys(db.days).filter(d=>d>=rep.f&&d<=rep.t).sort().forEach(d=>db.items.forEach(i=>{const x=row(i.id,d);if(x.has)L.push([d,i.n,x.o,x.ord,x.tot,x.c,x.sold,x.p,x.amt])}));dl(`sales-${rep.f}-to-${rep.t}.csv`,L.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n'),'text/csv')}

// ---------- SETTINGS ----------
V.set=()=>`<div class="card"><h3>Shop details</h3><div class="g2"><label>Shop name<input data-s="shop" value="${esc(db.s.shop)}"></label><label>Currency label<input data-s="cur" value="${esc(db.s.cur)}"></label><label>Low-stock alert at or below<input type="number" data-s="low" value="${db.s.low}"></label></div></div>
<div class="card"><h3>Backup &amp; restore</h3><p class="m">Data lives in this phone or computer’s browser. Download a backup often (weekly at least) and keep it on WhatsApp, email or a flash drive. Last backup: ${db.s.bk?new Date(db.s.bk).toLocaleString():'never'}</p><div class="row"><button class="p" onclick="backup()">⬇ Download backup</button><label class="m">Restore: <input type="file" accept=".json" onchange="restore(this.files[0])"></label></div></div>
<div class="card"><h3>Danger zone</h3><button onclick="wipe()">Delete all sales records (keep items)</button></div>`;
function dl(name,txt,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type}));a.download=name;a.click()}
function backup(){db.s.bk=Date.now();save();dl('shop-backup-'+today()+'.json',JSON.stringify(db),'application/json');render()}
function restore(f){if(!f)return;const r=new FileReader();r.onload=()=>{try{const x=JSON.parse(r.result);if(!x.items||!x.days)throw 0;if(confirm('Replace ALL current data with this backup?')){db=x;save();render()}}catch(e){alert('That is not a valid backup file.')}};r.readAsText(f)}
function wipe(){if(confirm('Delete ALL daily sheets and debtor records? This cannot be undone.')&&confirm('Really sure? Download a backup first if unsure.')){db.days={};db.debts=[];save();render()}}

// ---------- EVENTS ----------
const A=$('#app');
A.addEventListener('input',e=>{const t=e.target,d=t.dataset;
if(d.f){const r=day(date).r,x=r[d.id]||(r[d.id]={});x[d.f]=t.value;save();upd(d.id);tot()}
else if(d.k){const i=db.items.find(i=>i.id==d.i);i[d.k]=d.k=='p'||d.k=='st'?n(t.value):t.value;save()}
else if(d.s){db.s[d.s]=d.s=='low'?n(t.value):t.value;save()}
else if(t.id=='cash'){day(date).cash=t.value;save();diff()}
else if(t.id=='q'){const q=t.value.toLowerCase();document.querySelectorAll('#sh tbody tr').forEach(r=>r.hidden=!r.dataset.n.includes(q))}});
A.addEventListener('change',e=>{const t=e.target;if(t.id=='dt'&&t.value){date=t.value;render()}if(t.id=='rf'){rep.f=t.value;render()}if(t.id=='rt'){rep.t=t.value;render()}});
A.addEventListener('focusin',e=>e.target.type=='number'&&e.target.select&&e.target.select());
A.addEventListener('keydown',e=>{const t=e.target;if(e.key=='Enter'&&t.dataset.f){e.preventDefault();let r=t.closest('tr');while((r=r.nextElementSibling)&&r.hidden);const x=r&&r.querySelector(`[data-f="${t.dataset.f}"]`);x&&x.focus()}});
addEventListener('beforeprint',()=>{const T={day:'Daily sales sheet: '+date,debt:'Debtors statement: '+today(),rep:`Sales report: ${rep.f} to ${rep.t}`,items:'Item price list',set:'Shop'};$('#ph').innerHTML=`<h2>${esc(db.s.shop)}</h2><div>${T[view]}</div>`});
render();
