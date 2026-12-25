// ============================================================
// Kartela kataloğu: [data-kartela-katalog] içine kartları çizer,
// [data-kartela-filtre] içine tür düğmelerini koyar ve kartela penceresini
// (video + kartela fotoğrafı) yönetir. Veri: kartela-data.js
// Video yalnızca pencere açılınca yüklenir; pencere kapanınca durur.
// ============================================================
(function () {
    const veri = window.ZEN_KARTELALAR || [];
    const turler = window.ZEN_KARTELA_TURLERI || [];
    const wa = (window.ZEN_ILETISIM && window.ZEN_ILETISIM.whatsapp) || '905327081625';
    if (!veri.length) return;

    const img = (id, w) => `assets/kartela/img/${id}-${w}.webp`;
    const waLink = (k) => `https://wa.me/${wa}?text=` +
        encodeURIComponent(`Merhaba, ${k.ad} kartelası için fiyat ve numune bilgisi alabilir miyim?`);
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    function kart(k, i) {
        const renk = k.renk ? `<span class="zk2-kart__rozet">${k.renk} renk</span>` : '';
        return `
        <article class="zk2-kart reveal" data-tur="${k.tur}" style="--d:${(i % 4) * 70}ms">
            <button type="button" class="zk2-kart__gorsel" data-kartela-ac="${k.id}" aria-label="${esc(k.ad)} kartelasını büyüt ve videosunu izle">
                <img src="${img(k.id, 440)}" srcset="${img(k.id, 440)} 440w, ${img(k.id, 800)} 800w"
                     sizes="(min-width:1280px) 290px, (min-width:768px) 30vw, 46vw"
                     width="440" height="550" loading="lazy" decoding="async" alt="${esc(k.ad)} döşemelik kumaş kartelası">
                ${renk}
                <span class="zk2-kart__oynat" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                    Video
                </span>
            </button>
            <div class="zk2-kart__govde">
                <p class="zk2-kart__tur">${esc(k.turAd)}</p>
                <h3 class="zk2-kart__ad">${esc(k.ad)}</h3>
                <p class="zk2-kart__kisa">${esc(k.kisa)}</p>
                <a class="zk2-kart__wa" href="${waLink(k)}" target="_blank" rel="noopener">
                    Fiyat ve numune
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
                </a>
            </div>
        </article>`;
    }

    function filtreleriCiz(kutu, grid) {
        const sayac = (tur) => tur === 'hepsi' ? veri.length : veri.filter((k) => k.tur === tur).length;
        kutu.innerHTML = turler.filter((t) => sayac(t.tur) > 0).map((t, i) =>
            `<button type="button" class="zk2-filtre${i === 0 ? ' is-aktif' : ''}" data-tur="${t.tur}" aria-pressed="${i === 0}">
                ${esc(t.ad)} <span>${sayac(t.tur)}</span>
            </button>`).join('');
        kutu.addEventListener('click', (e) => {
            const b = e.target.closest('button[data-tur]');
            if (!b) return;
            kutu.querySelectorAll('button').forEach((x) => { x.classList.toggle('is-aktif', x === b); x.setAttribute('aria-pressed', x === b); });
            const tur = b.dataset.tur;
            grid.querySelectorAll('.zk2-kart').forEach((el) => {
                el.hidden = !(tur === 'hepsi' || el.dataset.tur === tur);
                if (!el.hidden) el.classList.add('visible');
            });
        });
    }

    // ---------- Kartela penceresi ----------
    let pencere, sonOdak;
    function pencereKur() {
        pencere = document.createElement('div');
        pencere.className = 'zk2-pencere';
        pencere.setAttribute('role', 'dialog');
        pencere.setAttribute('aria-modal', 'true');
        pencere.setAttribute('aria-labelledby', 'zk2-pencere-ad');
        pencere.hidden = true;
        pencere.innerHTML = `
            <div class="zk2-pencere__perde" data-kapat></div>
            <div class="zk2-pencere__kutu">
                <button type="button" class="zk2-pencere__kapat" data-kapat aria-label="Kapat">✕</button>
                <div class="zk2-pencere__medya">
                    <div class="zk2-pencere__sekmeler" role="tablist"></div>
                    <div class="zk2-pencere__sahne"></div>
                </div>
                <div class="zk2-pencere__bilgi">
                    <p class="zk2-pencere__tur"></p>
                    <h3 id="zk2-pencere-ad" class="zk2-pencere__ad"></h3>
                    <p class="zk2-pencere__renk"></p>
                    <p class="zk2-pencere__metin"></p>
                    <p class="zk2-pencere__not">Kartelada her şeridin kodu yazılı. Beğendiğiniz kodu bize yazın; fiyatı ve numuneyi size iletelim.</p>
                    <div class="zk2-pencere__eylem">
                        <a class="zk2-btn zk2-btn--wa" target="_blank" rel="noopener" data-wa>
                            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .3-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.2-1.6-1.2-3s.7-2.2 1-2.5c.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.3 1.6 2.1 1.1 1 2.1 1.3 2.4 1.4.3.2.5.1.6 0l.9-1c.2-.3.4-.2.6-.1l2 .9c.3.2.5.2.6.4.1.1.1.7-.1 1.3z"/></svg>
                            WhatsApp'tan sorun
                        </a>
                        <a class="zk2-btn zk2-btn--cizgi" href="#teklif" data-teklif-btn>Teklif formuna geç</a>
                    </div>
                </div>
            </div>`;
        document.body.appendChild(pencere);
        pencere.addEventListener('click', (e) => { if (e.target.closest('[data-kapat]')) kapat(); });
        document.addEventListener('keydown', (e) => {
            if (pencere.hidden) return;
            if (e.key === 'Escape') kapat();
            if (e.key === 'Tab') odakTuzagi(e);
        });
    }

    function odakTuzagi(e) {
        const odaklar = [...pencere.querySelectorAll('button, a[href], video')].filter((el) => !el.hidden && el.offsetParent !== null);
        if (!odaklar.length) return;
        const ilk = odaklar[0], son = odaklar[odaklar.length - 1];
        if (e.shiftKey && document.activeElement === ilk) { son.focus(); e.preventDefault(); }
        else if (!e.shiftKey && document.activeElement === son) { ilk.focus(); e.preventDefault(); }
    }

    function sahneyiGoster(k, sekme) {
        const sahne = pencere.querySelector('.zk2-pencere__sahne');
        const v = sahne.querySelector('video');
        if (v) { v.pause(); v.removeAttribute('src'); v.load(); }
        if (sekme === 'video') {
            sahne.innerHTML = `<video src="assets/kartela/video/${k.id}.mp4" poster="${img(k.id, 800)}" autoplay muted loop playsinline controls preload="metadata" aria-label="${esc(k.ad)} kartela videosu"></video>`;
            const vid = sahne.querySelector('video');
            const oynat = vid.play();
            if (oynat && oynat.catch) oynat.catch(() => {});
        } else {
            const id = sekme === 'ek' ? k.ekGorsel : k.id;
            sahne.innerHTML = `<img src="${img(id, 800)}" width="800" height="1000" alt="${esc(k.ad)} kartelası, kodlarıyla">`;
        }
        pencere.querySelectorAll('.zk2-pencere__sekmeler button').forEach((b) => {
            const secili = b.dataset.sekme === sekme;
            b.classList.toggle('is-aktif', secili);
            b.setAttribute('aria-selected', secili);
        });
    }

    function ac(id) {
        const k = veri.find((x) => x.id === id);
        if (!k) return;
        if (!pencere) pencereKur();
        sonOdak = document.activeElement;
        pencere.querySelector('.zk2-pencere__tur').textContent = k.turAd;
        pencere.querySelector('.zk2-pencere__ad').textContent = k.ad;
        pencere.querySelector('.zk2-pencere__renk').textContent = k.renk ? `${k.renk} renk ve desen` : '';
        pencere.querySelector('.zk2-pencere__metin').textContent = k.uzun;
        pencere.querySelector('[data-wa]').href = waLink(k);
        const teklifBtn = pencere.querySelector('[data-teklif-btn]');
        teklifBtn.hidden = !document.getElementById('teklif');
        teklifBtn.onclick = (e) => {
            kapat();
            if (typeof teklifFormunaGit === 'function' && teklifFormunaGit(`${k.ad} kartelası`)) e.preventDefault();
        };
        const sekmeler = [['video', 'Video'], ['kartela', k.ekGorsel ? 'Kartela 1' : 'Kartela']];
        if (k.ekGorsel) sekmeler.push(['ek', 'Kartela 2']);
        const sk = pencere.querySelector('.zk2-pencere__sekmeler');
        sk.innerHTML = sekmeler.map(([s, ad]) => `<button type="button" role="tab" data-sekme="${s}">${ad}</button>`).join('');
        sk.onclick = (e) => { const b = e.target.closest('button[data-sekme]'); if (b) sahneyiGoster(k, b.dataset.sekme); };
        const azHareket = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        sahneyiGoster(k, azHareket ? 'kartela' : 'video');
        pencere.hidden = false;
        document.documentElement.classList.add('zk2-kilit');
        requestAnimationFrame(() => pencere.classList.add('is-acik'));
        pencere.querySelector('.zk2-pencere__kapat').focus();
    }

    function kapat() {
        if (!pencere || pencere.hidden) return;
        const v = pencere.querySelector('video');
        if (v) { v.pause(); v.removeAttribute('src'); v.load(); }
        pencere.classList.remove('is-acik');
        document.documentElement.classList.remove('zk2-kilit');
        setTimeout(() => { pencere.hidden = true; pencere.querySelector('.zk2-pencere__sahne').innerHTML = ''; }, 220);
        if (sonOdak && sonOdak.focus) sonOdak.focus();
    }

    function baslat() {
        document.querySelectorAll('[data-kartela-katalog]').forEach((grid) => {
            grid.innerHTML = veri.map(kart).join('');
            const filtre = grid.parentElement.querySelector('[data-kartela-filtre]');
            if (filtre) filtreleriCiz(filtre, grid);
            // reveal: main.js'teki gözlemci sayfa yüklenirken kurulduğu için yeni kartları burada izliyoruz
            if ('IntersectionObserver' in window) {
                const io = new IntersectionObserver((g) => g.forEach((x) => {
                    if (x.isIntersecting) { x.target.classList.add('visible'); io.unobserve(x.target); }
                }), { threshold: 0.08 });
                grid.querySelectorAll('.reveal').forEach((el) => io.observe(el));
            } else {
                grid.querySelectorAll('.reveal').forEach((el) => el.classList.add('visible'));
            }
        });
        document.addEventListener('click', (e) => {
            const b = e.target.closest('[data-kartela-ac]');
            if (b) { e.preventDefault(); ac(b.dataset.kartelaAc); }
        });
        // Mobil menüde sayfa içi bağlantıya dokununca menüyü kapat
        const menu = document.getElementById('mobile-menu');
        if (menu) menu.addEventListener('click', (e) => {
            if (e.target.closest('a[href^="#"]')) {
                menu.classList.add('hidden');
                const t = document.getElementById('menu-toggle');
                if (t) t.classList.remove('menu-open');
            }
        });
        // Sayaçlar
        const toplam = veri.reduce((t, k) => t + (k.renk || 0), 0);
        document.querySelectorAll('[data-kartela-sayisi]').forEach((el) => { el.textContent = veri.length; });
        document.querySelectorAll('[data-renk-sayisi]').forEach((el) => { el.textContent = Math.floor(toplam / 10) * 10; });
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', baslat);
    else baslat();
    window.zenKartelaAc = ac;
})();
