const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const COLORS = ['#E2001A','#FF7A00','#FFE500','#00A651','#00AEEF','#0072CE','#7A3FC2','#EC008C'];
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

/* strisce di colore */
const STRIP = ['#E2001A','#FF4F00','#FF7A00','#FFB000','#FFE500','#B5D334','#00A651','#00A99D','#00AEEF','#0072CE','#2E3192','#7A3FC2','#B03AA6','#EC008C','#F4A7C6','#8C5A3C','#141414'];
$$('.strip').forEach(s => s.innerHTML = STRIP.map((c, i) => `<i style="--c:${c};--i:${i}"></i>`).join(''));

/* header */
const bar = $('#top-bar'), burger = $('#burger');
let lastY = 0;
function header(){
  const y = scrollY;
  bar.classList.toggle('solid', y > 30);
  bar.classList.toggle('hide', y > lastY && y > 500 && !bar.classList.contains('open'));
  lastY = y;
}
burger.addEventListener('click', () => {
  const o = bar.classList.toggle('open');
  burger.setAttribute('aria-expanded', o);
  burger.textContent = o ? 'Chiudi' : 'Menu';
});

/* titolo home: lettere */
const h1 = $('#h1');
if (h1){
  let n = 0;
  h1.querySelectorAll('[data-split]').forEach(row => {
    row.innerHTML = row.textContent.split(' ').map(w => `<span class="wd">${[...w].map(ch => `<span class="l" style="--i:${n++}">${ch}</span>`).join('')}</span>`).join(' ');
  });
  requestAnimationFrame(() => h1.classList.add('go'));
  setTimeout(() => h1.classList.add('done'), 900 + n*40);
  h1.querySelectorAll('.l').forEach(l => l.addEventListener('mouseenter', () => {
    if (h1.classList.contains('done')) l.style.color = COLORS[Math.floor(Math.random()*COLORS.length)];
  }));
}

/* titolo pagine interne: parole */
$$('.page-head h1').forEach(t => {
  t.innerHTML = t.textContent.trim().split(' ').map((w, i) => `<span class="w" style="--i:${i}">${w}</span>`).join(' ');
});

/* tratto di pennarello nell'hero */
const canvas = $('#draw');
if (canvas && !reduce){
  const ctx = canvas.getContext('2d'), hero = canvas.parentElement, dpr = Math.min(devicePixelRatio || 1, 2);
  let segs = [], last = null, k = 0;
  const size = () => { canvas.width = hero.clientWidth*dpr; canvas.height = hero.clientHeight*dpr; };
  size(); addEventListener('resize', size);
  hero.addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect(), p = {x:(e.clientX-r.left)*dpr, y:(e.clientY-r.top)*dpr, t:performance.now(), c:COLORS[Math.floor(k)%COLORS.length]};
    if (last && Math.hypot(p.x-last.x, p.y-last.y) < 4*dpr) return;
    if (last && p.t - last.t < 120) segs.push([last, p]);
    last = p; k += .06;
  });
  hero.addEventListener('pointerleave', () => last = null);
  const LIFE = 1400;
  (function frame(){
    const now = performance.now();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    segs = segs.filter(s => now - s[1].t < LIFE);
    ctx.lineCap = 'round';
    for (const [a, b] of segs){
      const f = 1 - (now - b.t)/LIFE;
      ctx.globalAlpha = Math.min(1, f*1.5)*.85;
      ctx.strokeStyle = b.c; ctx.lineWidth = (5 + 9*f)*dpr;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    requestAnimationFrame(frame);
  })();
}

/* comparsa + contatori */
function count(el){
  if (reduce) return;
  const to = +el.dataset.count, from = +(el.dataset.from || 0), t0 = performance.now(), dur = 1500;
  const fmt = v => to >= 10000 ? v.toLocaleString('it-IT') : String(v);
  (function step(t){
    const p = Math.min(1, (t - t0)/dur), e = 1 - Math.pow(1 - p, 3);
    el.textContent = fmt(Math.round(from + (to - from)*e));
    if (p < 1) requestAnimationFrame(step);
  })(t0);
}
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in');
  e.target.querySelectorAll('[data-count]').forEach(count);
  io.unobserve(e.target);
}), {threshold:.12});
function observe(root = document){ root.querySelectorAll('[data-reveal]:not(.in)').forEach(el => io.observe(el)); }

/* prodotti */
const P = [
  ['colorito-metal','Colorito Metal','fibracolor','new','Pennarelli metallizzati con punta fine per decorazioni precise e brillanti. Ideale per effetti lucidi su carta scura e chiara.','#9a9aa8'],
  ['colorito','Colorito','fibracolor','top','Pennarelli punta fine, inchiostro superlavabile, ideali per la scuola, il tempo libero e i progetti artistici.','#7AC943'],
  ['flasher-7100','7100 Flasher','hitext','top','Evidenziatore con punta scalpello e colori ultra brillanti. Inchiostro a base d’acqua, resistente e perfetto per scuola e ufficio.','#FFE500','logo-flasher-7100'],
  ['72-colori','72 Pennarelli','fibracolor','regalo','Set di 72 pennarelli assortiti: 48 punta fine e 24 punta grossa, perfetto per dettagli e tratti ampi. Inchiostro superlavabile.','#EC008C','logo-72-pennarelli'],
  ['colorito-maxi','Colorito Maxi','fibracolor','top','Pennarelli punta grossa perfetti per colorare grandi superfici con tratti decisi. Inchiostro superlavabile, ideali per scuola e tempo libero.','#00A651'],
  ['colorito-maxi-pastel','Colorito Maxi Pastel','fibracolor','new','Pennarelli punta grossa in tenui colori pastello, inchiostro superlavabile. Perfetti per scuola e il tempo libero.','#8FD3E8'],
  ['colorito-maxi-glitter','Colorito Maxi Glitter','fibracolor','new','Pennarelli con punta grossa e inchiostro glitterato per aggiungere un tocco scintillante ai tuoi disegni.','#7A3FC2'],
  ['colormaxi','Colormaxi','fibracolor','top','Pennarelli con punta conica a grande capacità di inchiostro. Inchiostro superlavabile. Perfetti per ogni esigenza creativa.','#FF7A00'],
  ['100-colori','100 Colori','fibracolor','top','Pennarelli con punta conica, doppio tratto di scrittura. Inchiostro superlavabile in 100 colori diversi.','#00A651','logo-100-colori-diversi'],
  ['megacolor','Megacolor','fibracolor','top','Pennarelli con maxi punta conica, doppio tratto di scrittura. Inchiostro superlavabile. Perfetti per attività creative e scolastiche.','#E2001A'],
  ['50-colori','50 Colori Diversi','fibracolor','regalo','Set 50 pennarelli bipunta in 50 colori diversi in una confezione compatta salvaspazio. Inchiostro superlavabile.','#0072CE','logo-50-colorti-diversi'],
  ['mati-super','Matì Super','fibracolor','top','Matite colorate con mina media e fusto esagonale. Colori vivaci ideali per la scuola e il tempo libero.','#FFB000'],
  ['7200-note-it-pastel-fluo','7200 Note-it Pastel+Fluo','hitext','new','Evidenziatori pastello e fluo con punta scalpello, ideali per sottolineature nitide e versatili.','#00AEEF'],
  ['7000-fluoclip','7000 Fluoclip','hitext','top','Evidenziatore con punta a scalpello e inchiostro brillante in colori fluo. Ideale per scuola, studio e lavoro.','#B5D334'],
  ['noir-metal','067 Noir Metal','hitext','','Matita triangolare con finitura e mina metallizzata, scrittura fluida e precisa. Ideale per scuola, ufficio e creatività.','#141414'],
  ['noir-fluo','066 Noir Fluo','hitext','','Matita triangolare con mina colori fluo. Perfetta per chi cerca comfort e stile nel lavoro quotidiano.','#FFE500'],
  ['660','660','hitext','top','Penna a sfera con punta media e corpo trasparente. Disponibile in diversi colori, perfetta per scuola, ufficio e uso quotidiano.','#0072CE'],
  ['901-grip','901 Grip','hitext','top','Penna a scatto con punta media e impugnatura antiscivolo. Disponibile in diversi colori, perfetta per scuola, ufficio e uso quotidiano.','#E2001A','logo-grip-901'],
];
const TAG = {top:'Top', new:'New', regalo:'Idea regalo'};
$$('.products').forEach(grid => {
  const only = grid.dataset.brand, tagOnly = grid.dataset.tag, limit = +(grid.dataset.limit || 99);
  const list = P.filter(p => (!only || p[2] === only) && (!tagOnly || p[3] === tagOnly)).slice(0, limit);
  grid.innerHTML = list.map(([img, name, brand, tag, desc, c, logo]) => `
    <a class="card" href="#" data-brand="${brand}" data-tag="${tag}" style="--c:${c}">
      <div class="ph">${tag ? `<span class="tag ${tag}">${TAG[tag]}</span>` : ''}<img src="assets/${img}-00.jpg" alt="${name}" loading="lazy"></div>
      <div class="body">
        <div class="meta"><img class="plogo" src="assets/${logo || 'logo-' + img}.png" alt="${name}" loading="lazy"><span class="brandname">${brand === 'hitext' ? 'Hi-Text' : 'Fibracolor'}</span></div>
        <p>${desc}</p>
      </div>
    </a>`).join('');
  grid.addEventListener('click', e => { if (e.target.closest('.card')) e.preventDefault(); });
});

/* categorie */
const ctabs = $$('.ctabs button');
ctabs.forEach(t => t.addEventListener('click', () => ctabs.forEach(o => {
  o.setAttribute('aria-selected', o === t);
  document.getElementById(o.getAttribute('aria-controls')).hidden = o !== t;
})));

/* lingua a tendina */
const lang = $('#lang'), langBtn = lang.querySelector('button');
const setLang = o => { lang.classList.toggle('open', o); langBtn.setAttribute('aria-expanded', o); };
langBtn.addEventListener('click', () => setLang(!lang.classList.contains('open')));
document.addEventListener('click', e => { if (!lang.contains(e.target)) setLang(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') setLang(false); });
addEventListener('scroll', () => setLang(false), {passive:true});
function toast(txt){ const t = $('#toast'); t.textContent = txt; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 3000); }
lang.querySelectorAll('a').forEach(a => a.addEventListener('click', e => {
  e.preventDefault(); setLang(false);
  if (!a.classList.contains('on')) toast('Traduzioni non attive in questa anteprima');
}));

/* inchiostri */
const EN = 'Conforme agli standard di sicurezza europei EN71 e internazionali ASTM.';
const INKS = [
  ['SW','Superlavabile','#E2001A','Inchiostro <b>Superlavabile</b>, facilmente removibile dalla pelle con <b>acqua e sapone</b> e dalla maggior parte dei tessuti con un lavaggio a <b>40°C</b>. Disponibile in <b>100 colori brillanti</b>, <b>8 fluorescenti</b> e <b>6 pastello</b>, garantisce massima versatilità per ogni attività creativa.','Sicuro e conforme agli standard europei EN71 e internazionali ASTM.'],
  ['SP','Superlavabile Plus','#0072CE','Inchiostro <b>Superlavabile Plus</b>, facilmente removibile dalla pelle con <b>acqua tiepida</b> e dalla maggior parte dei tessuti con un lavaggio a <b>40°C</b>. Disponibile in <b>10 colori brillanti</b>, assicura un’esperienza creativa sicura e versatile.','Conforme agli standard europei EN71 e internazionali ASTM.'],
  ['CC','Cancellino','#cfcdc6','Inchiostro <b>Cancellino</b>, <b>incolore</b>, progettato per cancellare l’inchiostro <b>blu delle penne stilografiche</b> e tutti gli <b>inchiostri magici e cancellabili</b>. Garantisce una correzione precisa e immediata.',EN,'#a9a79f'],
  ['MA','Magico','#7A3FC2','Inchiostro <b>Magico</b>, dall’<b>effetto sorprendente</b>: quando sovrascritto con l’apposita <b>penna reagente</b>, cambia colore, creando effetti unici e creativi. Disponibile in <b>9 colori base</b>, è perfetto per attività artistiche e scolastiche.',EN],
  ['CA','Cancellabile','#00AEEF','Inchiostro <b>Cancellabile</b>, progettato per essere <b>rimosso facilmente</b> con l’apposito <b>cancellino</b>, permettendo correzioni rapide e precise. Disponibile in <b>9 colori</b>, è ideale per scuola e scrittura creativa.',EN],
  ['GT','Glitter','conic-gradient(#EC008C,#FFE500,#00AEEF,#7A3FC2,#EC008C)','Inchiostro <b>Glitter</b>, <b>a base d’acqua</b>, con colori <b>luccicanti e glitterati</b> per un effetto brillante e creativo. <b>Lavabile</b> dalla maggior parte dei tessuti con un ciclo di lavaggio a <b>40°C</b>. Disponibile in <b>8 colori brillanti</b>, perfetto per decorazioni e scrittura creativa.',EN,'#EC008C'],
  ['TS','T-shirt','#FF7A00','Inchiostro <b>T-Shirt</b>, <b>pigmentato e resistente</b>, ideale per il <b>disegno su tessuti e magliette</b>. Fissabile con il ferro da stiro (temperatura per cotone) sul retro del disegno, diventa stabile al lavaggio fino a <b>60°C</b>. Disponibile in <b>10 colori</b>, perfetto per decorazioni tessili durature.','Conforme agli standard di sicurezza americani ASTM D4236 ed europei EN71.'],
  ['MZ','Metal','linear-gradient(135deg,#a7a7b4,#f1f1f4 45%,#c9a227 55%,#f6e7a6)','Inchiostro <b>Metal</b>, <b>pigmentato a base d’acqua</b>, <b>inodore e atossico</b>, perfetto per scrivere su <b>quasi tutte le superfici</b>, anche colorate, con un <b>effetto coprente metallizzato</b>. L’inchiostro rimane sempre fluido, pronto all’uso senza necessità di agitazione o pompaggio. Disponibile in <b>6 colori metallizzati</b>, ideale per decorazioni, lettering e scrittura creativa.','Conforme agli standard di sicurezza americani ASTM D4236.','#b8962a'],
  ['AQ','Acquarellabile','#00A99D','Inchiostro <b>Acquarellabile</b>, <b>a base d’acqua</b>, con colori <b>brillanti e versatili</b>. Lavabile dalla <b>pelle con acqua e sapone</b> e dai tessuti con un lavaggio in lavatrice a <b>40°C</b> (ripetere il lavaggio per macchie più resistenti). Ideale per <b>tecniche acquarellabili</b>, permette di creare sfumature e miscelazioni con <b>acqua, pennello o spugna</b>. Disponibile in <b>12 colori</b>, perfetto per disegno artistico e scolastico.','Conforme agli standard di sicurezza europei EN71.'],
  ['RF','Penne a Sfera','#2E3192','Inchiostro per <b>Penne a Sfera</b>, progettato per garantire <b>scorrevolezza e lubrificazione ottimale</b>, assicurando una scrittura fluida e uniforme. Ideale per <b>uso ufficio e quotidiano</b>, offre affidabilità e durata nel tempo. Disponibile in <b>8 colori</b>, perfetto per scrittura professionale e documenti.',''],
  ['HF','Evidenziatore','#E6F21A','Inchiostro per <b>Evidenziatore</b>, disponibile in <b>colori fluorescenti e pastello</b>, ideale per una marcatura chiara e visibile. Progettato per essere utilizzabile anche su <b>carta chimica e fax</b>, garantisce un tratto uniforme senza sbavature. Disponibile in <b>6 colori fluo</b> e <b>6 colori pastello</b>, perfetto per studio e ufficio.','','#b5c400'],
  ['PE','Permanent','#141414','Inchiostro <b>Permanent</b>, <b>indelebile e ad essiccamento rapido</b>, perfetto per scrivere su <b>quasi tutte le superfici</b>. Formula <b>priva di idrocarburi aromatici e clorurati</b>, garantisce un utilizzo sicuro e duraturo. Disponibile in <b>3 colori</b>, ideale per marcature permanenti su carta, plastica, metallo e altre superfici.',''],
  ['WB','White Board','#00A651','Inchiostro per <b>Lavagne Bianche</b>, facilmente <b>removibile a secco</b>, garantisce un tratto nitido e leggibile con <b>eccellente resistenza alla luce</b>. Formula <b>priva di idrocarburi aromatici e clorurati</b>, sicura e adatta a un uso quotidiano. Disponibile in <b>4 colori</b>, perfetto per uffici, scuole e ambienti professionali.',''],
  ['OH','Permanent OHP','#B03AA6','Inchiostro <b>Permanent OHP</b>, <b>indelebile e ad essiccamento rapido</b>, specificamente formulato per <b>lucidi da proiezione</b> e superfici trasparenti. La sua formula <b>priva di idrocarburi aromatici e clorurati</b> garantisce sicurezza e durata nel tempo. Disponibile in <b>8 colori</b>, perfetto per presentazioni e applicazioni professionali.',''],
  ['XX','Fineliner','#EC008C','Inchiostro <b>Fineliner</b>, progettato per una <b>scrittura fluida e precisa</b>, con <b>colori intensi e brillanti</b>. Garantisce <b>ottima scorrevolezza</b> e definizione su carta, ideale per appunti, disegni tecnici e scrittura creativa. Disponibile in <b>12 colori</b>, perfetto per scuola, ufficio e utilizzo artistico.','Conforme agli standard di sicurezza europei EN71.'],
];
/* gruppi: sigla e uso in breve */
const GROUPS = [
  ['Per colorare e disegnare', {SW:'Va via con acqua e sapone', SP:'Va via con acqua tiepida', AQ:'Si sfuma con acqua e pennello', GT:'Colori luccicanti', XX:'Tratto fluido e preciso'}],
  ['Per effetti speciali', {MA:'Cambia colore con la penna reagente', CA:'Si rimuove con il cancellino', CC:'Cancella gli inchiostri cancellabili', TS:'Per disegnare sui tessuti', MZ:'Effetto metallizzato coprente'}],
  ['Per scrivere e marcare', {RF:'Scrittura scorrevole', HF:'Colori fluo e pastello', PE:'Indelebile, asciuga in fretta', WB:'Si cancella a secco dalla lavagna', OH:'Per lucidi e superfici trasparenti'}],
];
const ink = code => INKS.find(x => x[0] === code);
const drops = $('#drops'), panel = $('#inkPanel');
if (drops && panel){
  drops.innerHTML = GROUPS.map(([t, g]) => `<h2 class="gt">${t}</h2><div class="drops">${Object.keys(g).map(c => `<button type="button" class="drop" data-c="${c}"><i style="--c:${ink(c)[2]}"></i>${ink(c)[1]}</button>`).join('')}</div>`).join('');
  const show = k => {
    const [code, name, c, txt, norm, solid] = ink(k);
    drops.querySelectorAll('.drop').forEach(d => { d.classList.toggle('on', d.dataset.c === k); d.setAttribute('aria-pressed', d.dataset.c === k); });
    panel.style.setProperty('--c', solid || c);
    panel.querySelector('.bar').style.background = c;
    $('#inkCode').textContent = code;
    $('#inkName').textContent = name;
    $('#inkText').innerHTML = txt;
    const nEl = $('#inkNorm'); nEl.textContent = norm; nEl.style.display = norm ? '' : 'none';
    panel.classList.remove('swap'); void panel.offsetWidth; panel.classList.add('swap');
  };
  drops.addEventListener('click', e => { const d = e.target.closest('.drop'); if (d){ show(d.dataset.c); if (innerWidth <= 900) panel.scrollIntoView({behavior:reduce ? 'auto' : 'smooth', block:'center'}); } });
  show(ink(location.hash.slice(1)) ? location.hash.slice(1) : 'SW');
}
$$('.ink-cols').forEach(el => {
  el.innerHTML = GROUPS.map(([t, g]) => `<div><h3>${t}</h3>${Object.entries(g).map(([c, d], i) => `<a href="inchiostri.html#${c}" class="drop" style="--i:${i}"><i style="--c:${ink(c)[2]}"></i><span><b>${ink(c)[1]}</b>${d}</span></a>`).join('')}</div>`).join('');
});

/* claim */
const claimWords = $('[data-words]'), claim = $('.claim');
let words = [];
if (claimWords){
  const wcol = ['#E2001A','#FF7A00','#00A651','#0072CE','#7A3FC2','#EC008C'];
  claimWords.innerHTML = claimWords.textContent.split(' ').map((w, i) => `<span class="w" style="--c:${wcol[i % wcol.length]}">${w}</span>`).join(' ');
  words = [...claimWords.children];
}

/* scroll: header, parallax, claim */
const heroImg = $('#heroImg');
function onScroll(){
  header();
  if (reduce){ words.forEach(w => w.classList.add('lit')); return; }
  if (heroImg) heroImg.style.transform = `translateY(${scrollY*.12}px) rotate(${scrollY*-.01}deg)`;
  if (claim && words.length){
    const r = claim.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight*.85 - r.top) / (innerHeight*.5)));
    words.forEach((w, i) => w.classList.toggle('lit', i < Math.round(p*words.length)));
  }
}
addEventListener('scroll', onScroll, {passive:true});
onScroll();
observe();

/* catalogo sfogliabile */
const bk = $('#bk');
if (bk){
  const N = +bk.dataset.pages, q = s => bk.querySelector(s), stage = q('.bk-stage'), leaf = q('.leaf'), range = q('.bk-range');
  const L = q('.pg.l'), R = q('.pg.r'), F = q('.leaf .f'), B = q('.leaf .b');
  const mq = matchMedia('(max-width:700px)');
  const src = n => `assets/catalogo/${n}.jpg`;
  const set = (el, n) => {
    const ok = n >= 1 && n <= N, im = el.firstElementChild;
    el.style.visibility = ok ? '' : 'hidden';
    if (ok){ if (im.getAttribute('src') !== src(n)) im.src = src(n); im.alt = `Catalogo, ${name(n)}`; }
  };
  /* numero stampato sulla pagina = file - 2 */
  const name = n => n === 1 ? 'copertina' : n === N ? 'retro' : n < 4 ? 'introduzione' : `pagina ${n - 2}`;
  let page = 1, busy = false;             // page: pagina singola, o la destra/sinistra della coppia
  const left = p => p - p % 2;            // 1 -> 0, 2 e 3 -> 2
  const load = n => n >= 1 && n <= N ? Object.assign(new Image(), {src:src(n)}).decode().catch(() => {}) : Promise.resolve();
  function draw(){
    const one = mq.matches, l = left(page);
    bk.classList.toggle('one', one);
    if (one){ set(L, 0); set(R, page); } else { set(L, l); set(R, l + 1); }
    stage.style.setProperty('--x', one ? '0%' : l < 1 ? '-25%' : l + 1 > N ? '25%' : '0%');
    leaf.style.display = 'none';
    ui();
    for (let i = 1; i < 4; i++) load((one ? page : l + 1) + i);
  }
  function ui(){
    const one = mq.matches, l = left(page);
    range.max = one ? N - 1 : N / 2; range.value = one ? page - 1 : l / 2;
    const t = one || l < 1 ? name(page) : l + 1 > N ? name(N) : l < 4 ? 'introduzione' : `pagine ${l - 2}–${l - 1}`;
    q('.bk-n').textContent = t[0].toUpperCase() + t.slice(1);
    q('.bk-prev').disabled = page <= 1; q('.bk-next').disabled = one ? page >= N : l + 1 > N;
  }
  async function go(dir){
    if (busy) return;
    const one = mq.matches, l = left(page), to = one ? page + dir : l + 2*dir;
    if (one ? to < 1 || to > N : to < 0 || to > N) return;
    busy = true;
    if (one || reduce){
      await load(to);
      page = Math.max(1, to); draw(); busy = false;
      if (!reduce) R.animate([{opacity:.2, transform:`translateX(${dir*30}px)`}, {opacity:1, transform:'none'}], {duration:260, easing:'ease-out'});
      return;
    }
    await Promise.all([load(to), load(to + 1)]);
    set(F, dir > 0 ? l + 1 : to + 1); set(B, dir > 0 ? to : l);
    leaf.style.display = 'block';
    if (dir > 0) set(R, to + 1); else set(L, to);
    stage.style.setProperty('--x', to < 1 ? '-25%' : to + 1 > N ? '25%' : '0%');
    const k = [{transform:'rotateY(0deg)'}, {transform:'rotateY(-180deg)'}];
    const a = leaf.animate(dir > 0 ? k : k.reverse(), {duration:750, easing:'cubic-bezier(.45,.05,.3,1)', fill:'forwards'});
    page = Math.max(1, to); ui();
    a.onfinish = () => { draw(); a.cancel(); busy = false; };
  }
  q('.bk-prev').addEventListener('click', () => go(-1));
  q('.bk-next').addEventListener('click', () => go(1));
  L.addEventListener('click', () => go(-1));
  R.addEventListener('click', () => go(1));
  bk.addEventListener('keydown', e => { if (e.target === range) return; if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); });
  range.addEventListener('input', () => { if (busy) return; page = mq.matches ? +range.value + 1 : Math.max(1, range.value*2); draw(); });
  const view = q('.bk-view'), zoom = q('.bk-zoom'), full = q('.bk-full');
  zoom.addEventListener('click', () => { const z = bk.classList.toggle('zoom'); zoom.textContent = z ? 'Riduci' : 'Ingrandisci'; if (z) view.scrollLeft = (view.scrollWidth - view.clientWidth)/2; });
  if (!bk.requestFullscreen) full.hidden = true;
  full.addEventListener('click', () => document.fullscreenElement ? document.exitFullscreen() : bk.requestFullscreen());
  document.addEventListener('fullscreenchange', () => full.textContent = document.fullscreenElement ? 'Esci' : 'Schermo intero');
  let sx = null;
  view.addEventListener('touchstart', e => sx = e.touches.length === 1 && !bk.classList.contains('zoom') ? e.touches[0].clientX : null, {passive:true});
  view.addEventListener('touchend', e => { if (sx === null) return; const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 45) go(d < 0 ? 1 : -1); sx = null; });
  mq.addEventListener('change', draw);
  draw();
}

/* modulo di prova */
const form = $('#form');
if (form) form.addEventListener('submit', e => {
  e.preventDefault();
  toast('Modulo non attivo in questa anteprima');
});

/* moduli e pulsanti di prova (pagine nuove) */
document.addEventListener('submit', e => {
  const f = e.target;
  if (!('mock' in f.dataset)) return;
  e.preventDefault();
  toast(f.dataset.mock || 'Modulo non attivo in questa anteprima');
  const d = f.closest('dialog'); if (d) d.close();
});
$$('[data-toast]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); toast(b.dataset.toast); }));

/* attività: filtro per periodo e finestra per il PDF */
const actFilter = $('#actFilter');
if (actFilter) actFilter.addEventListener('click', e => {
  const t = e.target.closest('.tab'); if (!t) return;
  actFilter.querySelectorAll('.tab').forEach(o => { o.classList.toggle('on', o === t); o.setAttribute('aria-pressed', o === t); });
  $$('#acts .act').forEach(a => { a.hidden = t.dataset.f !== 'tutte' && a.dataset.s !== t.dataset.f; if (!a.hidden) a.classList.add('in'); });
});
const pdfDialog = $('#pdfDialog');
if (pdfDialog){
  $$('[data-pdf]').forEach(b => b.addEventListener('click', () => {
    $('#dlName').textContent = b.dataset.pdf;
    pdfDialog.showModal();
  }));
  pdfDialog.querySelector('.dl-x').addEventListener('click', () => pdfDialog.close());
  pdfDialog.addEventListener('click', e => { if (e.target === pdfDialog) pdfDialog.close(); });
}

/* kit di classe: avviso fuori dal Piemonte */
const kitReg = $('#kitReg');
if (kitReg) kitReg.addEventListener('change', () => { $('#kitNote').hidden = !kitReg.value || kitReg.value === 'Piemonte'; });

/* colori per tutti: simulazione daltonismo */
const simBtn = $('#simBtn');
if (simBtn) simBtn.addEventListener('click', () => {
  const on = $('#swRow').classList.toggle('sim');
  simBtn.setAttribute('aria-pressed', on);
  simBtn.textContent = on ? 'Torna ai colori normali' : 'Prova a vedere come un daltonico';
});
