// ============================================================
// Zen Tekstil kartelaları — sitedeki ürün kataloğunun TEK kaynağı.
// Görseller: assets/kartela/img/<id>-440.webp (liste) ve -800.webp (büyük)
// Videolar:  assets/kartela/video/<id>.mp4 (yalnızca pencere açılınca yüklenir)
// Fiyat bilinçli olarak YAZILMAZ: fiyat ve numune WhatsApp / teklif formundan.
// renk: karteladaki şerit sayısı (bilinmiyorsa null).
// kodlar: kartela üzerindeki etiketler, üstten alta (tekrarlayan etiketler bir kez).
// slug: kartela sayfasının adı (kartela/<slug>.html); seoTur: sayfa başlığındaki tür.
// ============================================================
window.ZEN_KARTELALAR = [
    {
        id: 'k01', slug: 'panama', seoTur: 'Döşemelik Kadife Kumaş',
        kodlar: ["PANAMA 01", "PANAMA 02", "PANAMA 03", "PANAMA 04", "PANAMA 05", "PANAMA 06", "PANAMA 07", "PANAMA 08", "PANAMA 09", "PANAMA 10", "PANAMA 11", "PANAMA 12", "PANAMA 13", "PANAMA 14", "PANAMA 15", "PANAMA 16", "PANAMA 17"], ad: 'PANAMA', tur: 'kadife', turAd: 'Kadife', renk: 17,
        kisa: 'Düz döşemelik kadife.',
        uzun: 'PANAMA düz döşemelik kadife: 17 renk tek kartelada. Beğendiğiniz rengin kodunu yazın, numunesini gönderelim.'
    },
    {
        id: 'k02', slug: 'velina-stone', seoTur: 'Döşemelik Kadife Kumaş',
        kodlar: ["VELINA 01", "VELINA 02", "VELINA 03", "VELINA 04", "VELINA 05", "STONE 01", "VELINA 09", "VELINA 08", "VELINA 06", "VELINA 28", "STONE 04", "VELINA 07", "VELINA 25", "VELINA 23", "VELINA 24", "VELINA 29", "STONE 02", "VELINA 12", "VELINA 27", "VELINA 15", "VELINA 17", "VELINA 26", "STONE 03", "VELINA 20", "VELINA 22", "VELINA 11", "VELINA 10"], ad: 'VELINA · STONE', tur: 'kadife', turAd: 'Kadife', renk: 27,
        kisa: 'Düz kadife ve mermer desenli kadife.',
        uzun: 'VELINA düz kadife ve STONE mermer desenli kadife aynı kartelada. Düz renkle desenliyi aynı takımda kullanabilirsiniz.'
    },
    {
        id: 'k03', slug: 'yoda-mozaik', seoTur: 'Döşemelik Kadife Kumaş',
        kodlar: ["YODA V-01", "YODA V-02", "YODA V-05", "MOZAİK V-101", "YODA V-06", "YODA V-07", "YODA V-09", "MOZAİK V-102", "YODA V-15", "YODA V-17", "MOZAİK V-103", "YODA V-03", "YODA V-08", "YODA V-26", "MOZAİK V-104", "YODA V-12", "MOZAİK V-105", "YODA V-22", "YODA V-23", "MOZAİK V-106", "YODA V-25", "YODA V-27", "YODA V-29", "MOZAİK V-107"], ad: 'YODA · MOZAİK', tur: 'kadife', turAd: 'Kadife', renk: null,
        kisa: 'Düz kadife ve mozaik desenli kadife.',
        uzun: 'YODA düz kadife ve MOZAİK desenli kadife bir arada. Kırlentte mozaik, koltukta düz renk.'
    },
    {
        id: 'k04', slug: 'babyface', seoTur: 'Döşemelik Kadife Kumaş',
        kodlar: ["BABYFACE 01", "BABYFACE GOLD 02", "BABYFACE 02", "BABYFACE SILVER 02", "BABYFACE 03", "BABYFACE 05", "BABYFACE 04", "BABYFACE GOLD 15", "BABYFACE 15", "BABYFACE SILVER 15", "BABYFACE 06", "BABYFACE 14", "BABYFACE GOLD 11", "BABYFACE 11", "BABYFACE SILVER 11", "BABYFACE 13", "BABYFACE 20", "BABYFACE GOLD 22", "BABYFACE 22", "BABYFACE SILVER 22", "BABYFACE 21", "BABYFACE GOLD 16", "BABYFACE 16", "BABYFACE SILVER 16", "BABYFACE GOLD 12", "BABYFACE 12", "BABYFACE SILVER 12", "BABYFACE 17", "BABYFACE GOLD 23", "BABYFACE 26", "BABYFACE SILVER 23", "BABYFACE 24", "BABYFACE 25"], ad: 'BABYFACE', tur: 'kadife', turAd: 'Kadife', renk: 33,
        kisa: 'Düz, altın ve gümüş desenli kadife.',
        uzun: 'BABYFACE döşemelik kadife: düz renkler ile altın ve gümüş desenli şeritler aynı kartelada.'
    },
    {
        id: 'k05', slug: 'royal-etuva', seoTur: 'Döşemelik Kumaş',
        kodlar: ["ROYAL 2076", "ROYAL 2079", "ROYAL 2080", "ROYAL 2092", "ROYAL 2081", "ROYAL 2059", "ROYAL 2053", "ETUVA 2359", "ROYAL 2086", "ROYAL 2077", "ROYAL 2067", "ETUVA 2089", "ROYAL 2070", "ROYAL 2069", "ROYAL 2062", "ROYAL 2064", "ROYAL 2093", "ROYAL 2073", "ROYAL 2072", "ROYAL 2066"], ad: 'ROYAL · ETUVA', tur: 'duz', turAd: 'Düz ve desenli', renk: 20,
        kisa: 'Bejden petrol mavisine düz ve desenli.',
        uzun: 'ROYAL düz döşemelik kumaş ve ETUVA desenli: bejden petrol mavisine geniş bir renk yelpazesi.'
    },
    {
        id: 'k06', slug: 'anka-ucgen-desen', seoTur: 'Döşemelik Kadife Kumaş',
        kodlar: ["ANKA 01", "ANKA 02", "ANKA 03", "ÜÇGENDESEN 01", "ANKA 04", "ANKA 05", "ANKA 06", "ÜÇGENDESEN 02", "ANKA 14", "ANKA 12", "ÜÇGENDESEN 03", "ANKA 13", "ANKA 08", "ÜÇGENDESEN 04", "ANKA 16", "ANKA 25", "ANKA 17", "ANKA 18", "ÜÇGENDESEN 05", "ANKA 19", "ANKA 20", "ANKA 21", "ANKA 22", "ANKA 23"], ad: 'ANKA · ÜÇGEN DESEN', tur: 'kadife', turAd: 'Kadife', renk: 24,
        kisa: 'Düz kadife ve üçgen desenli kadife.',
        uzun: 'ANKA düz kadife ve üçgen desenli kadife bir arada. Desenliyi kırlentte, düzü koltukta kullanabilirsiniz.'
    },
    {
        id: 'k07', slug: 'jolie-calve', seoTur: 'Buklet Döşemelik Kumaş',
        kodlar: ["CALVE 702", "CALVE 703", "CALVE 717", "CALVE 707", "JOLIE 551", "CALVE 706", "CALVE 704", "CALVE 705", "JOLIE 552", "CALVE 718", "CALVE 708", "JOLIE 554", "CALVE 711", "CALVE 712", "JOLIE 553", "CALVE 709", "CALVE 710", "CALVE 715", "JOLIE 555", "CALVE 713", "CALVE 714"], ad: 'JOLIE · CALVE', tur: 'buklet', turAd: 'Buklet', renk: 21,
        kisa: 'Dalga desenli ve buklet doku.',
        uzun: 'JOLIE dalga desenli ve CALVE buklet döşemelik kumaş: aynı kartelada desenli ve düz dokular.'
    },
    {
        id: 'k08', slug: 'topkapi-ciragan', seoTur: 'Damask Döşemelik Kumaş',
        kodlar: ["TOPKAPI 05", "ÇIRAĞAN 05", "TOPKAPI 06", "ÇIRAĞAN 06", "TOPKAPI 09", "ÇIRAĞAN 09", "TOPKAPI 10", "ÇIRAĞAN 10", "TOPKAPI 07", "ÇIRAĞAN 07", "TOPKAPI 11", "ÇIRAĞAN 11", "TOPKAPI 04", "ÇIRAĞAN 04", "TOPKAPI 01", "ÇIRAĞAN 01", "TOPKAPI 02", "ÇIRAĞAN 02", "TOPKAPI 08", "ÇIRAĞAN 08", "TOPKAPI 03", "ÇIRAĞAN 03"], ad: 'TOPKAPI · ÇIRAĞAN', tur: 'damask', turAd: 'Damask ve jakarlı', renk: 22,
        kisa: 'Damask ve çizgili, takım halinde.',
        uzun: 'TOPKAPI damask ve ÇIRAĞAN çizgili döşemelik kumaş: her renk takım halinde, desenli ve çizgili yan yana.'
    },
    {
        id: 'k09', slug: 'bahce-balkon-kumasi', seoTur: 'Bahçe ve Balkon Minder Kumaşı',
        kodlar: ["PLAIN 14", "PLAIN 08", "DAMA 05", "ZEBRA 05", "PLAIN 15", "PLAIN 05", "SOLANDO 05", "PLAIN 13", "DAMA 02", "ZEBRA 02", "PLAIN 06", "DAMA 04", "PLAIN 16", "PLAIN 18", "ZEBRA 04", "PLAIN 03", "SOLANDO 01", "PLAIN 07", "PLAIN 10", "DAMA 01", "ZEBRA 01", "PLAIN 04", "SOLANDO 02", "PLAIN 02", "DAMA 03", "ZEBRA 03", "PLAIN 01", "SOLANDO 03", "PLAIN 17", "SOLANDO 04", "PLAIN 12", "PLAIN 11", "DAMA 06", "PLAIN 09", "ZEBRA 06"], ad: 'BAHÇE · BALKON', tur: 'outdoor', turAd: 'Bahçe ve balkon', renk: 35,
        kisa: 'Düz, kareli, zebra ve çok renkli çizgili.',
        uzun: 'Bahçe, balkon ve şezlong minderleri için: düz (PLAIN), kareli (DAMA), zebra çizgili (ZEBRA) ve çok renkli çizgili (SOLANDO).'
    },
    {
        id: 'k10', slug: 'asya-etuva', seoTur: 'Döşemelik Kadife Kumaş',
        kodlar: ["ASYA 01", "ASYA 02", "ASYA 03", "ASYA 04", "ETUVA 2092", "ASYA 05", "ASYA 06", "ASYA 07", "ASYA 08", "ASYA 09", "ETUVA 2089", "ASYA 10", "ASYA 11", "ASYA 12", "ASYA 13", "ETUVA 2359", "ASYA 14", "ASYA 15", "ASYA 16", "ETUVA 2093", "ASYA 17", "ASYA 18", "ASYA 19"], ad: 'ASYA · ETUVA', tur: 'kadife', turAd: 'Kadife', renk: 23,
        kisa: 'Kremden laciverte 23 kadife.',
        uzun: 'ASYA kadife koleksiyonu: krem, bej ve vizondan bordo, hardal, yeşil ve laciverte 19 ASYA rengi ve 4 ETUVA.'
    },
    {
        id: 'k11', slug: 'sal-desen-goblen', seoTur: 'Şal Desen Goblen Döşemelik Kumaş',
        kodlar: ["728 ŞAL SİYAH", "730 SİYAH", "691 DÜZ SİYAH", "728 ŞAL KEMİK", "730 KEMİK", "691 DÜZ KEMİK", "728 ŞAL BORDO", "730 BORDO", "691 DÜZ BORDO", "728 ŞAL VİZON", "730 VİZON", "691 DÜZ VİZON", "728 ŞAL KİREMİT", "730 KİREMİT", "691 DÜZ KİREMİT", "728 ŞAL HARDAL", "730 HARDAL", "691 DÜZ HARDAL", "728 ŞAL YEŞİL", "730 YEŞİL", "691 DÜZ YEŞİL", "728 ŞAL MAVİ", "730 MAVİ", "691 DÜZ MAVİ"], ad: 'ŞAL DESEN GOBLEN', tur: 'goblen', turAd: 'Goblen ve şal', renk: 24,
        kisa: '8 renkte şal, çiçekli ve düz takım.',
        uzun: '8 renkte üçlü takım: 728 şal desen, 730 küçük çiçekli ve 691 düz. Siyah, kemik, bordo, vizon, kiremit, hardal, yeşil ve mavi.'
    },
    {
        id: 'k12', slug: 'tibet-beylerbeyi', seoTur: 'Damask Döşemelik Kumaş',
        kodlar: ["TİBET 05", "BEYLERBEYİ 05", "TİBET 06", "BEYLERBEYİ 06", "TİBET 09", "BEYLERBEYİ 09", "TİBET 10", "BEYLERBEYİ 10", "TİBET 07", "BEYLERBEYİ 07", "TİBET 11", "BEYLERBEYİ 11", "TİBET 04", "BEYLERBEYİ 04", "TİBET 01", "BEYLERBEYİ 01", "TİBET 02", "BEYLERBEYİ 02", "TİBET 08", "BEYLERBEYİ 08", "TİBET 03", "BEYLERBEYİ 03"], ad: 'TİBET · BEYLERBEYİ', tur: 'damask', turAd: 'Damask ve jakarlı', renk: 22,
        kisa: 'Desenli ve düz, aynı renkte 11 çift.',
        uzun: 'Desenli TİBET ve düz BEYLERBEYİ, aynı renkte 11 çift. Desenliyi koltukta, düzü minder ya da yan parçalarda kullanın.'
    },
    {
        id: 'k13', slug: 'pufy-buklet', seoTur: 'Buklet Döşemelik Kumaş',
        kodlar: ["PUFY 0023", "PUFY 0001", "PUFY 0002", "PUFY 0003", "PUFY 0004", "PUFY 0005", "PUFY 0008", "PUFY 0018", "PUFY 0120", "PUFY 0026", "PUFY 0015", "PUFY 0012", "PUFY 0017", "PUFY 0016", "PUFY 0013", "PUFY 0011", "PUFY 0007", "PUFY 0009", "PUFY 0010", "PUFY 0080", "PUFY 0019", "PUFY 0014"], ad: 'PUFY', tur: 'buklet', turAd: 'Buklet', renk: 22,
        kisa: 'Kabarık, dokulu buklet.',
        uzun: 'Kabarık, dokulu PUFY buklet kumaş: beyazdan griye, maviden hardala, yeşilden bordoya 22 renk.'
    },
    {
        id: 'k14', slug: 'cicekli-goblen', seoTur: 'Çiçekli Goblen Döşemelik Kumaş',
        kodlar: ["691 KEMİK", "691 DÜZ KEMİK", "692 KEMİK", "691 VİZON", "691 DÜZ VİZON", "692 VİZON", "691 YEŞİL", "691 DÜZ YEŞİL", "692 YEŞİL", "691 BORDO", "691 DÜZ BORDO", "692 BORDO"], ad: 'ÇİÇEKLİ GOBLEN', tur: 'goblen', turAd: 'Goblen ve şal', renk: 12,
        kisa: '4 renkte çiçekli ve düz takım.',
        uzun: '4 renkte üçlü takım: 691 büyük çiçekli, 691 DÜZ ve 692 küçük çiçekli. Kemik, vizon, yeşil ve bordo.'
    },
    {
        id: 'k15', slug: 'kilim-desen', seoTur: 'Kilim Desenli Döşemelik Kumaş',
        kodlar: ["641 KAHVE", "641 TURKUAZ", "641 KREM", "641 BEJ", "641 BORDO", "641 KIRMIZI", "699 TURKUAZ", "699 KREM", "699 DEVETÜYÜ", "699 BORDO", "699 KIRMIZI", "474 SAKS", "474 TURKUAZ", "474 YEŞİL", "474 DEVETÜYÜ", "474 BORDO", "474 KIRMIZI", "AKY-8 TURKUAZ", "AKY-8 BORDO", "AKY-8 KIRMIZI", "AKY 9", "AKY 26", "AKY 527", "AKY 398", "AKY 398 BORDO", "AKY 383 KIRMIZI", "AKY 383 BORDO", "AKY 383 HARDAL", "ŞÖNİL DÜZ KIRMIZI", "ÇİZGİLİ BORDO", "ÇİZGİLİ KIRMIZI"], ad: 'KİLİM DESEN', tur: 'kilim', turAd: 'Kilim', renk: 40, ekGorsel: 'k15b',
        kodNot: 'Sol kartelada aynı kodu taşıyan birkaç farklı desen var (ör. AKY 9). Numune isterken desenin fotoğrafını da gönderin.',
        kisa: 'İki kartela, 40 renk ve desen.',
        uzun: 'Kilim desenli döşemelik kumaşlar: kırmızıdan turkuaza, kremden bordoya iki kartelada 40 renk ve desen.'
    },
    {
        id: 'k16', slug: 'baklava-kare-yonsuz', seoTur: 'Kapitone ve Düz Kadife Döşemelik Kumaş',
        kodlar: ["YÖNSÜZ 01", "BAKLAVA 02", "KARE 02", "YÖNSÜZ 02", "BAKLAVA 03", "KARE 03", "YÖNSÜZ 03", "YÖNSÜZ 04", "BAKLAVA 08", "KARE 08", "YÖNSÜZ 08", "BAKLAVA 09", "KARE 09", "YÖNSÜZ 09", "YÖNSÜZ 10", "BAKLAVA 11", "KARE 11", "YÖNSÜZ 11", "BAKLAVA 14", "KARE 14", "YÖNSÜZ 14", "YÖNSÜZ 16", "BAKLAVA 17", "KARE 17", "YÖNSÜZ 17", "YÖNSÜZ 18", "BAKLAVA 23", "KARE 23", "YÖNSÜZ 23", "YÖNSÜZ 20"], ad: 'BAKLAVA · KARE · YÖNSÜZ', tur: 'kadife', turAd: 'Kadife', renk: 30,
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
