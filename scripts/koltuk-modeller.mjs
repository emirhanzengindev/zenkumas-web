// Koltukta deneyin: köşe takımı ve yemek sandalyesi modellerini üretir (kendi modellerimiz).
// Kumaş parçalarının malzeme adı "KUMAS:" ile başlar; sitede bu parçalara kumaş giydirilir.
// Dokular dünya ölçüsünde (1 UV = 1 metre) kutu izdüşümüyle yerleştirilir, böylece kumaş
// her parçada gerçek boyunda tekrar eder.
// Kullanım (three paketinin kurulu olduğu bir klasörden):
//   node scripts/koltuk-modeller.mjs <three klasörü> assets/koltuk/model
import fs from 'fs';
import path from 'path';

const THREE_KOK = process.argv[2];
const CIKIS = process.argv[3] || 'assets/koltuk/model';
const THREE = await import(path.join(THREE_KOK, 'build/three.module.js'));
const { RoundedBoxGeometry } = await import(path.join(THREE_KOK, 'examples/jsm/geometries/RoundedBoxGeometry.js'));
const { mergeVertices, mergeGeometries } = await import(path.join(THREE_KOK, 'examples/jsm/utils/BufferGeometryUtils.js'));
const { GLTFExporter } = await import(path.join(THREE_KOK, 'examples/jsm/exporters/GLTFExporter.js'));

// GLTFExporter'ın tarayıcı dışında çalışması için
globalThis.FileReader = class {
    readAsArrayBuffer(b) { b.arrayBuffer().then((a) => { this.result = a; this.onloadend && this.onloadend(); }); }
    readAsDataURL(b) { b.arrayBuffer().then((a) => { this.result = 'data:application/octet-stream;base64,' + Buffer.from(a).toString('base64'); this.onloadend && this.onloadend(); }); }
};

// Yastık: yuvarlak kenarlı kutu, üst (ya da ön) yüzü hafif kubbeli
function yastik(w, h, d, { r = 0.05, kubbe = 0.025, yon = 'y', seg = 4 } = {}) {
    let g = new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3));
    g.deleteAttribute('uv'); g.deleteAttribute('normal');
    g = mergeVertices(g, 1e-5);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
        const x = p.getX(i) / (w / 2), y = p.getY(i) / (h / 2), z = p.getZ(i) / (d / 2);
        if (yon === 'y') {
            const f = Math.max(0, (1 - x * x)) * Math.max(0, (1 - z * z));
            p.setY(i, p.getY(i) + kubbe * f * (y > 0 ? 1 : 0.25) * Math.sign(y || 1));
        } else { // ön yüz (+z) kubbeli: sırt yastıkları
            const f = Math.max(0, (1 - x * x)) * Math.max(0, (1 - y * y));
            p.setZ(i, p.getZ(i) + kubbe * f * (z > 0 ? 1 : 0.3) * Math.sign(z || 1));
        }
    }
    g.computeVertexNormals();
    return g;
}

// Kutu izdüşümüyle dünya ölçüsünde UV (her üçgen kendi baskın ekseninde)
function uvVer(g) {
    g = g.index ? g.toNonIndexed() : g;
    const p = g.attributes.position;
    const uv = new Float32Array(p.count * 2);
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
    for (let i = 0; i < p.count; i += 3) {
        a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2);
        n.subVectors(c, b).cross(new THREE.Vector3().subVectors(a, b)).normalize();
        const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z);
        for (let k = 0; k < 3; k++) {
            const v = [a, b, c][k];
            let u, w;
            if (ay >= ax && ay >= az) { u = v.x; w = v.z; } else if (ax >= az) { u = v.z; w = v.y; } else { u = v.x; w = v.y; }
            uv[(i + k) * 2] = u; uv[(i + k) * 2 + 1] = w;
        }
    }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    return mergeVertices(g, 1e-4); // aynı konum, normal ve UV'li köşeleri birleştir: dosya küçülür
}

// Parçaları yerleştirip tek geometride birleştir (aynı malzeme)
function birlestir(parcalar) {
    const gs = parcalar.map(({ g, x = 0, y = 0, z = 0, rx = 0, ry = 0 }) => {
        const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, 0)), new THREE.Vector3(1, 1, 1));
        const k = g.clone(); k.applyMatrix4(m); return k;
    });
    return uvVer(mergeGeometries(gs.map((k) => (k.index ? k.toNonIndexed() : k)), false));
}

const kumas = (ad) => new THREE.MeshStandardMaterial({ name: 'KUMAS:' + ad, color: 0xcccccc, roughness: 0.9 });
const ahsap = new THREE.MeshStandardMaterial({ name: 'Ahsap', color: 0x7a5236, roughness: 0.5 });
const metal = new THREE.MeshStandardMaterial({ name: 'Metal', color: 0x1c1b1a, roughness: 0.35, metalness: 0.85 });

function kaydet(sahne, ad) {
    return new Promise((coz) => new GLTFExporter().parse(sahne, (glb) => {
        fs.writeFileSync(path.join(CIKIS, ad), Buffer.from(glb));
        console.log(ad, (glb.byteLength / 1024).toFixed(0), 'KB');
        coz();
    }, (e) => { throw e; }, { binary: true }));
}

// ---------------- Köşe takımı (L, sol köşeli, 2,8 x 1,9 m) ----------------
{
    const s = new THREE.Scene();
    const G = 2.8, D = 0.95, K = 1.9;    // genişlik, oturma derinliği, köşe kolunun boyu
    const x0 = -G / 2, x1 = G / 2;
    const zA0 = -D / 2, zA1 = D / 2;     // düz kısım
    const zB1 = zA0 + K;                 // köşe kolunun ucu
    const tabanY = 0.13, oturY = 0.43;
    const govde = [];
    // taban (iki parça)
    govde.push({ g: yastik(G, oturY - tabanY, D, { r: 0.04, kubbe: 0, seg: 3 }), x: 0, y: (tabanY + oturY) / 2, z: 0 });
    govde.push({ g: yastik(D, oturY - tabanY, K - D, { r: 0.04, kubbe: 0, seg: 3 }), x: x0 + D / 2, y: (tabanY + oturY) / 2, z: zA1 + (K - D) / 2 });
    // sırtlar: arka boyunca ve sol kenar boyunca
    govde.push({ g: yastik(G, 0.86 - tabanY, 0.2, { r: 0.06, kubbe: 0 }), x: 0, y: (tabanY + 0.86) / 2, z: zA0 + 0.1 });
    govde.push({ g: yastik(0.2, 0.86 - tabanY, K - 0.2, { r: 0.06, kubbe: 0 }), x: x0 + 0.1, y: (tabanY + 0.86) / 2, z: zA0 + 0.2 + (K - 0.2) / 2 });
    // kollar: sağ uç ve köşe ucu
    govde.push({ g: yastik(0.2, 0.64 - tabanY, D, { r: 0.07, kubbe: 0 }), x: x1 - 0.1, y: (tabanY + 0.64) / 2, z: 0 });
    govde.push({ g: yastik(D, 0.64 - tabanY, 0.2, { r: 0.07, kubbe: 0 }), x: x0 + D / 2, y: (tabanY + 0.64) / 2, z: zB1 - 0.1 });
    const m1 = new THREE.Mesh(birlestir(govde), kumas('Govde'));
    s.add(m1);
    // oturma minderleri
    const minder = [];
    const mY = oturY + 0.075, mH = 0.15;
    const icX0 = x0 + 0.2, icX1 = x1 - 0.2, icZ0 = zA0 + 0.2;
    const kose = D - 0.2;                // köşe minderi kare
    minder.push({ g: yastik(kose - 0.01, mH, D - 0.21, { kubbe: 0.03 }), x: icX0 + kose / 2, y: mY, z: icZ0 + (D - 0.2) / 2 });
    const kalanG = icX1 - (icX0 + kose), n = 2, mg = kalanG / n;
    for (let i = 0; i < n; i++) minder.push({ g: yastik(mg - 0.012, mH, D - 0.21, { kubbe: 0.03 }), x: icX0 + kose + mg * (i + 0.5), y: mY, z: icZ0 + (D - 0.2) / 2 });
    const kolUz = zB1 - 0.2 - zA1, m2 = 2, mk = kolUz / m2;
    for (let i = 0; i < m2; i++) minder.push({ g: yastik(kose - 0.01, mH, mk - 0.012, { kubbe: 0.03 }), x: icX0 + kose / 2, y: mY, z: zA1 + mk * (i + 0.5) });
    // sırt yastıkları (hafif geriye yatık)
    const sY = oturY + mH + 0.21;
    for (let i = 0; i < 3; i++) {
        const w = (icX1 - icX0 - 0.0) / 3;
        minder.push({ g: yastik(w - 0.02, 0.44, 0.17, { r: 0.07, kubbe: 0.03, yon: 'z' }), x: icX0 + w * (i + 0.5) + 0.0, y: sY, z: icZ0 + 0.09, rx: -0.16 });
    }
    for (let i = 0; i < 2; i++) {
        const w = (zB1 - 0.2 - (icZ0 + 0.2)) / 2;
        minder.push({ g: yastik(w - 0.02, 0.44, 0.17, { r: 0.07, kubbe: 0.03, yon: 'z' }), x: icX0 + 0.09, y: sY, z: icZ0 + 0.2 + w * (i + 0.5), ry: Math.PI / 2, rx: 0 });
    }
    const m2m = new THREE.Mesh(birlestir(minder), kumas('Minder'));
    s.add(m2m);
    // sol sırt yastıklarını geriye yatır: ry ile döndürülmüş parçalarda rx yerine z ekseni gerekir; küçük açı için yeterli
    // ayaklar: ince metal
    const ayak = new THREE.CylinderGeometry(0.018, 0.012, tabanY, 16);
    const yerler = [[x0 + 0.08, zA0 + 0.08], [x1 - 0.08, zA0 + 0.08], [x1 - 0.08, zA1 - 0.08], [x0 + D - 0.08, zA1 + 0.05], [x0 + 0.08, zB1 - 0.08], [x0 + D - 0.08, zB1 - 0.08], [0, zA0 + 0.08], [0, zA1 - 0.08]];
    for (const [x, z] of yerler) { const a = new THREE.Mesh(ayak, metal); a.position.set(x, tabanY / 2, z); s.add(a); }
    await kaydet(s, 'kose-takimi.glb');
}

// ---------------- Yemek sandalyesi (döşemeli oturak ve sırt) ----------------
{
    const s = new THREE.Scene();
    const W = 0.46, D = 0.5, oturY = 0.47;
    const ahs = [];
    const bacak = (h) => new THREE.BoxGeometry(0.04, h, 0.04);
    // ön ayaklar hafif konik yerine düz, arka ayaklar sırta kadar uzanır ve hafif geriye yatık
    ahs.push({ g: bacak(oturY - 0.04), x: -W / 2 + 0.03, y: (oturY - 0.04) / 2, z: D / 2 - 0.03 });
    ahs.push({ g: bacak(oturY - 0.04), x: W / 2 - 0.03, y: (oturY - 0.04) / 2, z: D / 2 - 0.03 });
    ahs.push({ g: bacak(0.92), x: -W / 2 + 0.03, y: 0.46, z: -D / 2 + 0.03, rx: -0.06 });
    ahs.push({ g: bacak(0.92), x: W / 2 - 0.03, y: 0.46, z: -D / 2 + 0.03, rx: -0.06 });
    // oturak altı kasnak
    ahs.push({ g: new THREE.BoxGeometry(W - 0.06, 0.06, 0.025), x: 0, y: oturY - 0.07, z: D / 2 - 0.03 });
    ahs.push({ g: new THREE.BoxGeometry(W - 0.06, 0.06, 0.025), x: 0, y: oturY - 0.07, z: -D / 2 + 0.03 });
    ahs.push({ g: new THREE.BoxGeometry(0.025, 0.06, D - 0.06), x: -W / 2 + 0.03, y: oturY - 0.07, z: 0 });
    ahs.push({ g: new THREE.BoxGeometry(0.025, 0.06, D - 0.06), x: W / 2 - 0.03, y: oturY - 0.07, z: 0 });
    // sırt üst kayıt
    ahs.push({ g: new THREE.BoxGeometry(W - 0.02, 0.05, 0.03), x: 0, y: 0.905, z: -D / 2 + 0.03 - 0.028, rx: -0.06 });
    s.add(new THREE.Mesh(birlestir(ahs), ahsap));
    // döşeme: oturak ve sırt pedi
    const ped = [];
    ped.push({ g: yastik(W + 0.01, 0.07, D - 0.02, { r: 0.025, kubbe: 0.018 }), x: 0, y: oturY, z: 0.01 });
    ped.push({ g: yastik(W - 0.07, 0.3, 0.045, { r: 0.02, kubbe: 0.012, yon: 'z' }), x: 0, y: 0.72, z: -D / 2 + 0.035, rx: -0.06 });
    s.add(new THREE.Mesh(birlestir(ped), kumas('Doseme')));
    await kaydet(s, 'yemek-sandalyesi.glb');
}
