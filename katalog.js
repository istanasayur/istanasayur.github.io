{
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rp=n=>'Rp'+Math.round(+n||0).toLocaleString('id-ID');
const nq=n=>(Math.round(n*100)/100).toLocaleString('id-ID');
const dec=v=>Math.max(0,Math.round((parseFloat(String(v||'').replace(',','.'))||0)*100)/100);
const KAT=['Sayur','Buah','Sembako','Bumbu','Lainnya'],KCOL={Sayur:'#2f6b4c',Buah:'#b25d34',Sembako:'#8a6b3c',Bumbu:'#8e3442',Lainnya:'#45607e'};
const step=s=>s==='kg'||s==='liter'?0.25:1;
const kali=(q,h)=>Math.round(Math.round(q*100)*h/100); /* sama persis dengan pembulatan di server */

const SB=supabase.createClient(ISBS.url,ISBS.key,{auth:{persistSession:false,autoRefreshToken:false,storageKey:'katalog-anon'}});
let D={nama:'',wa:'',alamat:'',barang:[]},ada=false,q='',kat='Semua',kc=[];try{kc=JSON.parse(sessionStorage.getItem('kc')||'[]')}catch(e){}
const P=id=>D.barang.find(p=>p.id===id),tot=()=>kc.reduce((a,x)=>a+kali(x.qty,P(x.id).jual),0);
function toast(t){const d=document.createElement('div');d.className='toast';d.textContent=t;document.body.append(d);setTimeout(()=>d.remove(),2800)}
const sheet=$('#sheet'),panel=$('#panel');
function open(h){panel.innerHTML=h;sheet.hidden=false;panel.scrollTop=0}
function close(){sheet.hidden=true}
sheet.addEventListener('click',e=>{if(e.target===sheet||e.target.closest('[data-close]'))close()});
addEventListener('keydown',e=>{if(e.key==='Escape')close()});
const head=(t)=>`<div class="ph"><h2>${t}</h2><button class="cls" data-close aria-label="Tutup">✕</button></div>`;

function render(){try{sessionStorage.setItem('kc',JSON.stringify(kc))}catch(e){}
 const ks=KAT.filter(k=>D.barang.some(p=>p.kat===k));if(kat!=='Semua'&&!ks.includes(kat))kat='Semua';
 $('#chips').innerHTML=ks.length>1?['Semua',...ks].map(k=>`<button data-kat="${k}" aria-pressed="${kat===k}">${k}</button>`).join(''):'';
 const l=D.barang.filter(p=>(kat==='Semua'||p.kat===kat)&&(!q||p.nama.toLowerCase().includes(q)));
 $('#grid').innerHTML=l.map(p=>{const c=kc.find(x=>x.id===p.id);return`<button class="it" data-add="${p.id}" ${p.status==='Habis'?'disabled':''}><span class="dot" style="--k:${KCOL[p.kat]}">${esc(p.nama[0])}</span><span class="st ${p.status==='Tersedia'?'':'low'}">${p.status==='Terbatas'?'Stok terbatas':p.status}</span><b>${esc(p.nama)}</b><span class="pr num">${rp(p.jual)}<small style="font-weight:700">/${esc(p.satuan)}</small></span>${c?`<span class="q">${nq(c.qty)}</span>`:''}</button>`}).join('')||`<div class="empty">${D.barang.length?'Barang tidak ditemukan.':'Katalog masih kosong. Silakan cek lagi nanti.'}</div>`;
 $('#cartbar').hidden=!kc.length;if(kc.length)$('#btnCart').innerHTML=`<span>${kc.length} barang</span><span>Lihat pesanan</span><b class="num">${rp(tot())}</b>`}
$('#srch').oninput=e=>{q=e.target.value.trim().toLowerCase();render()};
$('#chips').onclick=e=>{const b=e.target.closest('[data-kat]');if(b){kat=b.dataset.kat;render()}};
$('#grid').onclick=e=>{const b=e.target.closest('[data-add]');if(!b)return;const x=kc.find(i=>i.id===b.dataset.add);if(x)x.qty=Math.min(999,Math.round((x.qty+1)*100)/100);else kc.push({id:b.dataset.add,qty:1});render()};
function baris(c,list){return list.map(x=>{const p=P(x.id);if(!p)return'';return`<div class="ci"><div><b>${esc(p.nama)}</b><div class="mut num">${rp(p.jual)}/${esc(p.satuan)}</div></div><b class="num" style="text-align:right">${rp(kali(x.qty,p.jual))}</b><div class="stp"><button data-m="${p.id}" aria-label="Kurangi">−</button><input data-q="${p.id}" inputmode="decimal" value="${nq(x.qty)}" aria-label="Jumlah ${esc(p.nama)}"><button data-p="${p.id}" aria-label="Tambah">+</button><span class="mut">${esc(p.satuan)}</span></div><button class="x" data-rm="${p.id}" aria-label="Hapus dari keranjang" style="justify-self:end">×</button></div>`}).join('')}

function pesan(){const draw=()=>{if(!kc.length){close();return render()}render();
 const tx='Halo '+D.nama+', saya mau pesan:\n'+kc.map(x=>{const p=P(x.id);return'- '+p.nama+' '+nq(x.qty)+' '+p.satuan+' ('+rp(kali(x.qty,p.jual))+')'}).join('\n')+'\nPerkiraan total: '+rp(tot())+'\n\nNama:\nAlamat / ambil di toko:';
 let wa=String(D.wa||'').replace(/\D/g,'');if(wa.startsWith('0'))wa='62'+wa.slice(1);else if(wa.startsWith('8'))wa='62'+wa;
 open(head('Pesanan kamu')+baris(kc,kc)+`<div class="tot g"><span>Perkiraan total</span><span class="num">${rp(tot())}</span></div><p class="mut" style="margin:8px 0 12px">Harga dan stok dipastikan lagi oleh toko lewat WhatsApp.</p>${wa.length>=9?`<a class="btn gold" style="display:block;text-align:center;text-decoration:none" href="https://wa.me/${wa}?text=${encodeURIComponent(tx)}" target="_blank" rel="noopener">Kirim pesanan via WhatsApp</a>`:'<button class="btn gold" id="pCp" style="width:100%">Salin pesanan</button>'}`);
 const c=$('#pCp');if(c)c.onclick=()=>navigator.clipboard.writeText(tx).then(()=>toast('Pesanan tersalin. Kirim ke toko, ya.'),()=>toast('Gagal menyalin'))};
 panel.onclick=e=>{const b=e.target.closest('[data-m],[data-p],[data-rm]');if(!b)return;const id=b.dataset.m||b.dataset.p||b.dataset.rm,x=kc.find(i=>i.id===id),s=step(P(id).satuan);if(b.dataset.rm||(b.dataset.m&&x.qty-s<=0))kc.splice(kc.indexOf(x),1);else x.qty=Math.min(999,Math.round((x.qty+(b.dataset.m?-s:s))*100)/100);draw()};
 panel.onchange=e=>{if(!e.target.matches('[data-q]'))return;const x=kc.find(i=>i.id===e.target.dataset.q),v=Math.min(999,dec(e.target.value));if(v>0)x.qty=v;else kc.splice(kc.indexOf(x),1);draw()};draw()}
$('#btnCart').onclick=pesan;
async function load(){try{const r=await SB.rpc('katalog');if(r.error)throw r.error;D=r.data;ada=true;const n=kc.length;kc=kc.filter(x=>P(x.id)&&P(x.id).status!=='Habis');if(kc.length<n&&n)toast('Ada barang di pesanan yang sudah habis');
 $('#nmToko').textContent=D.nama;document.title='Katalog '+D.nama;$('#ft').textContent=[D.nama,D.alamat].filter(Boolean).join(' · ');if(sheet.hidden)render()}
 catch(e){if(!ada)$('#grid').innerHTML='<div class="empty">Katalog belum bisa dimuat. Periksa internet lalu muat ulang halaman.</div>'}}
load();setInterval(()=>{if(!document.hidden)load()},120000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)load()});
}
