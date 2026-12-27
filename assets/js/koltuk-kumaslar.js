// ============================================================
// Zen Tekstil — "Koltukta deneyin" koltuk ve kumaş listesi
// (koltuk-3d.js ve reklam videosu çizimi birlikte kullanır)
// ============================================================

// Koltuklar. on: modelin ön yüzünün baktığı yön (+z), aci: ilk bakış açısı (derece)
export const KOLTUKLAR = [
    { id: 'berjer', ad: 'Berjer', dosya: 'model/berjer.glb', aci: 28, yukseklik: 16, uzaklik: 1.12 },
    { id: 'kanepe-modern', ad: 'Modern kanepe', dosya: 'model/kanepe-modern.glb', aci: 24, yukseklik: 14, uzaklik: 1 },
    { id: 'kanepe-klasik', ad: 'Klasik kanepe', dosya: 'model/kanepe-klasik.glb', aci: 22, yukseklik: 12, uzaklik: 1 },
    // Kendi modellerimiz (scripts/koltuk-modeller.mjs)
    { id: 'kose-takimi', ad: 'Köşe takımı', dosya: 'model/kose-takimi.glb', aci: 34, yukseklik: 22, uzaklik: 1.02 },
    { id: 'yemek-sandalyesi', ad: 'Yemek sandalyesi', dosya: 'model/yemek-sandalyesi.glb', aci: 32, yukseklik: 18, uzaklik: 1.05 },
];

// Kumaşlar. boy: dokunun bir tekrarının gerçek ölçüsü (metre).
// renk verilen kumaşlarda gri doku bu renkle boyanır. Renkler kartela fotoğraflarından ölçüldü (yaklaşık).
const KADIFE = (kod, renkAd, renk) => ({
    id: kod.toLowerCase().replace(/\s+/g, '-'), grup: 'Kadife', ad: 'ASYA kadife', renkAd, kod,
    kartela: 'ASYA · ETUVA', kartelaId: 'k10', doku: 'kadife', renk, boy: 0.22, tur: 'kadife',
});
// PUFY buklet: ilmekli, kabarık doku (ilmek 2-4 mm)
const BUKLET = (kod, renkAd, renk) => ({
    id: kod.toLowerCase().replace(/\s+/g, '-'), grup: 'Buklet', ad: 'PUFY buklet', renkAd, kod,
    kartela: 'PUFY', kartelaId: 'k13', doku: 'buklet', renk, boy: 0.16, tur: 'buklet',
});
// BAKLAVA: baklava kabartmalı (kapitone görünümlü) kadife, bir baklava ~7 cm
const BAKLAVA = (kod, renkAd, renk) => ({
    id: kod.toLowerCase().replace(/\s+/g, '-'), grup: 'Kapitone kadife', ad: 'BAKLAVA kapitone kadife', renkAd, kod,
    kartela: 'BAKLAVA · KARE · YÖNSÜZ', kartelaId: 'k16', doku: 'baklava', renk, boy: 0.14, tur: 'kadife',
});
export const KUMASLAR = [
    { id: 'sal-mavi', grup: 'Desenli', ad: 'Şal desen goblen', renkAd: 'Mavi', kod: '728 ŞAL MAVİ', kartela: 'ŞAL DESEN GOBLEN', kartelaId: 'k11', doku: 'sal', boy: 0.34, tur: 'goblen' },
    { id: 'damask-gri', grup: 'Desenli', ad: 'Damask', renkAd: 'Gri', kod: null, kartela: 'TİBET · BEYLERBEYİ', kartelaId: 'k12', doku: 'damask', boy: 0.40, tur: 'damask' },
    BUKLET('PUFY 0023', 'Ekru', '#e2e4dc'),
    BUKLET('PUFY 0005', 'Vizon', '#857c6c'),
    BUKLET('PUFY 0011', 'Gül kurusu', '#876a64'),
    BUKLET('PUFY 0016', 'Çağla', '#98aca9'),
    BUKLET('PUFY 0007', 'Hardal', '#b5852a'),
    BUKLET('PUFY 0010', 'Zümrüt', '#163631'),
    BAKLAVA('BAKLAVA 02', 'Krem', '#c9c6ad'),
    BAKLAVA('BAKLAVA 03', 'Vizon', '#6a6253'),
    BAKLAVA('BAKLAVA 08', 'Tarçın', '#5a2a0e'),
    BAKLAVA('BAKLAVA 09', 'Bordo', '#4a0c12'),
    BAKLAVA('BAKLAVA 11', 'Hardal', '#9a7408'),
    BAKLAVA('BAKLAVA 14', 'Lacivert', '#0a1430'),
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
