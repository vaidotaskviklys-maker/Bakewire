import {createHash} from "node:crypto";
import fs from "node:fs";
import path from "node:path";
(function buildBakewireV2(){
  const data=JSON.parse(fs.readFileSync("content/editorial.json","utf8"));
  const {site,issue,posts,playbooks}=data,dist=path.resolve("dist");
  const pub=process.env.PUBLICATION_READY==="true";
  const origin=(process.env.SITE_ORIGIN||"https://bakewire.com").replace(/\/$/,"");
  const analyticsToken=process.env.CLOUDFLARE_WEB_ANALYTICS_TOKEN||"";
  const signupUrl=process.env.NEWSLETTER_SIGNUP_URL||"https://preview.mailerlite.io/forms/1466345/205015085357204846/share";
  const esc=x=>String(x??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  const storyUrl=p=>`/istorijos/${p.slug}/`,ideaUrl=p=>`/playbook/${p.slug}/`;
  const make=(target,body)=>{const p=path.join(dist,target);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,body,"utf8")};
  fs.rmSync(dist,{recursive:true,force:true});fs.mkdirSync(dist,{recursive:true});
  const revision=bytes=>createHash("sha256").update(bytes).digest("hex").slice(0,12);
  const styles=fs.readFileSync("design/v2.css","utf8");
  const styleVersion=revision(styles);
  make("assets/styles.css",styles);
  const client=String.raw`document.addEventListener('DOMContentLoaded',()=>{
    const menu=document.querySelector('.menu-toggle'),nav=document.querySelector('.navleft');
    menu?.addEventListener('click',()=>{const opened=nav?.classList.toggle('open');menu.setAttribute('aria-expanded',String(!!opened));});
    nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu?.setAttribute('aria-expanded','false');}));
    let selected='Visos';const tabs=[...document.querySelectorAll('[data-filter]')],input=document.querySelector('#search'),cards=[...document.querySelectorAll('[data-story]')];
    function filter(){
      const query=(input?.value||'').trim().toLocaleLowerCase('lt');let count=0;
      for(const el of cards){const match=(selected==='Visos'||(selected==='BONUS'?el.dataset.bonus==='true':el.dataset.category===selected))&&el.dataset.query.includes(query);el.hidden=!match;if(match)count++;}
      for(const col of document.querySelectorAll('.story-col'))col.hidden=![...col.children].some(el=>!el.hidden);
      const empty=document.querySelector('#empty');if(empty)empty.hidden=count>0;
    }
    tabs.forEach(t=>t.addEventListener('click',()=>{selected=t.dataset.filter;tabs.forEach(x=>x.setAttribute('aria-pressed',String(x===t)));filter();}));
    input?.addEventListener('input',filter);filter();
  });`;
  make("assets/client.js",client);
  make("assets/favicon.svg",`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="11" fill="#151818"/><text x="10" y="75" font-family="Arial,sans-serif" font-size="68" font-weight="900" fill="#eddb8a">b.</text></svg>`);
  const shades=["#274650","#413B35","#A97D4C","#704B40","#31432F","#554A6A","#2C5268","#A55849","#6C574B"];
  const marks=["503","AI","↗","✳","$","VI","%","★","→"];
  function poster(p,i){
    let bg=shades[i%shades.length],txt=marks[i%marks.length];
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 750"><defs><linearGradient id="grad" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${bg}"/><stop offset="1" stop-color="#141919"/></linearGradient><pattern id="grid" width="47" height="47" patternUnits="userSpaceOnUse"><path d="M47 0H0V47" fill="none" stroke="#fff" stroke-opacity=".08"/></pattern></defs><rect width="1200" height="750" fill="url(#grad)"/><rect width="1200" height="750" fill="url(#grid)"/><circle cx="910" cy="360" r="275" fill="none" stroke="#f1d796" stroke-width="5" opacity=".24"/><circle cx="910" cy="360" r="185" fill="#ffffff" opacity=".07"/><text x="895" y="425" font-family="Arial" font-size="${txt.length>2?175:270}" font-weight="900" text-anchor="middle" fill="#f2d789">${esc(txt)}</text><path d="M60 92h550" stroke="#f0d689" stroke-width="7"/><text x="60" y="151" font-family="Arial" font-size="28" font-weight="800" letter-spacing="5" fill="#f2d789">${esc(p.category.toUpperCase())} / ${String(i+1).padStart(2,"0")}</text><text x="58" y="507" font-family="Arial" font-size="94" font-weight="900" letter-spacing="-6" fill="#fff">BAKEWIRE.</text><text x="63" y="562" font-family="Arial" font-size="25" letter-spacing="3" fill="#fff">FRESH NEWS. SHARP TAKES.</text><path d="M60 660h1080" stroke="#fff" stroke-opacity=".34" stroke-width="3"/><text x="62" y="706" font-family="Arial" font-size="26" letter-spacing="3" fill="#f2d789">BAKING NEWS / EDITORIAL ARTWORK</text></svg>`;
  }
  for(let i=0;i<posts.length;i++)make(`images/${posts[i].slug}.svg`,poster(posts[i],i));
  make("images/cover.svg",`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 650"><rect width="1200" height="650" fill="#151818"/><circle cx="950" cy="310" r="370" fill="#3a5c5b"/><path d="M730 520l160-310 170 310" stroke="#f0d98a" stroke-width="48" fill="none"/><text x="72" y="160" fill="#eddb8a" font-family="Arial" font-size="35" font-weight="900">BAKING NEWS / 01</text><text x="66" y="324" fill="white" font-family="Arial" font-size="113" font-weight="900" letter-spacing="-7">BAKEWIRE.</text><text x="72" y="425" fill="#eddb8a" font-family="Arial" font-size="44">Fresh news. Sharp takes.</text><text x="72" y="560" fill="#fff" font-family="Arial" font-size="31">NUO FAKSO IKI ORBITOS</text></svg>`);
  const visual=p=>`/images/${p.slug}.svg`;
  const picture=(p,lazy=true)=>p.slug==="tesla-cybercab"?`<img src="/media/cybercab-front.jpg" alt="Tesla Cybercab prototipas, 2024 m."${lazy?' loading="lazy"':''}>`:p.visual?.kind==="official-video-thumbnail"?`<img src="${esc(p.visual.src)}" alt="${esc(p.title)}. Oficialaus vaizdo įrašo miniatiūra – ${esc(p.visual.attribution)}."${lazy?' loading="lazy"':''}>`:`<img src="${visual(p)}" alt="${esc(p.title)}. Originali redakcinė iliustracija."${lazy?' loading="lazy"':''}>`;
  function deepRead(p){
    if(p.slug!=="tesla-cybercab")return "";
    const photos=[
      ["front","Cybercab pristatymas, 2024 m. spalio 10 d.","Steve Jurvetson","https://commons.wikimedia.org/wiki/File:Front_of_the_Tesla_Cybercab.jpg","https://creativecommons.org/licenses/by/2.0/"],
      ["interior","Dvi keleivių vietos, ekranas, nėra vairo ir pedalų.","Steve Jurvetson","https://commons.wikimedia.org/wiki/File:Inside_the_Tesla_Cybercab.jpg","https://creativecommons.org/licenses/by/2.0/"],
      ["side","Cybercab prototipas San Chosė, 2024 m. lapkritis.","Dllu","https://commons.wikimedia.org/wiki/File:Tesla_Cybercab_at_Santana_Row_side_view_dllu.jpg","https://creativecommons.org/licenses/by-sa/4.0/"]
    ];
    const gallery=photos.map(([id,caption,author,source,license])=>`<figure><img loading="lazy" src="/media/cybercab-${id}.jpg" alt="${esc(caption)}"><figcaption>${esc(caption)} <a href="${source}">${author}</a> · <a href="${license}">Licencija</a></figcaption></figure>`).join("");
    const bars=[["2024 gruodis",150,"https://waymo.com/blog/2024/12/year-in-review-2024/"],["2025 gegužė",250,"https://waymo.com/blog/2025/05/scaling-our-fleet-through-us-manufacturing/"],["2026 vasaris",400,"https://waymo.com/blog/2026/02/waymo-raises-usd16-billion-investment-round/"],["2026 kovas",500,"https://waymo.com/blog/shorts/waymo-recently-hosted-an-event-in-tokyo-to-share-more-about-our-autonomous/"]];
    return `<section class="deepread"><h2>Automobilis, sukurtas paslaugai</h2><p>Cybercab salonas skirtas dviem keleiviams. Vairo ir pedalų nėra: už važiavimą atsakinga autonominė sistema. Tesla jau įtraukia Cybercab į savo Robotaxi paslaugą. <a href="https://www.tesla.com/support/robotaxi/cybercab">Tesla keleivių informacija ↗</a></p><section id="galerija"><h2>Nuotraukų galerija</h2><div class="deep-gallery">${gallery}</div></section><h2>Kaina: pažadas ir matematika</h2><p>2024 m. pristatyme Elon Musk nurodė mažesnę nei 30 000 USD automobilio kainą ir ilgainiui siekiamas apie 0,20 USD eksploatacijos sąnaudas myliai. Tai pristatymo tikslai, ne patvirtinta pardavimo kaina ar keleivio tarifas. <a href="https://techcrunch.com/2024/10/10/tesla-reveals-20-cybercabs-at-we-robot-event/">2024 m. pristatymo šaltinis ↗</a></p><figure class="deep-chart"><h3>10 mylių kelionė: teorinės sąnaudos</h3>${[0.2,0.4,0.6].map((x,i)=>`<div class="deep-bar"><span>${["Tesla tikslas","Scenarijus A","Scenarijus B"][i]} · ${x.toFixed(2)} USD/mi</span><div style="--bar:${x/0.6*100}%"></div><strong>${(x*10).toFixed(0)} USD</strong></div>`).join("")}<figcaption>Redakcijos jautrumo modelis. A ir B yra hipotetinės prielaidos, ne konkurentų kainos. Tai nėra keleivio mokestis.</figcaption></figure><h2>Konkurencija jau vyksta</h2><p>Waymo skelbia realių kelionių apimtis. Tesla pranašumas galėtų būti specialiai paslaugai suprojektuota transporto priemonė, o Uber ir Bolt stiprybė – klientų tinklas bei užsakymų platforma. Skirtingų įmonių keleivių tarifų ar sąnaudų be vienodos metodikos lyginti negalima.</p><figure class="deep-chart"><h3>Waymo savaitinės kelionės (tūkst.)</h3>${bars.map(([label,n,url])=>`<div class="deep-bar"><a href="${url}">${label}</a><div style="--bar:${n/500*100}%"></div><strong>&gt;${n}</strong></div>`).join("")}<figcaption>Waymo viešai skelbti atskirų datų rodikliai; ne einamosios dienos statistika. Kiekviena data susieta su pirminiu šaltiniu.</figcaption></figure><h2>Kas lems verslo rezultatą?</h2><p>Automobilio užimtumas, tuščios ridos dalis, įkrovimas, valymas, draudimas, nuotolinė pagalba ir remontas. Net be vairuotojo paslaugai reikia infrastruktūros. Pelningumą lems pajamos už apmokamą kilometrą, atėmus visas šias sąnaudas.</p><p>Marketingo klausimas: kam priklausys santykis su keleiviu? Automobilio gamintojui, autonominio vairavimo technologijos tiekėjui ar kelionę parduodančiai platformai?</p></section>`;
  }
  const videoSection=p=>p.video?.provider==="youtube"&&/^[A-Za-z0-9_-]{11}$/.test(p.video.id)?`<section class="video-section" id="vaizdo-irasas"><span class="tiny orange">OFICIALUS VIDEO</span><h2>Pažiūrėk originalų įrašą</h2><div class="video-frame"><iframe loading="lazy" src="https://www.youtube-nocookie.com/embed/${p.video.id}" title="${esc(p.video.credit)}" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div><p class="video-credit">${esc(p.video.credit)} · <a href="${esc(p.video.link)}" target="_blank" rel="noopener noreferrer">Žiūrėti originalų įrašą ↗</a></p></section>`:"";
  function storyVideo(p) {
    if (p.slug === "gta-vi") {
      return `<section class="video-section" id="vaizdo-irasas"><h2>„Rockstar Games“ vaizdo įrašas</h2><p class="video-credit">Dėl amžiaus apribojimo klipas rodomas „YouTube“. <a href="${esc(p.video.link)}" target="_blank" rel="noopener noreferrer">Žiūrėti „YouTube“ ↗</a></p></section>`;
    }
    if (p.slug === "mcdonalds-home-alone") {
      const embed = "https://lbbonline.com/work/187517/embed?no_credits=true";
      return `<section class="video-section" id="vaizdo-irasas"><h2>„McDonald’s“ kampanijos vaizdo įrašas</h2><div class="video-frame"><iframe loading="lazy" src="${embed}" title="McDonald’s – Home Alone" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe></div><p class="video-credit"><a href="${embed}" target="_blank" rel="noopener noreferrer">Atidaryti klipą atskirame lange ↗</a></p></section>`;
    }
    if (p.slug !== "ikea-black-friday") return videoSection(p);
    return `<section class="video-section" id="vaizdo-irasas"><h2>IKEA kampanijos vaizdo įrašas</h2><div class="video-frame"><iframe loading="lazy" src="https://player.vimeo.com/video/1246077974" title="IKEA – Deals You’ll Want to Keep to Yourself" allow="fullscreen; picture-in-picture" allowfullscreen></iframe></div><p class="video-credit">IKEA ir „Havas Host“ · <a href="${esc(p.source)}">Žiūrėti „Campaign Brief“ ↗</a></p></section>`;
  }

  const eyebrow=t=>`<span class="eyebrow">${esc(t)}</span>`;
  function layout(title,body,{description=site.description,canonical="",image="/images/cover.svg",type="website",date,category}={}){
    const absoluteImage=image.startsWith("https://")?image:origin+image;
    const schema={"@context":"https://schema.org","@type":type==="article"?"Article":canonical==="/"?"WebSite":"CollectionPage",name:canonical==="/"?"BAKEWIRE":title,description,inLanguage:"lt",url:origin+canonical,...(type==="article"?{headline:title,datePublished:date,articleSection:category,author:{"@type":"Organization",name:"BAKEWIRE"},publisher:{"@type":"Organization",name:"BAKEWIRE"},mainEntityOfPage:origin+canonical,image:absoluteImage}:{})};
    const pageTitle=canonical==="/"?"BAKEWIRE | "+title:title+" | BAKEWIRE";
    const jsonld=JSON.stringify(schema).replace(/</g,"\\u003c");
    const meta=`<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(pageTitle)}</title><meta name="description" content="${esc(description)}"><meta name="theme-color" content="#f4f0e8">${pub?"":'<meta name="robots" content="noindex,nofollow,noarchive">'}<meta property="og:type" content="${type}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:image" content="${esc(absoluteImage)}">${canonical?`<link rel="canonical" href="${esc(origin+canonical)}">`:""}<link rel="icon" type="image/svg+xml" href="/assets/favicon.svg"><link rel="stylesheet" href="/assets/styles.css?v=${styleVersion}"><script defer src="/assets/client.js"></script>`;
    return `<!doctype html><html lang="lt"><head>${meta}<script type="application/ld+json">${jsonld}</script><meta name="twitter:card" content="summary_large_image"></head><body><a class="skip" href="#main">Pereiti prie turinio</a><div class="topline"><div class="shell"><span>MARKETINGAS / TECHNOLOGIJOS / AI / VERSLAS</span><span class="right">FRESH NEWS. <b>SHARP TAKES.</b></span></div></div><header><div class="shell masthead"><div class="mastmeta"><span>NEPRIKLAUSOMAS SKAITMENINIS ŽURNALAS</span><span>BAKING NEWS / 2026</span></div><div class="logorow"><a href="/" class="logo">BAKEWIRE<span class="dot">.</span></a><span class="stamp">FRESHLY BAKED</span></div><div class="subrow"><span class="tagline">Fresh news. Sharp takes.</span><span class="edition">MARKETING / TECH / BUSINESS</span></div></div><div class="navbar"><div class="shell navinner"><nav aria-label="Pagrindinis meniu" class="navleft"><a href="/">Naujienos</a><a href="/numeriai/">Numeriai</a><a href="/bonus/">BONUS</a><a href="/playbook/">Ideas & Playbook</a><a href="/#apie">Apie</a></nav><div class="navright"><a class="signal" href="/rss.xml"><span class="live-dot"></span>RSS</a><button type="button" class="menu-toggle" aria-expanded="false" aria-label="Atidaryti meniu">MENU ☰</button></div></div></div></header>${pub?"":'<div class="preview-banner"><div class="shell">Bandomasis leidinys. Redakciniai tekstai ir šaltiniai dar tikrinami prieš viešą pristatymą.</div></div>'}<main id="main">${body}${newsletter()}</main><footer><div class="shell"><div class="footgrid"><div><a href="/" class="footlogo">BAKEWIRE<span>.</span></a><p>Šviežios istorijos. Savos įžvalgos.<br>Kas įvyko? Kodėl tai svarbu? Kas iš to?</p></div><nav class="footlinks"><a href="/">Naujienos</a><a href="/numeriai/">Archyvas</a><a href="/playbook/">Playbook</a><a href="/rss.xml">RSS</a><a href="/#prenumerata">Prenumerata</a><a href="/temos/marketingas/">Marketingas</a><a href="/temos/technologijos/">Technologijos</a><a href="/temos/ai/">AI</a><a href="/temos/verslas/">Verslas</a></nav></div><p class="footfine">© ${new Date().getUTCFullYear()} BAKEWIRE. Autentiškų nuotraukų ir vaizdo įrašų šaltiniai nurodyti straipsniuose. Archyviniai vaizdai pažymėti. Visos teisės priklauso jų savininkams.</p></div></footer>${analyticsToken&&/^[a-zA-Z0-9_-]+$/.test(analyticsToken)?`<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon="${esc(JSON.stringify({token:analyticsToken}))}"></script>`:""}</body></html>`;
  }
  function newsletter(){return `<section class="shell newsletter-section" id="prenumerata"><h2>Šviežios naujienos į tavo paštą.</h2><p>Savaitinė marketingo, AI, technologijų ir verslo apžvalga. Prenumeratos galima atsisakyti bet kada.</p>${signupUrl&&/^https:\/\//.test(signupUrl)?`<a class="read" href="${esc(signupUrl)}" rel="noopener">Prenumeruoti naujienlaiškį ↗</a>`:`<p>El. pašto prenumerata dar ruošiama. <a class="read" href="https://www.linkedin.com/newsletters/marketingo-naujienos-7510631068144963584/">Prenumeruoti LinkedIn leidinį ↗</a></p>`}</section>`;}
  function card(p,variant=""){
    return `<article class="story-card ${variant}" data-story data-category="${esc(p.category)}" data-bonus="${p.bonus?"true":"false"}" data-query="${esc((p.title+" "+p.summary+" "+p.body).toLocaleLowerCase("lt"))}">${eyebrow(p.category)}<a href="${storyUrl(p)}">${picture(p)}</a><h3><a href="${storyUrl(p)}">${esc(p.title)}</a></h3><p>${esc(p.summary)}</p><a href="${storyUrl(p)}" class="read">Skaityti istoriją <span>↗</span></a></article>`;
  }
  const lead=posts[0],side1=posts[1],side2=posts[2],bonus=posts.find(p=>p.bonus);
  const rest=posts.filter(p=>p!==lead&&p!==side1&&p!==side2);
  function side(p){return `<article class="side-story"><div class="side-copy">${eyebrow(p.category)}<h3><a href="${storyUrl(p)}">${esc(p.title)}</a></h3><a href="${storyUrl(p)}" class="read">Skaityti <span>↗</span></a></div><a class="side-photo" href="${storyUrl(p)}">${picture(p)}</a></article>`}
  const feature=`<article class="lead"><a href="${storyUrl(lead)}" class="lead-image">${picture(lead,false)}<span class="lead-number">01</span></a><div class="lead-copy">${eyebrow("SAVAITĖS ISTORIJA / "+lead.category)}<h2><a href="${storyUrl(lead)}">${esc(lead.title)}</a></h2><p class="summary">${esc(lead.summary)}</p><div class="leadbottom"><a class="read" href="${storyUrl(lead)}">Skaityti istoriją <span>↗</span></a><span class="script-note">Freshly baked.</span></div></div></article>`;
  const archive=JSON.parse(fs.readFileSync("content/archive.json","utf8"));
  const archiveUrl=(n)=>"/numeriai/"+n.date+"/";
  const archiveStoryUrl=(p)=>"/istorijos/"+p.slug+"/";
  const archivedMedia=JSON.parse(fs.readFileSync("content/archive-media.json","utf8"));
  const archiveMediaDir=path.resolve("archive-media");
  if(fs.existsSync(archiveMediaDir))fs.cpSync(archiveMediaDir,path.join(dist,"archive-media"),{recursive:true});
  const archiveImageVersions=new Map();
  function archiveImage(key,alt){
    const file=key+".webp";
    const target=path.join(dist,"archive-media",file);
    if(!fs.existsSync(target))return "";
    if(!archiveImageVersions.has(key))archiveImageVersions.set(key,revision(fs.readFileSync(target)));
    return `<img loading="lazy" src="/archive-media/${file}?v=${archiveImageVersions.get(key)}" alt="${esc(alt)}">`;
  }
  function archiveDescription(p){return (p.seoDescription||p.paragraphs.filter(t=>t.length>100).find(t=>!t.startsWith("BONUSAS"))||p.title).slice(0,157).replace(/\s+\S*$/,"").trim()+"."}
  function archiveSummary(p){
    const title=p.title.toLocaleLowerCase("lt");
    const excerpt=p.paragraphs.map(text=>text.replace(/^\s*\d+[.\s/]+/,"").trim())
      .find(text=>text.length>45&&!text.toLocaleLowerCase("lt").includes(title));
    if(!excerpt)return "";
    const preview=excerpt.length>170?excerpt.slice(0,167).replace(/\s+\S*$/,"")+"…":excerpt;
    return `<p>${esc(preview)}</p>`;
  }
  function archiveCard(p,n){return `<article class="story-card" data-story data-category="${esc(p.category)}" data-bonus="${p.bonus?"true":"false"}" data-query="${esc((p.title+" "+p.paragraphs.join(" ")).toLocaleLowerCase("lt"))}">${eyebrow((p.bonus?"BONUS":p.category)+" / NR. "+n.number)}<a href="${archiveStoryUrl(p)}">${archiveImage(p.slug,p.title)}<h3>${esc(p.title)}</h3></a>${archiveSummary(p)}<a class="read" href="${archiveStoryUrl(p)}">Skaityti ↗</a></article>`;}
  const archiveCards=archive.slice().reverse().map(n=>`<a class="idea" href="${archiveUrl(n)}">${eyebrow("NR. "+String(n.number).padStart(2,"0")+" / "+n.date)}${archiveImage("cover-"+n.number,n.title)}<h3>${esc(n.title)}</h3><p>${n.stories.length} istorijos</p><span class="read">Atidaryti numerį ↗</span></a>`).join("");
  const newsletterIssue = {
    title: "Šviežios kaip bandelės · Nr. 08",
    date: "2026-11-28",
    url: "/numeriai/2026-11-28/",
    description: "Jenseno Huango sugrįžimas, „Ford“ kelias į Le Maną, 2026 m. marketingo kampanijos ir Joshua Bello eksperimentas metro."
  };
  const newsletterLink = `<a class="idea" href="${newsletterIssue.url}">${eyebrow("NR. 08 / " + newsletterIssue.date)}<h3>${esc(newsletterIssue.title)}</h3><p>${esc(newsletterIssue.description)}</p><span class="read">Atidaryti numerį ↗</span></a>`;
  const newsletterBody = fs.readFileSync("content/nr-08.html", "utf8");
  make("numeriai/2026-11-28/index.html", layout(newsletterIssue.title, `<article class="shell newsletter-issue"><header class="pagehead"><a class="back" href="/numeriai/">← Visi numeriai</a>${eyebrow("NR. 08 / " + newsletterIssue.date)}<h1>${esc(newsletterIssue.title)}</h1></header><div class="prose">${newsletterBody}</div></article>`, {
    canonical: newsletterIssue.url,
    description: newsletterIssue.description,
    date: newsletterIssue.date
  }));
  // Promote the latest published issue without changing older article URLs.
  const latestMeta=[
    ["nvidia-huang-sugrizimas","AI","Jenseno Huango sugrįžimas ir NVIDIA vadovavimo kultūra"],
    ["ford-gt41-le-manas","Marketingas","Le Mano sugrįžimui Ford pasitelkė NFL auditoriją ir kino kultūrą."],
    ["tesla-reality-view","Technologijos","Kaip vairavimo pagalbos ekranas parodo planuojamą manevrą."],
    ["coca-cola-kaledos-2026","Marketingas","Viena kampanija, dvi JAV auditorijos ir skirtingi šventiniai ritualai."],
    ["dominos-penki-klipai","Marketingas","Penki klipai per vieną filmavimo dieną."],
    ["marketingo-kampanijos-2026","Marketingas","Penkios apdovanotos kampanijos ir jų strateginės pamokos."],
    ["black-friday-istorija-2026","Verslas","Kaip atsirado Black Friday ir ką išpardavimų rezultatai pasako apie verslą."],
    ["joshua-bell-suvokiama-verte","Verslas","Kodėl aplinka ir dėmesys keičia suvokiamą vertę."]
  ];
  const sections=[...newsletterBody.matchAll(/<h2>([\s\S]*?)<\/h2>([\s\S]*?)(?=<h2>|$)/g)];
  if(sections.length!==latestMeta.length)throw new Error("Latest issue section count changed; update metadata before publishing.");
  const latest=sections.map((m,i)=>{
    const [slug,category,summary]=latestMeta[i];
    const body=m[2].replace(/<p>Iki kito numerio,[\s\S]*?<\/p>\s*$/,"");
    const figure=body.match(/<figure class="newsletter-photo">[\s\S]*?<\/figure>/)?.[0]||"";
    const image=figure.match(/<img src="([^"]+)"/)?.[1]||"";
    const take=body.match(/<p class="take"><strong>SO WHAT\?<\/strong>\s*([\s\S]*?)<\/p>/)?.[1]||"";
    return {slug,category,summary,title:m[1],body,figure,image,take,bonus:i>=6};
  });
  const latestUrl=p=>"/istorijos/"+p.slug+"/";
  const latestPicture=(p,lazy=true)=>p.image?`<img src="${esc(p.image)}" alt="${esc(p.title)}"${lazy?' loading="lazy"':''}>`:"";
  const latestCard=p=>`<article class="story-card" data-story data-category="${esc(p.category)}" data-bonus="${p.bonus}" data-query="${esc((p.title+" "+p.summary).toLocaleLowerCase("lt"))}">${eyebrow(p.bonus?"BONUS":p.category)}<a href="${latestUrl(p)}">${latestPicture(p)}<h3>${esc(p.title)}</h3></a><p>${esc(p.summary)}</p><a class="read" href="${latestUrl(p)}">Skaityti ↗</a></article>`;
  const latestLead=latest[0],latestBonus=latest[7];
  const latestFeature=`<article class="lead"><a href="${latestUrl(latestLead)}" class="lead-image">${latestPicture(latestLead,false)}<span class="lead-number">01</span></a><div class="lead-copy">${eyebrow("SAVAITĖS ISTORIJA / "+latestLead.category)}<h2><a href="${latestUrl(latestLead)}">${esc(latestLead.title)}</a></h2><p class="summary">${esc(latestLead.summary)}</p><div class="leadbottom"><a class="read" href="${latestUrl(latestLead)}">Skaityti istoriją ↗</a></div></div></article>`;
  const latestSide=p=>`<article class="side-story"><div class="side-copy">${eyebrow(p.bonus?"BONUS":p.category)}<h3><a href="${latestUrl(p)}">${esc(p.title)}</a></h3><a class="read" href="${latestUrl(p)}">Skaityti ↗</a></div><a class="side-photo" href="${latestUrl(p)}">${latestPicture(p)}</a></article>`;
  const occupied=new Set([...posts.map(p=>p.slug),...archive.flatMap(n=>n.stories.map(p=>p.slug))]);
  for(const p of latest){
    if(occupied.has(p.slug))throw new Error("Duplicate story slug: "+p.slug);
    make("istorijos/"+p.slug+"/index.html",layout(p.title,`<article class="shell newsletter-issue"><header class="pagehead"><a class="back" href="${newsletterIssue.url}">← Visas numeris</a>${eyebrow((p.bonus?"BONUS":p.category)+" / NR. 08 / "+newsletterIssue.date)}<h1>${esc(p.title)}</h1></header><div class="prose">${p.body}</div></article>`,{canonical:latestUrl(p),description:p.summary,image:p.image||undefined,type:"article",date:newsletterIssue.date,category:p.category}));
  }
  const home=`<section class="shell headline"><div>${eyebrow("BAKING NEWS / NR. 08 / "+newsletterIssue.date)}<h1>Kas naujo? <em>O kas iš to?</em></h1></div><p>Renkamės istorijas, kurios keičia marketingą, technologijas ir verslą. Mažiau triukšmo, daugiau minties.</p></section><section class="shell"><div class="frontgrid">${latestFeature}<div class="sidegrid">${latestSide(latestBonus)}${latestSide(latest[6])}</div></div></section><div class="ticker"><div class="shell tick-inner"><span>BAKING NEWS</span><b>✳</b><span>MARKETINGAS · TECHNOLOGIJOS · VERSLAS</span><b>✳</b><span>SO WHAT?</span><b>✳</b><span>THE WEEKLY EDITION</span></div></div><section class="shell section" aria-label="Naujausias numeris">${newsletterLink}</section><section class="shell section" id="naujienos"><div class="secthead"><div><span class="tiny orange">VISOS ISTORIJOS</span><h2>Naujienos <em>su požiūriu.</em></h2></div><div class="sectright"><p>Naujiena pati savaime dar nėra įžvalga. Mums svarbu, ką ji reiškia ir kur galima tą mintį panaudoti.</p></div></div><div class="searchbar"><div class="tabs">${["Visos","Marketingas","Technologijos","AI","Verslas","BONUS"].map((x,i)=>`<button type="button" class="tab" data-filter="${x}" aria-pressed="${i===0}">${x}</button>`).join("")}</div><input id="search" type="search" aria-label="Ieškoti istorijų" placeholder="Ieškoti istorijų..."></div><div class="archive-grid">${latest.map(latestCard).join("")}</div><h3 style="margin-top:36px">Ankstesnės istorijos</h3><div class="archive-grid">${posts.map(p=>card(p)).join("")}</div><div class="archive-grid" style="margin-top:36px">${archive.slice().reverse().flatMap(n=>n.stories.map(p=>archiveCard(p,n))).join("")}</div><p id="empty" class="no-results" hidden>Pagal pasirinktus kriterijus istorijų nėra.</p><p style="margin-top:38px"><a href="${newsletterIssue.url}" class="link">Visas numeris: ${esc(newsletterIssue.title)} ↗</a></p></section><section class="what"><div class="shell whatinner"><div><span class="tiny">IR KAS IŠ TO?</span><h2>SO<br><em>WHAT?</em></h2></div><div><h3>Ką ši naujiena iš tikrųjų keičia?</h3><p>Vien faktų neužtenka. Kiekvienoje istorijoje ieškome minties, kurią verta aptarti, įsidėmėti ar panaudoti darbe.</p><div class="take">${latestLead.take}</div></div></div></section><section class="shell playbook"><div class="secthead"><div><span class="tiny orange">NE GRAŽIOS SKAIDRĖS, O VEIKSMAI</span><h2>Ideas & <em>Playbook.</em></h2></div><div class="sectright"><p>Kūrybiniai principai iš kampanijų ir produktų. Su konkrečiu eksperimentu, kurį galima išbandyti.</p></div></div><div class="playgrid"><div class="playintro"><span class="tiny orange">WORKSHOP / 001</span><h3>Pasiskolink idėją. Ne reklamą.</h3><span class="tiny">NEIŠRADINĖK DVIRAČIO.</span></div>${playbooks.map((p,i)=>`<a class="play-card" href="${ideaUrl(p)}"><span class="num">0${i+1}.</span><h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p><span class="read">Pritaikyti kampanijai <span>↗</span></span></a>`).join("")}</div></section><section class="shell bonus"><div class="bonusbox"><div class="bonuscopy">${eyebrow("BONUS")}<h2>${esc(latestBonus.title)}</h2><p>${esc(latestBonus.summary)}</p><a href="${latestUrl(latestBonus)}" class="read">Skaityti didžiąją istoriją ↗</a></div><a class="bonusimage" href="${latestUrl(latestBonus)}">${latestPicture(latestBonus)}</a></div></section><section class="shell about" id="apie"><div><span class="tiny orange">NEPRIKLAUSOMAS ŽURNALAS</span><h2>Ne dar viena <em>naujienų siena.</em></h2></div><div><p>BAKEWIRE skirtas žmonėms, kuriems įdomu, ką technologijos, kūrybinės kampanijos ir verslo sprendimai reiškia iš tikrųjų.</p><p>Kas savaitę – atrinktos istorijos, mūsų požiūris ir praktinės idėjos. Pradžioje lietuviškai, su tarptautine kryptimi.</p></div></section>`;
  make("index.html",layout("Marketingo, AI ir technologijų naujienos",home,{canonical:"/",description:"BAKEWIRE – savaitinis lietuviškas žurnalas apie marketingą, dirbtinį intelektą, technologijas ir verslą. Skaitome naujienas ir aiškinamės, ką jos keičia."}));
  for(const p of posts){
    let no=String(posts.indexOf(p)+1).padStart(2,"0");
    const topicPath={Marketingas:"/temos/marketingas/",AI:"/temos/ai/"}[p.category];
    const topicLink=topicPath?`<p><a class="read" href="${topicPath}">${p.category==="AI"?"Daugiau apie AI marketinge ir versle":"Daugiau marketingo naujienų"} ↗</a></p>`:"";
    const paragraphs=p.body.split(/\n\s*\n/).map(text=>`<p>${esc(text)}</p>`).join("");
    const video=storyVideo(p);
    const mediaLinks=p.slug==="tesla-cybercab"||video?`<nav class="story-media-links" aria-label="Straipsnio vaizdai">${p.slug==="tesla-cybercab"?'<a class="read" href="#galerija">Nuotraukų galerija</a>':""}${video?'<a class="read" href="#vaizdo-irasas">Vaizdo įrašas</a>':""}</nav>`:"";
    const body=`<article><div class="shell pagehead"><a href="/" class="back">← Grįžti į BAKEWIRE</a><div style="margin-top:30px">${eyebrow(p.category+" / "+issue.label)}</div><h1>${esc(p.title)}</h1><p class="standfirst">${esc(p.summary)}</p><div class="articlemeta"><span class="tiny">BAKEWIRE REDAKCIJA / ${issue.date}</span><span class="tiny">${p.slug==="tesla-cybercab"?6:Math.max(2,Math.ceil(p.body.length/900))} MIN. SKAITYMO</span><span class="tiny">${no} / ${String(posts.length).padStart(2,"0")}</span></div>${mediaLinks}</div><figure class="shell articlefigure" id="nuotrauka">${picture(p,false)}${p.slug==="tesla-cybercab"?'<figcaption>Cybercab pristatymas, 2024 m. spalio 10 d. <a href="https://commons.wikimedia.org/wiki/File:Front_of_the_Tesla_Cybercab.jpg">Steve Jurvetson</a> · <a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a></figcaption>':'<figcaption>BAKEWIRE redakcinė iliustracija. Tai nėra konkretaus įvykio dokumentinė fotografija.</figcaption>'}</figure><div class="shell articlebody articlebody-inline"><aside class="articleaside"><span class="tiny orange">BAKING NEWS</span><div class="bignum">${no}.</div><p>Marketingas.<br>Technologijos.<br>Verslas.</p></aside><div class="prose">${paragraphs}<section class="insight" aria-label="SO WHAT?"><h2>SO WHAT?</h2><p>${esc(p.take)}</p></section>${p.editorialPlaybook?`<section class="editorial-playbook"><h2>Ideas & Playbook</h2><p>${esc(p.editorialPlaybook)}</p></section>`:""}${topicLink}${deepRead(p)}${video}<div class="source"><strong>ŠALTINIS</strong><a target="_blank" rel="noopener noreferrer" href="${esc(p.source)}">${esc(p.source)} ↗</a></div><p style="margin-top:40px"><a class="back" href="/numeriai/${issue.slug}/">← Visas savaitės numeris</a></p></div></div></article>`;
    make(`istorijos/${p.slug}/index.html`,layout(p.title,body,{description:p.summary,canonical:storyUrl(p),image:p.slug==="tesla-cybercab"?"/media/cybercab-front.jpg":visual(p),type:"article",date:issue.date,category:p.category}));
  }
  const rows=posts.map((p,i)=>`<a class="rowitem" href="${storyUrl(p)}"><span class="n">${String(i+1).padStart(2,"0")}</span><div>${eyebrow(p.category)}<h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p></div><strong>↗</strong></a>`).join("");
  const issuePage=`<section class="shell pagehead">${eyebrow(issue.label+" / "+issue.date)}<h1>${esc(issue.title)}<span class="orange">.</span></h1><p class="standfirst">${esc(issue.intro)}</p></section><div class="shell"><img src="/images/cover.svg" alt="BAKEWIRE numerio viršelis"></div><section class="shell section"><div class="secthead"><div><span class="tiny orange">ŠIAME NUMERYJE</span><h2>Visos <em>istorijos.</em></h2></div></div><div class="rowlist">${rows}</div></section>`;
  make(`numeriai/${issue.slug}/index.html`,layout(issue.title,issuePage,{canonical:`/numeriai/${issue.slug}/`}));
  for(const n of archive){
    make("numeriai/"+n.date+"/index.html",layout(n.title,`<section class="shell pagehead"><a class="back" href="/numeriai/">← Visi numeriai</a><div>${eyebrow("NR. "+n.number+" / "+n.date)}</div><h1>${esc(n.title)}</h1><p class="standfirst">${esc(n.intro)}</p>${archiveImage("cover-"+n.number,n.title)}</section><section class="shell section"><div class="archive-grid">${n.stories.map(p=>archiveCard(p,n)).join("")}</div><p><a href="${esc(n.source)}" class="read">Originalus LinkedIn leidinys ↗</a></p></section>`,{canonical:archiveUrl(n)}));
    for(const p of n.stories){
      const media=archiveImage(p.slug,p.title);
      const moreImages=(archivedMedia.images[p.slug]||[]).slice(1);
      const gallery=moreImages.length?`<section id="galerija"><h2>Nuotraukų galerija</h2><div class="deep-gallery">${moreImages.map((key,i)=>`<figure>${archiveImage(key,p.title+" – archyvo vaizdas "+(i+2))}<figcaption><a href="${esc(n.source)}">Originalus leidinys ↗</a></figcaption></figure>`).join("")}</div></section>`:"";
      const video=videoSection({video:archivedMedia.videos[p.slug]});
      const mediaNav=gallery||video?`<nav class="story-media-links" aria-label="Straipsnio vaizdai">${gallery?'<a class="read" href="#galerija">Nuotraukų galerija</a>':""}${video?'<a class="read" href="#vaizdo-irasas">Vaizdo įrašas</a>':""}</nav>`:"";
      const paragraphs=p.paragraphs.map((text,index,list)=>{
        const marker=/^\s*SO WHAT[?.:]*\s*/i;
        if(marker.test(text)){
          const takeaway=text.replace(marker,"").trim()||list[index+1]||"";
          return takeaway?`<section class="insight" aria-label="SO WHAT?"><h2>SO WHAT?</h2><p>${esc(takeaway)}</p></section>`:`<p>${esc(text)}</p>`;
        }
        if(/^\s*SO WHAT[?.:]*\s*$/i.test(list[index-1]||""))return "";
        return `<p>${esc(text)}</p>`;
      }).join("");
      const related=p.bonus?archive.flatMap(k=>k.stories.filter(z=>z.bonus&&z.slug!==p.slug&&z.title.includes("NVIDIA"))).map(z=>`<p><a href="${archiveStoryUrl(z)}">${esc(z.title)} ↗</a></p>`).join(""):"";
      make("istorijos/"+p.slug+"/index.html",layout(p.title,`<article><div class="shell pagehead"><a class="back" href="${archiveUrl(n)}">← Visas numeris</a><div>${eyebrow((p.bonus?"BONUS":p.category)+" / NR. "+n.number)}</div><h1>${esc(p.title)}</h1><div class="articlemeta">ORIGINALI PUBLIKACIJA / ${n.date}</div>${mediaNav}</div>${media?`<figure class="shell articlefigure" id="nuotrauka">${media}<figcaption>Originalaus leidinio vaizdas.</figcaption></figure>`:""}<div class="shell articlebody"><aside class="articleaside">BAKEWIRE / ARCHYVAS</aside><div class="prose">${paragraphs}${gallery}${video}<div class="source"><strong>ORIGINALAS IR ŠALTINIAI</strong><a href="${esc(n.source)}">LinkedIn leidinys ↗</a></div>${related}</div></div></article>`,{canonical:archiveStoryUrl(p),description:archiveDescription(p),image:media?`/archive-media/${p.slug}.webp`:undefined,type:"article",date:n.date,category:p.category}));
    }
  }
  make("bonus/index.html",layout("BONUS",`<section class="shell pagehead">${eyebrow("BAKEWIRE / BONUS")}<h1>BONUS<span class="orange">.</span></h1><p class="standfirst">Išplėstinės analizės apie technologijas, verslą ir marketingą.</p></section><section class="shell section archive-grid">${latest.filter(p=>p.bonus).map(latestCard).join("")}${posts.filter(p=>p.bonus).map(p=>card(p)).join("")}${archive.slice().reverse().map(n=>n.stories.filter(p=>p.bonus).map(p=>archiveCard(p,n)).join("")).join("")}</section>`,{canonical:"/bonus/"}));
  make("numeriai/index.html",layout("Numerių archyvas",`<section class="shell pagehead">${eyebrow("ARCHYVAS")}<h1>Visi numeriai<span class="orange">.</span></h1><p class="standfirst">Kiekvieną savaitę – atrinktos istorijos, aiškus „SO WHAT?“ ir naujos idėjos.</p></section><section class="shell section">${newsletterLink}<a class="idea" href="/numeriai/${issue.slug}/">${eyebrow(issue.label+" / "+issue.date)}<h3>${esc(issue.title)}</h3><p>${esc(issue.intro)}</p><span class="read">Atidaryti numerį ↗</span></a><div class="archive-grid">${archiveCards}</div></section>`,{canonical:"/numeriai/"}));
  make("playbook/index.html",layout("Ideas & Playbook",`<section class="shell pagehead">${eyebrow("IDEAS & PLAYBOOK")}<h1>Pasiskolink principą. <em>Ne reklamą.</em></h1><p class="standfirst">Marketingo idėjos, kurias gali pritaikyti ir išbandyti savo darbe.</p></section><section class="shell section ideas">${playbooks.map((p,i)=>`<a href="${ideaUrl(p)}" class="idea">${eyebrow("EKSPERIMENTAS / 0"+(i+1))}<h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p><span class="read">Skaityti ↗</span></a>`).join("")}</section>`,{canonical:"/playbook/"}));
  for(const p of playbooks){
    const parent=posts.find(s=>s.slug===p.story);
    const body=`<section class="shell pagehead">${eyebrow("IDEAS & PLAYBOOK")}<h1>${esc(p.title)}</h1><p class="standfirst">${esc(p.summary)}</p></section><div class="playdetail"><section><h2>Principas</h2><p>${esc(p.principle)}</p></section><section><h2>Ką išbandyti?</h2><p>${esc(p.test)}</p></section><p><a class="read" href="${storyUrl(parent)}">Susijusi istorija ↗</a></p></div>`;
    make(`playbook/${p.slug}/index.html`,layout(p.title,body,{canonical:ideaUrl(p)}));
  }
  const categoryPages=[["Marketingas","marketingas","Marketingo naujienos ir reklamos kampanijos","BAKEWIRE analizuoja reklamos kampanijas, prekės ženklų pozicionavimą, klientų patirtį ir marketingo efektyvumą. Kiekvienoje istorijoje ieškome praktinės pamokos verslui."],["Technologijos","technologijos","Technologijų naujienos ir inovacijos verslui","Technologijų naujienos apie produktus, automatizaciją, mobilumą ir skaitmeninę infrastruktūrą. Analizuojame, kaip nauji sprendimai keičia įmonių veiklą ir vartotojų elgesį."],["AI","ai","AI marketinge ir versle","Kaip dirbtinis intelektas keičia reklamą, turinio kūrimą ir kasdienį darbą. Apžvelgiame AI įrankius, jų pritaikymą ir ribas."],["Verslas","verslas","Verslo naujienos, strategija ir finansai","Verslo strategijos, įmonių finansai, investicijos ir konkurencija. Naujienas vertiname pagal jų poveikį klientams, pajamoms ir ilgalaikiams sprendimams."]];
  for(const [cat,slug,title,desc] of categoryPages)make("temos/"+slug+"/index.html",layout(title,`<section class="shell pagehead"><h1>${esc(title)}</h1><p class="standfirst">${esc(desc)}</p></section><section class="shell section archive-grid">${latest.filter(p=>p.category===cat).map(latestCard).join("")}${posts.filter(p=>p.category===cat).map(p=>card(p)).join("")}${archive.slice().reverse().flatMap(n=>n.stories.filter(p=>p.category===cat).map(p=>archiveCard(p,n))).join("")}</section>`,{canonical:"/temos/"+slug+"/",description:desc}));
  make("404.html",layout("Puslapis nerastas",`<div class="shell pagehead"><h1>404<span class="orange">.</span></h1><p class="standfirst">Puslapis nerastas.</p><a class="read" href="/">Grįžti į pradžią ↗</a></div>`));
  make("robots.txt",pub?"User-agent: *\nAllow: /\nSitemap: https://bakewire.com/sitemap.xml\n":"User-agent: *\nDisallow: /\n");
  const paths=["/","/numeriai/",newsletterIssue.url,...latest.map(latestUrl),`/numeriai/${issue.slug}/`,"/playbook/",...posts.map(storyUrl),...playbooks.map(ideaUrl),"/bonus/",...categoryPages.map(x=>"/temos/"+x[1]+"/"),...archive.map(archiveUrl),...archive.flatMap(n=>n.stories.map(archiveStoryUrl))];
  if(pub)make("sitemap.xml",`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map(p=>`<url><loc>${origin}${p}</loc></url>`).join("")}</urlset>`);
  make("rss.xml",`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>BAKEWIRE</title><description>${esc(site.description)}</description><link>https://bakewire.com/</link>${latest.map(p=>`<item><title>${esc(p.title)}</title><link>${origin}${latestUrl(p)}</link><description>${esc(p.summary)}</description></item>`).join("")}${posts.map(p=>`<item><title>${esc(p.title)}</title><link>${origin}${storyUrl(p)}</link><description>${esc(p.summary)}</description></item>`).join("")}</channel></rss>`);
  console.log("BAKEWIRE V2:",posts.length,"stories",playbooks.length,"playbooks",paths.length,"pages; published:",pub);
})();
