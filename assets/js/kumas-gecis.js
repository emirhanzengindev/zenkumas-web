// ============================================================
// Zen Tekstil — koltukta kumaş değişimi: yeni kumaş koltuğun bir
// köşesinden başlayıp yüzeye yayılır; kenarında ince iplik lifleri
// görünür, kumaş kenarı hafifçe kalkıp oturur. (koltuk-3d.js kullanır)
//
// Tek malzemede iki kumaş: eski kumaş three.js'in kendi map/normalMap'i,
// yeni kumaş uMap2/uNormal2. uGecis 0'dan 1'e giderken yeni kumaş
// uMerkez'den uzaklığa göre yayılır. uGecis < 0 iken efekt kapalıdır.
// ============================================================

const srgbLin = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
function hexLin(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [srgbLin(((n >> 16) & 255) / 255), srgbLin(((n >> 8) & 255) / 255), srgbLin((n & 255) / 255)];
}

// Kumaşın malzeme ayarları (renk doğrusal uzayda)
export function kumasAyar(k) {
    // Renklendirilen gri dokular: ortalama parlaklıklarına bölünür ki renk karteladaki gibi kalsın
    const ortalama = { kadife: 0.9, buklet: 0.8, baklava: 0.88 }[k.doku] || 1;
    const renkli = !!k.renk;
    const temel = renkli ? hexLin(k.renk).map((v) => Math.min(1, v / ortalama)) : [1, 1, 1];
    if (k.tur === 'kadife') {
        return {
            renk: temel, puruz: 1.0, sheen: 1.0, sheenPuruz: k.doku === 'baklava' ? 0.38 : 0.42,
            sheenRenk: hexLin(k.renk).map((v) => Math.min(1, v * 1.1 + 0.045)),
            normal: k.doku === 'baklava' ? 1.0 : 0.35, specular: 0.06,
        };
    }
    if (k.tur === 'buklet') {
        return {
            renk: temel, puruz: 1.0, sheen: 0.7, sheenPuruz: 0.85,
            sheenRenk: hexLin(k.renk).map((v) => Math.min(1, v * 0.6 + 0.08)),
            normal: 1.15, specular: 0.04,
        };
    }
    return {
        renk: temel, puruz: 0.82, sheen: k.tur === 'damask' ? 0.55 : 0.4, sheenPuruz: 0.55,
        sheenRenk: [0.32, 0.32, 0.32], normal: 0.8, specular: 0.3,
    };
}

const GLSL_GURULTU = /* glsl */`
uniform float uGecis;
uniform vec3 uMerkez;
uniform float uYaricap;
float gHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float gNoise(vec3 x) {
    vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(gHash(i), gHash(i + vec3(1.0, 0.0, 0.0)), f.x),
                   mix(gHash(i + vec3(0.0, 1.0, 0.0)), gHash(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
               mix(mix(gHash(i + vec3(0.0, 0.0, 1.0)), gHash(i + vec3(1.0, 0.0, 1.0)), f.x),
                   mix(gHash(i + vec3(0.0, 1.0, 1.0)), gHash(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z);
}
// yayılma cephesine işaretli uzaklık: >0 yeni kumaşın kapladığı taraf
float gCephe(vec3 p) {
    float d = distance(p, uMerkez) / uYaricap;
    float n = gNoise(p * 3.5) * 0.6 + gNoise(p * 12.0) * 0.4;
    return uGecis - (d + (n - 0.5) * 0.22);
}
// iplik lifleri: yayılma yönünde uzanan ince, düzensiz uzantılar (0..1)
float gLif(vec3 p) {
    vec3 r = normalize(p - uMerkez + vec3(1e-5));
    float boy = length(p - uMerkez);
    // lifler merkezden ışın gibi uzanır: yön (açı) boyunca sık, uzunluk boyunca seyrek değişir
    float f = gNoise(r * 260.0 + vec3(boy * 5.0)) * 0.75 + gNoise(r * 600.0 + vec3(boy * 11.0)) * 0.25;
    return smoothstep(0.56, 0.74, f);
}
`;

// Malzemeye geçiş yeteneği ekle. paylasilan: tüm parçaların ortak uniform'ları (gecisUniformlari)
export function gecisEkle(m, paylasilan) {
    m.onBeforeCompile = (s) => {
        Object.assign(s.uniforms, paylasilan);
        s.vertexShader = s.vertexShader
            .replace('#include <common>', '#include <common>\nvarying vec3 vGecisPos;\nuniform float uKalkma;\n' + GLSL_GURULTU)
            .replace('#include <begin_vertex>', `#include <begin_vertex>
                vec3 gW = (modelMatrix * vec4(transformed, 1.0)).xyz;
                if (uGecis > -0.5) {
                    float gE = gCephe(gW);
                    // kumaş kenarı yüzeye otururken hafifçe kalkar
                    float gOlcek = length(modelMatrix[0].xyz);
                    transformed += objectNormal * (uKalkma / max(gOlcek, 1e-4)) * exp(-pow((gE - 0.012) * 26.0, 2.0)) * step(0.0, gE + 0.03);
                }`)
            .replace('#include <project_vertex>', '#include <project_vertex>\nvGecisPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');

        s.fragmentShader = s.fragmentShader
            .replace('#include <common>', `#include <common>
                varying vec3 vGecisPos;
                uniform sampler2D uMap2;
                uniform sampler2D uNormal2;
                uniform float uOran;
                uniform vec3 uRenk2;
                uniform vec3 uKenar;
                uniform float uPuruz2;
                uniform vec3 uSheen2;
                uniform float uSheenPuruz2;
                uniform vec2 uNormalOlcek2;
                ${GLSL_GURULTU}`)
            .replace('#include <map_fragment>', `
                float gecisG = 0.0;
                float gecisLif = 0.0;
                if (uGecis > -0.5) {
                    vec3 gp = vGecisPos;
                    float gE = gCephe(gp);
                    float lif = gLif(gp);
                    // lifler cephenin önüne taşar, gövde yumuşak kenarla gelir
                    gecisG = max(smoothstep(-0.004, 0.004, gE), lif * smoothstep(-0.038, -0.004, gE));
                    gecisLif = lif * exp(-abs(gE + 0.01) * 40.0);
                }
                #ifdef USE_MAP
                    vec4 gEski = texture2D(map, vMapUv);
                    vec3 gYeni = uRenk2 * texture2D(uMap2, vMapUv * uOran).rgb;
                    diffuseColor.rgb = mix(diffuseColor.rgb * gEski.rgb, gYeni, gecisG);
                    diffuseColor.rgb = mix(diffuseColor.rgb, uKenar, gecisLif * 0.9);
                #endif`)
            .replace('mapN.xy *= normalScale;', `mapN.xy *= normalScale;
                if (gecisG > 0.0) {
                    vec3 gN = texture2D(uNormal2, vNormalMapUv * uOran).xyz * 2.0 - 1.0;
                    gN.xy *= uNormalOlcek2;
                    mapN = normalize(mix(mapN, gN, gecisG));
                }`)
            .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, uPuruz2, gecisG);')
            .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
                #ifdef USE_SHEEN
                    material.sheenColor = mix(material.sheenColor, uSheen2, gecisG);
                    material.sheenRoughness = mix(material.sheenRoughness, clamp(uSheenPuruz2, 0.07, 1.0), gecisG);
                #endif`);
    };
    m.customProgramCacheKey = () => 'zen-kumas-gecis-1';
}

export function gecisUniformlari(THREE) {
    return {
        uGecis: { value: -1 }, uMerkez: { value: new THREE.Vector3() }, uYaricap: { value: 1 }, uKalkma: { value: 0.01 },
        uMap2: { value: null }, uNormal2: { value: null }, uOran: { value: 1 },
        uRenk2: { value: new THREE.Color(1, 1, 1) }, uKenar: { value: new THREE.Color(1, 1, 1) },
        uPuruz2: { value: 1 }, uSheen2: { value: new THREE.Color(0, 0, 0) }, uSheenPuruz2: { value: 0.5 },
        uNormalOlcek2: { value: new THREE.Vector2(1, 1) },
    };
}

// Kumaşı malzemeye kalıcı olarak uygula. tekrar: dokunun bu parçadaki tekrar sayısı
export function kumasiUygula(m, k, harita, normal, tekrar) {
    const a = kumasAyar(k);
    const h = harita.clone(); h.repeat.set(tekrar, tekrar);
    const n = normal.clone(); n.repeat.set(tekrar, tekrar);
    if (m.map) m.map.dispose();
    if (m.normalMap) m.normalMap.dispose();
    m.map = h; m.normalMap = n;
    m.color.setRGB(a.renk[0], a.renk[1], a.renk[2]);
    m.roughness = a.puruz;
    m.sheen = a.sheen;
    m.sheenRoughness = a.sheenPuruz;
    m.sheenColor.setRGB(a.sheenRenk[0], a.sheenRenk[1], a.sheenRenk[2]);
    m.normalScale.set(a.normal, a.normal);
    m.specularIntensity = a.specular;
    m.needsUpdate = true;
}

// Geçişin hedef kumaşını ortak uniform'lara yaz. eskiBoy/yeniBoy: dokuların gerçek ölçüsü
export function gecisHazirla(u, k, harita, normal, eskiBoy, merkez, yaricap) {
    const a = kumasAyar(k);
    u.uMap2.value = harita;
    u.uNormal2.value = normal;
    u.uOran.value = eskiBoy / k.boy;
    u.uRenk2.value.setRGB(a.renk[0], a.renk[1], a.renk[2]);
    // kenardaki lifler: yeni kumaşın biraz açık tonu
    u.uKenar.value.setRGB(...a.renk.map((v) => Math.min(1, v * 1.35 + 0.06)));
    u.uPuruz2.value = a.puruz;
    // three.js sheenColor'ı sheen ile çarparak gönderir; burada da aynısı
    u.uSheen2.value.setRGB(...a.sheenRenk.map((v) => v * a.sheen));
    u.uSheenPuruz2.value = a.sheenPuruz;
    u.uNormalOlcek2.value.set(a.normal, a.normal);
    u.uMerkez.value.copy(merkez);
    u.uYaricap.value = yaricap;
    u.uGecis.value = 0;
}

// Yumuşak başlayıp yumuşak biten ilerleme (0..1) → uGecis değeri
export const gecisEgri = (t) => {
    const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    return e * 1.18; // gürültü payı: 1'de her yer kapansın
};
