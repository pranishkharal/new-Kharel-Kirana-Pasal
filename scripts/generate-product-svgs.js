const fs = require('fs');
const path = require('path');

const targetDir = path.join(__dirname, '..', 'public', 'images', 'products');
if (!fs.existsSync(targetDir)) {
  fs.mkdirSync(targetDir, { recursive: true });
}

const productIcons = [
  { file: 'jeera-rice.svg', title: 'Jeera Masino', subtitle: '२५ केजी बोरा', bg: '#ecfdf5', color: '#047857', badge: 'RICE', symbol: '🌾' },
  { file: 'basmati-rice.svg', title: 'Basmati Rice', subtitle: '१ केजी प्याकेट', bg: '#fefce8', color: '#a16207', badge: 'BASMATI', symbol: '🍚' },
  { file: 'sona-mansuli.svg', title: 'Sona Mansuli', subtitle: '२५ केजी बोरा', bg: '#f0fdf4', color: '#15803d', badge: 'RICE', symbol: '🌾' },
  { file: 'rahar-dal.svg', title: 'Rahar Dal', subtitle: '१ केजी', bg: '#fffbeb', color: '#d97706', badge: 'PULSE', symbol: '🥣' },
  { file: 'musuro-dal.svg', title: 'Musuro Dal', subtitle: '१ केजी रातो दाल', bg: '#fef2f2', color: '#b91c1c', badge: 'LENTIL', symbol: '🍲' },
  { file: 'chana-dal.svg', title: 'Chana Dal', subtitle: '१ केजी पहेंलो', bg: '#fef9c3', color: '#854d0e', badge: 'PULSE', symbol: '🟡' },
  { file: 'chakki-atta.svg', title: 'Chakki Atta', subtitle: '५ केजी चक्की ताजा', bg: '#fdf4ff', color: '#86198f', badge: 'FLOUR', symbol: '🍞' },
  { file: 'besan.svg', title: 'Chana Besan', subtitle: '५०० ग्राम', bg: '#fef3c7', color: '#b45309', badge: 'BESAN', symbol: '🥣' },
  { file: 'mustard-oil.svg', title: 'Mustard Oil', subtitle: '१ लिटर तोरीको तेल', bg: '#fefce8', color: '#ca8a04', badge: 'OIL', symbol: '🫒' },
  { file: 'sunflower-oil.svg', title: 'Sunflower Oil', subtitle: '१ लिटर रिफाइन्ड', bg: '#fff7ed', color: '#c2410c', badge: 'OIL', symbol: '🌻' },
  { file: 'pure-ghee.svg', title: 'Pure Ghee', subtitle: '५०० मिलि घ्यु', bg: '#fefce8', color: '#eab308', badge: 'GHEE', symbol: '🧈' },
  { file: 'turmeric.svg', title: 'Turmeric Besar', subtitle: '२०० ग्राम बेसार', bg: '#fef08a', color: '#a16207', badge: 'SPICE', symbol: '✨' },
  { file: 'aayo-nun.svg', title: 'Aayo Nun', subtitle: '१ केजी आयोडिनयुक्त', bg: '#eff6ff', color: '#1d4ed8', badge: 'SALT', symbol: '🧂' },
  { file: 'tokla-tea.svg', title: 'Tokla Tea', subtitle: '५०० ग्राम सीटीसी', bg: '#ecfdf5', color: '#065f46', badge: 'TEA', symbol: '☕' },
  { file: 'white-sugar.svg', title: 'White Sugar', subtitle: '१ केजी सेतो चिनी', bg: '#f8fafc', color: '#334155', badge: 'SUGAR', symbol: '🍬' },
  { file: 'wai-wai.svg', title: 'Wai Wai Noodles', subtitle: '७५ ग्राम', bg: '#fef2f2', color: '#dc2626', badge: 'SNACK', symbol: '🍜' },
  { file: 'current-noodles.svg', title: 'Current 2X Spicy', subtitle: 'पिरो चाउचाउ', bg: '#450a0a', color: '#f87171', badge: 'HOT', symbol: '🌶️' },
  { file: 'coca-cola.svg', title: 'Coca-Cola', subtitle: '५०० मिलि पेट बोतल', bg: '#fee2e2', color: '#991b1b', badge: 'DRINK', symbol: '🥤' },
  { file: 'surf-excel.svg', title: 'Surf Excel', subtitle: '१ केजी प्याकेट', bg: '#e0f2fe', color: '#0369a1', badge: 'SURF', symbol: '🧼' },
  { file: 'dettol-soap.svg', title: 'Dettol Soap', subtitle: '१०० ग्राम साबुन', bg: '#f0fdf4', color: '#166534', badge: 'SOAP', symbol: '🫧' },
  { file: 'agarbatti.svg', title: 'Zed Agarbatti', subtitle: 'सुगन्धित अगरबत्ती', bg: '#faf5ff', color: '#6b21a8', badge: 'PUJA', symbol: '🪔' },
  { file: 'placeholder.svg', title: 'Kirana Item', subtitle: 'New Kharel Kirana', bg: '#f8fafc', color: '#475569', badge: 'KIRANA', symbol: '🛒' }
];

for (const item of productIcons) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 280" fill="none">
  <rect width="320" height="280" rx="16" fill="${item.bg}"/>
  <circle cx="160" cy="120" r="64" fill="#ffffff" fill-opacity="0.8"/>
  <rect x="20" y="20" width="80" height="26" rx="13" fill="${item.color}" fill-opacity="0.15"/>
  <text x="60" y="37" font-family="system-ui, sans-serif" font-size="11" font-weight="700" fill="${item.color}" text-anchor="middle" letter-spacing="1">${item.badge}</text>
  <text x="160" y="135" font-size="52" text-anchor="middle">${item.symbol}</text>
  <text x="160" y="215" font-family="system-ui, sans-serif" font-size="18" font-weight="800" fill="#0f172a" text-anchor="middle">${item.title}</text>
  <text x="160" y="240" font-family="system-ui, sans-serif" font-size="13" font-weight="600" fill="#64748b" text-anchor="middle">${item.subtitle}</text>
</svg>`;
  fs.writeFileSync(path.join(targetDir, item.file), svg, 'utf-8');
}

console.log('Generated product illustrations successfully.');
