// ============================================================
// Kartela sayfalarını üretir: kartela/<slug>.html (16 sayfa) ve sitemap.xml.
// Veri kaynağı: assets/js/kartela-data.js (sitedeki katalogla aynı).
// Çalıştırma (depo kökünden):  node scripts/kartela-sayfalari.mjs
// Kartela eklenince/değişince yeniden çalıştırın; üretilen dosyaları da işleyin.
// ============================================================
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://www.zentekstil.tr';
const BUGUN = new Date().toISOString().slice(0, 10);

const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(KOK, 'assets/js/kartela-data.js'), 'utf8'), ctx);
const VERI = ctx.window.ZEN_KARTELALAR;
const WA = ctx.window.ZEN_ILETISIM.whatsapp;

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// "BAKLAVA · KARE · YÖNSÜZ" → "BAKLAVA, KARE ve YÖNSÜZ"
const adMetni = (ad) => {
    const p = ad.split(' · ');
    return p.length < 2 ? ad : p.slice(0, -1).join(', ') + ' ve ' + p[p.length - 1];
};
const kucuk = (s) => s.toLocaleLowerCase('tr');

// Başlıkta kumaş adını tekrar etmemek için kısa tür (ör. "ŞAL DESEN GOBLEN Şal Desen Goblen ..." olmasın)
const KISA_TUR = { k09: 'Minder Kumaşı', k11: 'Döşemelik Kumaş', k14: 'Döşemelik Kumaş', k15: 'Döşemelik Kumaş', k16: 'Kapitone Kadife Kumaş' };
// Google başlığı ~60, açıklamayı ~155 karakterde keser
function baslikYap(k, ad) {
    const tur = KISA_TUR[k.id] || k.seoTur;
    const adaylar = [
        `${ad} ${tur}${k.renk ? `, ${k.renk} Renk` : ''} | Zen Tekstil`,
        `${ad} ${tur} | Zen Tekstil`,
        `${ad} ${tur.replace(/^Döşemelik /, '').replace(/ Döşemelik/, '')} | Zen Tekstil`,
        `${ad} | Zen Tekstil`,
    ];
    return adaylar.find((b) => b.length <= 60) || adaylar[adaylar.length - 1];
}
function aciklamaYap(k, ad) {
    const parcalar = [
        `${ad}: ${k.kisa.replace(/\.$/, '')}${k.renk && !/\d|renk/i.test(k.kisa) ? `, ${k.renk} renk` : ''}.`,
        "Bursa'dan top ve metre ile satış, her ile kargo.",
        "Numune ve fiyat için WhatsApp'tan yazın.",
    ];
    let metin = parcalar[0];
    for (const p of parcalar.slice(1)) if ((metin + ' ' + p).length <= 155) metin += ' ' + p;
    return metin;
}

function sayfa(k) {
    const ad = adMetni(k.ad);
    const baslik = baslikYap(k, ad);
    const aciklama = aciklamaYap(k, ad);
    const url = `${SITE}/kartela/${k.slug}.html`;
    const ogResim = `${SITE}/assets/kartela/og/${k.id}.jpg`;
    const waMetin = encodeURIComponent(`Merhaba, ${k.ad} kartelası için fiyat ve numune bilgisi alabilir miyim?`);
    const ld = {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'WebPage', '@id': url, url, name: baslik, description: aciklama, inLanguage: 'tr-TR',
                primaryImageOfPage: { '@type': 'ImageObject', url: `${SITE}/assets/kartela/img/${k.id}-800.webp`, width: 800, height: 1000, caption: `${ad} kartelası` },
                isPartOf: { '@type': 'WebSite', name: 'Zen Tekstil', url: `${SITE}/` },
                breadcrumb: { '@id': `${url}#yol` },
            },
            {
                '@type': 'BreadcrumbList', '@id': `${url}#yol`,
                itemListElement: [
                    { '@type': 'ListItem', position: 1, name: 'Ana Sayfa', item: `${SITE}/` },
                    { '@type': 'ListItem', position: 2, name: 'Kartelalar', item: `${SITE}/kumaslar.html` },
                    { '@type': 'ListItem', position: 3, name: ad, item: url },
                ],
            },
        ],
    };
    const benzer = [...VERI.filter((x) => x.id !== k.id && x.tur === k.tur), ...VERI.filter((x) => x.id !== k.id && x.tur !== k.tur)].slice(0, 4);
    const gorseller = [k.id, k.ekGorsel].filter(Boolean).map((id, i) =>
        `<img src="../assets/kartela/img/${id}-800.webp" width="800" height="1000" ${i ? 'loading="lazy" ' : 'fetchpriority="high" '}decoding="async" alt="${esc(ad)} döşemelik kumaş kartelası${k.ekGorsel ? ` ${i + 1}` : ''}, kodlarıyla">`).join('\n                    ');

    return `<!DOCTYPE html>
<html lang="tr">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${esc(baslik)}</title>
    <meta name="description" content="${esc(aciklama)}" />
    <link rel="canonical" href="${url}" />
    <link rel="icon" href="../favicon.ico" sizes="48x48" />
    <link rel="icon" type="image/png" sizes="32x32" href="../assets/images/favicon-32.png" />
    <link rel="apple-touch-icon" href="../apple-touch-icon.png" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Zen Tekstil" />
    <meta property="og:locale" content="tr_TR" />
    <meta property="og:title" content="${esc(baslik)}" />
    <meta property="og:description" content="${esc(aciklama)}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${ogResim}" />
    <meta name="twitter:card" content="summary_large_image" />
    <script type="application/ld+json">${JSON.stringify(ld)}</script>

    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&display=swap&subset=latin,latin-ext" rel="stylesheet" />
    <link rel="stylesheet" href="../assets/css/styles.css" />
    <link rel="stylesheet" href="../assets/css/yeni-tasarim.css" />
    <link rel="stylesheet" href="../assets/css/tailwind.css" />
</head>
<body class="bg-cream text-ink">
    <!-- Bu sayfa scripts/kartela-sayfalari.mjs ile üretildi; elle değiştirmeyin. -->
    <header class="nav-dark sticky top-0 z-50 bg-ink text-cream border-b border-white/10">
        <div class="max-w-7xl mx-auto flex items-center justify-between px-4 lg:px-8 h-16 lg:h-20">
            <a href="../index.html" class="flex items-center gap-3 shrink-0" aria-label="Zen Tekstil ana sayfa">
                <img src="../assets/images/zen-logo-128.webp" width="48" height="48" alt="" class="zen-logo-img">
                <span class="font-display text-xl lg:text-2xl font-bold tracking-wide">ZEN <span class="text-bronze-light">TEKSTİL</span></span>
            </a>
            <nav class="hidden md:flex items-center gap-6 lg:gap-8 font-medium text-[15px]" aria-label="Ana menü">
                <a href="../index.html" class="nav-link">Ana Sayfa</a>
                <a href="../index.html#kartelalar" class="nav-link">Kartelalar</a>
                <a href="../index.html#toptan" class="nav-link">Toptan</a>
                <a href="../hakkimizda.html" class="nav-link">Hakkımızda</a>
                <a href="../iletisim.html" class="nav-link">İletişim</a>
            </nav>
            <a href="../index.html#kartelalar" class="md:hidden text-sm font-semibold bg-cream text-ink px-4 py-2 rounded-full">Tüm kartelalar</a>
        </div>
    </header>

    <main>
        <section class="py-8 lg:py-14">
            <div class="max-w-6xl mx-auto px-4 lg:px-8">
                <nav class="zks-yol" aria-label="Sayfa yolu">
                    <a href="../index.html">Ana Sayfa</a> › <a href="../kumaslar.html">Kartelalar</a> › <span>${esc(ad)}</span>
                </nav>
                <p class="mt-6 text-xs font-semibold uppercase tracking-[0.22em] text-bronze-dark">${esc(k.turAd)}</p>
                <h1 class="font-display text-3xl lg:text-5xl font-medium leading-tight mt-2">${esc(ad)} <span class="block text-lg lg:text-2xl text-ink-soft mt-1">${esc(kucuk(k.seoTur))}</span></h1>
                <div class="mt-6 grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] gap-8 lg:gap-14 items-start">
                    <div class="zks-medya">
                    ${gorseller}
                        <video src="../assets/kartela/video/${k.id}.mp4" poster="../assets/kartela/img/${k.id}-800.webp" controls muted playsinline loop preload="none" aria-label="${esc(ad)} kartela videosu"></video>
                    </div>
                    <div class="lg:sticky lg:top-28">
                        ${k.renk ? `<p class="font-semibold">${k.renk} renk ve desen</p>` : ''}
                        <p class="mt-3 text-ink-soft leading-relaxed">${esc(k.uzun)}</p>
                        <p class="mt-3 text-ink-soft leading-relaxed">Bursa'dan bir metreden tam topa satıyor, Türkiye'nin her yerine kargoluyoruz.</p>

                        <h2 class="mt-8 text-sm font-semibold tracking-wide">Karteladaki kodlar <span class="font-normal text-ink-muted">(numune için dokunun)</span></h2>
                        <div class="zks-kodlar mt-3">
                            ${(k.kodlar || []).map((kod) => `<button type="button" class="zk2-kod" data-numune-kod="${esc(kod)}" data-kartela="${esc(k.ad)}" aria-pressed="false">${esc(kod)}</button>`).join('\n                            ')}
                        </div>
                        ${k.kodNot ? `<p class="mt-3 text-sm text-ink-muted">${esc(k.kodNot)}</p>` : ''}
                        <div class="mt-8 flex flex-wrap gap-3">
                            <a class="zk2-btn zk2-btn--wa" href="https://wa.me/${WA}?text=${waMetin}" target="_blank" rel="noopener">Fiyat ve numune için WhatsApp</a>
                            <a class="zk2-btn zk2-btn--cizgi" href="tel:+905327081625">Bizi arayın</a>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <section class="py-12 lg:py-16 bg-cream-dark" aria-labelledby="diger-baslik">
            <div class="max-w-6xl mx-auto px-4 lg:px-8">
                <h2 id="diger-baslik" class="font-display text-2xl lg:text-3xl font-medium">Diğer kartelalarımız</h2>
                <div class="zks-diger mt-6">
                    ${benzer.map((b) => `<a href="${b.slug}.html"><img src="../assets/kartela/img/${b.id}-440.webp" width="440" height="550" loading="lazy" decoding="async" alt="${esc(adMetni(b.ad))} kartelası"><span>${esc(adMetni(b.ad))}</span></a>`).join('\n                    ')}
                </div>
                <a href="../index.html#kartelalar" class="inline-flex mt-8 text-sm font-semibold text-bronze-dark hover:text-ink">Tüm kartelaları görün →</a>
            </div>
        </section>
    </main>

    <footer class="bg-ink text-cream/70 py-10 border-t-4 border-bronze">
        <div class="max-w-6xl mx-auto px-4 lg:px-8 text-sm leading-relaxed">
            <p class="font-display text-lg text-cream">Zen Tekstil</p>
            <p class="mt-2">Altınova Fuar Cad. No:61, Ofis 5236, Osmangazi / Bursa · <a href="tel:+905327081625" class="hover:text-cream">0 (532) 708 16 25</a></p>
            <p class="mt-1">Pzt–Cum 09:00–18:00 · Cmt 09:00–13:00</p>
        </div>
    </footer>

    <a href="https://wa.me/${WA}" target="_blank" rel="noopener" aria-label="WhatsApp ile bize yazın"
       class="fixed bottom-4 left-4 z-40 inline-flex items-center gap-2 bg-[#1EBE5B] hover:bg-[#17a84f] text-white font-semibold text-sm pl-4 pr-5 h-12 rounded-full shadow-lifted transition">WhatsApp</a>

    <script>window.ZEN_KOK = '../';</script>
    <script src="../assets/js/kartela-data.js"></script>
    <script src="../assets/js/numune-sepeti.js"></script>
</body>
</html>
`;
}

fs.mkdirSync(path.join(KOK, 'kartela'), { recursive: true });
for (const k of VERI) fs.writeFileSync(path.join(KOK, 'kartela', `${k.slug}.html`), sayfa(k));

// sitemap.xml: sabit sayfalar + kartela sayfaları
const sabit = ['', 'kumaslar.html', 'hakkimizda.html', 'iletisim.html'];
const urller = [...sabit.map((p) => `${SITE}/${p}`), ...VERI.map((k) => `${SITE}/kartela/${k.slug}.html`)];
fs.writeFileSync(path.join(KOK, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urller.map((u) => `    <url>\n        <loc>${u}</loc>\n        <lastmod>${BUGUN}</lastmod>\n    </url>`).join('\n')}
</urlset>
`);
console.log(`${VERI.length} kartela sayfası ve sitemap.xml yazıldı.`);
