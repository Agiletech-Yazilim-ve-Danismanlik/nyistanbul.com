// Hizmet sayfalarını index.html'deki hizmet bloklarından üretir.
// Kullanım (site klasöründe):  node tools/build-pages.js
// index.html'de bir hizmet metnini değiştirdikten sonra çalıştırın.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const SITE = 'https://nyistanbul.com';
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

const services = [
  {
    id: 'tasdik', file: 'tasdik_ve_tespit_hizmetleri.html',
    title: 'Tasdik ve Tespit Hizmetleri | KDV İade ve Beyanname Tasdiki – Nebahat Yavaş YMM',
    desc: 'Yeminli Mali Müşavir tasdik ve tespit hizmetleri: KDV ve ÖTV iade tasdiki, gelir ve kurumlar vergisi beyanname tasdiki, sermaye artırımı tespit raporları, yatırım teşvik belgesi işlemleri. Şişli, İstanbul.'
  },
  {
    id: 'danismanlik', file: 'danismanlik_hizmetleri.html',
    title: 'Vergi Danışmanlığı Hizmetleri | Nebahat Yavaş – Yeminli Mali Müşavir',
    desc: 'Gelir, kurumlar, KDV, BSMV vergi danışmanlığı; uluslararası vergi anlaşmaları, serbest bölge, teşvik ve proje danışmanlığı, yabancı sermayeli şirketlere danışmanlık. Şişli, İstanbul.'
  },
  {
    id: 'vergi-planlamasi', file: 'vergi_planlamasi.html',
    title: 'Vergi Planlaması | Nebahat Yavaş – Yeminli Mali Müşavir, İstanbul',
    desc: 'Mevcut ve planlanan faaliyetler, gelirler ve servet dikkate alınarak vergi kanunlarına uygun vergi planlaması. Yeminli Mali Müşavir Nebahat Yavaş, Şişli, İstanbul.'
  },
  {
    id: 'sirket-islemleri', file: 'sirket_kurulus_ve_esas_sozlesme_degisiklik_islemleri.html',
    title: 'Şirket Kuruluşu ve Esas Sözleşme Değişiklik İşlemleri | Nebahat Yavaş YMM',
    desc: 'Yerli ve yabancı sermayeli şirket kuruluşu; adres değişikliği, pay devri, sermaye artışı, şekil değiştirme, birleşme, devir ve bölünme işlemleri. Şişli, İstanbul.'
  },
  {
    id: 'uyusmazlik', file: 'vergi_uyusmazligi_ve_uzlasma_hizmetleri.html',
    title: 'Vergi Uyuşmazlığı ve Uzlaşma Hizmetleri | Nebahat Yavaş – Yeminli Mali Müşavir',
    desc: 'Vergi incelemesi sırasında ve sonrasında danışmanlık, tarhiyat öncesi ve sonrası uzlaşma, vergi davası aşamasında destek. Yeminli Mali Müşavir Nebahat Yavaş, Şişli, İstanbul.'
  }
];

function extract(id) {
  const re = new RegExp('<details class="service" id="' + id + '">([\\s\\S]*?)</details>');
  const m = index.match(re);
  if (!m) throw new Error('Hizmet bloğu bulunamadı: ' + id);
  const name = m[1].match(/<span class="s-title">([\s\S]*?)<\/span>/)[1].trim();
  const bodyMatch = m[1].match(/<div class="service-body[^"]*">[\s\S]*<\/div>/);
  let body = bodyMatch[0].replace(/\s*<p class="more">[\s\S]*?<\/p>/, '');
  return { name, body };
}

const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

for (const s of services) {
  const { name, body } = extract(s.id);
  s.name = name;
  s.body = body;
}

for (const s of services) {
  const url = `${SITE}/${s.file}`;
  const others = services.filter(o => o !== s)
    .map(o => `            <li><a href="${o.file}">${o.name}</a></li>`).join('\n');
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        name: s.name,
        serviceType: s.name,
        description: s.desc,
        url,
        provider: { '@id': `${SITE}/#isletme` },
        areaServed: { '@type': 'City', name: 'İstanbul' }
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Ana Sayfa', item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, name: 'Hizmetler', item: `${SITE}/#hizmetler` },
          { '@type': 'ListItem', position: 3, name: s.name, item: url }
        ]
      }
    ]
  };

  const html = `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${s.title}</title>
  <meta name="description" content="${esc(s.desc)}">
  <meta name="robots" content="index, follow">
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="tr_TR">
  <meta property="og:site_name" content="Nebahat Yavaş – Yeminli Mali Müşavir">
  <meta property="og:title" content="${esc(s.title)}">
  <meta property="og:description" content="${esc(s.desc)}">
  <meta property="og:url" content="${url}">
  <meta name="twitter:card" content="summary">
  <meta name="theme-color" content="#14213d">
  <link rel="icon" href="favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="style.css">
  <script type="application/ld+json">
${JSON.stringify(ld, null, 2)}
  </script>
</head>
<body>
  <a class="skip" href="#main">İçeriğe geç</a>

  <header class="site-header">
    <div class="container header-inner">
      <a class="brand" href="index.html" aria-label="Ana sayfa">
        <span class="brand-mark" aria-hidden="true">NY</span>
        <span class="brand-text">Nebahat Yavaş <small>YMM</small></span>
      </a>
      <nav class="nav" aria-label="Ana menü">
        <a href="index.html#hakkimda">Hakkımda</a>
        <a href="index.html#hizmetler">Hizmetler</a>
        <a href="index.html#iletisim" class="nav-cta">İletişim</a>
      </nav>
    </div>
  </header>

  <main id="main" class="page">
    <section class="page-hero">
      <div class="container">
        <nav class="breadcrumb" aria-label="Sayfa yolu">
          <a href="index.html">Ana Sayfa</a> <span aria-hidden="true">/</span>
          <a href="index.html#hizmetler">Hizmetler</a> <span aria-hidden="true">/</span>
          <span aria-current="page">${s.name}</span>
        </nav>
        <h1><span class="eyebrow">Yeminli Mali Müşavir · Şişli / İstanbul</span> ${s.name}</h1>
      </div>
    </section>

    <section class="section page-content">
      <div class="container">
        ${s.body}

        <aside class="cta">
          <div>
            <h2>Bilgi almak için</h2>
            <p>Nebahat Yavaş – Yeminli Mali Müşavir</p>
          </div>
          <div class="cta-actions">
            <a class="btn btn-primary" href="tel:+902122965923">0 212 296 59 23</a>
            <a class="btn btn-ghost" href="mailto:nebahatyavas@nyistanbul.com">E-posta gönderin</a>
          </div>
        </aside>

        <nav class="other-services" aria-label="Diğer hizmetler">
          <h2>Diğer hizmetlerimiz</h2>
          <ul>
${others}
          </ul>
        </nav>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <span>© <span id="year">2026</span> Nebahat Yavaş · Yeminli Mali Müşavir · Halaskargazi Cad. No: 18, Şişli / İstanbul · <a href="tel:+902122965923">0 212 296 59 23</a></span>
      <span class="footer-links"><a href="index.html">Ana sayfa</a> <a class="credit" href="https://agiletech.com.tr" target="_blank" rel="noopener"><img src="img/agiletech-logo.png" alt="AgileTech" width="86" height="20" loading="lazy"></a></span>
    </div>
  </footer>
  <script>document.getElementById('year').textContent = new Date().getFullYear();</script>
</body>
</html>
`;
  fs.writeFileSync(path.join(root, s.file), html, 'utf8');
  console.log('yazıldı:', s.file);
}

// sitemap.xml
const today = new Date().toISOString().slice(0, 10);
const urls = [`${SITE}/`, ...services.map(s => `${SITE}/${s.file}`)];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u, i) => `  <url>
    <loc>${u}</loc>
    <lastmod>${today}</lastmod>
    <priority>${i === 0 ? '1.0' : '0.8'}</priority>
  </url>`).join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(root, 'sitemap.xml'), sitemap, 'utf8');
console.log('yazıldı: sitemap.xml');
