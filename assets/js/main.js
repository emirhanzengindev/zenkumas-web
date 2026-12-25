// ============================================================
// Zen Tekstil - Main JavaScript
// Merkezi script: header, kullanıcı alanı, slider, kumaş kartları,
// filtreleme ve chatbot tüm sayfalarda bu dosyadan yönetilir.
// ============================================================

// ============================================================
// DİNAMİK ÜRÜN KATMANI (Aşama 6 entegrasyonu)
// Ürünler artık PostgreSQL'den (public API) gelir; sabit veri KULLANILMAZ.
// Alan eşleşmesi GERÇEK API yanıtından türetilir:
//   GET /api/kumaslar → [{ id, kumas_adi, kumas_renk, kumas_url, kumas_fiyat,
//                           kumas_stok, [kumas_kategori], [kumas_aciklama],
//                           created_at, updated_at }]
// kumas_kategori / kumas_aciklama backend public projeksiyonunda yoksa null
// kalır → arayüz zarif biçimde düşer (kategori filtresi yalnızca "Tüm Kumaşlar",
// kartta açıklama satırı gizli). API bu alanları döndürmeye başladığında
// frontend DEĞİŞMEDEN otomatik devreye girer (ileri uyumlu).
// ============================================================

// Global değişkenler
let tumKumaslar = [];

// Kısa yardımcılar
const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => Array.from(el.querySelectorAll(sel));

// Görsel yoksa/bozuksa kullanılacak placeholder (mevcut var).
const FALLBACK_IMG = 'assets/images/placeholder.svg';

// XSS koruması: API'den (admin girdisi) gelen metni HTML'e yazmadan önce kaçır.
function esc(value) {
    if (value === null || value === undefined) return '';
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// Yalnızca http/https görsel adresi kabul et; diğerini placeholder'a çevir.
// (javascript: / data: şemalı url enjeksiyonunu yapısal olarak keser.)
function safeImg(url) {
    const s = String(url || '').trim();
    return /^https?:\/\//i.test(s) ? s : FALLBACK_IMG;
}

// Backend ürününü kart bileşeninin beklediği yapıya çeviren TEK normalize noktası.
function normalizeFabric(f) {
    const kategori = f.kumas_kategori ? String(f.kumas_kategori).trim() : '';
    // Görsel kaynağı: admin panelinde yüklenen gerçek fotoğraflar 'fotograflar'
    // dizisindedir. Ana görsel = ana=TRUE kayıt (yoksa ilk), ikincil = ana olmayan
    // ilk kayıt. 'fotograflar' boşsa (eski/legacy veri) kumas_url / ana_foto_url'a
    // düşülür; o da yoksa placeholder (safeImg garantisi).
    const fotos = Array.isArray(f.fotograflar) ? f.fotograflar : [];
    const ana = fotos.find((p) => p && p.ana) || fotos[0] || null;
    const ikinci = fotos.find((p) => p && p !== ana) || null;
    const kartela = safeImg((ana && ana.url) || f.kumas_url || f.ana_foto_url);
    const ikinciImg = safeImg((ikinci && ikinci.url) || (ana && ana.url) || f.kumas_url || f.ana_foto_url);
    return {
        id: f.id,
        isim: f.kumas_adi || '',
        kategori: kategori,
        tur: kategori.toLocaleLowerCase('tr'),
        aciklama: f.kumas_aciklama ? String(f.kumas_aciklama).trim() : '',
        kartela_resmi: kartela,
        ikinci_resim: ikinciImg,
        fiyat: f.kumas_fiyat,
        stok_durumu: (Number(f.kumas_stok) > 0) ? 'evet' : 'hayir',
    };
}

// Aynı sayfada gereksiz istek: /api/kumaslar BİR KEZ çekilir; slider + vitrin +
// liste aynı önbelleği paylaşır. Hata durumunda önbellek sıfırlanır (tekrar denenebilir).
let _fabricPromise = null;
function fetchFabrics() {
    if (_fabricPromise) return _fabricPromise;
    const base = (window.ZEN_CONFIG && window.ZEN_CONFIG.getApiBase) ? window.ZEN_CONFIG.getApiBase() : '';
    _fabricPromise = fetch(base + '/api/kumaslar', { headers: { 'Accept': 'application/json' } })
        .then((res) => {
            if (!res.ok) throw new Error('Sunucu yanıtı: ' + res.status);
            return res.json();
        })
        .then((data) => {
            const list = Array.isArray(data) ? data.map(normalizeFabric) : [];
            tumKumaslar = list;
            return list;
        })
        .catch((err) => { _fabricPromise = null; throw err; });
    return _fabricPromise;
}

// ============================================================
// UYGULAMA BAŞLATMA
// ============================================================
document.addEventListener('DOMContentLoaded', function () {
    updateUserInterface();
    initializeHeader();
    initializeChatbot();
    initializeReveal();

    initDynamicProducts();
    initTeklifFormlari();
    initKartelaHalkasi();
});

// Hero'daki dönen kartela halkası: ekranda görünmüyorsa animasyonu durdur
// (pil/CPU tasarrufu). Durdurma sınıfı CSS'te: .kartela-halka.is-paused
function initKartelaHalkasi() {
    const halka = document.querySelector('[data-kartela-halka]');
    if (!halka || !('IntersectionObserver' in window)) return;
    new IntersectionObserver((girdiler) => {
        girdiler.forEach((g) => halka.classList.toggle('is-paused', !g.isIntersecting));
    }, { threshold: 0.05 }).observe(halka);
}

// ============================================================
// TEKLİF / İLETİŞİM FORMLARI → POST /api/teklif
// `data-teklif-form` işaretli her form bağlanır (iletişim sayfası + ana sayfa).
// Alan adları backend ile aynıdır: ad_soyad, email, telefon, konu, mesaj,
// website (bot tuzağı, görünmez). Kaynak formdaki data-kaynak'tan gelir.
// Sonuç kutuları formun EBEVEYNİNDE aranır: [data-teklif-basari], [data-teklif-hata].
// ============================================================
function initTeklifFormlari() {
    document.querySelectorAll('form[data-teklif-form]').forEach((form) => {
        const kutu = form.parentElement;
        const basari = kutu.querySelector('[data-teklif-basari]');
        const hata = kutu.querySelector('[data-teklif-hata]');
        const buton = form.querySelector('button[type="submit"]');
        let gonderiliyor = false;

        const hataGoster = (mesaj) => {
            if (basari) basari.classList.add('hidden');
            if (!hata) { alert(mesaj); return; }
            hata.textContent = mesaj; // textContent: sunucu mesajı HTML olarak yorumlanmaz
            hata.classList.remove('hidden');
        };

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (gonderiliyor) return;
            if (hata) hata.classList.add('hidden');

            const veri = Object.fromEntries(new FormData(form));
            const dolu = (v) => typeof v === 'string' && v.trim() !== '';

            // İstemci tarafı ön kontrol (asıl doğrulama sunucuda).
            if (!dolu(veri.ad_soyad) || !dolu(veri.mesaj) || (form.elements.konu && !dolu(veri.konu))) {
                return hataGoster('Lütfen * ile işaretli alanları doldurun.');
            }
            if (!dolu(veri.email) && !dolu(veri.telefon)) {
                return hataGoster('Size dönüş yapabilmemiz için telefon veya e-posta adresinizi yazın.');
            }

            veri.kaynak = form.dataset.kaynak || 'iletisim';
            const base = (window.ZEN_CONFIG && window.ZEN_CONFIG.getApiBase) ? window.ZEN_CONFIG.getApiBase() : '';
            const eskiMetin = buton ? buton.innerHTML : '';
            gonderiliyor = true;
            if (buton) { buton.disabled = true; buton.classList.add('opacity-60'); buton.textContent = 'Gönderiliyor…'; }

            try {
                // Render ücretsiz planı uykudaysa ilk istek uzun sürebilir: 60 sn tanınır.
                const ctrl = new AbortController();
                const zaman = setTimeout(() => ctrl.abort(), 60000);
                const res = await fetch(base + '/api/teklif', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                    body: JSON.stringify(veri),
                    signal: ctrl.signal,
                });
                clearTimeout(zaman);
                const cevap = await res.json().catch(() => ({}));

                if (res.ok) {
                    form.reset();
                    if (basari) {
                        basari.classList.remove('hidden');
                        basari.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }
                    return;
                }
                if (res.status === 429) {
                    return hataGoster(cevap.message || 'Çok fazla talep gönderdiniz. Lütfen biraz sonra tekrar deneyin.');
                }
                if (res.status === 400 && Array.isArray(cevap.errors) && cevap.errors.length) {
                    return hataGoster(cevap.errors[0].msg || 'Lütfen form alanlarını kontrol edin.');
                }
                hataGoster('Mesajınız gönderilemedi. Lütfen tekrar deneyin veya bizi telefonla arayın: 0 (532) 708 16 25');
            } catch {
                hataGoster('Sunucuya ulaşılamadı. Lütfen tekrar deneyin veya bizi telefonla arayın: 0 (532) 708 16 25');
            } finally {
                gonderiliyor = false;
                if (buton) { buton.disabled = false; buton.classList.remove('opacity-60'); buton.innerHTML = eskiMetin; }
            }
        });
    });
}

// Ürün ekranları: ana sayfada slider + vitrin, kumaşlar sayfasında filtreli grid.
// TEK fetch; her ekran önce iskeletini çizer, veri gelince doldurur, hata çıkarsa
// anlaşılır mesaj gösterir. Bu fonksiyon patlasa bile header/chatbot/slider çalışmaya
// devam eder (sayfanın geri kalanı JS'i durdurmaz).
function initDynamicProducts() {
    const hasSlider = !!$('#swiper-wrapper');
    const hasVitrin = !!$('#vitrin-container');
    const hasKumaslar = !!$('#kumaslar-container');
    if (!hasSlider && !hasVitrin && !hasKumaslar) return;

    if (hasVitrin) setVitrinLoading();
    if (hasKumaslar) setKumaslarLoading();

    fetchFabrics()
        .then((fabrics) => {
            if (hasSlider) loadSlider(fabrics);
            if (hasVitrin) renderVitrin(fabrics);
            if (hasKumaslar) initKumaslarPage(fabrics);
        })
        .catch((err) => {
            console.error('Ürünler yüklenemedi:', err);
            if (hasSlider) hideSliderSection();
            if (hasVitrin) setVitrinError();
            if (hasKumaslar) setKumaslarError();
        });
}

// ============================================================
// KULLANICI ALANI (Giriş / Kayıt / Profil)
// ============================================================
function updateUserInterface() {
    const userArea = $('#kullanici-alani');
    if (!userArea) return;
    const user = JSON.parse(localStorage.getItem('user'));

    if (user) {
        const firstLetter = (user.isim || 'K').trim()[0]?.toUpperCase() || 'K';
        userArea.innerHTML = `
            <div class="relative group">
                <div class="w-10 h-10 rounded-full bg-bronze text-white flex items-center justify-center text-lg font-semibold cursor-pointer shadow-soft">
                    ${firstLetter}
                </div>
                <div class="absolute right-0 mt-3 w-44 bg-white border border-cream-dark rounded-xl shadow-lifted py-2 hidden group-hover:block z-50">
                    <div class="px-4 py-2 border-b border-cream-dark">
                        <p class="text-sm font-semibold text-ink">${user.isim || 'Kullanıcı'}</p>
                        <p class="text-xs text-ink-muted truncate">${user.email || ''}</p>
                    </div>
                    <button onclick="logout()" class="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-cream transition">Çıkış Yap</button>
                </div>
            </div>
        `;
    } else {
        userArea.innerHTML = `
            <a href="giris.html" class="text-sm font-medium text-ink-soft hover:text-bronze-dark transition">Giriş Yap</a>
            <a href="kayit.html" class="text-sm font-semibold bg-ink text-cream px-4 py-2 rounded-full hover:bg-bronze transition">Hesap Oluştur</a>
        `;
    }
}

function logout() {
    localStorage.removeItem('user');
    window.location.href = 'index.html';
}

// ============================================================
// HEADER: aktif link, mobil menü, scroll davranışı
// ============================================================
function initializeHeader() {
    const header = $('#site-header');

    // Aktif menü linki
    if (header) {
        const page = (location.pathname.split('/').pop() || 'index.html').replace('.html', '');
        $$('.nav-link', header).forEach(a => {
            if (a.dataset.nav === page) a.classList.add('active');
        });

        // Scroll'da gizle/göster
        let previousScroll = window.scrollY;
        window.addEventListener('scroll', () => {
            const currentScroll = window.scrollY;
            const menuOpen = $('#mobile-menu') && !$('#mobile-menu').classList.contains('hidden');
            if (!menuOpen) {
                header.style.transform = (currentScroll > previousScroll && currentScroll > 140)
                    ? 'translateY(-100%)'
                    : 'translateY(0)';
            }
            previousScroll = currentScroll;
        }, { passive: true });
    }

    // Mobil menü
    const toggle = $('#menu-toggle');
    const menu = $('#mobile-menu');
    if (toggle && menu) {
        toggle.addEventListener('click', () => {
            menu.classList.toggle('hidden');
            toggle.classList.toggle('menu-open');
        });
    }
}

// ============================================================
// SCROLL REVEAL ANİMASYONU
// ============================================================
function initializeReveal() {
    const els = $$('.reveal');
    if (!els.length) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    els.forEach(el => observer.observe(el));
}

// ============================================================
// HERO SLIDER (Ana sayfa)
// ============================================================
async function loadSlider(fabrics) {
    try {
        const wrapper = $('#swiper-wrapper');
        if (!wrapper) return;

        wrapper.innerHTML = '';

        const sliderFabrics = (fabrics || []).slice(0, 5);
        if (!sliderFabrics.length) { hideSliderSection(); return; }

        sliderFabrics.forEach(fabric => {
            const slide = document.createElement('div');
            slide.className = 'swiper-slide relative overflow-hidden';
            slide.innerHTML = `
                <img src="${esc(safeImg(fabric.kartela_resmi))}" alt="${esc(fabric.isim)}"
                     onerror="this.onerror=null;this.src='${FALLBACK_IMG}';"
                     class="absolute inset-0 w-full h-full object-cover" />
                <div class="hero-overlay absolute inset-0"></div>
                <div class="slide-content relative z-10 h-full flex flex-col justify-end p-8 md:p-14 max-w-2xl">
                    <p class="text-xs md:text-sm font-semibold uppercase tracking-[0.25em] text-bronze-light mb-3">Yeni Koleksiyon</p>
                    <h2 class="font-display text-3xl md:text-5xl font-bold text-cream text-shadow-hero mb-3">${esc(fabric.isim)}</h2>
                    <p class="text-sm md:text-base text-cream/90 leading-relaxed mb-6">${esc(fabric.aciklama || 'Zen Tekstil koleksiyonundan seçkin döşemelik kumaş.')}</p>
                    <div>
                        <a href="kumaslar.html" class="inline-flex items-center gap-2 bg-bronze hover:bg-bronze-dark text-white text-sm font-semibold px-6 py-3 rounded-full transition shadow-lifted">
                            Koleksiyonu Gör
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3"/></svg>
                        </a>
                    </div>
                </div>
            `;
            wrapper.appendChild(slide);
        });

        if (typeof Swiper === 'undefined') {
            console.error('Swiper library not loaded');
            return;
        }

        new Swiper('.mySwiper', {
            loop: true,
            autoplay: {
                delay: 4500,
                disableOnInteraction: false,
                pauseOnMouseEnter: true
            },
            centeredSlides: true,
            slidesPerView: 1,
            spaceBetween: 0,
            effect: 'fade',
            fadeEffect: { crossFade: true },
            speed: 900,
            navigation: {
                nextEl: '.swiper-button-next',
                prevEl: '.swiper-button-prev'
            },
            pagination: {
                el: '.swiper-pagination',
                clickable: true
            }
        });
    } catch (err) {
        console.error('Slider verisi alınamadı', err);
    }
}

// ============================================================
// KUMAŞ KARTLARI
// ============================================================
function createFabricCard(fabric) {
    const inStock = fabric.stok_durumu === 'evet';
    const name = esc(fabric.isim);
    const aciklama = fabric.aciklama
        ? esc(fabric.aciklama)
        : '<span class="text-ink-muted">Açıklama yakında eklenecek.</span>';
    return `
        <article class="fabric-card group bg-white rounded-2xl overflow-hidden shadow-soft">
            <div class="relative h-60 overflow-hidden">
                <img src="${esc(safeImg(fabric.kartela_resmi))}" alt="${name} kartela" loading="lazy"
                     onerror="this.onerror=null;this.src='${FALLBACK_IMG}';"
                     class="img-layer img-front absolute inset-0 w-full h-full object-cover" />
                <img src="${esc(safeImg(fabric.ikinci_resim))}" alt="${name} detay" loading="lazy"
                     onerror="this.onerror=null;this.src='${FALLBACK_IMG}';"
                     class="img-layer img-back absolute inset-0 w-full h-full object-cover" />
                <span class="absolute top-3 left-3 z-10 text-xs font-semibold px-3 py-1 rounded-full backdrop-blur ${inStock ? 'bg-white/90 text-ink' : 'bg-ink/80 text-cream'}">
                    ${inStock ? '● Stokta Var' : 'Stok Tükendi'}
                </span>
            </div>
            <div class="p-5">
                <h3 class="font-display text-xl font-bold text-ink">${name}</h3>
                <p class="text-sm leading-relaxed text-ink-soft mt-2">${aciklama}</p>
                <div class="mt-4 pt-4 border-t border-cream-dark flex items-center justify-between">
                    <span class="text-xs uppercase tracking-wider text-ink-muted">Top & Kesmece</span>
                    <a href="iletisim.html" class="inline-flex items-center gap-1 text-sm font-semibold text-bronze-dark hover:text-ink transition">
                        Teklif Al
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>
                    </a>
                </div>
            </div>
        </article>
    `;
}

// Yükleniyor / boş / hata durum arayüzleri (grid içine col-span-full ile oturur).
function skeletonCards(n) {
    let s = '';
    for (let i = 0; i < n; i++) {
        s += '<div class="fabric-card bg-white rounded-2xl overflow-hidden shadow-soft">' +
             '<div class="h-60 animate-pulse bg-cream-dark"></div>' +
             '<div class="p-5 space-y-3">' +
             '<div class="h-5 w-2/3 rounded animate-pulse bg-cream-dark"></div>' +
             '<div class="h-3 w-full rounded animate-pulse bg-cream-dark"></div>' +
             '<div class="h-3 w-4/5 rounded animate-pulse bg-cream-dark"></div>' +
             '</div></div>';
    }
    return s;
}
function emptyBlock(title, msg) {
    return '<div class="col-span-full text-center py-16">' +
        '<p class="font-display text-lg font-bold text-ink mb-1">' + esc(title) + '</p>' +
        '<p class="text-sm text-ink-muted">' + esc(msg) + '</p></div>';
}
function errorBlock(msg) {
    return '<div class="col-span-full text-center py-16">' +
        '<p class="font-display text-lg font-bold text-red-700 mb-1">Ürünler yüklenemedi</p>' +
        '<p class="text-sm text-ink-muted">' + esc(msg) + '</p></div>';
}
function hideSliderSection() {
    const s = $('#slider-section');
    if (s) s.style.display = 'none';
}

// Ana sayfa (yeni tasarım) kartı: büyük kartela görseli + ad + teklif oku.
// Görsele tıklama lightbox'ı açar (.fabric-card .img-layer); ok, sayfadaki teklif
// formuna kaydırır ve kumaş adını mesaja yazar (initTeklifKisayolu).
function createVitrinCard(fabric) {
    const name = esc(fabric.isim);
    return `
        <article class="fabric-card group bg-white rounded-2xl overflow-hidden shadow-soft flex flex-col">
            <div class="relative aspect-[4/5] overflow-hidden bg-cream-dark">
                <img src="${esc(safeImg(fabric.kartela_resmi))}" alt="${name} döşemelik kumaş kartelası" loading="lazy" decoding="async"
                     onerror="this.onerror=null;this.src='${FALLBACK_IMG}';"
                     class="img-layer absolute inset-0 w-full h-full object-cover cursor-zoom-in group-hover:scale-[1.03]" />
                <span class="absolute top-3 left-3 text-xs font-semibold px-3 py-1 rounded-full bg-white/90 text-ink">Kartela</span>
            </div>
            <div class="p-5 flex items-center justify-between gap-4">
                <div class="min-w-0">
                    <h3 class="font-display text-xl text-ink truncate">${name}</h3>
                    <p class="text-sm text-ink-soft mt-0.5">Top &amp; kesmece · Teklif al</p>
                </div>
                <a href="#teklif" data-teklif-kumas="${name}" aria-label="${name} için teklif iste"
                   class="shrink-0 w-11 h-11 rounded-full border border-[#E4DBCE] flex items-center justify-center text-ink hover:bg-ink hover:text-cream transition">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3"/></svg>
                </a>
            </div>
        </article>
    `;
}

// Teklif formuna git: mesaj kutusu boşsa kumaş adıyla doldur, forma kaydır.
// Sayfada form yoksa false döner (çağıran normal bağlantı davranışına bırakır).
function teklifFormunaGit(kumasAdi) {
    const alan = document.getElementById('teklif-mesaj');
    if (!alan) return false;
    if (!alan.value.trim()) alan.value = `${kumasAdi} için teklif almak istiyorum. Renk kodu ve metraj: `;
    document.getElementById('teklif').scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => alan.focus({ preventScroll: true }), 600);
    return true;
}

// [data-teklif-kumas] bağlantıları (hero halkası, eski vitrin kartı).
document.addEventListener('click', (e) => {
    const link = e.target.closest('[data-teklif-kumas]');
    if (link && teklifFormunaGit(link.dataset.teklifKumas)) e.preventDefault();
});

// Ana sayfa vitrini — backend sira sırası korunur (API sıralı döner).
// Stiller: klasik grid (6 kart) | "kartela" grid (9 kart) | "karusel" (dönen 3B karusel).
function vitrinStili() {
    const c = $('#vitrin-container');
    return (c && c.dataset.vitrinStil) || '';
}
function vitrinKartela() {
    return vitrinStili() === 'kartela';
}
function setVitrinLoading() {
    const c = $('#vitrin-container');
    if (!c) return;
    c.innerHTML = vitrinStili() === 'karusel'
        ? '<div class="zk-card zk-card--iskelet" aria-hidden="true"></div>'
        : skeletonCards(vitrinKartela() ? 3 : 6);
}

// ============================================================
// VİTRİN KARUSELİ (ana sayfa) — panelden YAYINA ALINMIŞ ürünlerle döner.
// Ürünler /api/kumaslar'dan gelir (yalnızca yayinda=true); her kart ürünün
// panelde "ana" seçilen fotoğrafını gösterir. Panelden ürün eklenince/taslağa
// alınınca karusel kendiliğinden güncellenir.
//   - Öndeki kart düz, yanlardakiler 3B eğik; KARUSEL_SURE'de bir ilerler.
//   - Yandaki karta tıkla → öne gelir; öndekine tıkla → teklif formu (kumaş adıyla).
//   - Oklar, noktalar, parmakla kaydırma ve klavye (← →) ile gezilir.
//   - Fare üstündeyken / klavye odağı içerdeyken / ekran dışındayken / sekme
//     gizliyken durur; "hareketi azalt" tercihinde kendiliğinden dönmez.
// ============================================================
const KARUSEL_SURE = 3200;   // otomatik ilerleme aralığı (ms)
const KARUSEL_EN_FAZLA = 12; // performans: en fazla bu kadar kart

function initVitrinKarusel(list) {
    const stage = $('#vitrin-container');
    const kap = stage && stage.closest('[data-vitrin-karusel]');
    if (!stage || !kap) return;
    const kontrol = $('[data-karusel-kontrol]', kap);
    const noktalar = kontrol && $('.zk-dots', kontrol);

    const urunler = list.slice(0, KARUSEL_EN_FAZLA);
    const n = urunler.length;
    let i = 0, uzerinde = false, odakta = false, gorunur = true, x0 = null, kaydirdi = false;

    stage.innerHTML = urunler.map((f) => {
        const ad = esc(f.isim);
        return `
            <button type="button" class="zk-card">
                <img src="${esc(safeImg(f.kartela_resmi))}" alt="${ad} döşemelik kumaş kartelası" loading="lazy" decoding="async"
                     onerror="this.onerror=null;this.src='${FALLBACK_IMG}';">
                <span class="zk-shade"></span><span class="zk-dim"></span>
                <span class="zk-tag">Kartela</span>
                <span class="zk-info">
                    <span class="zk-name font-display">${ad}</span>
                    <span class="zk-sub">Top &amp; kesmece · Teklif al</span>
                </span>
            </button>`;
    }).join('');
    const kartlar = $$('.zk-card', stage);

    if (noktalar) {
        noktalar.innerHTML = urunler.map((f) => `<button type="button" aria-label="${esc(f.isim)}"><span></span></button>`).join('');
    }
    const noktaButonlari = noktalar ? $$('button', noktalar) : [];

    function ciz() {
        kartlar.forEach((c, k) => {
            let o = ((k - i) % n + n) % n;
            if (o > n / 2) o -= n;
            const a = Math.abs(o);
            c.style.transform = `translate(-50%,-50%) translateX(calc(var(--sp) * ${o})) translateZ(${-a * 170}px) rotateY(${-o * 34}deg)`;
            c.style.opacity = a > 3 ? '0' : '1';
            c.style.zIndex = String(20 - a);
            c.style.pointerEvents = a > 3 ? 'none' : 'auto';
            c.tabIndex = a > 3 ? -1 : 0;
            c.setAttribute('aria-label', a === 0
                ? `${urunler[k].isim} için teklif iste`
                : `${urunler[k].isim} kartelasını öne getir`);
            c.querySelector('.zk-dim').style.opacity = a === 0 ? '0' : String(Math.min(0.5, a * 0.16));
        });
        noktaButonlari.forEach((d, k) => d.setAttribute('aria-current', k === i ? 'true' : 'false'));
    }
    function git(k) { i = ((k % n) + n) % n; ciz(); }

    kartlar.forEach((c, k) => c.addEventListener('click', () => {
        if (kaydirdi) return;
        if (k === i) teklifFormunaGit(urunler[k].isim);
        else git(k);
    }));
    noktaButonlari.forEach((d, k) => d.addEventListener('click', () => git(k)));
    if (kontrol) $$('.zk-arrow', kontrol).forEach((b) => b.addEventListener('click', () => git(i + Number(b.dataset.dir))));

    // Durdurma koşulları
    kap.addEventListener('mouseenter', () => { uzerinde = true; });
    kap.addEventListener('mouseleave', () => { uzerinde = false; });
    kap.addEventListener('focusin', () => { odakta = true; });
    kap.addEventListener('focusout', (e) => { if (!kap.contains(e.relatedTarget)) odakta = false; });
    if ('IntersectionObserver' in window) {
        new IntersectionObserver((g) => g.forEach((x) => { gorunur = x.isIntersecting; }), { threshold: 0.2 }).observe(kap);
    }

    // Klavye: ← →
    kap.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') { e.preventDefault(); git(i + 1); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); git(i - 1); }
    });

    // Parmakla / fareyle kaydırma
    stage.addEventListener('pointerdown', (e) => { x0 = e.clientX; kaydirdi = false; });
    stage.addEventListener('pointercancel', () => { x0 = null; });
    stage.addEventListener('pointerup', (e) => {
        if (x0 === null) return;
        const d = e.clientX - x0; x0 = null;
        if (Math.abs(d) > 40) {
            kaydirdi = true;
            git(i + (d < 0 ? 1 : -1));
            setTimeout(() => { kaydirdi = false; }, 50);
        }
    });

    if (n > 1 && kontrol) kontrol.hidden = false;
    const azalt = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!azalt && n > 1) {
        setInterval(() => {
            if (!uzerinde && !odakta && gorunur && !document.hidden) git(i + 1);
        }, KARUSEL_SURE);
    }
    ciz();
}
function setVitrinError() {
    const c = $('#vitrin-container');
    if (c) c.innerHTML = errorBlock('Lütfen daha sonra tekrar deneyin.');
}
function renderVitrin(fabrics) {
    const container = $('#vitrin-container');
    if (!container) return;
    const list = fabrics || [];
    if (!list.length) {
        container.innerHTML = emptyBlock('Henüz ürün yok', 'Yakında koleksiyonumuz vitrinde olacak.');
        return;
    }

    // Koleksiyon sayısı: isme göre TEKİL (aynı kumaşın ikinci kaydı sayıyı şişirmez).
    const sayac = $('[data-koleksiyon-sayisi]');
    if (sayac) {
        const tekil = new Set(list.map((f) => String(f.isim || '').trim().toLocaleLowerCase('tr')).filter(Boolean));
        if (tekil.size) sayac.textContent = String(tekil.size);
    }

    if (vitrinStili() === 'karusel') {
        initVitrinKarusel(list);
        return;
    }
    container.innerHTML = vitrinKartela()
        ? list.slice(0, 9).map(createVitrinCard).join('')
        : list.slice(0, 6).map(createFabricCard).join('');
}

// Kumaşlar sayfası (filtre + grid) — kategori filtresi GERÇEK veriden üretilir.
function setKumaslarLoading() {
    const c = $('#kumaslar-container');
    if (c) c.innerHTML = skeletonCards(6);
}
function setKumaslarError() {
    const c = $('#kumaslar-container');
    if (c) c.innerHTML = errorBlock('Lütfen sayfayı yenileyip tekrar deneyin.');
}
function buildCategoryFilter(fabrics) {
    const ul = $('#kumas-turleri');
    if (!ul) return;
    const seen = new Set();
    const cats = [];
    (fabrics || []).forEach((f) => {
        if (f.tur && !seen.has(f.tur)) { seen.add(f.tur); cats.push({ tur: f.tur, label: f.kategori }); }
    });
    cats.sort((a, b) => a.label.localeCompare(b.label, 'tr'));
    let html = '<li data-tur="all" class="filter-item active px-3 py-2 rounded-lg font-medium">Tüm Kumaşlar</li>';
    cats.forEach((c) => {
        html += `<li data-tur="${esc(c.tur)}" class="filter-item px-3 py-2 rounded-lg font-medium">${esc(c.label)}</li>`;
    });
    ul.innerHTML = html;
}
function initKumaslarPage(fabrics) {
    const container = $('#kumaslar-container');
    if (!container) return;

    tumKumaslar = fabrics || [];
    buildCategoryFilter(tumKumaslar);
    displayFabrics('all');

    const typesList = $('#kumas-turleri');
    if (typesList && !typesList.dataset.bound) {
        typesList.dataset.bound = '1';
        typesList.addEventListener('click', (e) => {
            const li = e.target.closest('li');
            if (!li) return;
            $$('#kumas-turleri li').forEach(item => item.classList.remove('active'));
            li.classList.add('active');
            displayFabrics(li.dataset.tur);
        });
    }
}

function displayFabrics(filter) {
    const container = $('#kumaslar-container');
    if (!container) return;

    const arr = (!filter || filter === 'all')
        ? tumKumaslar
        : tumKumaslar.filter(k => k.tur === filter);

    if (!arr.length) {
        container.innerHTML = emptyBlock('Kumaş bulunamadı', 'Bu türde yayınlanmış ürün henüz yok.');
        return;
    }

    container.innerHTML = arr.map(createFabricCard).join('');
}

// ============================================================
// CHATBOT
// ============================================================
function initializeChatbot() {
    const chatbotWidget = $('#chatbot-widget');
    const chatbotToggle = $('#chatbot-toggle');
    const chatbotClose = $('#chatbot-close');
    const chatbotSend = $('#chatbot-send');
    const chatbotInput = $('#chatbot-input');

    // Chatbot bu sayfada yoksa çık
    if (!chatbotWidget || !chatbotToggle || !chatbotClose || !chatbotSend || !chatbotInput) return;

    chatbotToggle.addEventListener('click', function () {
        chatbotWidget.classList.remove('hidden');
        chatbotWidget.classList.add('flex');
        chatbotToggle.classList.add('hidden');
        chatbotInput.focus();
    });

    chatbotClose.addEventListener('click', function () {
        chatbotWidget.classList.add('hidden');
        chatbotWidget.classList.remove('flex');
        chatbotToggle.classList.remove('hidden');
    });

    chatbotSend.addEventListener('click', sendMessage);

    chatbotInput.addEventListener('keypress', function (e) {
        if (e.key === 'Enter') sendMessage();
    });

    addMessage("Merhaba 👋 Zen Tekstil'e hoş geldiniz. Size nasıl yardımcı olabilirim?", "bot");
    addQuickChips(['Kumaşlar', 'Fiyat', 'Teslimat', 'İletişim']);
}

function addMessage(text, sender = "bot") {
    const chatbotMessages = $('#chatbot-messages');
    if (!chatbotMessages) return;

    const messageElement = document.createElement("div");
    messageElement.className = sender === "user" ? "text-right" : "text-left";
    messageElement.innerHTML = `<span class="chat-msg ${sender === 'user' ? 'msg-user' : 'msg-bot'}">${text}</span>`;

    chatbotMessages.appendChild(messageElement);
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
}

function addTypingIndicator() {
    const chatbotMessages = $('#chatbot-messages');
    if (!chatbotMessages) return null;
    const el = document.createElement("div");
    el.className = "text-left";
    el.id = "typing-indicator";
    el.innerHTML = `
        <span class="chat-msg msg-bot">
            <span class="typing-dot"></span><span class="typing-dot mx-1"></span><span class="typing-dot"></span>
        </span>`;
    chatbotMessages.appendChild(el);
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
    return el;
}

function addQuickChips(chips) {
    const chatbotMessages = $('#chatbot-messages');
    if (!chatbotMessages) return;
    const row = document.createElement("div");
    row.className = "flex flex-wrap gap-1.5 pt-1";
    chips.forEach(label => {
        const chip = document.createElement("button");
        chip.className = "chat-chip";
        chip.textContent = label;
        chip.addEventListener('click', () => {
            row.remove();
            sendText(label);
        });
        row.appendChild(chip);
    });
    chatbotMessages.appendChild(row);
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
}

function sendMessage() {
    const chatbotInput = $('#chatbot-input');
    if (!chatbotInput) return;
    const text = chatbotInput.value.trim();
    if (!text) return;
    chatbotInput.value = "";
    sendText(text);
}

function sendText(text) {
    addMessage(text, "user");
    botReply(text);
}

function botReply(userMsg) {
    const msg = userMsg.toLowerCase();
    let response = "Bunu anlayamadım, dilerseniz iletişim sayfamızdan bize ulaşabilirsiniz. 🌸";

    const responses = [
        { keys: ["merhaba", "selam", "iyi günler"], text: "Merhaba 👋 Zen Tekstil'e hoş geldiniz. Kumaş, fiyat, teslimat gibi konularda yardımcı olabilirim." },
        { keys: ["kumaş", "çeşit", "vitrin", "koleksiyon"], text: "Soho, Babyface, Yönsüz Luna, Coco, Otto, Anka, Puffy, Zuma ve Santa koleksiyonlarımız mevcut. <a href='kumaslar.html' class='underline font-semibold'>Kumaşlar</a> sayfasından inceleyebilirsiniz." },
        { keys: ["fiyat", "price", "kaç lira", "ne kadar"], text: "Fiyatlarımız kumaş türüne ve metrajına göre değişiyor. Top alımlarda özel fiyat veriyoruz. Detay için: 0 (532) 708 16 25" },
        { keys: ["adres", "nerede", "konum"], text: "Adresimiz: Altınova Fuar Caddesi No:61 Ofis No 5236, Osmangazi/Bursa." },
        { keys: ["telefon", "numara", "ara"], text: "Bize 0 (532) 708 16 25 numarasından ulaşabilirsiniz." },
        { keys: ["mail", "e-posta", "eposta"], text: "E-posta adresimiz: emiir1230@gmail.com" },
        { keys: ["çalışma", "saat"], text: "Pazartesi-Cuma 09:00-18:00, Cumartesi 09:00-13:00 arası hizmet veriyoruz." },
        { keys: ["kampanya", "indirim"], text: "Şu an top ve kesmece kumaşlarda %10 indirim mevcut! 🎉" },
        { keys: ["teslimat", "kargo", "sipariş"], text: "Siparişleriniz 2-5 iş günü içerisinde adresinize teslim edilir." },
        { keys: ["iade", "değişim"], text: "Kumaşlarda 14 gün içerisinde koşulsuz iade hakkınız vardır." },
        { keys: ["top", "kesmece", "metraj"], text: "Tüm kumaşlarımız hem top hem de kesmece (metraj) olarak satılmaktadır. İhtiyacınız olan metrajı belirtmeniz yeterli." },
        { keys: ["yardım", "destek"], text: "Kumaş, fiyat, teslimat veya iletişim konularında size yardımcı olabilirim. Sorun yeter 😊" }
    ];

    for (const item of responses) {
        if (item.keys.some(k => msg.includes(k))) {
            response = item.text;
            break;
        }
    }

    const typing = addTypingIndicator();
    setTimeout(() => {
        if (typing) typing.remove();
        addMessage(response, "bot");
        if (/anlayamadım/.test(response)) addQuickChips(['Kumaşlar', 'Fiyat', 'İletişim']);
    }, 700);
}

// ============================================================
// LIGHTBOX / FOTOĞRAF BÜYÜTME
// Kumaş kartlarındaki resme tıkladığında görseli tam ekran büyütür.
// Dinamik olarak eklenen kartlar için event delegation kullanılır.
// ============================================================
function initLightbox() {
    const box = $('#fabric-lightbox');
    const img = $('#lightbox-img');
    const caption = $('#lightbox-caption');
    const closeBtn = $('#lightbox-close');
    if (!box || !img || !caption || !closeBtn) return;

    function openLightbox(src, alt) {
        img.src = src;
        img.alt = alt || '';
        caption.textContent = alt || '';
        box.classList.add('open');
        document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
        box.classList.remove('open');
        img.src = '';
        img.alt = '';
        caption.textContent = '';
        document.body.style.overflow = '';
    }

    // Kumaş kartındaki resme tıklama (delegasyon: dinamik kartlar için de çalışır)
    document.addEventListener('click', (e) => {
        const target = e.target.closest('.fabric-card .img-layer');
        if (!target) return;
        e.preventDefault();
        openLightbox(target.src || target.currentSrc, target.alt);
    });

    // Kapatma butonu
    closeBtn.addEventListener('click', closeLightbox);

    // Overlay'e tıklama (kendi dışına tıklanırsa kapanır)
    box.addEventListener('click', (e) => {
        if (e.target === box) closeLightbox();
    });

    // ESC tuşu
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && box.classList.contains('open')) closeLightbox();
    });
}

// Başlat
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLightbox);
} else {
    initLightbox();
}
