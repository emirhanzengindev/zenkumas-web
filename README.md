# Zentekstil - Fabric Promotion and Management Website

## Project Structure

```
zenkumas-frontend/
│
├── index.html              # Main homepage
├── hakkimizda.html         # About us page
├── iletisim.html           # Contact page
├── kumaslar.html           # Fabrics listing page
├── giris.html              # Login page
├── kayit.html              # Registration page
├── admin/                  # Admin panel
│   ├── index.html          # Admin dashboard
│   └── duzenle.html        # Edit fabric page
├── assets/
│   ├── css/
│   │   └── styles.css      # Custom styles
│   ├── js/
│   │   ├── main.js         # Main JavaScript
│   │   └── admin.js        # Admin panel JavaScript
│   └── images/
│       └── logo.jpeg       # Company logo
├── components/
│   ├── header.html         # Header component
│   ├── footer.html         # Footer component
│   └── chatbot.html        # Chatbot component
└── README.md               # Project documentation
```

## Features Implementation

### 1. General Features
- ✅ Site Name: Zentekstil
- ✅ Fabric Types: 10 pieces (2 photos each)
- ✅ Database: Fabric information + photos stored in a table
- ✅ Menu: Logo – Homepage – Fabrics – About Us – Contact Us

### 2. Homepage
- ✅ Loops fabric photos + short descriptions
- ✅ Swiper slider for featured fabrics

### 3. Fabrics Page
- ✅ Fabric types list on the left
- ✅ Filter by clicking on fabric types
- ✅ Grid display of fabrics with images

### 4. Chat Bot
- ✅ Appears as a logo/widget
- ✅ Simple question and answer system
- ✅ Predefined responses for common questions

### 5. Admin Panel
- ✅ Fabric stock can be updated "yes/no"
- ✅ CRUD operations for fabrics
- ✅ Authentication system

### 6. About Us
- ✅ Text-only page with company information

### 7. Contact
- ✅ Phone, email, address information
- ✅ Contact form
- ✅ Map placeholder

### 8. User Authentication
- ✅ Login page
- ✅ Registration page
- ✅ User profile display

## Technology Stack
- HTML5
- CSS3 (TailwindCSS)
- JavaScript (Vanilla)
- SwiperJS (for sliders)
- LocalStorage (for simple data storage)

## Getting Started
1. Clone the repository
2. Open `index.html` in a browser
3. For development, use a local server (Live Server extension recommended)

## Deployment
Deploy to any static hosting service (Netlify, Vercel, GitHub Pages, etc.)

## Contributing
1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a pull request
## Yeni tasarım (Aralık 2026)
- **Giriş:** arka planda gerçek kumaş dokularımızla dalgalanan kumaş (`assets/js/kumas-3d.js`, three.js). Dokular `assets/textures/` altında, kendi kartela videolarımızdan alınmış karelerdir.
- **Kartelalar:** 16 kartela ürün olarak listelenir; veri `assets/js/kartela-data.js`, çizim `assets/js/kartela-katalog.js`. Görseller `assets/kartela/img/`, videolar `assets/kartela/video/` (yalnızca kartela penceresi açılınca yüklenir).
- **Toptan:** kaydırdıkça açılan 3B kumaş topu (`kumas-3d.js → topAcilimi`).
- three.js `assets/vendor/` altına konmuştur (MIT, bkz. `three-LICENSE.txt`); sayfa çizildikten sonra boşta yüklenir. WebGL yoksa ya da "hareketi azalt" seçiliyse durağan görseller gösterilir.
- Yeni stiller: `assets/css/yeni-tasarim.css`.
- **Tailwind:** Herkese açık sayfalar artık tarayıcıda çalışan Tailwind CDN yerine sabit derlenmiş `assets/css/tailwind.css` kullanıyor (yönetim paneli CDN ile kalıyor). HTML ya da JS'te Tailwind sınıfı ekleyip değiştirdikten sonra yeniden derleyin:
  `npx tailwindcss@3 -c scripts/tailwind.config.js -i scripts/tailwind.in.css -o assets/css/tailwind.css --minify`
- Kartela sayfaları: `node scripts/kartela-sayfalari.mjs`

## Koltukta deneyin (3B)

Ana sayfadaki "Koltukta deneyin" bölümü (`assets/js/koltuk-3d.js`) kumaşlarımızı üç
3B koltukta gösterir. Bölüm ekrana yaklaşınca yüklenir; o zamana kadar
`assets/koltuk/poster.webp` görünür. WebGL yoksa görsel ve kumaş seçimi kalır.

- Modeller: `assets/koltuk/model/` (kaynak ve lisans: `LISANS.md`). Kumaş giydirilen
  parçaların malzeme adı `KUMAS:` ile başlar.
- Dokular: `assets/koltuk/doku/`. Desenli kumaşlar dikişsiz tekrar edecek şekilde
  hazırlandı; kadife renkleri tek bir ince doku üzerine renk verilerek çiziliyor.
- Yeni kumaş eklemek: `KUMASLAR` listesine bir satır ekleyin. `boy`, dokunun bir
  tekrarının gerçek ölçüsüdür (metre); koltuktaki desen büyüklüğü buna göre ayarlanır.
- three.js eklentileri (GLTFLoader, OrbitControls, RoomEnvironment, MeshoptDecoder)
  r171 sürümünden tek dosyada: `assets/vendor/three-ekler.min.js`.
