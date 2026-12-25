// ============================================================
// Numune sepeti: ziyaretçi beğendiği kumaş kodlarını toplar, hepsi tek bir
// WhatsApp mesajı olarak işletmeye gider. Sepet tarayıcıda (localStorage) durur;
// sunucuya hiçbir şey gönderilmez. Mesaj WhatsApp'ta açılır, ziyaretçi
// göndermeden önce görür.
// Kullanım: herhangi bir düğmeye data-numune-kod="PUFY 0010" ve
// data-kartela="PUFY" verin; tıklayınca sepete ekler / çıkarır.
// ============================================================
(function () {
    const ANAHTAR = 'zenNumuneSepeti';
    const wa = (window.ZEN_ILETISIM && window.ZEN_ILETISIM.whatsapp) || '905327081625';
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    let liste = [];
    try { liste = JSON.parse(localStorage.getItem(ANAHTAR) || '[]').filter((x) => x && x.kod); } catch { liste = []; }
    const kaydet = () => { try { localStorage.setItem(ANAHTAR, JSON.stringify(liste)); } catch { /* gizli sekme */ } };
    const varMi = (kod) => liste.some((x) => x.kod === kod);

    function guncelle() {
        kaydet();
        document.querySelectorAll('[data-numune-kod]').forEach((b) => {
            const secili = varMi(b.dataset.numuneKod);
            b.classList.toggle('is-secili', secili);
            b.setAttribute('aria-pressed', String(secili));
        });
        if (!dugme) return;
        dugme.hidden = liste.length === 0;
        dugme.querySelector('[data-sayi]').textContent = liste.length;
        cekmeceCiz();
    }

    function ekleCikar(kod, kartela) {
        if (varMi(kod)) liste = liste.filter((x) => x.kod !== kod);
        else {
            liste.push({ kod, kartela: kartela || '' });
            if (dugme) { dugme.classList.remove('is-zipla'); void dugme.offsetWidth; dugme.classList.add('is-zipla'); }
        }
        guncelle();
    }

    function mesaj() {
        const satirlar = liste.map((x) => `• ${x.kod}${x.kartela && !x.kod.startsWith(x.kartela) ? ` (${x.kartela})` : ''}`);
        const not = cekmece && cekmece.querySelector('textarea').value.trim();
        return 'Merhaba, aşağıdaki kumaşlar için numune ve fiyat bilgisi almak istiyorum:\n' +
            satirlar.join('\n') + (not ? `\n\nNot: ${not}` : '');
    }

    // ---------- Arayüz ----------
    let dugme, cekmece;
    function arayuzKur() {
        dugme = document.createElement('button');
        dugme.type = 'button';
        dugme.className = 'zs-dugme';
        dugme.hidden = true;
        dugme.setAttribute('aria-haspopup', 'dialog');
        dugme.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 7h18l-2 12H5L3 7z"/><path d="M8 7a4 4 0 018 0"/></svg>
            Numune sepeti <span class="zs-dugme__sayi" data-sayi>0</span>`;
        document.body.appendChild(dugme);

        cekmece = document.createElement('div');
        cekmece.className = 'zs-cekmece';
        cekmece.hidden = true;
        cekmece.setAttribute('role', 'dialog');
        cekmece.setAttribute('aria-modal', 'true');
        cekmece.setAttribute('aria-labelledby', 'zs-baslik');
        cekmece.innerHTML = `
            <div class="zs-cekmece__perde" data-zs-kapat></div>
            <div class="zs-cekmece__kutu">
                <div class="zs-cekmece__ust">
                    <h2 id="zs-baslik">Numune sepeti</h2>
                    <button type="button" class="zs-cekmece__kapat" data-zs-kapat aria-label="Kapat">✕</button>
                </div>
                <p class="zs-cekmece__aciklama">Seçtiğiniz kodlar tek bir WhatsApp mesajında bize gelir; fiyatı ve numuneyi size iletelim.</p>
                <ul class="zs-cekmece__liste" aria-live="polite"></ul>
                <label class="zs-cekmece__not">
                    <span>Not (isteğe bağlı): metraj, şehir ya da kullanım yeri</span>
                    <textarea rows="2" maxlength="300" placeholder="Örn. 3'lü koltuk için, Ankara"></textarea>
                </label>
                <div class="zs-cekmece__eylem">
                    <a class="zk2-btn zk2-btn--wa" target="_blank" rel="noopener" data-zs-gonder>WhatsApp ile gönder</a>
                    <button type="button" class="zs-temizle" data-zs-temizle>Sepeti boşalt</button>
                </div>
                <p class="zs-cekmece__kucuk">Mesaj WhatsApp'ta açılır, göndermeden önce görebilirsiniz.</p>
            </div>`;
        document.body.appendChild(cekmece);

        dugme.addEventListener('click', ac);
        cekmece.addEventListener('click', (e) => {
            if (e.target.closest('[data-zs-kapat]')) kapat();
            const sil = e.target.closest('[data-zs-sil]');
            if (sil) { liste = liste.filter((x) => x.kod !== sil.dataset.zsSil); guncelle(); if (!liste.length) kapat(); }
            if (e.target.closest('[data-zs-temizle]')) { liste = []; guncelle(); kapat(); }
        });
        cekmece.querySelector('[data-zs-gonder]').addEventListener('click', (e) => {
            e.currentTarget.href = `https://wa.me/${wa}?text=` + encodeURIComponent(mesaj());
        });
        document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !cekmece.hidden) kapat(); });
    }

    function cekmeceCiz() {
        if (!cekmece) return;
        cekmece.querySelector('.zs-cekmece__liste').innerHTML = liste.map((x) => `
            <li><span><strong>${esc(x.kod)}</strong>${x.kartela ? `<small>${esc(x.kartela)}</small>` : ''}</span>
            <button type="button" data-zs-sil="${esc(x.kod)}" aria-label="${esc(x.kod)} kodunu sepetten çıkar">✕</button></li>`).join('');
    }

    function ac() {
        cekmeceCiz();
        cekmece.hidden = false;
        document.documentElement.classList.add('zk2-kilit');
        requestAnimationFrame(() => cekmece.classList.add('is-acik'));
        cekmece.querySelector('.zs-cekmece__kapat').focus();
    }
    function kapat() {
        cekmece.classList.remove('is-acik');
        document.documentElement.classList.remove('zk2-kilit');
        setTimeout(() => { cekmece.hidden = true; }, 200);
        if (dugme && !dugme.hidden) dugme.focus();
    }

    document.addEventListener('click', (e) => {
        const b = e.target.closest('[data-numune-kod]');
        if (!b) return;
        e.preventDefault();
        ekleCikar(b.dataset.numuneKod, b.dataset.kartela);
    });

    function baslat() { arayuzKur(); guncelle(); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', baslat);
    else baslat();

    window.ZenSepet = { guncelle, varMi, ekleCikar };
})();
