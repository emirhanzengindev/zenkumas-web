// ============================================================
// Zen Tekstil — "Koltukta deneyin": kumaşlarımızı gerçekçi 3B koltuklar
// üzerinde gösteren sahne (three.js, PBR malzeme, stüdyo ışığı, temas gölgesi).
//  - Bölüm ekrana yaklaşınca yüklenir; o zamana kadar hazır bir görsel durur.
//  - Kumaş dokusu her parçanın UV ölçüsüne göre gerçek boyunda tekrarlanır.
//  - Seçilen kod numune sepetine eklenebilir (numune-sepeti.js).
// Koltuk modelleri: Khronos glTF örnek modelleri (CC BY 4.0), bkz.
// assets/koltuk/model/LISANS.md
// ============================================================

const KOK = (window.ZEN_KOK || '') + 'assets/koltuk/';
const MOBIL = window.matchMedia('(max-width: 767px)').matches;
const AZ_HAREKET = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// Zayıf cihazlarda hafif sürüm: küçük dokular, düşük çözünürlük
const HAFIF = MOBIL || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;

// Koltuklar. on: modelin ön yüzünün baktığı yön (+z), aci: ilk bakış açısı (derece)
export const KOLTUKLAR = [
    { id: 'berjer', ad: 'Berjer', dosya: 'model/berjer.glb', aci: 28, yukseklik: 16, uzaklik: 1.12 },
    { id: 'kanepe-modern', ad: 'Modern kanepe', dosya: 'model/kanepe-modern.glb', aci: 24, yukseklik: 14, uzaklik: 1 },
    { id: 'kanepe-klasik', ad: 'Klasik kanepe', dosya: 'model/kanepe-klasik.glb', aci: 22, yukseklik: 12, uzaklik: 1 },
];

// Kumaşlar. boy: dokunun bir tekrarının gerçek ölçüsü (metre).
// Kadife renkleri ASYA kartelası fotoğrafından ölçüldü (yaklaşık).
const KADIFE = (kod, renkAd, renk) => ({
    id: kod.toLowerCase().replace(/\s+/g, '-'), grup: 'Kadife', ad: 'ASYA kadife', renkAd, kod,
    kartela: 'ASYA · ETUVA', kartelaId: 'k10', doku: 'kadife', renk, boy: 0.22, tur: 'kadife',
});
export const KUMASLAR = [
    { id: 'sal-mavi', grup: 'Desenli', ad: 'Şal desen goblen', renkAd: 'Mavi', kod: '728 ŞAL MAVİ', kartela: 'ŞAL DESEN GOBLEN', kartelaId: 'k11', doku: 'sal', boy: 0.34, tur: 'goblen' },
    { id: 'damask-gri', grup: 'Desenli', ad: 'Damask', renkAd: 'Gri', kod: null, kartela: 'TİBET · BEYLERBEYİ', kartelaId: 'k12', doku: 'damask', boy: 0.40, tur: 'damask' },
    KADIFE('ASYA 01', 'Krem', '#cbbda2'),
    KADIFE('ASYA 02', 'Vizon', '#8c7c69'),
    KADIFE('ASYA 06', 'Gri', '#5f5851'),
    KADIFE('ETUVA 2089', 'Gül kurusu', '#6b4b48'),
    KADIFE('ASYA 11', 'Bordo', '#4a171d'),
    KADIFE('ASYA 12', 'Hardal', '#946821'),
    KADIFE('ASYA 15', 'Haki', '#564934'),
    KADIFE('ETUVA 2093', 'Zümrüt', '#0b2421'),
    KADIFE('ASYA 18', 'Lacivert', '#0c1829'),
];

const srgbLin = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
function hexLin(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [srgbLin(((n >> 16) & 255) / 255), srgbLin(((n >> 8) & 255) / 255), srgbLin((n & 255) / 255)];
}

// ---------------- Arayüz (WebGL'den bağımsız) ----------------
function arayuz(kok) {
    const modelKap = kok.querySelector('[data-koltuk-modeller]');
    const kumasKap = kok.querySelector('[data-koltuk-kumaslar]');
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    modelKap.innerHTML = KOLTUKLAR.map((k, i) =>
        `<button type="button" data-koltuk-model="${i}" aria-pressed="${i === 0}">${esc(k.ad)}</button>`).join('');

    const gruplar = [...new Set(KUMASLAR.map((k) => k.grup))];
    kumasKap.innerHTML = gruplar.map((g) => `
        <div class="zk3-grup">
            <span class="zk3-grup__ad">${esc(g)}</span>
            <div class="zk3-grup__liste">${KUMASLAR.map((k, i) => k.grup !== g ? '' : `
                <button type="button" class="zk3-ornek" data-koltuk-kumas="${i}" aria-pressed="${i === 0}"
                    title="${esc(k.ad + ' · ' + k.renkAd + (k.kod ? ' · ' + k.kod : ''))}"
                    aria-label="${esc(k.ad + ', ' + k.renkAd)}"
                    style="${k.doku === 'kadife' ? `--ornek:${k.renk}` : `background-image:url('${KOK}doku/${k.doku}-k.webp')`}"
                    ${k.doku === 'kadife' ? 'data-kadife' : ''}></button>`).join('')}
            </div>
        </div>`).join('');
    return { modelKap, kumasKap };
}

function bilgiGuncelle(kok, kumas) {
    kok.querySelector('[data-koltuk-ad]').textContent = kumas.ad;
    kok.querySelector('[data-koltuk-renk]').textContent = kumas.renkAd + (kumas.kod ? ` · ${kumas.kod}` : '');
    const sepet = kok.querySelector('[data-koltuk-sepet]');
    const kod = kumas.kod || `${kumas.ad} (${kumas.renkAd.toLowerCase()})`;
    sepet.dataset.numuneKod = kod;
    sepet.dataset.kartela = kumas.kod ? kumas.kartela : '';
    const kartela = kok.querySelector('[data-koltuk-kartela]');
    kartela.dataset.kartelaId = kumas.kartelaId;
    kartela.textContent = kumas.kod ? 'Kartelanın diğer renkleri' : `Benzer desenler: ${kumas.kartela}`;
    if (window.ZenSepet) window.ZenSepet.guncelle();
}

// ---------------- 3B sahne ----------------
async function sahneKur(kok, durum) {
    const tuval = kok.querySelector('[data-koltuk-sahne] canvas');
    const yukleniyor = kok.querySelector('[data-koltuk-yukleniyor]');
    const goster = (v) => { yukleniyor.hidden = !v; };
    goster(true);

    let THREE, E;
    try {
        [THREE, E] = await Promise.all([
            import('../vendor/three.module.min.js'),
            import('../vendor/three-ekler.min.js'),
        ]);
    } catch { goster(false); return null; }

    let renderer;
    try {
        renderer = new THREE.WebGLRenderer({ canvas: tuval, antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch { goster(false); return null; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, HAFIF ? 1.5 : 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.setClearColor(0x000000, 0); // arka plan CSS'te (yumuşak stüdyo degradesi)

    const sahne = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    sahne.environment = pmrem.fromScene(new E.RoomEnvironment(), 0.035).texture;
    sahne.environmentIntensity = 0.85;
    pmrem.dispose();

    const anaIsik = new THREE.DirectionalLight(0xffffff, 1.6);
    anaIsik.position.set(-2.2, 3.4, 2.6);
    sahne.add(anaIsik);
    const arkaIsik = new THREE.DirectionalLight(0xffffff, 0.55);
    arkaIsik.position.set(2.5, 2.0, -2.5);
    sahne.add(arkaIsik);

    // Zemin: koltuğun altında yumuşak temas gölgesi (bir kez hesaplanır)
    const golge = temasGolgesi(THREE, renderer, HAFIF ? 256 : 512);
    sahne.add(golge.grup);

    const kamera = new THREE.PerspectiveCamera(30, 1, 0.05, 50);
    const kontrol = new E.OrbitControls(kamera, tuval);
    kontrol.enableDamping = true;
    kontrol.dampingFactor = 0.08;
    kontrol.enablePan = false;
    kontrol.minPolarAngle = 0.25;
    kontrol.maxPolarAngle = Math.PI * 0.49;
    kontrol.rotateSpeed = 0.7;
    kontrol.zoomSpeed = 0.8;
    kontrol.autoRotate = !AZ_HAREKET;
    kontrol.autoRotateSpeed = 0.55;

    // Dokular
    const yukleyici = new THREE.TextureLoader();
    const dokuOnbellek = new Map();
    const dokuBoy = HAFIF ? 512 : 1024;
    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    function doku(yol, renkli) {
        if (dokuOnbellek.has(yol)) return dokuOnbellek.get(yol);
        const p = new Promise((coz, red) => yukleyici.load(KOK + 'doku/' + yol, (t) => {
            t.wrapS = t.wrapT = THREE.RepeatWrapping;
            t.colorSpace = renkli ? THREE.SRGBColorSpace : THREE.NoColorSpace;
            t.anisotropy = maxAniso;
            coz(t);
        }, undefined, red));
        dokuOnbellek.set(yol, p);
        return p;
    }
    function kumasDokulari(k) {
        const ad = k.doku === 'kadife' ? 'kadife' : `${k.doku}-${dokuBoy}`;
        return Promise.all([doku(`${ad}.webp`, true), doku(`${k.doku}-n.webp`, false)]);
    }

    // Model
    const gltf = new E.GLTFLoader();
    gltf.setMeshoptDecoder(E.MeshoptDecoder);
    const modelOnbellek = new Map();
    let aktifModel = null;
    let kumasParcalari = [];

    function metrePerUV(geo) {
        const pos = geo.attributes.position, uv = geo.attributes.uv, idx = geo.index;
        if (!uv) return 1;
        const n = idx ? idx.count : pos.count;
        let L3 = 0, L2 = 0;
        const g = (i) => (idx ? idx.getX(i) : i);
        const adim = Math.max(3, Math.floor(n / 3 / 4000) * 3);
        for (let i = 0; i + 2 < n; i += adim) {
            for (let k = 0; k < 3; k++) {
                const a = g(i + k), b = g(i + ((k + 1) % 3));
                L3 += Math.hypot(pos.getX(a) - pos.getX(b), pos.getY(a) - pos.getY(b), pos.getZ(a) - pos.getZ(b));
                L2 += Math.hypot(uv.getX(a) - uv.getX(b), uv.getY(a) - uv.getY(b));
            }
        }
        return L2 > 0 ? L3 / L2 : 1;
    }

    async function modelYukle(i) {
        const tanim = KOLTUKLAR[i];
        if (!modelOnbellek.has(i)) {
            modelOnbellek.set(i, gltf.loadAsync(KOK + tanim.dosya).then((g) => {
                const kok3 = g.scene;
                kok3.updateMatrixWorld(true);
                const parcalar = [];
                kok3.traverse((o) => {
                    if (!o.isMesh) return;
                    const m = o.material;
                    if (m && m.name && m.name.startsWith('KUMAS:')) {
                        const s = new THREE.Vector3(); o.getWorldScale(s);
                        const yeni = new THREE.MeshPhysicalMaterial({ name: m.name, aoMap: m.aoMap || null, aoMapIntensity: 1 });
                        o.material = yeni;
                        parcalar.push({ mesh: o, mpuv: metrePerUV(o.geometry) * ((s.x + s.y + s.z) / 3) });
                    } else if (m) {
                        if (m.map) m.map.anisotropy = maxAniso;
                    }
                });
                // ortala, zemine oturt
                const kutu = new THREE.Box3().setFromObject(kok3);
                const merkez = kutu.getCenter(new THREE.Vector3());
                kok3.position.set(-merkez.x, -kutu.min.y, -merkez.z);
                const grup = new THREE.Group(); grup.add(kok3);
                grup.updateMatrixWorld(true);
                const boyut = kutu.getSize(new THREE.Vector3());
                return { grup, parcalar, boyut };
            }));
        }
        return modelOnbellek.get(i);
    }

    function kameraYerlestir(model, tanim, ani) {
        const { boyut } = model;
        // Koltuğu ekrana sığdır: bakış açısından görünen genişlik ve yüksekliğe göre
        const a0 = THREE.MathUtils.degToRad(tanim.aci);
        const fov = THREE.MathUtils.degToRad(kamera.fov);
        const yatayFov = 2 * Math.atan(Math.tan(fov / 2) * kamera.aspect);
        const gorunenEn = boyut.x * Math.abs(Math.cos(a0)) + boyut.z * Math.abs(Math.sin(a0));
        const derinlik = boyut.x * Math.abs(Math.sin(a0)) + boyut.z * Math.abs(Math.cos(a0));
        let uzak = Math.max((gorunenEn / 2) / Math.tan(yatayFov / 2), (boyut.y * 0.62) / Math.tan(fov / 2)) * (kamera.aspect < 1.1 ? 1.0 : 1.12) + derinlik / 2;
        uzak *= tanim.uzaklik;
        const az = THREE.MathUtils.degToRad(tanim.aci), el = THREE.MathUtils.degToRad(tanim.yukseklik);
        const hedef = new THREE.Vector3(0, boyut.y * 0.42, 0);
        const yer = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(uzak).add(hedef);
        kontrol.minDistance = uzak * 0.45;
        kontrol.maxDistance = uzak * 1.5;
        if (ani) { gecis = { t: 0, k0: kamera.position.clone(), k1: yer, h0: kontrol.target.clone(), h1: hedef }; }
        else { kamera.position.copy(yer); kontrol.target.copy(hedef); }
        kontrol.update();
    }

    function kumasUygula(k, dokular) {
        const [harita, normal] = dokular;
        const kadife = k.tur === 'kadife';
        for (const p of kumasParcalari) {
            const m = p.mesh.material;
            const tekrar = p.mpuv / k.boy;
            const h = harita.clone(); h.repeat.set(tekrar, tekrar);
            const n = normal.clone(); n.repeat.set(tekrar, tekrar);
            if (m.map) m.map.dispose();
            if (m.normalMap) m.normalMap.dispose();
            m.map = h; m.normalMap = n;
            if (kadife) {
                const c = hexLin(k.renk).map((v) => Math.min(1, v / 0.9));
                m.color.setRGB(c[0], c[1], c[2]);
                m.roughness = 1.0;
                m.sheen = 1.0;
                m.sheenRoughness = 0.42;
                const sc = hexLin(k.renk).map((v) => Math.min(1, v * 1.1 + 0.045));
                m.sheenColor.setRGB(sc[0], sc[1], sc[2]);
                m.normalScale.set(0.35, 0.35);
            } else {
                m.color.setRGB(1, 1, 1);
                m.roughness = 0.82;
                m.sheen = k.tur === 'damask' ? 0.55 : 0.4;
                m.sheenRoughness = 0.55;
                m.sheenColor.setRGB(0.32, 0.32, 0.32);
                m.normalScale.set(0.8, 0.8);
            }
            m.specularIntensity = kadife ? 0.06 : 0.3;
            m.needsUpdate = true;
        }
    }

    // Çizim: yalnızca bir şey değişince (kontrol, geçiş, otomatik dönüş)
    let gorunur = true, istek = false, gecis = null, sonEtkilesim = 0;
    function iste() { if (!istek && gorunur) { istek = true; requestAnimationFrame(ciz); } }
    let onceki = performance.now();
    function ciz(t) {
        istek = false;
        const dt = Math.min(0.05, (t - onceki) / 1000); onceki = t;
        let devam = false;
        if (gecis) {
            gecis.t = Math.min(1, gecis.t + dt / 0.9);
            const e = 1 - Math.pow(1 - gecis.t, 3);
            kamera.position.lerpVectors(gecis.k0, gecis.k1, e);
            kontrol.target.lerpVectors(gecis.h0, gecis.h1, e);
            if (gecis.t >= 1) gecis = null; else devam = true;
        }
        if (kontrol.autoRotate && performance.now() - sonEtkilesim < 4000) kontrol.autoRotate = false;
        else if (!AZ_HAREKET && !kontrol.autoRotate && performance.now() - sonEtkilesim > 9000) kontrol.autoRotate = true;
        if (kontrol.update(dt) || kontrol.autoRotate) devam = true;
        renderer.render(sahne, kamera);
        if (devam) iste();
    }
    kontrol.addEventListener('change', iste);
    kontrol.addEventListener('start', () => { sonEtkilesim = performance.now(); kontrol.autoRotate = false; kok.classList.add('is-dokunuldu'); });
    kontrol.addEventListener('end', () => { sonEtkilesim = performance.now(); iste(); });

    function boyutla() {
        const r = tuval.parentElement.getBoundingClientRect();
        renderer.setSize(r.width, r.height, false);
        kamera.aspect = r.width / Math.max(1, r.height);
        kamera.updateProjectionMatrix();
        if (aktifModel) kameraYerlestir(aktifModel.model, KOLTUKLAR[durum.model], false);
        iste();
    }
    new ResizeObserver(boyutla).observe(tuval.parentElement);
    new IntersectionObserver(([g]) => { gorunur = g.isIntersecting; if (gorunur) iste(); }).observe(tuval);
    boyutla();

    async function modelSec(i, ani) {
        goster(true);
        const model = await modelYukle(i);
        if (aktifModel) sahne.remove(aktifModel.model.grup);
        aktifModel = { i, model };
        kumasParcalari = model.parcalar;
        sahne.add(model.grup);
        golge.hesapla(sahne, model.grup, model.boyut);
        kameraYerlestir(model, KOLTUKLAR[i], ani);
        await kumasSec(durum.kumas);
        goster(false);
        kok.classList.add('is-hazir');
    }
    let kumasSirasi = 0;
    async function kumasSec(i) {
        const sira = ++kumasSirasi;
        const k = KUMASLAR[i];
        const d = await kumasDokulari(k);
        if (sira !== kumasSirasi) return;
        kumasUygula(k, d);
        // Gölgelendiricileri arka planda derle: ilk çizimde sayfa takılmasın
        try { await renderer.compileAsync(sahne, kamera); } catch { /* eski tarayıcı: ilk çizimde derlenir */ }
        if (sira === kumasSirasi) iste();
    }
    function sifirla() { if (aktifModel) { sonEtkilesim = 0; kameraYerlestir(aktifModel.model, KOLTUKLAR[aktifModel.i], true); iste(); } }

    await modelSec(durum.model, false);
    // Diğer modelleri ve dokuları boşta önceden hazırla
    const bosta = (fn) => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 4000 }) : setTimeout(fn, 1500));
    bosta(() => { KUMASLAR.forEach((k) => kumasDokulari(k)); });
    bosta(() => { KOLTUKLAR.forEach((_, i) => modelYukle(i)); });

    return { modelSec, kumasSec, sifirla };
}

// Koltuğun altına yumuşak gölge: model aşağıdan derinlik olarak çizilir, iki kez bulanıklaştırılır.
function temasGolgesi(THREE, renderer, boy) {
    const grup = new THREE.Group();
    const rt = new THREE.WebGLRenderTarget(boy, boy);
    const rtBlur = new THREE.WebGLRenderTarget(boy, boy);
    rt.texture.generateMipmaps = false; rtBlur.texture.generateMipmaps = false;
    // Gölge rengi: siyah yerine sıcak koyu kahve (bej zeminde daha doğal durur)
    const zeminMat = new THREE.ShaderMaterial({
        uniforms: { t: { value: rt.texture }, guc: { value: 0.92 } },
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: 'uniform sampler2D t; uniform float guc; varying vec2 vUv; void main(){ gl_FragColor = vec4(0.27, 0.21, 0.15, texture2D(t, vUv).a * guc); }',
        transparent: true, depthWrite: false,
    });
    const zemin = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), zeminMat);
    zemin.renderOrder = -1;
    grup.add(zemin);

    const derinlik = new THREE.MeshDepthMaterial();
    derinlik.onBeforeCompile = (s) => {
        s.uniforms.koyu = { value: 1.0 };
        s.fragmentShader = s.fragmentShader.replace('gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );',
            'float a = pow(1.0 - fragCoordZ, 3.2); gl_FragColor = vec4(vec3(0.0), a);');
    };
    // Zemine en yakın yüzey kazansın (bacaklar oturağın altında da görünsün)
    derinlik.depthTest = true; derinlik.depthWrite = true;

    const bulanikMat = (yon) => new THREE.ShaderMaterial({
        uniforms: { t: { value: null }, adim: { value: new THREE.Vector2() } },
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
        fragmentShader: `uniform sampler2D t; uniform vec2 adim; varying vec2 vUv;
            void main(){ vec4 s = vec4(0.0); float w[5]; w[0]=0.227027; w[1]=0.1945946; w[2]=0.1216216; w[3]=0.054054; w[4]=0.016216;
              s += texture2D(t, vUv) * w[0];
              for (int i = 1; i < 5; i++) { s += texture2D(t, vUv + adim * float(i)) * w[i]; s += texture2D(t, vUv - adim * float(i)) * w[i]; }
              gl_FragColor = s; }`,
        depthTest: false, depthWrite: false,
    });
    const yatay = bulanikMat(), dikey = bulanikMat();
    const kare = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
    const kareSahne = new THREE.Scene(); kareSahne.add(kare);
    const kareKam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    function bulaniklastir(miktar) {
        kare.material = yatay; yatay.uniforms.t.value = rt.texture; yatay.uniforms.adim.value.set(miktar / boy, 0);
        renderer.setRenderTarget(rtBlur); renderer.render(kareSahne, kareKam);
        kare.material = dikey; dikey.uniforms.t.value = rtBlur.texture; dikey.uniforms.adim.value.set(0, miktar / boy);
        renderer.setRenderTarget(rt); renderer.render(kareSahne, kareKam);
    }

    function hesapla(sahne, model, boyut) {
        const gen = Math.max(boyut.x, boyut.z) * 1.5;
        zemin.scale.set(gen, 1, -gen); // aşağıdan bakan kameranın görüntüsü: z ekseni ters
        const yuk = Math.max(0.35, boyut.y * 0.7);
        const kam = new THREE.OrthographicCamera(-gen / 2, gen / 2, gen / 2, -gen / 2, 0, yuk);
        kam.rotation.x = Math.PI / 2; // yukarı bak
        kam.position.set(0, 0, 0);
        kam.updateMatrixWorld(true);
        const eskiArka = sahne.background, eskiOrt = sahne.overrideMaterial;
        const eskiRenk = new THREE.Color(); renderer.getClearColor(eskiRenk); const eskiA = renderer.getClearAlpha();
        zemin.visible = false;
        sahne.background = null; sahne.overrideMaterial = derinlik;
        renderer.setClearColor(0x000000, 0);
        renderer.setRenderTarget(rt); renderer.clear(); renderer.render(sahne, kam);
        sahne.overrideMaterial = eskiOrt; sahne.background = eskiArka;
        bulaniklastir(1.6); bulaniklastir(1.0); bulaniklastir(0.5);
        renderer.setRenderTarget(null);
        renderer.setClearColor(eskiRenk, eskiA);
        zemin.visible = true;
    }
    return { grup, hesapla };
}

// ---------------- Başlat ----------------
function baslat() {
    const kok = document.querySelector('[data-koltuk-dene]');
    if (!kok) return;
    const durum = { model: 0, kumas: 0 };
    const { modelKap, kumasKap } = arayuz(kok);
    bilgiGuncelle(kok, KUMASLAR[0]);
    let sahne = null, kuruluyor = null;

    const secimGoster = (kap, attr, i) => kap.querySelectorAll(`[${attr}]`).forEach((b) =>
        b.setAttribute('aria-pressed', String(+b.getAttribute(attr) === i)));

    modelKap.addEventListener('click', (e) => {
        const b = e.target.closest('[data-koltuk-model]'); if (!b) return;
        const i = +b.dataset.koltukModel; if (i === durum.model) return;
        durum.model = i; secimGoster(modelKap, 'data-koltuk-model', i);
        kok.dataset.koltuk = KOLTUKLAR[i].id;
        if (sahne) sahne.modelSec(i, true);
    });
    kumasKap.addEventListener('click', (e) => {
        const b = e.target.closest('[data-koltuk-kumas]'); if (!b) return;
        const i = +b.dataset.koltukKumas;
        durum.kumas = i; secimGoster(kumasKap, 'data-koltuk-kumas', i);
        bilgiGuncelle(kok, KUMASLAR[i]);
        if (sahne) sahne.kumasSec(i);
    });
    kok.querySelector('[data-koltuk-sifirla]').addEventListener('click', () => sahne && sahne.sifirla());
    kok.querySelector('[data-koltuk-kartela]').addEventListener('click', (e) => {
        const id = e.currentTarget.dataset.kartelaId;
        if (window.zenKartelaAc && id) { e.preventDefault(); window.zenKartelaAc(id); }
    });

    const kur = () => {
        if (kuruluyor) return;
        kuruluyor = sahneKur(kok, durum).then((s) => {
            sahne = s;
            if (!s) kok.classList.add('is-webgl-yok');
        }).catch(() => kok.classList.add('is-webgl-yok'));
    };
    new IntersectionObserver((g, io) => {
        if (!g.some((x) => x.isIntersecting)) return;
        io.disconnect();
        // Toptan bölümündeki 3B top da yakında açılıyor; ikisi aynı anda başlamasın
        if ('requestIdleCallback' in window) requestIdleCallback(kur, { timeout: 1500 }); else setTimeout(kur, 200);
    }, { rootMargin: '500px 0px' }).observe(kok);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', baslat);
else baslat();
