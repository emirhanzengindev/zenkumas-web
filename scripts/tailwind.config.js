// Tailwind'in sabit CSS derlemesi (yönetim paneli hariç tüm sayfalar).
// Renk ve yazı tipleri assets/js/theme.js'ten okunur, tek kaynak orası.
// Derleme (depo kökünden), HTML ya da JS'te sınıf değiştirdikten sonra:
//   npx tailwindcss@3 -c scripts/tailwind.config.js -i scripts/tailwind.in.css -o assets/css/tailwind.css --minify
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const kok = path.resolve(__dirname, '..');
const ctx = { tailwind: {} };
vm.runInNewContext(fs.readFileSync(path.join(kok, 'assets/js/theme.js'), 'utf8'), ctx);
module.exports = {
    content: [
        path.join(kok, '*.html'),
        path.join(kok, 'kartela/*.html'),
        path.join(kok, 'scripts/kartela-sayfalari.mjs'),
        path.join(kok, 'assets/js/*.js'),
    ],
    theme: ctx.tailwind.config.theme,
};
