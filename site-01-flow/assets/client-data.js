/* NOIR & CO. — Client data + artifact renderer.
   Each client page has <div class="work-grid" data-client-slug="..."></div>.
   This script looks it up and injects 12 CSS/SVG work artifacts
   tinted with the client's accent color. */

window.NOIR_CLIENTS = [
{"id":"01","slug":"vertex-dynamics","name":"Vertex Dynamics","industry":"Enterprise Tech","location":"New York, USA","region":"North America","tagline":"Infrastructure at scale.","color":"#D4AF37","year":"2023","services":["Web Development","AI Automation","Brand Strategy"],"metrics":{"growth":"+284%","reach":"12.4M","engagement":"+147%"},"description":"Rebuilt a cloud-first platform narrative for a Series C infrastructure company, translating deeply technical capabilities into a storytelling-driven marketing surface.","testimonial":"NOIR took our dense, engineer-first product and gave it a voice the boardroom could finally hear.","testimonialAuthor":"CMO, Vertex Dynamics"},
{"id":"02","slug":"meridian-capital","name":"Meridian Capital","industry":"Finance","location":"San Francisco, USA","region":"North America","tagline":"Capital with conviction.","color":"#B8860B","year":"2024","services":["Web Development","Social Media","Digital Marketing"],"metrics":{"growth":"+198%","reach":"8.2M","engagement":"+112%"},"description":"A refined investor relations surface that balances institutional gravity with the editorial tone of a modern venture studio.","testimonial":"They understood our audience before our own team did.","testimonialAuthor":"Partner, Meridian Capital"},
{"id":"03","slug":"coastal-ventures","name":"Coastal Ventures","industry":"Real Estate","location":"Los Angeles, USA","region":"North America","tagline":"Waterfront, reimagined.","color":"#C0C0C0","year":"2023","services":["Web Development","Brand Strategy","Social Media"],"metrics":{"growth":"+312%","reach":"6.7M","engagement":"+203%"},"description":"A cinematic property showcase that positions high-end coastal developments as destinations, not inventory.","testimonial":"Our unit velocity doubled within a quarter of the relaunch.","testimonialAuthor":"Head of Sales, Coastal Ventures"},
{"id":"04","slug":"stellar-brands","name":"Stellar Brands","industry":"Lifestyle","location":"Miami, USA","region":"North America","tagline":"Always in season.","color":"#E5E4E2","year":"2025","services":["Social Media","Brand Strategy","Digital Marketing"],"metrics":{"growth":"+421%","reach":"18.1M","engagement":"+289%"},"description":"An omni-channel content engine that turned a regional lifestyle holding company into a category-defining voice.","testimonial":"Every post now feels like a campaign. Every campaign feels inevitable.","testimonialAuthor":"CEO, Stellar Brands"},
{"id":"05","slug":"al-mansour-holdings","name":"Al-Mansour Holdings","industry":"Diversified","location":"Kuwait City, Kuwait","region":"Middle East","tagline":"A legacy, forward.","color":"#D4AF37","year":"2024","services":["Web Development","Brand Strategy","Software"],"metrics":{"growth":"+167%","reach":"4.3M","engagement":"+98%"},"description":"Quiet modernization of a multi-decade family holding — a digital surface that respects legacy while refusing to feel dated.","testimonial":"They handled tradition with the seriousness it deserves.","testimonialAuthor":"Chairman's Office"},
{"id":"06","slug":"gulf-pearl-trading","name":"Gulf Pearl Trading","industry":"Commodities","location":"Kuwait City, Kuwait","region":"Middle East","tagline":"Trade, distilled.","color":"#E6BE8A","year":"2023","services":["Software","Web Development","AI Automation"],"metrics":{"growth":"+223%","reach":"2.1M","engagement":"+134%"},"description":"A B2B commodities platform rebuilt around speed, clarity, and the quiet authority of a house with regional depth.","testimonial":"Internal ops shrank from days to minutes.","testimonialAuthor":"COO, Gulf Pearl Trading"},
{"id":"07","slug":"kuwait-falcon-logistics","name":"Kuwait Falcon Logistics","industry":"Logistics","location":"Kuwait City, Kuwait","region":"Middle East","tagline":"Move with precision.","color":"#B87333","year":"2024","services":["Software","AI Automation","Web Development"],"metrics":{"growth":"+312%","reach":"1.8M","engagement":"+156%"},"description":"A real-time fleet intelligence dashboard paired with a public-facing site that translates regional scale into a global-ready brand.","testimonial":"The dashboard alone is why we switched agencies.","testimonialAuthor":"Director of Operations"},
{"id":"08","slug":"desert-rose-luxury","name":"Desert Rose Luxury","industry":"Hospitality","location":"Kuwait City, Kuwait","region":"Middle East","tagline":"Rarity, ritualized.","color":"#C8A882","year":"2025","services":["Social Media","Brand Strategy","Web Development"],"metrics":{"growth":"+276%","reach":"5.9M","engagement":"+187%"},"description":"A slow-luxury hospitality brand articulated across a portfolio site, campaign content, and a full social surface.","testimonial":"They gave us the one thing money can't usually buy — taste.","testimonialAuthor":"Brand Director"},
{"id":"09","slug":"burj-azure-real-estate","name":"Burj Azure Real Estate","industry":"Real Estate","location":"Dubai, UAE","region":"Middle East","tagline":"Verticality as a lifestyle.","color":"#4A90E2","year":"2024","services":["Web Development","Brand Strategy","Digital Marketing"],"metrics":{"growth":"+389%","reach":"14.2M","engagement":"+231%"},"description":"A property showcase platform that leans into architectural cinematography and programmatic lead flows.","testimonial":"Inventory moves itself now.","testimonialAuthor":"Head of Marketing"},
{"id":"10","slug":"dune-capital-partners","name":"Dune Capital Partners","industry":"Private Equity","location":"Dubai, UAE","region":"Middle East","tagline":"Patient capital. Sharp edges.","color":"#CD853F","year":"2023","services":["Web Development","Brand Strategy"],"metrics":{"growth":"+143%","reach":"1.2M","engagement":"+89%"},"description":"Institutional brand work with an understated, almost editorial tone — built for LPs, not consumers.","testimonial":"The restraint is the product.","testimonialAuthor":"Managing Partner"},
{"id":"11","slug":"emirates-gold-traders","name":"Emirates Gold Traders","industry":"Precious Metals","location":"Dubai, UAE","region":"Middle East","tagline":"Weight in every gram.","color":"#D4AF37","year":"2024","services":["Software","Web Development","AI Automation"],"metrics":{"growth":"+234%","reach":"3.7M","engagement":"+167%"},"description":"A live-pricing trading platform fused with a heritage brand narrative — utility and prestige in one surface.","testimonial":"Traders now land on the site and stay.","testimonialAuthor":"CEO, Emirates Gold"},
{"id":"12","slug":"palm-horizon-hotels","name":"Palm Horizon Hotels","industry":"Hospitality","location":"Dubai, UAE","region":"Middle East","tagline":"Horizon, always included.","color":"#F4E4BC","year":"2025","services":["Web Development","Social Media","Brand Strategy"],"metrics":{"growth":"+298%","reach":"9.8M","engagement":"+213%"},"description":"A booking-first hotel brand site with a content layer that carries itself across reels, stories, and long-form editorials.","testimonial":"ADR is up, but what's really up is brand recall.","testimonialAuthor":"VP Marketing"},
{"id":"13","slug":"dubai-tech-ventures","name":"Dubai Tech Ventures","industry":"Venture Capital","location":"Dubai, UAE","region":"Middle East","tagline":"Founders, first.","color":"#4169E1","year":"2024","services":["Web Development","AI Automation","Brand Strategy"],"metrics":{"growth":"+176%","reach":"2.8M","engagement":"+121%"},"description":"A portfolio platform built around founder stories — less fund, more editorial.","testimonial":"Our deal flow changed character overnight.","testimonialAuthor":"General Partner"},
{"id":"14","slug":"outback-digital","name":"Outback Digital","industry":"Media","location":"Perth, Australia","region":"Oceania","tagline":"Stories from the edge.","color":"#CC5500","year":"2023","services":["Social Media","Web Development","Software"],"metrics":{"growth":"+267%","reach":"7.4M","engagement":"+198%"},"description":"A challenger media brand with a distinctive editorial voice, scaled into a multi-platform content machine.","testimonial":"They gave us shape. The audience did the rest.","testimonialAuthor":"Founder, Outback Digital"},
{"id":"15","slug":"sydney-harbour-group","name":"Sydney Harbour Group","industry":"Luxury Real Estate","location":"Sydney, Australia","region":"Oceania","tagline":"Above the water line.","color":"#5F9EA0","year":"2024","services":["Web Development","Brand Strategy","Digital Marketing"],"metrics":{"growth":"+203%","reach":"4.1M","engagement":"+156%"},"description":"A portfolio surface for high-end waterfront properties, built to convert without ever feeling transactional.","testimonial":"Understated, expensive, exact.","testimonialAuthor":"Principal Broker"},
{"id":"16","slug":"kangaroo-creative","name":"Kangaroo Creative","industry":"Creative Agency","location":"Melbourne, Australia","region":"Oceania","tagline":"Leap-first thinking.","color":"#FF6B35","year":"2025","services":["Brand Strategy","Web Development","Social Media"],"metrics":{"growth":"+189%","reach":"3.2M","engagement":"+174%"},"description":"A peer creative shop with a sharp new mark, a punchy portfolio site, and a content practice that actually gets shared.","testimonial":"Our own rebrand finally caught up to our client work.","testimonialAuthor":"Creative Director"},
{"id":"17","slug":"melbourne-industries","name":"Melbourne Industries","industry":"Manufacturing","location":"Melbourne, Australia","region":"Oceania","tagline":"Built, not bought.","color":"#708090","year":"2023","services":["Software","AI Automation","Web Development"],"metrics":{"growth":"+156%","reach":"1.9M","engagement":"+87%"},"description":"An industrial brand modernized without losing its heft — digitized ops, cleaner story, same credibility.","testimonial":"They made manufacturing look modern, not trendy.","testimonialAuthor":"Operations Director"},
{"id":"18","slug":"bengaluru-biotech","name":"Bengaluru Biotech","industry":"Biotech","location":"Bangalore, India","region":"South Asia","tagline":"Where cells meet code.","color":"#10B981","year":"2024","services":["Software","AI Automation","Web Development"],"metrics":{"growth":"+234%","reach":"1.4M","engagement":"+112%"},"description":"A research-led biotech brand rebuilt around the credibility of its science and the cadence of its publication pipeline.","testimonial":"Investors actually read our updates now.","testimonialAuthor":"CEO, Bengaluru Biotech"},
{"id":"19","slug":"royal-mysore-spices","name":"Royal Mysore Spices","industry":"FMCG","location":"Mysore, India","region":"South Asia","tagline":"Heat with lineage.","color":"#DC143C","year":"2023","services":["Brand Strategy","Social Media","Web Development"],"metrics":{"growth":"+312%","reach":"6.8M","engagement":"+245%"},"description":"A heritage spice brand translated into a modern D2C surface without losing its regional soul.","testimonial":"We finally look as old as we are. And as relevant.","testimonialAuthor":"Third-generation Owner"},
{"id":"20","slug":"karnataka-textiles","name":"Karnataka Textiles","industry":"Textiles","location":"Bangalore, India","region":"South Asia","tagline":"Woven, not printed.","color":"#800020","year":"2024","services":["Web Development","Brand Strategy","Social Media"],"metrics":{"growth":"+198%","reach":"3.4M","engagement":"+143%"},"description":"A B2B textiles house whose online presence now matches the scale of its export business.","testimonial":"Buyers now come in pre-sold.","testimonialAuthor":"Director, Karnataka Textiles"},
{"id":"21","slug":"indiranagar-eats","name":"Indiranagar Eats","industry":"F&B","location":"Bangalore, India","region":"South Asia","tagline":"Neighborhood as menu.","color":"#F97316","year":"2025","services":["Social Media","Web Development","Digital Marketing"],"metrics":{"growth":"+398%","reach":"11.2M","engagement":"+312%"},"description":"A multi-location F&B group with a social presence now as recognizable as its food.","testimonial":"Table bookings are booked a month out.","testimonialAuthor":"Head of Growth"},
{"id":"22","slug":"koramangala-tech-hub","name":"Koramangala Tech Hub","industry":"Coworking","location":"Bangalore, India","region":"South Asia","tagline":"Where Bangalore ships.","color":"#6366F1","year":"2023","services":["Web Development","Software","Social Media"],"metrics":{"growth":"+276%","reach":"2.9M","engagement":"+189%"},"description":"A coworking brand articulated around the startups it houses — community surface first, real estate second.","testimonial":"Occupancy hit 100% in the first 90 days post-relaunch.","testimonialAuthor":"Founder"},
{"id":"23","slug":"mg-road-fashion","name":"MG Road Fashion","industry":"Fashion","location":"Bangalore, India","region":"South Asia","tagline":"Dressed for the city.","color":"#EC4899","year":"2024","services":["Social Media","Brand Strategy","Web Development"],"metrics":{"growth":"+345%","reach":"8.6M","engagement":"+267%"},"description":"A homegrown fashion brand with an Instagram-first content practice and a commerce surface built to convert scrollers.","testimonial":"We became a brand, not a boutique.","testimonialAuthor":"Founder & Designer"},
{"id":"24","slug":"whitefield-it-solutions","name":"Whitefield IT Solutions","industry":"IT Services","location":"Bangalore, India","region":"South Asia","tagline":"Quiet infrastructure.","color":"#0EA5E9","year":"2023","services":["Web Development","Software","AI Automation"],"metrics":{"growth":"+187%","reach":"1.6M","engagement":"+98%"},"description":"A services firm repositioned from vendor to partner — with case studies now worth reading end to end.","testimonial":"Inbound shifted from cold to consultative.","testimonialAuthor":"Head of Business"},
{"id":"25","slug":"jayanagar-jewels","name":"Jayanagar Jewels","industry":"Jewelry","location":"Bangalore, India","region":"South Asia","tagline":"Heirlooms in progress.","color":"#FBBF24","year":"2024","services":["Brand Strategy","Web Development","Social Media"],"metrics":{"growth":"+254%","reach":"5.3M","engagement":"+198%"},"description":"A family jeweler rebuilt around provenance and craft — less showroom, more studio.","testimonial":"Walk-ins now know the collection by name.","testimonialAuthor":"Owner, Jayanagar Jewels"},
{"id":"26","slug":"electronic-city-systems","name":"Electronic City Systems","industry":"Enterprise Software","location":"Bangalore, India","region":"South Asia","tagline":"The ops layer.","color":"#14B8A6","year":"2025","services":["Software","AI Automation","Web Development"],"metrics":{"growth":"+312%","reach":"2.4M","engagement":"+167%"},"description":"A deep-tech enterprise SaaS with a site that finally matches the seriousness of the product.","testimonial":"Enterprise deals closed 30% faster.","testimonialAuthor":"VP Sales"},
{"id":"27","slug":"hsr-innovations","name":"HSR Innovations","industry":"Consumer Tech","location":"Bangalore, India","region":"South Asia","tagline":"Hardware, softened.","color":"#A855F7","year":"2024","services":["Web Development","Social Media","Brand Strategy"],"metrics":{"growth":"+278%","reach":"4.9M","engagement":"+223%"},"description":"A consumer hardware startup launched with a product site, launch campaign, and a community layer all at once.","testimonial":"The launch week did a year of work.","testimonialAuthor":"CEO, HSR Innovations"},
{"id":"28","slug":"mumbai-mercantile","name":"Mumbai Mercantile","industry":"Trading House","location":"Mumbai, India","region":"South Asia","tagline":"The market, mediated.","color":"#EF4444","year":"2023","services":["Software","Web Development","AI Automation"],"metrics":{"growth":"+189%","reach":"2.3M","engagement":"+121%"},"description":"A legacy trading house with a new digital backbone — cleaner flows, sharper brand, same pedigree.","testimonial":"The internal team actually uses the platform.","testimonialAuthor":"Director"},
{"id":"29","slug":"delhi-dynamic-media","name":"Delhi Dynamic Media","industry":"Media","location":"New Delhi, India","region":"South Asia","tagline":"Capital attention.","color":"#F59E0B","year":"2024","services":["Social Media","Web Development","Digital Marketing"],"metrics":{"growth":"+356%","reach":"13.4M","engagement":"+289%"},"description":"A political-cultural media brand with a content engine that hits tempo week after week.","testimonial":"Our numbers doubled. Our voice stayed ours.","testimonialAuthor":"Editor-in-Chief"},
{"id":"30","slug":"chennai-chronicles","name":"Chennai Chronicles","industry":"Publishing","location":"Chennai, India","region":"South Asia","tagline":"Long form, still loved.","color":"#7C3AED","year":"2025","services":["Web Development","Social Media","Brand Strategy"],"metrics":{"growth":"+234%","reach":"5.7M","engagement":"+198%"},"description":"A long-form regional publication with a reading surface that rewards attention and a social cut that travels.","testimonial":"Time on page is up 4x. The internet hasn't killed reading.","testimonialAuthor":"Publisher"},
{"id":"31","slug":"hyderabad-hype","name":"Hyderabad Hype","industry":"Events","location":"Hyderabad, India","region":"South Asia","tagline":"The night, on tempo.","color":"#EC4899","year":"2024","services":["Social Media","Brand Strategy","Digital Marketing"],"metrics":{"growth":"+412%","reach":"9.7M","engagement":"+334%"},"description":"An events and nightlife brand articulated across a ticketing surface, a social layer, and a season of campaigns.","testimonial":"Every drop sells out. We don't advertise them — we announce them.","testimonialAuthor":"Founder"},
{"id":"32","slug":"goa-getaways","name":"Goa Getaways","industry":"Travel","location":"Goa, India","region":"South Asia","tagline":"Slow, with Wi-Fi.","color":"#06B6D4","year":"2025","services":["Web Development","Social Media","Brand Strategy"],"metrics":{"growth":"+287%","reach":"7.9M","engagement":"+256%"},"description":"A travel brand positioned around slow stays and long weekends — a booking surface that sells mood, not rooms.","testimonial":"We sold out the monsoon season. That's never happened.","testimonialAuthor":"Head of Stays"}
];

(function () {
  const host = document.querySelector('.work-grid[data-client-slug]');
  if (!host) return;
  const slug = host.getAttribute('data-client-slug');
  const c = window.NOIR_CLIENTS.find(x => x.slug === slug);
  if (!c) return;

  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const hexToRgba = (hex, a) => {
    const v = hex.replace('#', '');
    const n = parseInt(v.length === 3 ? v.split('').map(c => c + c).join('') : v, 16);
    return `rgba(${(n>>16)&255}, ${(n>>8)&255}, ${n&255}, ${a})`;
  };

  const accent = c.color;
  const softTone = hexToRgba(accent, 0.14);
  const dimTone = hexToRgba(accent, 0.45);
  const nameShort = c.name.split(' ')[0];
  const letter2 = c.name.split(' ').map(w => w[0]).join('').slice(0, 2);
  const urlSlug = `www.${c.slug.replace(/-/g, '')}.com`;
  const year = c.year;
  const metricsKeys = Object.keys(c.metrics);
  const metric1 = c.metrics[metricsKeys[0]];
  const metric2 = c.metrics[metricsKeys[1]];
  const metric3 = c.metrics[metricsKeys[2]];

  const html = `
<div class="artifact span-8">
  <div class="art-tag">Website</div><div class="art-num">A.01</div>
  <div class="art-canvas">
    <div class="mock-browser">
      <div class="chrome"><i></i><i></i><i></i><div class="url">${urlSlug}</div></div>
      <div class="body">
        <div class="topbar"><div class="logo-dot" style="background:${accent}"></div><div class="nav-dots"><span></span><span></span><span></span><span></span></div></div>
        <div class="hero-band">${esc(c.name.split(' ')[0])} <em>${esc(c.name.split(' ').slice(1).join(' ') || '&middot;')}</em></div>
        <div class="copy-bars"><span></span><span></span><span></span></div>
        <div class="cta" style="background:${accent}">Discover</div>
      </div>
    </div>
  </div>
  <div class="art-caption"><b>Marketing site</b><span>.com &middot; ${year}</span></div>
</div>

<div class="artifact span-4">
  <div class="art-tag">Mobile App</div><div class="art-num">A.02</div>
  <div class="art-canvas">
    <div class="mock-phone" style="--accent:${accent}; --accent-ghost:${softTone}">
      <div class="scr">
        <div class="app-head"><span>${esc(letter2)}</span><span>9:41</span></div>
        <div class="app-title">Today, <em>at a glance.</em></div>
        <div class="app-card" style="border-color:${dimTone}">
          <div class="row"><span>${esc(metricsKeys[0].toUpperCase())}</span><span>24H</span></div>
          <div class="big-num">${esc(metric1)}</div>
          <div class="bar-chart"><b></b><b></b><b></b><b></b><b></b><b></b><b></b><b></b><b></b></div>
        </div>
        <div class="app-list"><div>Sessions &middot; 12.8k</div><div>New users &middot; 3.4k</div><div>Conv. &middot; 4.2%</div></div>
      </div>
    </div>
  </div>
  <div class="art-caption"><b>Native app</b><span>iOS &middot; ${year}</span></div>
</div>

<div class="artifact span-4">
  <div class="art-tag">Instagram Grid</div><div class="art-num">A.03</div>
  <div class="art-canvas">
    <div class="mock-ig" style="--accent:${accent}; --accent-ghost:${softTone}">
      <div class="tile logo"><div class="t-label">${esc(letter2)}</div><div class="t-meta">00</div></div>
      <div class="tile accent"><div class="t-label">${esc(c.tagline.split(' ').slice(0,2).join(' '))}</div><div class="t-meta">01</div></div>
      <div class="tile photo"><div class="t-label" style="opacity:0.5">Vol. ${esc(c.id)}</div><div class="t-meta">02</div></div>
      <div class="tile photo"><div class="t-label" style="opacity:0.5"><em>Series</em></div><div class="t-meta">03</div></div>
      <div class="tile"><div class="t-label">${esc(c.industry)}</div><div class="t-meta">04</div></div>
      <div class="tile accent"><div class="t-label" style="font-size:8px">${esc(metric1)}</div><div class="t-meta">05</div></div>
      <div class="tile photo"><div class="t-label" style="opacity:0.5">&mdash;</div><div class="t-meta">06</div></div>
      <div class="tile"><div class="t-label" style="font-family:var(--mono); font-size:8px; letter-spacing:0.1em">${esc(c.location.split(',')[0])}</div><div class="t-meta">07</div></div>
      <div class="tile logo"><div class="t-label" style="font-size:10px; color:${accent}"><em>${esc(nameShort)}</em></div><div class="t-meta">08</div></div>
    </div>
  </div>
  <div class="art-caption"><b>Social system</b><span>9-up &middot; ${year}</span></div>
</div>

<div class="artifact span-4">
  <div class="art-tag">Landing Page</div><div class="art-num">A.04</div>
  <div class="art-canvas">
    <div class="mock-landing" style="--accent-ghost:${softTone}">
      <div class="ln-hero">
        <div class="ln-title">${esc(c.tagline.replace('.','').split(' ').slice(0,2).join(' '))} <em>${esc(c.tagline.replace('.','').split(' ').slice(2).join(' ') || '&mdash;')}</em></div>
        <div class="ln-sub">${esc(c.industry)} &middot; ${esc(year)}</div>
      </div>
      <div class="ln-grid">
        <div><span>Scale</span><span class="num" style="color:${accent}">${esc(metric1.replace(/^\+/, ''))}</span></div>
        <div><span>Reach</span><span class="num" style="color:${accent}">${esc(metric2.replace(/^\+/, ''))}</span></div>
        <div><span>Lift</span><span class="num" style="color:${accent}">${esc(metric3.replace(/^\+/, ''))}</span></div>
      </div>
    </div>
  </div>
  <div class="art-caption"><b>Campaign page</b><span>Q3 &middot; ${year}</span></div>
</div>

<div class="artifact span-4">
  <div class="art-tag">Dashboard</div><div class="art-num">A.05</div>
  <div class="art-canvas">
    <div class="mock-dash" style="--accent:${accent}; --accent-ghost:${softTone}">
      <div class="dash-top"><span class="dot"></span> ${esc(c.slug.toUpperCase().replace(/-/g,' &middot; '))} &middot; ADMIN</div>
      <div class="dash-side"><i></i><i></i><i></i><i></i><i></i><i></i></div>
      <div class="dash-main">
        <div class="tile"><span class="lab">${esc(metricsKeys[0])}</span><span class="val"><em>${esc(metric1)}</em></span></div>
        <div class="tile"><span class="lab">${esc(metricsKeys[1])}</span><span class="val">${esc(metric2)}</span></div>
        <div class="tile chart-tile">
          <span class="lab">Trend &middot; 12w</span>
          <div class="chart">
            <svg viewBox="0 0 200 60" preserveAspectRatio="none">
              <polyline points="0,48 18,44 34,40 52,38 70,30 88,32 108,22 126,24 146,14 168,18 188,8 200,12" fill="none" stroke="${accent}" stroke-width="1.5"></polyline>
              <polyline points="0,48 18,44 34,40 52,38 70,30 88,32 108,22 126,24 146,14 168,18 188,8 200,12 200,60 0,60" fill="${softTone}" stroke="none"></polyline>
            </svg>
          </div>
        </div>
      </div>
    </div>
  </div>
  <div class="art-caption"><b>Ops console</b><span>Web &middot; ${year}</span></div>
</div>

<div class="artifact span-4">
  <div class="art-tag">Brand System</div><div class="art-num">A.06</div>
  <div class="art-canvas">
    <div class="mock-brand" style="--accent:${accent}">
      <div class="swatch" style="background:${accent}; color:#0a0a0a"><span class="code">${esc(accent.toUpperCase())}</span><span class="name">Primary</span></div>
      <div class="swatch" style="background:#0a0a0a; color:#e8e6e3"><span class="code">#0A0A0A</span><span class="name">Ink</span></div>
      <div class="swatch" style="background:#e8e6e3; color:#0a0a0a"><span class="code">#E8E6E3</span><span class="name">Paper</span></div>
      <div class="type-specimen">Aa <em>Bb</em></div>
    </div>
  </div>
  <div class="art-caption"><b>Identity</b><span>System &middot; ${year}</span></div>
</div>

<div class="artifact span-4">
  <div class="art-tag">Ad Creative</div><div class="art-num">A.07</div>
  <div class="art-canvas">
    <div class="mock-ad" style="--accent:${accent}; --accent-ghost:${softTone}; --accent-dim:${dimTone}">
      <div class="ad-top"><span>${esc(c.id)} / 32</span><span>${esc(year)}</span></div>
      <div class="ad-title">${esc(c.tagline.split(' ').slice(0,-1).join(' '))} <em>${esc(c.tagline.split(' ').slice(-1)[0])}</em></div>
      <div class="ad-cta">Learn more</div>
    </div>
  </div>
  <div class="art-caption"><b>Paid creative</b><span>4 : 5 &middot; ${year}</span></div>
</div>

<div class="artifact span-4">
  <div class="art-tag">Story Campaign</div><div class="art-num">A.08</div>
  <div class="art-canvas">
    <div class="mock-story" style="--accent:${accent}">
      <div class="frame"><div class="tick"><b style="width:100%"></b></div><h5>Chapter <em>I.</em></h5><div class="sub">OPEN</div></div>
      <div class="frame"><div class="tick"><b style="width:60%"></b></div><h5>The <em>ritual</em></h5><div class="sub">02</div></div>
      <div class="frame"><div class="tick"><b style="width:30%"></b></div><h5>In <em>situ</em></h5><div class="sub">03</div></div>
      <div class="frame"><div class="tick"><b style="width:10%"></b></div><h5>Close</h5><div class="sub">04</div></div>
    </div>
  </div>
  <div class="art-caption"><b>9 : 16 Series</b><span>Reels &middot; ${year}</span></div>
</div>

<div class="artifact span-4">
  <div class="art-tag">Automation</div><div class="art-num">A.09</div>
  <div class="art-canvas">
    <div class="mock-flow" style="--accent:${accent}; --accent-ghost:${softTone}; --accent-dim:${dimTone}">
      <div class="fl-row"><div class="node">Event</div><div class="arr"></div><div class="node active">AI Agent</div><div class="arr"></div><div class="node">CRM</div></div>
      <div class="fl-row"><div class="node">Trigger &middot; ${esc(metricsKeys[0])}</div><div class="arr"></div><div class="node active">Classify</div><div class="arr"></div><div class="node">Route</div></div>
      <div class="fl-row"><div class="node">Score</div><div class="arr"></div><div class="node active">Publish</div><div class="arr"></div><div class="node">Report</div></div>
    </div>
  </div>
  <div class="art-caption"><b>AI workflow</b><span>v2 &middot; ${year}</span></div>
</div>

<div class="artifact span-4">
  <div class="art-tag">Newsletter</div><div class="art-num">A.10</div>
  <div class="art-canvas">
    <div class="mock-mail" style="--accent:${accent}">
      <div class="mm-head"><span>${esc(c.id)} / 32</span><b>${esc(nameShort)}</b></div>
      <div class="mm-body">
        <div class="mm-title">${esc(c.tagline.split(' ').slice(0,2).join(' '))} <em>${esc(c.tagline.split(' ').slice(-1)[0])}</em></div>
        <div class="mm-line"></div><div class="mm-line"></div><div class="mm-line"></div>
        <div class="mm-cta">Read the issue</div>
      </div>
    </div>
  </div>
  <div class="art-caption"><b>Editorial email</b><span>Monthly &middot; ${year}</span></div>
</div>

<div class="artifact span-4">
  <div class="art-tag">Editorial</div><div class="art-num">A.11</div>
  <div class="art-canvas">
    <div class="mock-editorial" style="--accent:${accent}">
      <div class="ed-top"><span>Issue ${esc(c.id)}</span><span>${esc(year)}</span></div>
      <div class="ed-title">${esc(c.name)} &mdash; <em>${esc(c.tagline)}</em></div>
      <div class="ed-columns">
        <p>${esc(c.description.slice(0, Math.min(c.description.length, 240)))}</p>
        <p>${esc(c.description.slice(Math.min(c.description.length, 240)))} ${esc(c.testimonial.slice(0, 80))}</p>
      </div>
      <div class="pull">&ldquo;${esc(c.testimonial)}&rdquo;</div>
    </div>
  </div>
  <div class="art-caption"><b>Long-form feature</b><span>Vol. I &middot; ${year}</span></div>
</div>

<div class="artifact span-4">
  <div class="art-tag">Poster</div><div class="art-num">A.12</div>
  <div class="art-canvas">
    <div class="mock-poster" style="--accent:${accent}; --accent-ghost:${softTone}">
      <div class="pos-top"><span>${esc(nameShort.toUpperCase())}</span><span>${esc(year)}</span></div>
      <div class="pos-title">${esc(c.tagline.replace('.','').split(' ').slice(0,-1).join(' '))}<br/><em>${esc(c.tagline.replace('.','').split(' ').slice(-1)[0])}.</em></div>
      <div class="pos-bottom"><span>${esc(c.location)}</span><span>${esc(c.id)} / 32</span></div>
    </div>
  </div>
  <div class="art-caption"><b>Out-of-home</b><span>Print &middot; ${year}</span></div>
</div>
`;
  host.innerHTML = html;
})();
