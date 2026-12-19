import { initializeFirebase } from './firebase.js';
import { siteConfig } from './site-config.js';
import { en, frExtra, enText, messages } from './i18n.js';

const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const FIRESTORE_SDK = 'https://www.gstatic.com/firebasejs/11.2.0/firebase-firestore.js';

// ---------- Langues FR / EN ----------
// Le français est le texte du HTML (source de vérité) ; l’anglais vient de i18n.js.
let currentLang = 'fr';
const t = key => (messages[currentLang] && messages[currentLang][key]) || messages.fr[key] || '';
const original = new WeakMap();
const ATTRS = ['alt', 'aria-label', 'placeholder'];
function translateAttrs(lang) {
  $$('[alt],[aria-label],[placeholder]').forEach(el => {
    ATTRS.forEach(attr => {
      if (!el.hasAttribute(attr) || el.hasAttribute('data-i18n-ph') && attr === 'placeholder' || el.hasAttribute('data-i18n-aria') && attr === 'aria-label') return;
      const store = original.get(el) || {};
      const base = store[attr] ?? el.getAttribute(attr);
      let target = enText[base];
      const m = /^Afficher l’image (\d+)$/.exec(base); if (m) target = 'Show image ' + m[1];
      if (!target) return;
      store[attr] = base; original.set(el, store);
      el.setAttribute(attr, lang === 'en' ? target : base);
    });
  });
}
function translateFreeText(lang) {
  $$('body *').forEach(el => {
    if (el.children.length || el.closest('[data-i18n],script,style')) return;
    const store = original.get(el) || {};
    const key = store.text ?? el.textContent.trim();
    if (!enText[key]) return;
    if (store.text === undefined) { store.text = key; store.raw = el.textContent; original.set(el, store); }
    el.textContent = lang === 'en' ? enText[key] : store.raw;
  });
}
function setLanguage(lang) {
  currentLang = lang === 'en' ? 'en' : 'fr';
  document.documentElement.lang = currentLang;
  $$('[data-i18n]').forEach(el => {
    if (!original.has(el)) original.set(el, { html: el.innerHTML });
    const store = original.get(el);
    if (currentLang === 'fr') el.innerHTML = store.html;
    else if (en[el.dataset.i18n]) el.textContent = en[el.dataset.i18n];
  });
  $$('[data-i18n-ph]').forEach(el => {
    const store = original.get(el) || { ph: el.getAttribute('placeholder') }; original.set(el, store);
    el.setAttribute('placeholder', currentLang === 'en' && en[el.dataset.i18nPh] ? en[el.dataset.i18nPh] : store.ph);
  });
  $$('[data-i18n-aria]').forEach(el => {
    const store = original.get(el) || { aria: el.getAttribute('aria-label') }; original.set(el, store);
    el.setAttribute('aria-label', currentLang === 'en' && en[el.dataset.i18nAria] ? en[el.dataset.i18nAria] : store.aria);
  });
  translateFreeText(currentLang);
  translateAttrs(currentLang);
  window.updateSopavHeroCopy?.();
  document.title = currentLang === 'en' ? en.doc_title : frExtra.doc_title;
  const meta = $('meta[name="description"]'); if (meta) meta.content = currentLang === 'en' ? en.doc_desc : frExtra.doc_desc;
  $$('[data-lang]').forEach(b => { b.classList.toggle('active', b.dataset.lang === currentLang); b.setAttribute('aria-pressed', String(b.dataset.lang === currentLang)); });
  try { localStorage.setItem('sopav-language', currentLang); } catch {}
  renderZoneLinks(); renderWhatsApp(); renderPublic();
}

// ---------- Coordonnées, WhatsApp, réseaux sociaux (site-config.js) ----------
function renderContactConfig() {
  const { phone, email, address, social } = siteConfig;
  $$('[data-contact="phone"]').forEach(el => {
    if (!phone) { el.hidden = true; return; }
    el.hidden = false; const a = $('[data-contact-link]', el);
    a.textContent = phone; a.href = 'tel:' + phone.replace(/[^+\d]/g, '');
  });
  $$('[data-contact="email"]').forEach(el => { if (!email) { el.hidden = true; return; } el.hidden = false; el.href = 'mailto:' + email; el.textContent = '✉ ' + email; });
  $$('[data-contact="address"]').forEach(el => { if (!address) { el.hidden = true; return; } el.hidden = false; el.textContent = '⌖ ' + address; });
  $$('[data-social]').forEach(a => {
    const key = a.dataset.social;
    const url = key === 'whatsapp' ? '' : (social && social[key]) || '';
    if (key !== 'whatsapp') { if (!url) { a.hidden = true; return; } a.href = url; a.hidden = false; }
  });
}
function renderWhatsApp() {
  const number = String(siteConfig.whatsapp || '').replace(/\D/g, '');
  const text = encodeURIComponent(currentLang === 'en' ? 'Hello SoPAV GUINEA, I would like some information.' : 'Bonjour SoPAV GUINÉE, je souhaite obtenir des informations.');
  $$('[data-social="whatsapp"]').forEach(a => { if (!number) { a.hidden = true; return; } a.hidden = false; a.href = `https://wa.me/${number}?text=${text}`; });
  const box = $('.social-links'); if (box) box.hidden = !$$('a:not([hidden])', box).length;
}
function renderZoneLinks() {
  const root = $('#zone-links'); if (!root) return; root.replaceChildren();
  (siteConfig.zones || []).forEach(z => {
    const a = document.createElement('a'); a.href = z.map; a.target = '_blank'; a.rel = 'noopener';
    a.textContent = '⌖ ' + z.name + ' — ' + (currentLang === 'en' ? 'view on map ↗' : 'voir sur la carte ↗'); root.append(a);
  });
}
renderContactConfig();

$$('[data-lang]').forEach(b => b.addEventListener('click', () => setLanguage(b.dataset.lang)));

// Navigation mobile — menu accessible, sans bloquer les liens natifs
const toggle = $('.menu-toggle');
const nav = $('.nav');
function closeNav(){
  if(!nav || !toggle) return;
  nav.classList.remove('open');
  toggle.setAttribute('aria-expanded','false');
  toggle.setAttribute('aria-label', currentLang === 'en' ? 'Open menu' : 'Ouvrir le menu');
}
toggle?.addEventListener('click', (event) => {
  event.preventDefault();
  const isOpen = nav?.classList.toggle('open') || false;
  toggle.setAttribute('aria-expanded', String(isOpen));
  toggle.setAttribute('aria-label', isOpen
    ? (currentLang === 'en' ? 'Close menu' : 'Fermer le menu')
    : (currentLang === 'en' ? 'Open menu' : 'Ouvrir le menu'));
});
nav?.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', () => closeNav());
});
document.addEventListener('click', (event) => {
  if(nav?.classList.contains('open') && !nav.contains(event.target) && !toggle?.contains(event.target)) closeNav();
});
document.addEventListener('keydown', (event) => {
  if(event.key === 'Escape' && nav?.classList.contains('open')) { closeNav(); toggle?.focus(); }
});
window.addEventListener('resize', () => { if(window.innerWidth > 900) closeNav(); }, {passive:true});
$('#year') && ($('#year').textContent=new Date().getFullYear());

// Carrousel animé de la bannière d’accueil
(function initHeroCarousel(){
  const hero = $('.hero');
  if(!hero) return;
  const slides = $$('.hero-slide', hero);
  const title = $('[data-hero-title]', hero);
  const lead = $('[data-hero-text]', hero);
  const dotContainer = $('.hero-note', hero);
  if(!slides.length || !dotContainer) return;

  const captions = [
    ['Une agriculture productive et durable pour la Guinée','Production animale et végétale, accompagnement des producteurs et développement local.'],
    ['Des cultures qui nourrissent l’avenir','Nous soutenons les cultures vivrières et les producteurs guinéens.'],
    ['Des plants de qualité pour vos plantations','Découvrez nos plants de palmier à huile et notre accompagnement.'],
    ['Développer un élevage performant','Production animale et bonnes pratiques d’élevage en Guinée.'],
    ['Moderniser les pratiques agricoles','Des techniques adaptées pour améliorer durablement les rendements.'],
    ['Valoriser le potentiel de la riziculture','Accompagner la production locale et les filières agricoles.'],
    ['Développer les cultures de maïs','Soutenir les cultures céréalières et la production vivrière.'],
    ['Diversifier les productions végétales','Le cocotier offre des possibilités de diversification agricole.'],
    ['Un savoir-faire au service des plantations','Nos équipes accompagnent les opérations de pépinière.'],
    ['Des jeunes plants prêts à grandir','Sélection et suivi des plants pour vos projets agricoles.'],
    ['Valoriser les récoltes de palmier','De la plantation à la récolte, valorisons cette filière.'],
    ['Accompagner les producteurs sur le terrain','Conseils et proximité pour faire progresser les exploitations.'],
    ['Former pour mieux produire','Le partage de compétences renforce les filières agricoles.'],
    ['Préparer les plants de demain','La germination est une étape clé de la réussite des plantations.'],
    ['Graines de palmier à huile en germination','Des graines germées pour préparer les futures plantations.'],
    ['Des régimes de palmier directement sur l’arbre','Suivre le développement des régimes au cœur de la plantation.'],
    ['Une plantation de palmier en production','Découvrez le potentiel de la filière palmier à huile.'],
    ['La germination des semences','Une étape essentielle avant la mise en pépinière.'],
    ['La richesse des fruits du palmier','Découvrir les fruits et les récoltes de la filière.'],
    ['Préparation et conditionnement des semences','Des semences préparées pour la production de plants.'],
    ['Des plants de palmier en pépinière','Des jeunes plants pour vos projets de plantation.'],
    ['Un accompagnement au cœur de la pépinière', 'Nos équipes suivent les plants et accompagnent les producteurs sur le terrain.'],
    ['Une pépinière riche en jeunes plants', 'Des plants élevés avec soin pour soutenir vos projets agricoles.'],
    ['Valoriser aussi la filière cocotier', 'Découvrez le potentiel des cultures de cocotiers et de leurs récoltes.'],
    ['Le travail quotidien en pépinière', 'Le soin apporté aux plants contribue à préparer les plantations de demain.'],
    ['Des jeunes plants pour diversifier les cultures', 'La germination et la pépinière ouvrent la voie à de nouveaux projets agricoles.'],
    ['La production de palmier à huile', 'Des images de terrain au cœur de la filière palmier à huile.'],
    ['Des plants vigoureux en pépinière', 'Une sélection de plants pour accompagner les exploitations agricoles.'],
    ['Des récoltes au cœur de la plantation', 'Mettre en valeur les régimes et le potentiel agricole de la Guinée.']
  ];
  const enCaptions = [
    ['Productive and sustainable agriculture for Guinea','Animal and crop production, farmer support and local development.'],
    ['Crops that nourish the future','We support food crops and Guinean farmers.'],
    ['Quality seedlings for your plantations','Discover our oil palm seedlings and support.'],
    ['Building productive livestock operations','Animal production and good livestock practices in Guinea.'],
    ['Modernising agricultural practices','Suitable techniques to sustainably improve yields.'],
    ['Unlocking the potential of rice farming','Supporting local production and agricultural value chains.'],
    ['Growing maize production','Supporting cereal crops and local food production.'],
    ['Diversifying crop production','Coconut offers opportunities for agricultural diversification.'],
    ['Expertise for successful plantations','Our teams support nursery operations.'],
    ['Young seedlings ready to grow','Seedling selection and care for your agricultural projects.'],
    ['Adding value to palm harvests','From planting to harvest, let us strengthen this value chain.'],
    ['Supporting farmers in the field','Advice and local support for farms.'],
    ['Training for better production','Sharing skills strengthens agricultural value chains.'],
    ['Preparing tomorrow’s seedlings','Germination is a key step for successful plantations.'],
    ['Germinating oil palm seeds','Germinated seeds for future plantations.'],
    ['Oil palm bunches growing on the tree','Follow bunch development in the plantation.'],
    ['A productive oil palm plantation','Discover the potential of the oil palm value chain.'],
    ['Seed germination','An essential step before nursery planting.'],
    ['The value of oil palm fruits','Discover the fruits and harvests of this value chain.'],
    ['Seed preparation and packaging','Seeds prepared for seedling production.'],
    ['Oil palm seedlings in the nursery','Young plants for your plantation projects.'],
    ['Support at the heart of the nursery', 'Our teams monitor seedlings and support farmers in the field.'],
    ['A nursery full of young plants', 'Carefully grown seedlings to support your agricultural projects.'],
    ['Adding value to coconut farming', 'Discover the potential of coconut crops and harvests.'],
    ['Daily work in the nursery', "Careful seedling management helps prepare tomorrow's plantations."],
    ['Young plants to diversify crops', 'Germination and nursery work open the way to new agricultural projects.'],
    ['Oil palm production', 'Field images from the heart of the oil palm value chain.'],
    ['Healthy seedlings in the nursery', 'Selected plants to support agricultural operations.'],
    ['Harvests at the heart of the plantation', "Showcasing bunches and Guinea's agricultural potential."]
  ];
  const dots = slides.map((slide, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'hero-dot';
    button.setAttribute('aria-label', `Afficher l’image ${index + 1}`);
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => { show(index); restart(); });
    dotContainer.append(button);
    return button;
  });
  let current = 0;
  let timer = null;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  function show(index){
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.classList.toggle('is-active', i === current);
      slide.setAttribute('aria-hidden', String(i !== current));
    });
    dots.forEach((dot, i) => {
      dot.classList.toggle('is-active', i === current);
      dot.setAttribute('aria-pressed', String(i === current));
    });
    const lang = document.documentElement.lang === 'en' ? 'en' : 'fr';
    const copy = (lang === 'en' ? enCaptions : captions)[current] || captions[current % captions.length];
    if(title) title.textContent = copy[0];
    if(lead) lead.textContent = copy[1];
  }
  function stop(){ if(timer){ window.clearInterval(timer); timer = null; } }
  function restart(){
    stop();
    if(!reduced.matches && !document.hidden && slides.length > 1){
      timer = window.setInterval(() => show(current + 1), 5200);
    }
  }
  hero.addEventListener('mouseenter', stop);
  hero.addEventListener('mouseleave', restart);
  hero.addEventListener('focusin', stop);
  hero.addEventListener('focusout', restart);
  document.addEventListener('visibilitychange', restart);
  if(reduced.addEventListener) reduced.addEventListener('change', restart);
  show(0);
  restart();
})();



// Filtres du catalogue agricole
let activeCatalogueFilter='all';
function filterCatalogue(){const term=($('#catalogue-search')?.value||'').trim().toLocaleLowerCase('fr');$$('.catalogue-card').forEach(card=>{const categoryOK=activeCatalogueFilter==='all'||card.dataset.category===activeCatalogueFilter;const text=(card.innerText+' '+(card.dataset.search||'')).toLocaleLowerCase('fr');card.hidden=!(categoryOK&&(!term||text.includes(term)));});}
$$('.catalogue-filter').forEach(button=>button.addEventListener('click',()=>{activeCatalogueFilter=button.dataset.filter;$$('.catalogue-filter').forEach(item=>item.classList.toggle('active',item===button));filterCatalogue();}));
$('#catalogue-search')?.addEventListener('input',filterCatalogue);

// ---------- Produit sélectionné → demande de devis ----------
const subjectSelect = $('#contact-form [name="subject"]');
const quoteFields = $('#quote-fields');
function toggleQuoteFields() { if (quoteFields) quoteFields.hidden = subjectSelect?.value !== 'Demande de devis'; }
subjectSelect?.addEventListener('change', toggleQuoteFields);
function prefillQuote(productName) {
  if (!subjectSelect) return;
  subjectSelect.value = 'Demande de devis'; toggleQuoteFields();
  const product = $('#contact-form [name="product"]'); if (product) product.value = productName;
}
document.addEventListener('click', e => {
  const link = e.target.closest('[data-product]'); if (link) prefillQuote(link.dataset.product);
});

const dock=$$('.mobile-dock .dock-link');
const setDock=href=>dock.forEach(a=>{const active=a.getAttribute('href')===href;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
dock.forEach(a=>a.addEventListener('click',()=>setDock(a.getAttribute('href'))));
if('IntersectionObserver' in window){
 const sections=$$('main section[id]');
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting)setDock('#'+entry.target.id);}),{rootMargin:'-35% 0px -55% 0px'});
 sections.forEach(s=>observer.observe(s));
}


// ---------- Formulaire de contact / demande de devis ----------
const form = $('#contact-form');
form?.addEventListener('submit', async e => {
  e.preventDefault();
  const status = $('#form-status'), submit = $('button[type="submit"]', form);
  if (!form.reportValidity()) return;
  const values = Object.fromEntries(new FormData(form).entries());
  // Champ piège anti-robots : invisible aux visiteurs, mais rempli par certains bots.
  if (String(values.website || '').trim()) { form.reset(); status.textContent = t('sent'); return; }
  if (values.privacyConsent !== 'yes') { status.textContent = t('consent_required'); return; }
  submit.disabled = true; status.textContent = t('checking');
  try {
    const firebase = await initializeFirebase();
    if (!firebase.ready) { status.textContent = t('not_ready'); return; }
    const { collection, addDoc, serverTimestamp } = await import(FIRESTORE_SDK);
    status.textContent = t('sending');
    const clean = (v, max) => String(v || '').trim().slice(0, max);
    const payload = {
      name: clean(values.name, 120), email: clean(values.email, 254),
      subject: clean(values.subject || 'Demande', 120), message: clean(values.message, 5000),
      privacyConsent: true, createdAt: serverTimestamp(), status: 'nouvelle', language: currentLang, website: ''
    };
    if (values.phone) payload.phone = clean(values.phone, 40);
    if (values.subject === 'Demande de devis') {
      if (values.product) payload.product = clean(values.product, 120);
      if (values.quantity) payload.quantity = clean(values.quantity, 60);
      if (values.locality) payload.locality = clean(values.locality, 120);
    }
    await addDoc(collection(firebase.db, 'contactRequests'), payload);
    form.reset(); toggleQuoteFields(); status.textContent = t('sent');
  } catch (err) { console.error(err); status.textContent = t('failed'); }
  finally { submit.disabled = false; }
});

// ---------- Newsletter ----------
const nlForm = $('#newsletter-form');
nlForm?.addEventListener('submit', async e => {
  e.preventDefault();
  const status = $('#nl-status'), btn = $('button[type="submit"]', nlForm);
  const email = String(new FormData(nlForm).get('email') || '').trim();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !nlForm.elements.consent.checked) { status.textContent = t('nl_bad'); return; }
  btn.disabled = true; status.textContent = t('checking');
  try {
    const firebase = await initializeFirebase();
    if (!firebase.ready) { status.textContent = t('nl_not_ready'); return; }
    const { doc, setDoc, serverTimestamp } = await import(FIRESTORE_SDK);
    // Identifiant déterministe : une adresse normalisée ne crée qu'un seul abonnement.
    const normalizedEmail = email.toLocaleLowerCase('en-US').slice(0, 254);
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(normalizedEmail));
    const subscriberId = [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('');
    await setDoc(doc(firebase.db, 'newsletterSubscribers', subscriberId), { email: normalizedEmail, consent: true, language: currentLang, createdAt: serverTimestamp() }, { merge: false });
    nlForm.reset(); status.textContent = t('nl_ok');
  } catch (err) {
    console.error(err);
    status.textContent = err?.code === 'permission-denied'
      ? (currentLang === 'en' ? 'This address may already be subscribed, or the database rules rejected the request.' : 'Cette adresse est peut-être déjà inscrite, ou les règles de la base ont refusé la demande.')
      : t('nl_fail');
  }
  finally { btn.disabled = false; }
});

// ---------- Contenus publics publiés depuis l’administration ----------
const CATEGORY_LABELS = { plants: 'Plants & pépinières', vivriers: 'Cultures vivrières', fruitiers: 'Fruitiers', elevage: 'Élevage', transformes: 'Produits transformés' };
const DOC_LABELS = { 'fiche-technique': 'doc_sheet', presentation: 'doc_pres', administratif: 'doc_admin', autre: 'doc_other' };
const publicData = { products: [], news: [], videos: [], partners: [], testimonials: [], documents: [] };
let publicLoaded = false;
function safeUrl(value) {
  const raw = String(value || '').trim(); if (!raw) return '';
  try { const u = new URL(raw, location.href); return ['http:', 'https:'].includes(u.protocol) ? u.href : ''; } catch { return ''; }
}
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
const label = fr => currentLang === 'en' && enText[fr] ? enText[fr] : fr;

function contentCard(item, type = 'news') {
  const card = el('article', type === 'products' ? 'catalogue-card' : 'public-content-card');
  if (type === 'products') card.dataset.category = item.category || 'plants';
  const imageUrl = item.imageUrl && (item.imageUrl.startsWith('') ? item.imageUrl : safeUrl(item.imageUrl));
  if (imageUrl) { const image = el('img', type === 'products' ? 'catalogue-photo' : ''); image.src = imageUrl; image.alt = item.title || ''; image.loading = 'lazy'; image.onerror = () => image.remove(); card.append(image); }
  const body = el('div', 'public-content-card-body');
  if (item.category) body.append(el('small', '', label(CATEGORY_LABELS[item.category] || item.category)));
  body.append(el('h3', '', item.title || ''), el('p', '', item.description || ''));
  if (type === 'products') {
    const hasPrice = item.price !== null && item.price !== undefined;
    const availability = { disponible: 'avail_yes', 'sur-commande': 'avail_order', indisponible: 'avail_no' }[item.availability];
    const meta = [item.unit, t(availability || 'avail_tbc'), hasPrice ? new Intl.NumberFormat(currentLang === 'en' ? 'en-GB' : 'fr-FR').format(item.price) + ' GNF' : null].filter(Boolean).join(' · ');
    body.append(Object.assign(el('small', 'product-meta'), { textContent: meta }));
    const sheet = safeUrl(item.datasheetUrl);
    if (sheet) { const pdf = el('a', '', t('datasheet')); pdf.href = sheet; pdf.target = '_blank'; pdf.rel = 'noopener'; body.append(pdf); }
    const ask = el('a', 'catalogue-link', t('ask_quote')); ask.href = '#contact'; ask.dataset.product = item.title || 'Produit agricole'; body.append(ask);
  }
  card.append(body); return card;
}
function partnerCard(item) {
  const url = safeUrl(item.linkUrl);
  const card = el(url ? 'a' : 'div', 'partner-card'); if (url) { card.href = url; card.target = '_blank'; card.rel = 'noopener'; }
  const logo = item.imageUrl && (item.imageUrl.startsWith('') ? item.imageUrl : safeUrl(item.imageUrl));
  if (logo) { const img = el('img'); img.src = logo; img.alt = item.title || ''; img.loading = 'lazy'; img.onerror = () => img.remove(); card.append(img); }
  card.append(el('strong', '', item.title || '')); if (item.description) card.append(el('small', '', item.description)); return card;
}
function testimonialCard(item) {
  const card = el('figure', 'testimonial-card');
  card.append(el('blockquote', '', item.description || ''));
  const cap = el('figcaption'); cap.append(el('b', '', item.title || ''));
  if (item.subtitle) cap.append(el('span', '', item.subtitle)); card.append(cap); return card;
}
function documentCard(item) {
  const card = el('article', 'document-card');
  card.append(el('small', '', t(DOC_LABELS[item.category] || 'doc_other')), el('h4', '', item.title || ''));
  if (item.description) card.append(el('p', '', item.description));
  const url = safeUrl(item.linkUrl || item.datasheetUrl);
  if (url) { const a = el('a', 'btn btn-green', t('docs_dl')); a.href = url; a.target = '_blank'; a.rel = 'noopener'; card.append(a); }
  return card;
}
function youtubeVideoId(value){
 const raw=String(value||'').trim();
 if(/^[A-Za-z0-9_-]{11}$/.test(raw))return raw;
 try{const u=new URL(raw);if(['youtu.be','www.youtu.be'].includes(u.hostname))return u.pathname.split('/').filter(Boolean)[0]||'';if(u.hostname.endsWith('youtube.com')||u.hostname==='m.youtube.com'){if(u.pathname==='/watch')return u.searchParams.get('v')||'';const parts=u.pathname.split('/').filter(Boolean);if(['embed','shorts','live'].includes(parts[0]))return parts[1]||'';}}catch{}
 return '';
}
function renderVideoCard(item){
 const id=youtubeVideoId(item.youtubeUrl||item.videoUrl);if(!id)return null;
 const card=document.createElement('article');card.className='video-card';
 const frame=document.createElement('div');frame.className='video-frame';
 const thumb=document.createElement('img');thumb.src=`https://i.ytimg.com/vi/${encodeURIComponent(id)}/hqdefault.jpg`;thumb.alt=item.title||'Vidéo agricole';thumb.loading='lazy';thumb.onerror=()=>{thumb.src=`https://i.ytimg.com/vi/${encodeURIComponent(id)}/mqdefault.jpg`;};
 const play=document.createElement('button');play.type='button';play.className='video-play';play.setAttribute('aria-label',t('play')+' '+(item.title||''));play.textContent='▶';
 play.addEventListener('click',()=>{const iframe=document.createElement('iframe');iframe.src=`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`;iframe.title=item.title||'Vidéo SoPAV GUINÉE';iframe.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';iframe.allowFullscreen=true;iframe.loading='lazy';frame.replaceChildren(iframe);});
 frame.append(thumb,play);const body=document.createElement('div');body.className='video-card-body';
 if(item.category){const tag=document.createElement('span');tag.className='video-tag';tag.textContent=item.category;body.append(tag);}
 const title=document.createElement('h3');title.textContent=item.title||t('tip_default');body.append(title);
 if(item.description){const desc=document.createElement('p');desc.textContent=item.description;body.append(desc);}
 const link=document.createElement('a');link.href=`https://www.youtube.com/watch?v=${encodeURIComponent(id)}`;link.target='_blank';link.rel='noopener';link.textContent=t('watch_yt');body.append(link);card.append(frame,body);return card;
}

function initVideoAutoCarousel(){
 const track=document.querySelector('#public-videos');if(!track||track.dataset.autoCarousel==='1')return;
 track.dataset.autoCarousel='1';let timer=null;
 const cardStep=()=>{const card=track.querySelector('.video-preview-card,.video-card');if(!card)return 0;const gap=parseFloat(getComputedStyle(track).gap)||0;return card.getBoundingClientRect().width+gap;};
 const advance=()=>{const step=cardStep();if(!step||track.scrollWidth<=track.clientWidth+4)return;const max=track.scrollWidth-track.clientWidth;if(track.scrollLeft>=max-8)track.scrollTo({left:0,behavior:'smooth'});else track.scrollBy({left:step,behavior:'smooth'});};
 const stop=()=>{if(timer){clearInterval(timer);timer=null;}};
 const start=()=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches||timer)return;timer=setInterval(()=>{if(!document.hidden&&!track.matches(':hover')&&!track.contains(document.activeElement))advance();},5000);};
 track.addEventListener('mouseenter',stop);track.addEventListener('mouseleave',start);track.addEventListener('focusin',stop);track.addEventListener('focusout',start);track.addEventListener('touchstart',stop,{passive:true});track.addEventListener('touchend',()=>setTimeout(start,1800),{passive:true});document.addEventListener('visibilitychange',()=>document.hidden?stop():start());start();
}


function renderPublic() {
  if (!publicLoaded) return;
  const fill = (id, items, build) => { const root = $(id); if (!root) return; root.replaceChildren(...items.map(build)); };
  fill('#public-products', publicData.products, d => contentCard(d, 'products'));
  fill('#public-news', publicData.news, d => contentCard(d));
  fill('#public-partners', publicData.partners, partnerCard);
  fill('#public-testimonials', publicData.testimonials, testimonialCard);
  fill('#public-documents', publicData.documents, documentCard);
  const videoRoot = $('#public-videos');
  if (videoRoot) {
    $$('.video-card', videoRoot).forEach(n => n.remove());
    publicData.videos.map(renderVideoCard).filter(Boolean).forEach(card => videoRoot.append(card));
    if (publicData.videos.length) $$('.video-preview-card,.video-empty', videoRoot).forEach(n => n.remove());
  }
  $('#actualites .news-placeholder')?.toggleAttribute('hidden', publicData.news.length > 0);
  $('#testimonials-empty')?.toggleAttribute('hidden', publicData.testimonials.length > 0);
  $('#documents-empty')?.toggleAttribute('hidden', publicData.documents.length > 0);
  $('#partenaires .partners-grid')?.toggleAttribute('hidden', publicData.partners.length === 0);
  // Applique les traductions des libellés fixes ajoutés dynamiquement
  filterCatalogue();
}
async function loadPublicContent() {
  try {
    const firebase = await initializeFirebase(); if (!firebase.ready) return;
    const { collection, getDocs, query, where } = await import(FIRESTORE_SDK);
    const types = Object.keys(publicData);
    const snaps = await Promise.all(types.map(type => getDocs(query(collection(firebase.db, 'publicContent', type, 'items'), where('published', '==', true)))));
    types.forEach((type, i) => { publicData[type] = snaps[i].docs.map(s => s.data()); });
    publicLoaded = true; renderPublic(); initVideoAutoCarousel();
  } catch (error) { console.warn('Chargement du contenu public impossible :', error); }
}
loadPublicContent();
initVideoAutoCarousel();

// Carrousel agricole : navigation, compteur et défilement automatique doux.
(function initAgriCarousel(){
 const root=document.querySelector('[data-carousel]');if(!root)return;
 const track=root.querySelector('.palm-gallery'),slides=[...track.querySelectorAll('.palm-shot')];
 const count=root.querySelector('.carousel-count'),prev=root.querySelector('.carousel-prev'),next=root.querySelector('.carousel-next');
 if(!slides.length)return;
 const step=()=>slides[0].getBoundingClientRect().width+parseFloat(getComputedStyle(track).gap||16);
 const current=()=>Math.min(slides.length,Math.max(1,Math.round(track.scrollLeft/step())+1));
 const update=()=>{const n=current();count.textContent=String(n).padStart(2,'0')+' / '+String(slides.length).padStart(2,'0');};
 const move=dir=>track.scrollBy({left:dir*step(),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
 prev.addEventListener('click',()=>move(-1));next.addEventListener('click',()=>move(1));
 track.addEventListener('scroll',update,{passive:true});track.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();move(1)}if(e.key==='ArrowLeft'){e.preventDefault();move(-1)}});
 let timer=null;const start=()=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches||timer)return;timer=setInterval(()=>{if(document.hidden||root.matches(':hover')||root.contains(document.activeElement))return;const n=current();if(n>=slides.length)track.scrollTo({left:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});else move(1)},5000)};
 const stop=()=>{clearInterval(timer);timer=null};root.addEventListener('mouseenter',stop);root.addEventListener('mouseleave',start);root.addEventListener('focusin',stop);root.addEventListener('focusout',start);document.addEventListener('visibilitychange',()=>document.hidden?stop():start());update();start();
})();

let savedLang = 'fr'; try { savedLang = localStorage.getItem('sopav-language') || 'fr'; } catch {}
setLanguage(savedLang);
toggleQuoteFields();
