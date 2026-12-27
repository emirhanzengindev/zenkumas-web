# 3B koltuk modelleri: kaynak ve lisans

Bu klasördeki modeller Khronos Group'un glTF örnek modellerinden alındı
(https://github.com/KhronosGroup/glTF-Sample-Assets). Hepsi ticari kullanıma
izin veren Creative Commons Attribution 4.0 (CC BY 4.0) lisanslıdır; lisans
logo ve ticari markaları kapsamaz. Sitede kaynak gösterimi "Koltukta deneyin"
bölümünün altında yer alır.

| Dosya | Asıl model | Telif ve yazarlar | Lisans |
| --- | --- | --- | --- |
| berjer.glb | ChairDamaskPurplegold | © 2021 Wayfair. Eric Chadwick (model ve dokular) | CC BY 4.0 |
| kanepe-modern.glb | GlamVelvetSofa | © 2021 Wayfair, LLC. Eric Chadwick | CC BY 4.0 |
| kanepe-klasik.glb | SheenWoodLeatherSofa | © 2024 Darmstadt Graphics Group GmbH, Eric Chadwick (iyileştirmeler); Fran Calvente (asıl model, CC0) | CC BY 4.0 (asıl model CC0) |

Lisans metni: https://creativecommons.org/licenses/by/4.0/legalcode

## Yaptığımız değişiklikler

- Kumaş parçalarının renk, kabartma ve pürüzlülük dokuları kaldırıldı; sitede bu
  parçalara kendi kumaşlarımız giydiriliyor (malzeme adı `KUMAS:` ile başlar).
  Parçaların gölge (AO) dokuları korundu.
- Berjerin altındaki etiket parçası çıkarıldı.
- Malzeme varyantları ve ışıklar çıkarıldı, dokular 1024 piksele küçültülüp WebP'ye
  çevrildi, geometri meshopt ile sıkıştırıldı (@gltf-transform).

## Kendi modellerimiz

| Dosya | Açıklama | Lisans |
| --- | --- | --- |
| kose-takimi.glb | L köşe takımı, 2,8 x 1,9 m | Zen Tekstil için üretildi (scripts/koltuk-modeller.mjs), dış kaynak yok |
| yemek-sandalyesi.glb | Döşemeli oturak ve sırtlı yemek sandalyesi | Zen Tekstil için üretildi (scripts/koltuk-modeller.mjs), dış kaynak yok |

