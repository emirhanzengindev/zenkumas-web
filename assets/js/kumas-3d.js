// ============================================================
// Zen Tekstil — gerçek kumaş dokularıyla iki WebGL sahnesi (three.js):
//  1) [data-dalgali-kumas]  Giriş bölümünde arka planda dalgalanan kumaş.
//  2) [data-top-acilimi]    Kaydırdıkça açılan 3B kumaş topu (toptan bölümü).
// Dokular kendi kartela videolarımızdan alınan karelerdir (assets/textures).
// three.js sayfa ilk çizildikten sonra, boşta kalınca yüklenir; WebGL yoksa
// ya da "hareketi azalt" seçiliyse CSS'teki durağan görsel kalır.
// ============================================================

const AZ_HAREKET = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const MOBIL = window.matchMedia('(max-width: 767px)').matches;
const DOKU_BOYU = MOBIL ? 512 : 1024;

export const DOKULAR = [
    { ad: 'sal', etiket: 'Şal desen goblen' },
    { ad: 'kilim', etiket: 'Kilim desen' },
    { ad: 'damask', etiket: 'Topkapı damask' },
    { ad: 'kadife', etiket: 'Panama kadife' },
    { ad: 'cicekli', etiket: 'Çiçekli goblen' },
];

function webglVar() {
    try {
        const c = document.createElement('canvas');
        return !!(c.getContext('webgl2') || c.getContext('webgl'));
    } catch { return false; }
}

function bostaCalistir(fn) {
    const calis = () => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 2500 }) : setTimeout(fn, 300));
    if (document.readyState === 'complete') calis();
    else window.addEventListener('load', calis, { once: true });
}

// Görünürlük: sahne ekranda değilse ya da sekme gizliyse çizim durur.
function gorunurlukIzle(el, cb) {
    let ekranda = false;
    const guncelle = () => cb(ekranda && !document.hidden);
    new IntersectionObserver((g) => { ekranda = g[0].isIntersecting; guncelle(); }, { rootMargin: '100px' }).observe(el);
    document.addEventListener('visibilitychange', guncelle);
}

function dokuYukle(THREE, yukleyici, ad) {
    return new Promise((coz) => {
        yukleyici.load(`assets/textures/${ad}-${DOKU_BOYU}.webp`, (t) => {
            t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping;
            t.colorSpace = THREE.NoColorSpace;
            t.anisotropy = 4;
            t.generateMipmaps = true;
            t.minFilter = THREE.LinearMipmapLinearFilter;
            coz(t);
        }, undefined, () => coz(null));
    });
}

// ------------------------------------------------------------
// 1) DALGALI KUMAŞ (giriş bölümü)
// ------------------------------------------------------------
const DALGA_VS = /* glsl */`
uniform float uZaman;
uniform vec2 uFare;
uniform float uFareGuc;
varying vec2 vUv;
varying vec3 vNormal;
varying float vYuk;

float dalga(vec2 p, float t) {
    float z = 0.52 * sin(p.x * 0.8 + t * 0.5) * cos(p.y * 0.55 + t * 0.33);
    z += 0.30 * sin(p.x * 1.45 - p.y * 0.85 + t * 0.8);
    z += 0.06 * sin(p.x * 3.6 + p.y * 2.8 + t * 1.4);
    float d = distance(p, uFare);
    z += uFareGuc * 0.28 * exp(-d * d * 0.6) * sin(d * 3.2 - t * 3.0);
    return z;
}
void main() {
    vUv = uv;
    vec3 p = position;
    float e = 0.04;
    float z = dalga(p.xy, uZaman);
    float zx = dalga(p.xy + vec2(e, 0.0), uZaman);
    float zy = dalga(p.xy + vec2(0.0, e), uZaman);
    vNormal = normalize(vec3(-(zx - z) / e, -(zy - z) / e, 1.0));
    vYuk = z;
    p.z += z;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;

const DALGA_FS = /* glsl */`
uniform sampler2D uDokuA;
uniform sampler2D uDokuB;
uniform float uGecis;
uniform vec2 uTekrar;
varying vec2 vUv;
varying vec3 vNormal;
varying float vYuk;

float gurultu(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
    vec2 uv = vUv * uTekrar;
    vec3 a = texture2D(uDokuA, uv).rgb;
    vec3 b = texture2D(uDokuB, uv).rgb;
    // Kumaş "kayarak" değişir: köşegen bir silme, kenarı yumuşak
    float cizgi = vUv.x * 0.7 + (1.0 - vUv.y) * 0.3 + (gurultu(floor(vUv * 60.0)) - 0.5) * 0.04;
    float m = smoothstep(uGecis * 1.25 - 0.2, uGecis * 1.25, cizgi);
    vec3 renk = mix(b, a, m);

    vec3 n = normalize(vNormal);
    vec3 L = normalize(vec3(-0.62, 0.62, 0.48));
    float dif = 0.3 + 0.95 * max(dot(n, L), 0.0);
    float parlak = pow(max(dot(reflect(-L, n), vec3(0.0, 0.0, 1.0)), 0.0), 14.0) * 0.22; // sırtlarda ışık
    float parilti = pow(1.0 - max(n.z, 0.0), 2.0) * 0.5;               // kadife benzeri kenar parlaması
    float gol = smoothstep(-0.8, 0.45, vYuk);                           // çukurlarda gölge
    renk = renk * dif * mix(0.5, 1.08, gol) + (parlak + parilti * 0.3) * vec3(1.0, 0.94, 0.84);
    gl_FragColor = vec4(renk, 1.0);
}`;

async function dalgaliKumas(THREE, el) {
    const tuval = el.querySelector('canvas');
    if (!tuval) return;
    const cizici = new THREE.WebGLRenderer({ canvas: tuval, antialias: !MOBIL, alpha: true, powerPreference: 'low-power' });
    cizici.outputColorSpace = THREE.LinearSRGBColorSpace;
    cizici.setPixelRatio(Math.min(window.devicePixelRatio || 1, MOBIL ? 1.5 : 2));

    const sahne = new THREE.Scene();
    const kamera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
    kamera.position.set(0, 0, 9);

    const yukleyici = new THREE.TextureLoader();
    const dokular = await Promise.all(DOKULAR.map((d) => dokuYukle(THREE, yukleyici, d.ad)));
    if (!dokular[0]) return;

    const seg = MOBIL ? [70, 50] : [140, 90];
    const geo = new THREE.PlaneGeometry(16, 10, seg[0], seg[1]);
    const mat = new THREE.ShaderMaterial({
        vertexShader: DALGA_VS,
        fragmentShader: DALGA_FS,
        uniforms: {
            uZaman: { value: 0 },
            uFare: { value: new THREE.Vector2(99, 99) },
            uFareGuc: { value: 0 },
            uDokuA: { value: dokular[0] },
            uDokuB: { value: dokular[1] || dokular[0] },
            uGecis: { value: 0 },
            uTekrar: { value: new THREE.Vector2(1.6, 1.0) },
        },
    });
    const kumas = new THREE.Mesh(geo, mat);
    kumas.rotation.x = -0.5;
    kumas.rotation.z = 0.06;
    sahne.add(kumas);

    function boyutla() {
        const w = el.clientWidth, h = el.clientHeight;
        cizici.setSize(w, h, false);
        kamera.aspect = w / h;
        // Kumaş her en-boy oranında ekranı taşsın
        kamera.position.z = kamera.aspect < 1 ? 7.2 : 9 / Math.min(kamera.aspect / 1.6, 1.25);
        kamera.updateProjectionMatrix();
        // Desen kareleri kare kalsın (düzlem 16×10): x/y tekrar oranı 1.6
        if (kamera.aspect < 1) mat.uniforms.uTekrar.value.set(5.2, 3.25);
        else mat.uniforms.uTekrar.value.set(3.6, 2.25);
    }
    boyutla();
    new ResizeObserver(boyutla).observe(el);

    // Fare/parmak kumaşa küçük bir dalga bırakır
    const isin = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let fareHedef = 0;
    el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
        isin.setFromCamera(ndc, kamera);
        const hit = isin.intersectObject(kumas)[0];
        if (hit) { mat.uniforms.uFare.value.copy(hit.uv).multiply({ x: 16, y: 10 }).sub({ x: 8, y: 5 }); fareHedef = 1; }
    }, { passive: true });
    el.addEventListener('pointerleave', () => { fareHedef = 0; });

    // Kumaş değiştirme düğmeleri ve etiket
    const etiket = el.querySelector('[data-kumas-etiket]');
    const dugmeler = [...el.querySelectorAll('[data-kumas-sec]')];
    let simdiki = 0, gecisBas = -1, sonraki = 1, sonDegisim = 0;
    const SURE = 1.6, ARA = 7;
    function etiketle(i) {
        if (etiket) etiket.textContent = DOKULAR[i].etiket;
        dugmeler.forEach((d, j) => d.setAttribute('aria-pressed', String(j === i)));
    }
    function gec(i, t) {
        if (i === simdiki || gecisBas >= 0 || !dokular[i]) return;
        sonraki = i;
        mat.uniforms.uDokuB.value = dokular[i];
        gecisBas = t;
        etiketle(i);
    }
    let zaman = 0;
    etiketle(0);

    let calisiyor = false, onceki = performance.now(), kare = 0;
    function ciz(simdi) {
        if (!calisiyor) return;
        const dt = Math.min((simdi - onceki) / 1000, 0.05);
        onceki = simdi;
        zaman += dt;
        const u = mat.uniforms;
        u.uZaman.value = zaman;
        u.uFareGuc.value += (fareHedef - u.uFareGuc.value) * Math.min(dt * 3, 1);
        if (gecisBas >= 0) {
            const p = Math.min((zaman - gecisBas) / SURE, 1);
            u.uGecis.value = p * p * (3 - 2 * p);
            if (p >= 1) {
                simdiki = sonraki; u.uDokuA.value = dokular[simdiki]; u.uGecis.value = 0;
                gecisBas = -1; sonDegisim = zaman;
            }
        } else if (zaman - sonDegisim > ARA) {
            gec((simdiki + 1) % DOKULAR.length, zaman);
        }
        cizici.render(sahne, kamera);
        if (++kare === 2) el.classList.add('is-hazir');
        requestAnimationFrame(ciz);
    }

    if (AZ_HAREKET) {
        // Hareket yok: tek bir durağan kare, düğmeler kumaşı doğrudan değiştirir
        mat.uniforms.uZaman.value = 2.0;
        cizici.render(sahne, kamera); el.classList.add('is-hazir');
        dugmeler.forEach((d) => d.addEventListener('click', () => {
            const i = Number(d.dataset.kumasSec);
            if (!dokular[i]) return;
            mat.uniforms.uDokuA.value = dokular[i]; simdiki = i; etiketle(i); cizici.render(sahne, kamera);
        }));
        new ResizeObserver(() => cizici.render(sahne, kamera)).observe(el);
        return;
    }
    dugmeler.forEach((d) => d.addEventListener('click', () => { gec(Number(d.dataset.kumasSec), zaman); }));
    gorunurlukIzle(el, (acik) => {
        if (acik && !calisiyor) { calisiyor = true; onceki = performance.now(); requestAnimationFrame(ciz); }
        else if (!acik) calisiyor = false;
    });
}

// ------------------------------------------------------------
// 2) TOPTAN KUMAŞ: 3B TOP AÇILIMI
// Kumaş tek bir şerittir (uzunluk s, en w). s < uAcik kısmı yerde düz durur,
// kalanı göbeğin etrafında spiral olarak sarılıdır:
//   r(d) = sqrt(Rg² + k·d)   (d: iç uca uzaklık, k = kalınlık/π)
//   θ    = 2(Rdış − r)/k
// ------------------------------------------------------------
const TOP_VS = /* glsl */`
uniform float uAcik;    // açılan uzunluk
uniform float uBoy;     // toplam uzunluk
uniform float uRg;      // göbek yarıçapı
uniform float uK;       // kalınlık / pi
uniform float uZaman;
uniform float uTekrarBoy;
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vKonum;
varying float vIc;

void main() {
    float s = position.x + uBoy * 0.5;
    float w = position.y;
    vec3 p; vec3 n;
    float dDis = uBoy - uAcik;
    float rDis = sqrt(uRg * uRg + uK * dDis);
    if (s <= uAcik) {
        // yerde serili kısım: topa yaklaştıkça hafif kabarır
        float yakin = smoothstep(uAcik - 0.9, uAcik, s);
        float kabar = 0.007 * (1.0 + sin(s * 5.0 + w * 2.5)) * (1.0 - yakin); // zeminin altına inmez
        p = vec3(s, 0.004 + kabar + yakin * yakin * 0.004, w);
        n = vec3(0.0, 1.0, 0.0);
        vIc = 1.0;
    } else {
        float d = uBoy - s;
        float r = sqrt(uRg * uRg + uK * d);
        float th = 2.0 * (rDis - r) / uK;
        p = vec3(uAcik + r * sin(th), rDis - r * cos(th), w);
        n = -vec3(sin(th), -cos(th), 0.0);
        vIc = smoothstep(rDis - 0.035, rDis, r);
    }
    vUv = vec2(s / uTekrarBoy, w);
    vec4 dunya = modelMatrix * vec4(p, 1.0);
    vKonum = dunya.xyz;
    vNormal = normalize(mat3(modelMatrix) * n);
    gl_Position = projectionMatrix * viewMatrix * dunya;
}`;

const TOP_FS = /* glsl */`
uniform sampler2D uDoku;
uniform float uEn;
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vKonum;
varying float vIc;
void main() {
    vec2 uv = vec2(vUv.x, (vUv.y + uEn * 0.5) / uEn);
    vec3 renk = texture2D(uDoku, uv).rgb;
    vec3 n = normalize(vNormal);
    vec3 V = normalize(cameraPosition - vKonum);
    // PlaneGeometry x-z düzlemine yatırıldığı için "ön yüz" kumaşın altıdır.
    if (gl_FrontFacing) renk *= 0.86;
    if (dot(n, V) < 0.0) n = -n;
    vec3 L = normalize(vec3(-0.35, 1.0, 0.55));
    float dif = 0.42 + 0.7 * max(dot(n, L), 0.0);
    float kenar = pow(1.0 - max(dot(n, V), 0.0), 3.0) * 0.35;
    renk = renk * dif * mix(0.35, 1.0, vIc) + kenar * vec3(1.0, 0.94, 0.85) * 0.5;
    gl_FragColor = vec4(renk, 1.0);
}`;

const ZEMIN_FS = /* glsl */`
uniform float uTopX;
uniform float uTopR;
uniform float uAcik;
uniform float uBas;
uniform float uEn;
varying vec3 vKonum;
void main() {
    vec3 c = vec3(0.17, 0.145, 0.12);
    float merkez = length(vKonum.xz - vec2(uTopX - 1.5, 0.0));
    c *= mix(1.25, 0.55, smoothstep(1.0, 9.0, merkez));
    // top altındaki temas gölgesi
    float q = (vKonum.x - uTopX) / (uTopR * 1.3);
    float tg = exp(-q * q) * smoothstep(uEn * 0.5 + 0.25, uEn * 0.5 - 0.05, abs(vKonum.z));
    // serili kumaşın yumuşak gölgesi
    float sg = smoothstep(uBas - 0.1, uBas + 0.2, vKonum.x) * smoothstep(uTopX + 0.1, uTopX - 0.3, vKonum.x)
             * smoothstep(uEn * 0.5 + 0.12, uEn * 0.5 - 0.02, abs(vKonum.z));
    c *= 1.0 - 0.55 * tg - 0.25 * sg;
    // uzakta arka plan rengine karışır: ufuk çizgisi görünmez
    c = mix(c, vec3(0.102, 0.090, 0.078), smoothstep(7.0, 16.0, length(vKonum - cameraPosition)));
    gl_FragColor = vec4(c, 1.0);
}`;
const ZEMIN_VS = /* glsl */`
varying vec3 vKonum;
void main() { vec4 d = modelMatrix * vec4(position, 1.0); vKonum = d.xyz; gl_Position = projectionMatrix * viewMatrix * d; }`;

async function topAcilimi(THREE, el) {
    const tuval = el.querySelector('canvas');
    if (!tuval) return;
    const cizici = new THREE.WebGLRenderer({ canvas: tuval, antialias: true, powerPreference: 'high-performance' });
    cizici.outputColorSpace = THREE.LinearSRGBColorSpace;
    cizici.setPixelRatio(Math.min(window.devicePixelRatio || 1, MOBIL ? 1.5 : 2));
    cizici.setClearColor(0x1a1714, 1);

    const sahne = new THREE.Scene();
    const kamera = new THREE.PerspectiveCamera(MOBIL ? 46 : 36, 1, 0.05, 60);

    const BOY = 16, EN = 1.7, RG = 0.085, KALINLIK = 0.0115;
    const K = KALINLIK / Math.PI;
    const ACIK_MIN = 0.35, ACIK_MAX = 12.5;
    const BAS = -BOY * 0.5;              // şeridin dünya x başlangıcı

    const yukleyici = new THREE.TextureLoader();
    const dokular = await Promise.all(DOKULAR.map((d) => dokuYukle(THREE, yukleyici, d.ad)));
    if (!dokular[0]) return;

    const geo = new THREE.PlaneGeometry(BOY, EN, MOBIL ? 700 : 1100, 10);
    const mat = new THREE.ShaderMaterial({
        vertexShader: TOP_VS,
        fragmentShader: TOP_FS,
        side: THREE.DoubleSide,
        uniforms: {
            uAcik: { value: ACIK_MIN }, uBoy: { value: BOY }, uRg: { value: RG }, uK: { value: K },
            uZaman: { value: 0 }, uTekrarBoy: { value: EN * 1.15 }, uEn: { value: EN },
            uDoku: { value: dokular[0] },
        },
    });
    const kumas = new THREE.Mesh(geo, mat);
    kumas.frustumCulled = false;
    kumas.position.x = BAS; // gölgelendirici yerel x'i s ∈ [0, BOY] olarak üretir → dünya x = BAS + s
    sahne.add(kumas);

    // Karton göbek
    const gobekMat = new THREE.MeshLambertMaterial({ color: 0xb89a74 });
    const icMat = new THREE.MeshBasicMaterial({ color: 0x3a2e22, side: THREE.BackSide });
    const gobek = new THREE.Group();
    const dis = new THREE.Mesh(new THREE.CylinderGeometry(RG, RG, EN + 0.08, 40, 1, true), gobekMat);
    const ic = new THREE.Mesh(new THREE.CylinderGeometry(RG * 0.82, RG * 0.82, EN + 0.081, 40, 1, true), icMat);
    const halka = new THREE.Mesh(new THREE.RingGeometry(RG * 0.82, RG, 40), new THREE.MeshLambertMaterial({ color: 0xc9ad86, side: THREE.DoubleSide }));
    const halka2 = halka.clone();
    halka.position.y = (EN + 0.08) / 2; halka.rotation.x = -Math.PI / 2;
    halka2.position.y = -(EN + 0.08) / 2; halka2.rotation.x = Math.PI / 2;
    gobek.add(dis, ic, halka, halka2);
    gobek.rotation.x = Math.PI / 2;
    sahne.add(gobek);
    sahne.add(new THREE.HemisphereLight(0xfff4e6, 0x2a221b, 1.1));
    const gunes = new THREE.DirectionalLight(0xffffff, 1.2); gunes.position.set(-2, 5, 3); sahne.add(gunes);

    const zeminMat = new THREE.ShaderMaterial({
        vertexShader: ZEMIN_VS, fragmentShader: ZEMIN_FS,
        uniforms: { uTopX: { value: 0 }, uTopR: { value: 0.3 }, uAcik: { value: 0 }, uBas: { value: BAS }, uEn: { value: EN } },
    });
    const zemin = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), zeminMat);
    zemin.rotation.x = -Math.PI / 2;
    sahne.add(zemin);

    function boyutla() {
        const w = el.clientWidth, h = el.clientHeight;
        cizici.setSize(w, h, false);
        kamera.aspect = w / h;
        kamera.updateProjectionMatrix();
    }
    boyutla();
    new ResizeObserver(boyutla).observe(el);

    // Kumaş seçimi
    const dugmeler = [...document.querySelectorAll('[data-top-kumas]')];
    dugmeler.forEach((d) => d.addEventListener('click', () => {
        const i = Number(d.dataset.topKumas);
        if (!dokular[i]) return;
        mat.uniforms.uDoku.value = dokular[i];
        dugmeler.forEach((x) => x.setAttribute('aria-pressed', String(x === d)));
        if (AZ_HAREKET) sahneyiCiz(hedef);
    }));
    let hedef = 0.6;

    // Kaydırma ilerlemesi: bölümün yapışkan alanı boyunca 0 → 1
    const kap = el.closest('[data-top-kap]') || el;
    const cubuk = document.querySelector('[data-top-ilerleme]');
    function kaydirmaIlerleme() {
        const r = kap.getBoundingClientRect();
        const yol = r.height - window.innerHeight;
        if (yol <= 0) return 0.6;
        return Math.min(Math.max(-r.top / yol, 0), 1);
    }
    hedef = AZ_HAREKET ? 0.6 : kaydirmaIlerleme();
    let ilerleme = hedef;

    const hedefNokta = new THREE.Vector3();
    function sahneyiCiz(p) {
        const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        const acik = ACIK_MIN + (ACIK_MAX - ACIK_MIN) * e;
        mat.uniforms.uAcik.value = acik;
        const rDis = Math.sqrt(RG * RG + K * (BOY - acik));
        const topX = BAS + acik;
        gobek.position.set(topX, rDis, 0);
        // top yuvarlanırken göbek de döner (yalnızca görsel)
        gobek.rotation.y = 0;
        dis.rotation.y = -acik / rDis;
        zeminMat.uniforms.uTopX.value = topX;
        zeminMat.uniforms.uTopR.value = rDis;
        // Kamera topu takip eder, açıldıkça geri çekilir
        if (MOBIL) {
            hedefNokta.set(topX - 0.05 - e * 1.3, 0.5, 0);
            kamera.position.set(topX - 1.0 - e * 2.0, 1.7 + e * 2.4, 3.4 + e * 3.6);
        } else {
            hedefNokta.set(topX - 1.1 - e * 2.4, 0.15, 0);
            kamera.position.set(topX - 2.6 - e * 3.2, 1.25 + e * 2.1, 2.6 + e * 3.4);
        }
        kamera.lookAt(hedefNokta);
        if (cubuk) cubuk.style.transform = `scaleX(${p})`;
        cizici.render(sahne, kamera);
    }

    if (AZ_HAREKET) { sahneyiCiz(hedef); el.classList.add('is-hazir'); return; }

    window.addEventListener('scroll', () => { hedef = kaydirmaIlerleme(); }, { passive: true });
    let calisiyor = false, kare = 0;
    function dongu() {
        if (!calisiyor) return;
        ilerleme += (hedef - ilerleme) * 0.12;
        sahneyiCiz(ilerleme);
        if (++kare === 2) el.classList.add('is-hazir');
        requestAnimationFrame(dongu);
    }
    gorunurlukIzle(el, (acik) => {
        if (acik && !calisiyor) { calisiyor = true; hedef = kaydirmaIlerleme(); requestAnimationFrame(dongu); }
        else if (!acik) calisiyor = false;
    });
}

// ------------------------------------------------------------
bostaCalistir(async () => {
    const hero = document.querySelector('[data-dalgali-kumas]');
    const top = document.querySelector('[data-top-acilimi]');
    if ((!hero && !top) || !webglVar()) { document.documentElement.classList.add('webgl-yok'); return; }
    let THREE;
    try { THREE = await import('../vendor/three.module.min.js'); }
    catch (e) { console.warn('3B kütüphane yüklenemedi', e); document.documentElement.classList.add('webgl-yok'); return; }
    // Renkleri olduğu gibi kullanıyoruz (dokular ve çıktı doğrusal dönüşümsüz);
    // aksi halde onaltılık renkler koyulaşır.
    THREE.ColorManagement.enabled = false;
    if (hero) dalgaliKumas(THREE, hero).catch((e) => console.warn('Dalgalı kumaş', e));
    if (top) topAcilimi(THREE, top).catch((e) => console.warn('Top açılımı', e));
});
