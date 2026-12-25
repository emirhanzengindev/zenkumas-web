// ============================================================
// Zen Tekstil kartelaları — sitedeki ürün kataloğunun TEK kaynağı.
// Görseller: assets/kartela/img/<id>-440.webp (liste) ve -800.webp (büyük)
// Videolar:  assets/kartela/video/<id>.mp4 (yalnızca pencere açılınca yüklenir)
// Fiyat bilinçli olarak YAZILMAZ: fiyat ve numune WhatsApp / teklif formundan.
// renk: karteladaki şerit sayısı (bilinmiyorsa null).
// ============================================================
window.ZEN_KARTELALAR = [
    {
        id: 'k01', ad: 'PANAMA', tur: 'kadife', turAd: 'Kadife', renk: 17,
        kisa: 'Düz döşemelik kadife.',
        uzun: 'PANAMA düz döşemelik kadife: 17 renk tek kartelada. Beğendiğiniz rengin kodunu yazın, numunesini gönderelim.'
    },
    {
        id: 'k02', ad: 'VELINA · STONE', tur: 'kadife', turAd: 'Kadife', renk: 27,
        kisa: 'Düz kadife ve mermer desenli kadife.',
        uzun: 'VELINA düz kadife ve STONE mermer desenli kadife aynı kartelada. Düz renkle desenliyi aynı takımda kullanabilirsiniz.'
    },
    {
        id: 'k03', ad: 'YODA · MOZAİK', tur: 'kadife', turAd: 'Kadife', renk: null,
        kisa: 'Düz kadife ve mozaik desenli kadife.',
        uzun: 'YODA düz kadife ve MOZAİK desenli kadife bir arada. Kırlentte mozaik, koltukta düz renk.'
    },
    {
        id: 'k04', ad: 'BABYFACE', tur: 'kadife', turAd: 'Kadife', renk: 33,
        kisa: 'Düz, altın ve gümüş desenli kadife.',
        uzun: 'BABYFACE döşemelik kadife: düz renkler ile altın ve gümüş desenli şeritler aynı kartelada.'
    },
    {
        id: 'k05', ad: 'ROYAL · ETUVA', tur: 'duz', turAd: 'Düz ve desenli', renk: 20,
        kisa: 'Bejden petrol mavisine düz ve desenli.',
        uzun: 'ROYAL düz döşemelik kumaş ve ETUVA desenli: bejden petrol mavisine geniş bir renk yelpazesi.'
    },
    {
        id: 'k06', ad: 'ANKA · ÜÇGEN DESEN', tur: 'kadife', turAd: 'Kadife', renk: 24,
        kisa: 'Düz kadife ve üçgen desenli kadife.',
        uzun: 'ANKA düz kadife ve üçgen desenli kadife bir arada. Desenliyi kırlentte, düzü koltukta kullanabilirsiniz.'
    },
    {
        id: 'k07', ad: 'JOLIE · CALVE', tur: 'buklet', turAd: 'Buklet', renk: 21,
        kisa: 'Dalga desenli ve buklet doku.',
        uzun: 'JOLIE dalga desenli ve CALVE buklet döşemelik kumaş: aynı kartelada desenli ve düz dokular.'
    },
    {
        id: 'k08', ad: 'TOPKAPI · ÇIRAĞAN', tur: 'damask', turAd: 'Damask ve jakarlı', renk: 22,
        kisa: 'Damask ve çizgili, takım halinde.',
        uzun: 'TOPKAPI damask ve ÇIRAĞAN çizgili döşemelik kumaş: her renk takım halinde, desenli ve çizgili yan yana.'
    },
    {
        id: 'k09', ad: 'BAHÇE · BALKON', tur: 'outdoor', turAd: 'Bahçe ve balkon', renk: 35,
        kisa: 'Düz, kareli, zebra ve çok renkli çizgili.',
        uzun: 'Bahçe, balkon ve şezlong minderleri için: düz (PLAIN), kareli (DAMA), zebra çizgili (ZEBRA) ve çok renkli çizgili (SOLANDO).'
    },
    {
        id: 'k10', ad: 'ASYA · ETUVA', tur: 'kadife', turAd: 'Kadife', renk: 23,
        kisa: 'Kremden laciverte 23 kadife.',
        uzun: 'ASYA kadife koleksiyonu: krem, bej ve vizondan bordo, hardal, yeşil ve laciverte 19 ASYA rengi ve 4 ETUVA.'
    },
    {
        id: 'k11', ad: 'ŞAL DESEN GOBLEN', tur: 'goblen', turAd: 'Goblen ve şal', renk: 24,
        kisa: '8 renkte şal, çiçekli ve düz takım.',
        uzun: '8 renkte üçlü takım: 728 şal desen, 730 küçük çiçekli ve 691 düz. Siyah, kemik, bordo, vizon, kiremit, hardal, yeşil ve mavi.'
    },
    {
        id: 'k12', ad: 'TİBET · BEYLERBEYİ', tur: 'damask', turAd: 'Damask ve jakarlı', renk: 22,
        kisa: 'Desenli ve düz, aynı renkte 11 çift.',
        uzun: 'Desenli TİBET ve düz BEYLERBEYİ, aynı renkte 11 çift. Desenliyi koltukta, düzü minder ya da yan parçalarda kullanın.'
    },
    {
        id: 'k13', ad: 'PUFY', tur: 'buklet', turAd: 'Buklet', renk: 22,
        kisa: 'Kabarık, dokulu buklet.',
        uzun: 'Kabarık, dokulu PUFY buklet kumaş: beyazdan griye, maviden hardala, yeşilden bordoya 22 renk.'
    },
    {
        id: 'k14', ad: 'ÇİÇEKLİ GOBLEN', tur: 'goblen', turAd: 'Goblen ve şal', renk: 12,
        kisa: '4 renkte çiçekli ve düz takım.',
        uzun: '4 renkte üçlü takım: 691 büyük çiçekli, 691 DÜZ ve 692 küçük çiçekli. Kemik, vizon, yeşil ve bordo.'
    },
    {
        id: 'k15', ad: 'KİLİM DESEN', tur: 'kilim', turAd: 'Kilim', renk: 40, ekGorsel: 'k15b',
        kisa: 'İki kartela, 40 renk ve desen.',
        uzun: 'Kilim desenli döşemelik kumaşlar: kırmızıdan turkuaza, kremden bordoya iki kartelada 40 renk ve desen.'
    },
    {
        id: 'k16', ad: 'BAKLAVA · KARE · YÖNSÜZ', tur: 'kadife', turAd: 'Kadife', renk: 30,
        kisa: 'İki kapitone desen ve düz kadife.',
        uzun: 'Aynı renkte iki kapitone desen ve düz kadife: BAKLAVA iri kapitone, KARE sık kapitone, YÖNSÜZ düz.'
    }
];

window.ZEN_KARTELA_TURLERI = [
    { tur: 'hepsi', ad: 'Tümü' },
    { tur: 'kadife', ad: 'Kadife' },
    { tur: 'goblen', ad: 'Goblen ve şal' },
    { tur: 'kilim', ad: 'Kilim' },
    { tur: 'buklet', ad: 'Buklet' },
    { tur: 'damask', ad: 'Damask ve jakarlı' },
    { tur: 'duz', ad: 'Düz ve desenli' },
    { tur: 'outdoor', ad: 'Bahçe ve balkon' }
];

window.ZEN_ILETISIM = { whatsapp: '905327081625' };
