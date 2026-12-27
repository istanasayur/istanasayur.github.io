{
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rp=n=>'Rp'+Math.round(+n||0).toLocaleString('id-ID');
const nq=n=>(Math.round(n*100)/100).toLocaleString('id-ID');
const num=v=>+String(v||'').replace(/[^\d]/g,'')||0;
const dec=v=>Math.max(0,Math.round((parseFloat(String(v||'').replace(',','.'))||0)*100)/100);
const jam=ts=>new Date(ts).toTimeString().slice(0,5);
const HARI=['Min','Sen','Sel','Rab','Kam','Jum','Sab'];
const KAT=['Sayur','Buah','Sembako','Bumbu','Lainnya'],KCOL={Sayur:'#2f6b4c',Buah:'#b25d34',Sembako:'#8a6b3c',Bumbu:'#8e3442',Lainnya:'#45607e'};
const SAT=['kg','ikat','pcs','liter','bungkus','karung','butir','sisir'];
const step=s=>s==='kg'||s==='liter'?0.25:1;
const kali=(q,h)=>Math.round(Math.round(q*100)*h/100); /* sama persis dengan pembulatan di server */

/* ---------- data online ---------- */
const SB=supabase.createClient(ISBS.url,ISBS.key);
let ME=null,S={nama:'Istana Sayur Buah Sembako',wa:'',alamat:'',P:[]},LAP=null,lapTgl='';
const own=()=>ME&&ME.peran==='owner';
const ck=r=>{if(r.error)throw r.error;return r.data};
const rpc=async(n,a)=>ck(await SB.rpc(n,a));
const pesanErr=e=>{const m=String(e&&e.message||e);return/fetch|network|load failed/i.test(m)?'Koneksi internet terputus. Coba lagi.':m};
let loading=null,queued=null;
/* kalau sedang memuat, antre satu muat-ulang supaya perubahan terakhir pasti terbaca */
function reload(){if(loading){if(!queued)queued=loading.catch(()=>{}).then(()=>{queued=null;return reload()});return queued}
 loading=(async()=>{try{const [d,l]=await Promise.all([rpc('muat'),tab==='laporan'?rpc('laporan',{p_tgl:lapTgl||null}):null]);S={...d.toko,P:d.barang};if(l&&(l.tgl===lapTgl||!lapTgl))LAP=l;
  cart=cart.filter(c=>P(c.id));softRender()}finally{loading=null}})();return loading}
let pending=false;
function softRender(){const a=document.activeElement;if(a&&a.id==='lTgl'){pending=true;return}pending=false;render()}
document.addEventListener('focusout',()=>setTimeout(()=>{if(pending)softRender()},50));
async function run(fn,ok){if(document.body.classList.contains('busy'))return false;document.body.classList.add('busy');
 try{await fn();await reload().catch(()=>{});if(ok)toast(ok);return true}catch(e){toast(pesanErr(e));reload().catch(()=>{});return false}finally{document.body.classList.remove('busy')}}
let rt=null,rtT=null;
function listen(){if(rt)return;rt=SB.channel('toko').on('postgres_changes',{event:'*',schema:'public',table:'sinyal'},()=>{clearTimeout(rtT);rtT=setTimeout(segar,250)}).subscribe(st=>{if(st==='SUBSCRIBED')segar()})}
async function segar(){if(!ME)return;try{await reload()}catch(e){if(/belum bergabung/.test(e.message||''))boot()}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)segar()});
const net=()=>$('#offl').hidden=navigator.onLine;addEventListener('online',()=>{net();segar()});addEventListener('offline',net);net();
let tab=(location.hash||'#kasir').slice(1),q='',kat='Semua',cart=[],bayar='Tunai';
const P=id=>S.P.find(p=>p.id===id);
const ctot=()=>cart.reduce((a,c)=>a+kali(c.qty,P(c.id).jual),0);

/* ---------- kerangka ---------- */
const TABS=[['kasir','Kasir','<path d="M4 4h16v6H4zM4 14h4M12 14h8M4 18h4M12 18h8"/>'],['gudang','Gudang','<path d="M3 9l9-6 9 6v11H3zM9 20v-7h6v7"/>'],['laporan','Laporan','<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>']];
function nav(){const low=S.P.filter(p=>p.stok<=p.min).length;$('#nav').innerHTML=TABS.map(([k,l,p])=>`<button data-tab="${k}" ${tab===k?'aria-current="page"':''}>${k==='gudang'&&low?`<i>${low}</i>`:''}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>${l}</button>`).join('');
 $('#sub').textContent={kasir:'Kasir',gudang:'Gudang & stok',laporan:'Laporan penjualan'}[tab];$('#nmToko').textContent=S.nama;document.title=S.nama;
 const rb=$('#roleBadge');rb.hidden=!ME;if(ME){rb.className='rb'+(own()?' own':'');rb.title='Masuk sebagai '+ME.nama;rb.innerHTML=own()?'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 18h18v2H3zM3 7l4.5 4L12 4l4.5 7L21 7l-1.6 9H4.6z"/></svg>Owner':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/></svg>Kasir'}
 const cb=$('#cartbar');cb.hidden=tab!=='kasir'||!cart.length;
 if(!cb.hidden)$('#btnCart').innerHTML=`<span>${cart.length} barang</span><span>Bayar</span><b class="num">${rp(ctot())}</b>`}
$('#nav').onclick=e=>{const b=e.target.closest('[data-tab]');if(b){tab=b.dataset.tab;q='';kat='Semua';location.hash=tab;render();scrollTo(0,0);if(tab==='laporan')segar()}};
addEventListener('hashchange',()=>{const t=location.hash.slice(1);if(TABS.some(x=>x[0]===t)&&t!==tab){tab=t;render();if(tab==='laporan')segar()}});
function toast(t){const d=document.createElement('div');d.className='toast';d.textContent=t;document.body.append(d);setTimeout(()=>d.remove(),2800)}
const sheet=$('#sheet'),panel=$('#panel');
function open(h){panel.innerHTML=h;sheet.hidden=false;panel.scrollTop=0}
function close(){sheet.hidden=true}
sheet.addEventListener('click',e=>{if(e.target===sheet||e.target.closest('[data-close]'))close()});
addEventListener('keydown',e=>{if(e.key==='Escape')close()});
function ask(t,fn,back,ket){panel.onclick=null;panel.onchange=null;open(`<div class="ph"><h2>${esc(t)}</h2></div><p class="mut" style="margin-bottom:14px">${esc(ket||'Yakin? Tindakan ini tidak bisa dikembalikan.')}</p><div class="btns"><button class="btn ghost" id="aNo">Tidak</button><button class="btn tom" id="aYes">Ya</button></div>`);$('#aNo').onclick=()=>back?back():close();$('#aYes').onclick=()=>{close();fn()}}
const head=(t)=>`<div class="ph"><h2>${t}</h2><button class="cls" data-close aria-label="Tutup">✕</button></div>`;
const rpIn=(id,lab,v)=>`<div class="fld"><label for="${id}">${lab}</label><input id="${id}" inputmode="numeric" data-rp value="${v?(+v).toLocaleString('id-ID'):''}" placeholder="0"></div>`;
document.addEventListener('input',e=>{if(e.target.matches('[data-rp]')){const n=num(e.target.value);e.target.value=n?n.toLocaleString('id-ID'):''}});
const tools=(ph)=>`<div class="tools"><input class="srch" id="srch" type="search" placeholder="${ph}" value="${esc(q)}"><div class="chips">${['Semua',...KAT].map(k=>`<button data-kat="${k}" aria-pressed="${kat===k}">${k}</button>`).join('')}</div></div>`;
const flt=l=>l.filter(p=>(kat==='Semua'||p.kat===kat)&&(!q||p.nama.toLowerCase().includes(q.toLowerCase())));
const tile=(p,c)=>{const inC=c.find(x=>x.id===p.id);return`<button class="it" data-add="${p.id}" ${p.stok<=0?'disabled':''}><span class="dot" style="--k:${KCOL[p.kat]}">${esc(p.nama[0])}</span><span class="st ${p.stok<=p.min?'low':''}">${p.stok<=0?'Habis':'stok '+nq(p.stok)}</span><b>${esc(p.nama)}</b><span class="pr num">${rp(p.jual)}<small style="font-weight:700">/${esc(p.satuan)}</small></span>${inC?`<span class="q">${nq(inC.qty)}</span>`:''}</button>`};

function render(){const ae=document.activeElement,fs=ae&&ae.id==='srch'?ae.selectionStart:-1;nav();const v=$('#view');
 if(tab==='kasir'){const l=flt(S.P);v.innerHTML=tools('Cari barang…')+`<div class="grid">${l.map(p=>tile(p,cart)).join('')||`<div class="empty">${S.P.length?'Barang tidak ditemukan.':own()?'Belum ada barang. Tambahkan dulu di tab Gudang.':'Belum ada barang. Minta owner menambahkannya di tab Gudang.'}</div>`}</div>`}
 else if(tab==='gudang'){const low=S.P.filter(p=>p.stok<=p.min),nil=S.P.reduce((a,p)=>a+kali(p.stok,p.beli||0),0),l=flt(S.P);
  v.innerHTML=`<div class="stats"><div><span>Jenis barang</span><b>${S.P.length}</b></div>${own()?`<div><span>Nilai stok (harga beli)</span><b class="num">${rp(nil)}</b></div>`:''}<div><span>Stok menipis / habis</span><b class="${low.length?'neg':''}">${low.length} barang</b></div></div>
  <div class="btns">${own()?'<button class="btn" id="gAdd">+ Barang baru</button>':''}<button class="btn ghost" id="gLog">Riwayat stok</button></div>
  ${tools('Cari barang di gudang…')}<div class="box">${l.map(p=>`<div class="li"><span class="dot" style="--k:${KCOL[p.kat]}">${esc(p.nama[0])}</span><div><b>${esc(p.nama)}</b><span class="mut">${esc(p.kat)}${own()?' · beli '+rp(p.beli):''} · jual ${rp(p.jual)} /${esc(p.satuan)}</span></div><span class="tag ${p.stok<=0?'tom':p.stok<=p.min?'kun':''} num">${p.stok<=0?'Habis':nq(p.stok)+' '+esc(p.satuan)}</span><button class="btn ghost sm" data-brg="${p.id}">Kelola</button></div>`).join('')||`<p class="mut">${S.P.length?'Barang tidak ditemukan.':'Belum ada barang di gudang.'}</p>`}</div>`}
 else if(!LAP)v.innerHTML='<div class="empty">Memuat laporan…</div>';
 else{const L=LAP,kini=L.tgl===L.kini,mx=Math.max(1,...L.tujuh.map(d=>d.omzet)),D=s=>new Date(s+'T00:00:00'),lt=kini?'hari ini':D(L.tgl).toLocaleDateString('id-ID',{day:'numeric',month:'short'}),n=L.transaksi.filter(t=>!t.batal).length;
  v.innerHTML=`<div class="tg"><label for="lTgl" class="mut">Tanggal</label><input id="lTgl" type="date" value="${L.tgl}" max="${L.kini}">${kini?'':'<button class="btn ghost sm" id="lKini">Hari ini</button>'}</div>
  <div class="stats"><div class="big"><span>Omzet ${lt}</span><b class="num">${rp(L.hari.omzet)}</b></div><div><span>Transaksi ${lt}</span><b>${L.hari.n}</b></div>${own()?`<div><span>Laba kotor ${lt}</span><b class="num ${L.hari.laba<0?'neg':'pos'}">${rp(L.hari.laba)}</b></div><div><span>Omzet ${D(L.tgl).toLocaleDateString('id-ID',{month:'long'})}</span><b class="num">${rp(L.bulan.omzet)}</b></div><div><span>Laba kotor ${D(L.tgl).toLocaleDateString('id-ID',{month:'long'})}</span><b class="num ${L.bulan.laba<0?'neg':'pos'}">${rp(L.bulan.laba)}</b></div>`:''}<div><span>Bon belum lunas</span><b class="num ${L.bon.length?'neg':''}">${rp(L.bon.reduce((a,t)=>a+t.total,0))}</b></div></div>
  <div class="box"><div class="h2" style="margin-top:0">Omzet 7 hari</div><div class="bars">${L.tujuh.map(d=>`<div class="bar"><span>${d.tgl===L.kini?'Kini':HARI[D(d.tgl).getDay()]}</span><span class="bt"><i style="width:${d.omzet/mx*100}%"></i></span><span class="num">${rp(d.omzet)}</span></div>`).join('')}</div></div>
  <div class="box"><div class="h2" style="margin-top:0">Barang terlaris <small>7 hari</small></div>${L.laris.map((x,i)=>`<div class="li"><b style="flex:none;width:22px">${i+1}</b><div><b>${esc(x.nama)}</b><span class="mut">${nq(x.qty)} ${esc(x.satuan)} terjual</span></div><b class="num">${rp(x.omzet)}</b></div>`).join('')||'<p class="mut">Belum ada penjualan.</p>'}</div>
  ${L.bon.length?`<div class="box"><div class="h2" style="margin-top:0">Bon belum lunas</div>${L.bon.map(t=>`<div class="li"><div><b>${esc(t.pelanggan)}</b><span class="mut">${new Date(t.ts).toLocaleDateString('id-ID',{day:'numeric',month:'short'})} · ${t.items.length} barang</span></div><b class="num">${rp(t.total)}</b><button class="btn sm" data-lunas="${t.id}">Lunas</button></div>`).join('')}</div>`:''}
  <div class="h2">Transaksi ${lt} <small>${n} transaksi</small></div><div class="box">${L.transaksi.map(t=>`<div class="li ${t.batal?'batal':''}"><div><b class="num">${rp(t.total)}</b><span class="mut">${jam(t.ts)} · ${esc(t.kasir)} · ${t.items.map(i=>esc(i.nama)).join(', ')}</span></div><span class="tag ${t.batal||(t.bayar==='Bon'&&!t.lunas)?'tom':''}">${t.batal?'Dibatalkan':esc(t.bayar)}</span><button class="btn ghost sm" data-tx="${t.id}">Struk</button></div>`).join('')||'<p class="mut">Belum ada transaksi.</p>'}</div>`;
  $('#lTgl').onchange=e=>{lapTgl=e.target.value===L.kini?'':e.target.value;e.target.blur();segar()};const k=$('#lKini');if(k)k.onclick=()=>{lapTgl='';segar()}}
 const s=$('#srch');if(s){s.oninput=()=>{q=s.value;render()};if(fs>=0){s.focus();s.setSelectionRange(fs,fs)}}}

/* ---------- kasir ---------- */
$('#view').addEventListener('click',e=>{const k=e.target.closest('[data-kat]');if(k){kat=k.dataset.kat;return render()}
 const a=e.target.closest('[data-add]');if(a){const p=P(a.dataset.add),c=cart,x=c.find(i=>i.id===p.id);if(x){if(Math.round((x.qty+1)*100)/100>p.stok)return toast('Stok '+p.nama+' tinggal '+nq(p.stok)+' '+p.satuan);x.qty=Math.round((x.qty+1)*100)/100}else c.push({id:p.id,qty:Math.min(1,p.stok)});return render()}
 const b=e.target.closest('[data-brg]');if(b)return kelola(b.dataset.brg);
 const t=e.target.closest('[data-tx]');if(t)return struk(LAP.transaksi.find(y=>y.id===t.dataset.tx));
 const l=e.target.closest('[data-lunas]');if(l){const x=LAP.bon.find(y=>y.id===l.dataset.lunas);return ask('Tandai bon '+x.pelanggan+' '+rp(x.total)+' lunas?',()=>run(()=>rpc('lunas_bon',{p_id:x.id}),'Bon ditandai lunas'),null,'Pastikan uangnya sudah diterima.')}
 if(e.target.id==='gAdd')return formBrg();if(e.target.id==='gLog')return riwayat()});
$('#btnCart').onclick=()=>keranjang();
function baris(c,list){return list.map(x=>{const p=P(x.id);if(!p)return'';return`<div class="ci"><div><b>${esc(p.nama)}</b><div class="mut num">${rp(p.jual)}/${esc(p.satuan)}</div></div><b class="num" style="text-align:right">${rp(kali(x.qty,p.jual))}</b><div class="stp"><button data-m="${p.id}" aria-label="Kurangi">−</button><input data-q="${p.id}" inputmode="decimal" value="${nq(x.qty)}" aria-label="Jumlah ${esc(p.nama)}"><button data-p="${p.id}" aria-label="Tambah">+</button><span class="mut">${esc(p.satuan)}</span></div><button class="x" data-rm="${p.id}" aria-label="Hapus dari keranjang" style="justify-self:end">×</button></div>`}).join('')}
function ubah(c,e,redraw){const m=e.target.closest('[data-m]'),p=e.target.closest('[data-p]'),r=e.target.closest('[data-rm]');const id=(m||p||r)?.dataset.m||(p?.dataset.p)||(r?.dataset.rm);if(!id)return false;const x=c.find(i=>i.id===id),b=P(id),s=step(b.satuan);
 if(r||(m&&x.qty-s<=0))c.splice(c.indexOf(x),1);else if(m)x.qty=Math.round((x.qty-s)*100)/100;else{if(x.qty+s>b.stok){toast('Stok tinggal '+nq(b.stok)+' '+b.satuan);return true}x.qty=Math.round((x.qty+s)*100)/100}
 if(!c.length){close();render()}else redraw();return true}
function ketik(c,e,redraw){if(!e.target.matches('[data-q]'))return;const x=c.find(i=>i.id===e.target.dataset.q),b=P(x.id);let v=dec(e.target.value);if(v>b.stok){v=b.stok;toast('Stok tinggal '+nq(b.stok)+' '+b.satuan)}if(v<=0)c.splice(c.indexOf(x),1);else x.qty=v;if(!c.length){close();render()}else redraw()}
function keranjang(){let diskon=0,terima=0,nama='',txId=crypto.randomUUID();
 const draw=()=>{if(!cart.length){close();return render()}const sub=ctot();diskon=Math.min(diskon,sub);const tot=Math.max(0,sub-diskon);open(head('Keranjang')+baris(cart,cart)+`
 <div style="margin-top:10px">${rpIn('kDis','Diskon (Rp)',diskon)}</div>
 <div class="tot"><span>Subtotal</span><span class="num">${rp(sub)}</span></div>${diskon?`<div class="tot"><span>Diskon</span><span class="num">−${rp(diskon)}</span></div>`:''}<div class="tot g"><span>Total</span><span class="num" id="kTot">${rp(tot)}</span></div>
 <div class="pay" role="group" aria-label="Cara bayar">${['Tunai','QRIS','Transfer','Bon'].map(b=>`<button data-bayar="${b}" aria-pressed="${bayar===b}">${b}</button>`).join('')}</div>
 ${bayar==='Tunai'?rpIn('kTerima','Uang diterima (Rp)',terima)+`<div class="quick">${[['Uang pas',tot],...[20000,50000,100000].filter(n=>n>tot).map(n=>[rp(n),n])].map(([l,n])=>`<button data-uang="${n}">${l}</button>`).join('')}</div><div class="tot"><span>Kembalian</span><b class="num ${terima&&terima<tot?'neg':''}" id="kKemb">${terima?(terima<tot?'Kurang '+rp(tot-terima):rp(terima-tot)):'–'}</b></div>`:bayar==='Bon'?`<div class="fld"><label for="kNama">Nama pelanggan (wajib untuk bon)</label><input id="kNama" value="${esc(nama)}" placeholder="Mis. Bu Rina"></div>`:`<p class="mut">Pastikan pembayaran ${bayar} sudah masuk sebelum menekan Selesai.</p>`}
 <div class="btns" style="margin-top:12px"><button class="btn ghost" id="kKosong">Kosongkan</button><button class="btn gold" id="kBayar">Selesai & simpan</button></div>`);
  $('#kDis').onchange=()=>{diskon=Math.min(num($('#kDis').value),sub);draw()};
  const kt=$('#kTerima');if(kt)kt.oninput=()=>{terima=num(kt.value);$('#kKemb').textContent=terima?(terima<tot?'Kurang '+rp(tot-terima):rp(terima-tot)):'–';$('#kKemb').className='num '+(terima&&terima<tot?'neg':'')};
  const kn=$('#kNama');if(kn)kn.oninput=()=>nama=kn.value;
  $('#kKosong').onclick=()=>ask('Kosongkan keranjang?',()=>{cart=[];render()},draw);
  $('#kBayar').onclick=()=>{if(bayar==='Tunai'&&terima<tot)return toast('Uang diterima kurang dari total');if(bayar==='Bon'&&!nama.trim())return toast('Isi nama pelanggan untuk bon');
   bayarkan()}};
 /* txId tetap sama saat diulang, jadi kalau sinyal putus lalu ditekan lagi transaksi tidak tercatat dua kali */
 async function bayarkan(){let hasil;const tot=ctot()-diskon,ok=await run(async()=>{hasil=await rpc('jual',{p_id:txId,p_items:cart.map(c=>({id:c.id,qty:c.qty})),p_diskon:diskon,p_bayar:bayar,p_terima:bayar==='Tunai'?terima:tot,p_pelanggan:nama.trim(),p_total:tot});cart=[];bayar='Tunai'});
  if(ok)struk(hasil,1);else setTimeout(()=>{if(!sheet.hidden&&$('#kBayar'))draw()},700)}
 panel.onclick=e=>{const b=e.target.closest('[data-bayar]');if(b){bayar=b.dataset.bayar;return draw()}const u=e.target.closest('[data-uang]');if(u){terima=+u.dataset.uang;return draw()}ubah(cart,e,draw)};
 panel.onchange=e=>ketik(cart,e,draw);draw()}
function teksStruk(t){const g='--------------------------------';return[S.nama,S.alamat,new Date(t.ts).toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short'}),t.kasir?'Kasir: '+t.kasir:'',t.batal?'*** DIBATALKAN ***':'',g,...t.items.map(i=>i.nama+'\n  '+nq(i.qty)+' '+i.satuan+' x '+rp(i.harga)+' = '+rp(kali(i.qty,i.harga))),g,t.diskon?'Diskon: -'+rp(t.diskon):'','TOTAL: '+rp(t.total),'Bayar: '+t.bayar+(t.bayar==='Tunai'?' '+rp(t.terima):'')+(t.bayar==='Bon'?' ('+(t.lunas?'lunas':'belum lunas')+') a.n. '+t.pelanggan:''),t.bayar==='Tunai'?'Kembali: '+rp(t.kembali):'',g,'Terima kasih'].filter(Boolean).join('\n')}
function struk(t,baru){if(!t)return;const tx=teksStruk(t);panel.onclick=null;panel.onchange=null;open(head(baru?'Transaksi tersimpan':'Struk')+`<div class="struk">${esc(tx)}</div><div class="btns" style="margin-top:12px"><button class="btn ghost" id="sCp">Salin struk</button>${baru?'<button class="btn" data-close>Transaksi baru</button>':own()&&!t.batal?`<button class="btn ghost" id="sBatal" style="color:var(--tom)">Batalkan transaksi</button>`:''}</div>`);
 $('#sCp').onclick=()=>navigator.clipboard.writeText(tx).then(()=>toast('Struk tersalin, tinggal tempel di WhatsApp'),()=>toast('Gagal menyalin'));
 const b=$('#sBatal');if(b)b.onclick=()=>ask('Batalkan transaksi '+rp(t.total)+'? Stok dikembalikan.',()=>run(()=>rpc('batal_transaksi',{p_id:t.id}),'Transaksi dibatalkan, stok kembali'),()=>struk(t))}

/* ---------- gudang ---------- */
function formBrg(id){const p=id?P(id):null;panel.onclick=null;panel.onchange=null;open(head(p?'Ubah barang':'Barang baru')+`<form id="fB"><div class="fld"><label for="bNm">Nama barang</label><input id="bNm" required value="${esc(p?.nama||'')}"></div>
 <div class="r2"><div class="fld"><label for="bKat">Kategori</label><select id="bKat">${KAT.map(k=>`<option ${p?.kat===k?'selected':''}>${k}</option>`).join('')}</select></div><div class="fld"><label for="bSat">Satuan</label><select id="bSat">${SAT.map(k=>`<option ${p?.satuan===k?'selected':''}>${k}</option>`).join('')}</select></div></div>
 <div class="r2">${rpIn('bBeli','Harga beli (Rp)',p?.beli)}${rpIn('bJual','Harga jual (Rp)',p?.jual)}</div>
 <div class="r2">${p?'':`<div class="fld"><label for="bStok">Stok awal</label><input id="bStok" inputmode="decimal" placeholder="0"></div>`}<div class="fld"><label for="bMin">Batas stok menipis</label><input id="bMin" inputmode="decimal" value="${p?nq(p.min):''}" placeholder="0"></div></div>
 <label class="chk"><input type="checkbox" id="bKt" ${!p||p.katalog?'checked':''}>Tampilkan di katalog pembeli</label>
 <div class="btns" style="margin-top:10px"><button type="button" class="btn ghost" data-close>Batal</button><button class="btn">Simpan</button></div></form>`);
 $('#fB').onsubmit=async e=>{e.preventDefault();const d={nama:$('#bNm').value.trim(),kat:$('#bKat').value,satuan:$('#bSat').value,beli:num($('#bBeli').value),jual:num($('#bJual').value),min:dec($('#bMin').value),katalog:$('#bKt').checked};if(!d.nama)return;if(d.jual<d.beli&&!e.target.dataset.ok){e.target.dataset.ok=1;return toast('Harga jual di bawah harga beli. Tekan Simpan lagi kalau memang benar.')}
  if(await run(()=>rpc('simpan_barang',{p_id:p?p.id:null,p_nama:d.nama,p_kat:d.kat,p_satuan:d.satuan,p_beli:d.beli,p_jual:d.jual,p_min:d.min,p_katalog:d.katalog,p_stok:p?0:dec($('#bStok').value)}),'Barang tersimpan'))close()}}
function kelola(id){const p=P(id);if(!p)return close();panel.onclick=null;panel.onchange=null;open(head(esc(p.nama))+`<p class="mut" style="margin:-6px 0 12px">${esc(p.kat)} · stok sekarang <b class="num" style="color:var(--ink)">${nq(p.stok)} ${esc(p.satuan)}</b>${own()?' · beli '+rp(p.beli):''} · jual ${rp(p.jual)}</p>
 <form class="box" id="fIn"><b>Barang masuk</b><div class="r2" style="margin-top:8px"><div class="fld"><label for="iQty">Jumlah (${esc(p.satuan)})</label><input id="iQty" inputmode="decimal" required placeholder="0"></div>${own()?rpIn('iBeli','Harga beli baru (opsional)',''):''}</div><div class="fld"><label for="iSup">Pemasok / catatan</label><input id="iSup" placeholder="Mis. Pasar induk"></div><button class="btn" style="width:100%">Tambah stok</button></form>
 <form class="box" id="fOp"><b>Stok opname / penyesuaian</b><p class="mut">Isi jumlah fisik hasil hitung. Selisih dicatat otomatis.</p><div class="r2" style="margin-top:8px"><div class="fld"><label for="oQty">Stok fisik (${esc(p.satuan)})</label><input id="oQty" inputmode="decimal" required value="${nq(p.stok)}"></div><div class="fld"><label for="oAl">Alasan selisih</label><select id="oAl"><option>Busuk / rusak</option><option>Hilang</option><option>Salah input</option><option>Dipakai sendiri</option><option>Lainnya</option></select></div></div><p class="mut" id="oSel">Selisih: 0</p><button class="btn ghost" style="width:100%">Simpan hasil hitung</button></form>
 ${own()?'<div class="btns"><button class="btn ghost" id="kEd">Ubah data barang</button><button class="btn ghost" id="kDel" style="color:var(--tom)">Hapus barang</button></div>':'<p class="mut">Harga dan data barang diubah oleh owner.</p>'}`);
 $('#fIn').onsubmit=async e=>{e.preventDefault();const n=dec($('#iQty').value);if(!n)return toast('Isi jumlah barang masuk');const b=own()?num($('#iBeli').value):0;if(await run(()=>rpc('barang_masuk',{p_id:id,p_qty:n,p_beli:b||null,p_ket:$('#iSup').value.trim()}),'Stok '+p.nama+' bertambah '+nq(n)+' '+p.satuan))kelola(id)};
 $('#oQty').oninput=()=>{const d=Math.round((dec($('#oQty').value)-p.stok)*100)/100;$('#oSel').innerHTML='Selisih: <b class="'+(d<0?'neg':d>0?'pos':'')+'">'+(d>0?'+':'')+nq(d)+' '+esc(p.satuan)+'</b>'+(d<0&&own()?' · rugi '+rp(kali(-d,p.beli)):'')};
 $('#fOp').onsubmit=async e=>{e.preventDefault();const f=dec($('#oQty').value),d=Math.round((f-p.stok)*100)/100;if(!d)return toast('Stok fisik sama dengan catatan');if(await run(()=>rpc('opname',{p_id:id,p_fisik:f,p_alasan:$('#oAl').value}),'Hasil hitung tersimpan'))kelola(id)};
 if(!own())return;$('#kEd').onclick=()=>formBrg(id);$('#kDel').onclick=()=>ask('Hapus barang '+p.nama+'?',()=>run(()=>rpc('hapus_barang',{p_id:id}),'Barang dihapus'),()=>kelola(id),'Barang hilang dari kasir, gudang, dan katalog. Riwayat penjualannya tetap ada di laporan.')}
async function riwayat(){let L;try{L=await rpc('riwayat_stok')}catch(e){return toast(pesanErr(e))}panel.onclick=null;panel.onchange=null;open(head('Riwayat stok')+`<div class="box">${L.map(l=>`<div class="li"><div><b>${esc(l.nama)}</b><span class="mut">${new Date(l.ts).toLocaleString('id-ID',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})} · ${esc(l.jenis)}${l.ket?' · '+esc(l.ket):''}${l.oleh?' · oleh '+esc(l.oleh):''}</span></div><b class="num ${l.qty<0?'neg':'pos'}">${l.qty>0?'+':''}${nq(l.qty)} ${esc(l.satuan)}</b></div>`).join('')||'<p class="mut">Belum ada pergerakan stok. Barang masuk, penjualan, dan hasil stok opname akan tercatat di sini.</p>'}</div>`)}

/* ---------- pengaturan ---------- */
const salin=(t,ok)=>navigator.clipboard.writeText(t).then(()=>toast(ok),()=>toast('Gagal menyalin'));
$('#btnSet').onclick=async()=>{if(!ME)return;panel.onclick=null;panel.onchange=null;const o=own(),kl=new URL('katalog.html',location.href);kl.search='';kl.hash='';
 open(head('Pengaturan')+`<p class="box">Masuk sebagai <b>${esc(ME.nama)}</b> · ${o?'Owner':'Kasir'}</p>
 ${o?`<form id="fS"><div class="fld"><label for="sNm">Nama toko</label><input id="sNm" value="${esc(S.nama)}"></div><div class="fld"><label for="sWa">No. WhatsApp toko (tujuan pesanan dari katalog)</label><input id="sWa" type="tel" value="${esc(S.wa)}" placeholder="08…"></div><div class="fld"><label for="sAl">Alamat (tampil di struk dan katalog)</label><input id="sAl" value="${esc(S.alamat)}"></div><button class="btn" style="width:100%">Simpan</button></form>`:''}
 <div class="dsec">Katalog pembeli</div><p class="mut" style="margin-bottom:8px">Bisa dibuka siapa saja tanpa login. Pembeli hanya melihat nama barang, harga jual, dan status tersedia, terbatas, atau habis.</p><div class="box kl"><a href="${esc(kl.href)}" target="_blank" rel="noopener">${esc(kl.href)}</a><button class="btn ghost sm" id="sCpL">Salin link</button></div>
 ${o?`<div class="dsec">Kode toko</div><p class="mut" style="margin-bottom:8px">Berikan ke kasir. Mereka daftar akun sendiri, lalu memasukkan kode ini.</p><div class="box kl"><b id="sKode" style="font-size:22px;letter-spacing:.1em">••••••••</b><button class="btn ghost sm" id="sCpK">Salin</button><button class="btn ghost sm" id="sNewK">Ganti kode</button></div>`:''}
 <div class="dsec">Anggota</div><div class="box" id="sAng"><p class="mut">Memuat…</p></div>
 <div class="dsec">Ganti kata sandi</div><form id="fPw" class="box"><div class="fld"><label for="pw1">Kata sandi baru (minimal 6 karakter)</label><input id="pw1" type="password" minlength="6" required autocomplete="new-password"></div><div class="fld"><label for="pw2">Ulangi kata sandi baru</label><input id="pw2" type="password" minlength="6" required autocomplete="new-password"></div><button class="btn ghost" style="width:100%">Ganti kata sandi</button></form>
 <button class="btn ghost" id="sOut" style="width:100%">Keluar dari akun</button>`);
 $('#sCpL').onclick=()=>salin(kl.href,'Link katalog tersalin');
 $('#sOut').onclick=async()=>{await SB.auth.signOut({scope:'local'});close()};
 $('#fPw').onsubmit=async e=>{e.preventDefault();const f=e.target;if($('#pw1').value!==$('#pw2').value)return toast('Kata sandi baru dan ulangannya tidak sama');const r=await SB.auth.updateUser({password:$('#pw1').value});if(r.error)toast(/different/i.test(r.error.message)?'Kata sandi baru harus berbeda dari yang lama':pesanErr(r.error));else{f.reset();toast('Kata sandi berhasil diganti')}};
 const ang=async()=>{let l=[];try{l=await rpc('daftar_anggota')}catch(e){}const el=$('#sAng');if(!el)return;el.innerHTML=l.map(a=>`<div class="li"><div><b>${esc(a.nama)}</b><span class="mut">${a.peran==='owner'?'Owner':'Kasir'}</span></div>${o&&a.id!==ME.id?`<button class="x" data-rma="${a.id}" aria-label="Keluarkan ${esc(a.nama)}">×</button>`:''}</div>`).join('');
  el.querySelectorAll('[data-rma]').forEach(b=>b.onclick=()=>ask('Keluarkan '+l.find(a=>a.id===b.dataset.rma).nama+'?',()=>run(()=>rpc('keluarkan',{p_user:b.dataset.rma}),'Anggota dikeluarkan'),()=>$('#btnSet').click(),'Dia tidak bisa membuka data toko lagi. Ganti kode toko juga supaya tidak bisa bergabung ulang.'))};ang();
 if(!o)return;
 $('#fS').onsubmit=async e=>{e.preventDefault();if(await run(()=>rpc('simpan_toko',{p_nama:$('#sNm').value,p_wa:$('#sWa').value,p_alamat:$('#sAl').value}),'Pengaturan tersimpan'))close()};
 $('#sCpK').onclick=()=>salin($('#sKode').textContent,'Kode tersalin');
 $('#sNewK').onclick=async()=>{try{$('#sKode').textContent=await rpc('ganti_kode');toast('Kode diganti. Kode lama tidak berlaku lagi.')}catch(e){toast(pesanErr(e))}};
 try{const k=await rpc('lihat_kode');if($('#sKode'))$('#sKode').textContent=k}catch(e){}};

/* ---------- masuk / daftar / kode toko ---------- */
const auth=$('#auth'),abox=$('#abox');let nmBaru='';
const authErr=m=>/invalid login/i.test(m)?'Email atau kata sandi salah.':/already registered/i.test(m)?'Email ini sudah terdaftar. Silakan masuk.':/rate limit|too many|seconds/i.test(m)?'Terlalu sering mencoba. Tunggu sebentar lalu ulangi.':/invalid.*email|email.*invalid/i.test(m)?'Alamat email tidak benar.':pesanErr(m);
function showAuth(mode,msg){ME=null;auth.hidden=false;const err=msg?`<p class="aerr" role="alert">${esc(msg)}</p>`:'';
 if(mode==='kode'){abox.innerHTML=`<h2>Kode toko</h2><p class="mut">Masukkan kode dari pemilik toko untuk bergabung.</p>${err}<form id="fKode"><div class="fld"><label for="kNm">Nama kamu</label><input id="kNm" required maxlength="60" value="${esc(nmBaru)}"></div><div class="fld"><label for="kKd">Kode toko</label><input id="kKd" required autocapitalize="characters" autocomplete="off" style="letter-spacing:.12em;text-transform:uppercase"></div><button class="btn" style="width:100%">Gabung</button></form><p style="text-align:center;margin-top:12px"><button class="lnk" id="aOut">Ganti akun</button></p>`;
  $('#fKode').onsubmit=async e=>{e.preventDefault();const b=e.target.querySelector('button');b.disabled=true;nmBaru=$('#kNm').value;try{await rpc('gabung',{p_kode:$('#kKd').value,p_nama:nmBaru});boot()}catch(x){showAuth('kode',pesanErr(x))}};
  $('#aOut').onclick=()=>SB.auth.signOut({scope:'local'});return}
 const reg=mode==='daftar';
 abox.innerHTML=`<h2>${reg?'Daftar akun':'Masuk'}</h2><p class="mut">Kasir &amp; Gudang Istana Sayur</p>${err}<form id="fAuth">${reg?`<div class="fld"><label for="aNm">Nama</label><input id="aNm" required maxlength="60" autocomplete="name" value="${esc(nmBaru)}"></div>`:''}<div class="fld"><label for="aEm">Email</label><input id="aEm" type="email" required autocomplete="email"></div><div class="fld"><label for="aPw">Kata sandi${reg?' (minimal 6 karakter)':''}</label><input id="aPw" type="password" required minlength="6" autocomplete="${reg?'new-password':'current-password'}"></div><button class="btn" style="width:100%">${reg?'Daftar':'Masuk'}</button></form><p style="text-align:center;margin-top:12px"><button class="lnk" id="aSw">${reg?'Sudah punya akun? Masuk':'Belum punya akun? Daftar'}</button></p>`;
 $('#aSw').onclick=()=>showAuth(reg?'login':'daftar');
 $('#fAuth').onsubmit=async e=>{e.preventDefault();e.target.querySelector('button').disabled=true;const email=$('#aEm').value.trim(),password=$('#aPw').value;if(reg)nmBaru=$('#aNm').value.trim();
  const r=reg?await SB.auth.signUp({email,password,options:{data:{nama:nmBaru}}}):await SB.auth.signInWithPassword({email,password});
  if(r.error){showAuth(mode,authErr(r.error.message));$('#aEm').value=email;return}
  if(!r.data.session)return showAuth('login','Akun dibuat. Buka email kamu untuk verifikasi, lalu masuk di sini.');boot()}}
async function boot(){try{const{data:{session}}=await SB.auth.getSession();if(!session)return showAuth('login');
 nmBaru=nmBaru||session.user.user_metadata?.nama||'';const r=await rpc('status_ku');if(!r)return showAuth('kode');
 ME={id:session.user.id,...r};await reload();auth.hidden=true;listen()}
 catch(e){abox.innerHTML=`<h2>Tidak bisa terhubung</h2><p class="mut" style="margin-bottom:14px">${esc(pesanErr(e))}</p><button class="btn" id="aRe" style="width:100%">Coba lagi</button>`;auth.hidden=false;$('#aRe').onclick=boot}}
SB.auth.onAuthStateChange(ev=>{if(ev==='SIGNED_OUT'){ME=null;LAP=null;cart=[];S={nama:S.nama,wa:'',alamat:'',P:[]};close();if(rt){SB.removeChannel(rt);rt=null}render();showAuth('login')}});
if(!TABS.some(x=>x[0]===tab))tab='kasir';
render();boot();
}
