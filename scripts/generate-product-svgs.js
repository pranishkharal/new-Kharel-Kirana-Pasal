const fs = require('fs');
const path = require('path');

const targetDir = path.join(__dirname, '..', 'public', 'images', 'products');
if (!fs.existsSync(targetDir)) {
  fs.mkdirSync(targetDir, { recursive: true });
}

function renderArtwork(shape, accent, secondary) {
  switch (shape) {
    case 'sack':
      return `
        <path d="M134 84 L186 84 L196 138 C197 148 189 154 178 154 L142 154 C131 154 123 148 124 138 Z" fill="${secondary}" stroke="${accent}" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M142 84 C140 74 146 68 152 72 C156 66 164 66 168 72 C174 68 180 74 178 84" fill="${secondary}" stroke="${accent}" stroke-width="3" stroke-linecap="round"/>
        <line x1="137" y1="87" x2="183" y2="87" stroke="${accent}" stroke-width="4" stroke-linecap="round"/>
        <ellipse cx="160" cy="118" rx="16" ry="20" fill="#fdfcf9" stroke="${accent}" stroke-width="2.5"/>
        <path d="M160 105 C166 111 166 125 160 131 C154 125 154 111 160 105 Z" fill="${accent}"/>
      `;
    case 'rice_bowl':
      return `
        <path d="M126 110 C126 92 142 84 160 84 C178 84 194 92 194 110 Z" fill="#fdfcf9" stroke="${accent}" stroke-width="3"/>
        <circle cx="146" cy="99" r="3" fill="${accent}" opacity="0.55"/>
        <circle cx="160" cy="95" r="3" fill="${accent}" opacity="0.55"/>
        <circle cx="173" cy="100" r="3" fill="${accent}" opacity="0.55"/>
        <path d="M122 110 L198 110 C196 134 180 146 160 146 C140 146 124 134 122 110 Z" fill="${accent}" stroke="${accent}" stroke-width="3" stroke-linejoin="round"/>
        <rect x="142" y="146" width="36" height="7" rx="3.5" fill="${accent}"/>
      `;
    case 'dal_bowl':
      return `
        <path d="M128 112 C128 96 144 90 160 90 C176 90 192 96 192 112 Z" fill="${secondary}" stroke="${accent}" stroke-width="3"/>
        <circle cx="147" cy="103" r="4" fill="${accent}"/>
        <circle cx="161" cy="99" r="4" fill="${accent}"/>
        <circle cx="174" cy="104" r="4" fill="${accent}"/>
        <circle cx="154" cy="108" r="3.5" fill="#fdfcf9"/>
        <circle cx="168" cy="108" r="3.5" fill="#fdfcf9"/>
        <path d="M122 112 L198 112 C195 135 180 148 160 148 C140 148 125 135 122 112 Z" fill="${accent}"/>
        <rect x="144" y="148" width="32" height="6" rx="3" fill="${accent}"/>
      `;
    case 'flour_bag':
      return `
        <rect x="131" y="78" width="58" height="74" rx="12" fill="${secondary}" stroke="${accent}" stroke-width="3.5"/>
        <path d="M135 78 L143 68 L177 68 L185 78" fill="#fdfcf9" stroke="${accent}" stroke-width="3" stroke-linejoin="round"/>
        <circle cx="160" cy="116" r="18" fill="#fdfcf9" stroke="${accent}" stroke-width="2.5"/>
        <path d="M160 104 L160 128 M152 110 L160 115 L168 110 M152 118 L160 123 L168 118" stroke="${accent}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      `;
    case 'oil_bottle':
      return `
        <rect x="150" y="68" width="20" height="10" rx="3" fill="${accent}"/>
        <path d="M148 78 L172 78 L182 95 L182 146 C182 151 178 154 173 154 L147 154 C142 154 138 151 138 146 L138 95 Z" fill="${secondary}" stroke="${accent}" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M182 95 L192 95 C195 95 197 97 197 101 L197 120 C197 124 195 126 192 126 L182 126" stroke="${accent}" stroke-width="3.5" fill="none"/>
        <path d="M160 105 C167 115 170 123 170 129 C170 135 165.5 140 160 140 C154.5 140 150 135 150 129 C150 123 153 115 160 105 Z" fill="${accent}"/>
      `;
    case 'ghee_jar':
      return `
        <rect x="136" y="76" width="48" height="12" rx="4" fill="${accent}"/>
        <rect x="131" y="88" width="58" height="64" rx="14" fill="${secondary}" stroke="${accent}" stroke-width="3.5"/>
        <rect x="139" y="103" width="42" height="32" rx="6" fill="#fdfcf9" stroke="${accent}" stroke-width="2"/>
        <path d="M160 109 C165 116 167 121 167 125 C167 129 164 132 160 132 C156 132 153 129 153 125 C153 121 155 116 160 109 Z" fill="${accent}"/>
      `;
    case 'spice_jar':
      return `
        <rect x="138" y="78" width="44" height="11" rx="4" fill="${accent}"/>
        <rect x="134" y="89" width="52" height="62" rx="10" fill="${secondary}" stroke="${accent}" stroke-width="3.5"/>
        <polygon points="160,101 177,120 160,139 143,120" fill="#fdfcf9" stroke="${accent}" stroke-width="2.5"/>
        <circle cx="160" cy="120" r="6" fill="${accent}"/>
      `;
    case 'salt_pack':
      return `
        <rect x="132" y="76" width="56" height="76" rx="10" fill="${secondary}" stroke="${accent}" stroke-width="3.5"/>
        <rect x="132" y="96" width="56" height="34" fill="${accent}"/>
        <polygon points="160,101 171,113 160,125 149,113" fill="#fdfcf9"/>
        <circle cx="145" cy="86" r="2.5" fill="${accent}"/>
        <circle cx="175" cy="86" r="2.5" fill="${accent}"/>
        <circle cx="145" cy="141" r="2.5" fill="${accent}"/>
        <circle cx="175" cy="141" r="2.5" fill="${accent}"/>
      `;
    case 'tea_cup':
      return `
        <path d="M148 84 C146 78 151 74 149 69 M160 84 C158 77 163 73 161 68 M172 84 C170 78 175 74 173 69" stroke="${accent}" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M132 96 L184 96 L180 132 C178 140 169 144 158 144 C147 144 138 140 136 132 Z" fill="${secondary}" stroke="${accent}" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M183 103 L192 103 C196 103 198 106 198 111 C198 118 194 122 188 122 L181 122" stroke="${accent}" stroke-width="3.5" fill="none"/>
        <line x1="124" y1="150" x2="194" y2="150" stroke="${accent}" stroke-width="4" stroke-linecap="round"/>
      `;
    case 'sugar_pack':
      return `
        <rect x="132" y="76" width="56" height="76" rx="10" fill="#fdfcf9" stroke="${accent}" stroke-width="3.5"/>
        <rect x="142" y="96" width="16" height="16" rx="3" fill="${secondary}" stroke="${accent}" stroke-width="2.5"/>
        <rect x="162" y="96" width="16" height="16" rx="3" fill="${secondary}" stroke="${accent}" stroke-width="2.5"/>
        <rect x="152" y="116" width="16" height="16" rx="3" fill="${accent}"/>
      `;
    case 'noodle_bowl':
      return `
        <line x1="168" y1="74" x2="196" y2="96" stroke="${accent}" stroke-width="3.5" stroke-linecap="round"/>
        <line x1="176" y1="68" x2="199" y2="88" stroke="${accent}" stroke-width="3" stroke-linecap="round"/>
        <path d="M132 108 C139 95 147 95 153 108 C159 95 167 95 173 108 C179 95 186 98 188 108" stroke="${accent}" stroke-width="3" fill="none" stroke-linecap="round"/>
        <path d="M123 110 L197 110 C194 135 179 148 160 148 C141 148 126 135 123 110 Z" fill="${secondary}" stroke="${accent}" stroke-width="3.5" stroke-linejoin="round"/>
        <rect x="142" y="122" width="36" height="8" rx="4" fill="${accent}"/>
      `;
    case 'soda_bottle':
      return `
        <rect x="151" y="66" width="18" height="8" rx="2.5" fill="${accent}"/>
        <path d="M151 74 L169 74 L177 95 C180 103 180 112 177 120 L177 148 C177 152 174 155 169 155 L151 155 C146 155 143 152 143 148 L143 120 C140 112 140 103 143 95 Z" fill="${secondary}" stroke="${accent}" stroke-width="3.5" stroke-linejoin="round"/>
        <rect x="142" y="106" width="36" height="22" rx="3" fill="${accent}"/>
        <line x1="147" y1="117" x2="173" y2="117" stroke="#fdfcf9" stroke-width="3" stroke-linecap="round"/>
      `;
    case 'detergent_box':
      return `
        <rect x="132" y="76" width="56" height="76" rx="10" fill="${secondary}" stroke="${accent}" stroke-width="3.5"/>
        <circle cx="160" cy="114" r="17" fill="#fdfcf9" stroke="${accent}" stroke-width="2.5"/>
        <path d="M160 101 L163 111 L173 114 L163 117 L160 127 L157 117 L147 114 L157 111 Z" fill="${accent}"/>
      `;
    case 'soap_bar':
      return `
        <rect x="126" y="96" width="68" height="44" rx="20" fill="${secondary}" stroke="${accent}" stroke-width="3.5"/>
        <rect x="136" y="106" width="48" height="24" rx="12" fill="#fdfcf9" stroke="${accent}" stroke-width="2.5"/>
        <circle cx="142" cy="82" r="6" fill="#fdfcf9" stroke="${accent}" stroke-width="2.5"/>
        <circle cx="178" cy="80" r="8" fill="#fdfcf9" stroke="${accent}" stroke-width="2.5"/>
        <circle cx="162" cy="75" r="4" fill="${accent}"/>
      `;
    case 'puja_diya':
      return `
        <path d="M160 72 C168 83 170 91 160 99 C150 91 152 83 160 72 Z" fill="#d97706"/>
        <path d="M160 80 C164 86 165 91 160 96 C155 91 156 86 160 80 Z" fill="#fde68a"/>
        <path d="M126 112 L194 112 C188 134 176 144 160 144 C144 144 132 134 126 112 Z" fill="${secondary}" stroke="${accent}" stroke-width="3.5" stroke-linejoin="round"/>
        <rect x="142" y="144" width="36" height="6" rx="3" fill="${accent}"/>
        <line x1="172" y1="108" x2="195" y2="82" stroke="${accent}" stroke-width="3" stroke-linecap="round"/>
      `;
    default:
      return `
        <path d="M132 104 L188 104 L182 146 C181 150 177 152 172 152 L148 152 C143 152 139 150 138 146 Z" fill="${secondary}" stroke="${accent}" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M144 104 L152 80 M176 104 L168 80" stroke="${accent}" stroke-width="3.5" stroke-linecap="round"/>
        <line x1="126" y1="104" x2="194" y2="104" stroke="${accent}" stroke-width="4" stroke-linecap="round"/>
      `;
  }
}

const productIcons = [
  { file: 'jeera-rice.svg', title: 'Jeera Masino', subtitle: '२५ केजी बोरा', bg: '#eef6f0', secondary: '#dcfce7', color: '#14532d', badge: 'RICE', shape: 'sack' },
  { file: 'basmati-rice.svg', title: 'Basmati Rice', subtitle: '१ केजी प्याकेट', bg: '#fcf8ea', secondary: '#fef3c7', color: '#92400e', badge: 'BASMATI', shape: 'rice_bowl' },
  { file: 'sona-mansuli.svg', title: 'Sona Mansuli', subtitle: '२५ केजी बोरा', bg: '#eef6f0', secondary: '#dcfce7', color: '#166534', badge: 'RICE', shape: 'sack' },
  { file: 'rahar-dal.svg', title: 'Rahar Dal', subtitle: '१ केजी', bg: '#fef7e6', secondary: '#fde68a', color: '#9a3412', badge: 'PULSE', shape: 'dal_bowl' },
  { file: 'musuro-dal.svg', title: 'Musuro Dal', subtitle: '१ केजी रातो दाल', bg: '#fdf2f2', secondary: '#fecaca', color: '#991b1b', badge: 'LENTIL', shape: 'dal_bowl' },
  { file: 'chana-dal.svg', title: 'Chana Dal', subtitle: '१ केजी पहेंलो', bg: '#fef8e7', secondary: '#fde68a', color: '#854d0e', badge: 'PULSE', shape: 'dal_bowl' },
  { file: 'chakki-atta.svg', title: 'Chakki Atta', subtitle: '५ केजी चक्की ताजा', bg: '#f7f2ea', secondary: '#eadbc8', color: '#78350f', badge: 'FLOUR', shape: 'flour_bag' },
  { file: 'besan.svg', title: 'Chana Besan', subtitle: '५०० ग्राम', bg: '#fef6e4', secondary: '#fde68a', color: '#92400e', badge: 'BESAN', shape: 'flour_bag' },
  { file: 'mustard-oil.svg', title: 'Mustard Oil', subtitle: '१ लिटर तोरीको तेल', bg: '#fef8e6', secondary: '#fde68a', color: '#92400e', badge: 'OIL', shape: 'oil_bottle' },
  { file: 'sunflower-oil.svg', title: 'Sunflower Oil', subtitle: '१ लिटर रिफाइन्ड', bg: '#fff5ea', secondary: '#fed7aa', color: '#9a3412', badge: 'OIL', shape: 'oil_bottle' },
  { file: 'pure-ghee.svg', title: 'Pure Ghee', subtitle: '५०० मिलि घ्यु', bg: '#fef9e7', secondary: '#fef08a', color: '#854d0e', badge: 'GHEE', shape: 'ghee_jar' },
  { file: 'turmeric.svg', title: 'Turmeric Besar', subtitle: '२०० ग्राम बेसार', bg: '#fef6e4', secondary: '#fde68a', color: '#92400e', badge: 'SPICE', shape: 'spice_jar' },
  { file: 'aayo-nun.svg', title: 'Aayo Nun', subtitle: '१ केजी आयोडिनयुक्त', bg: '#eef5fc', secondary: '#dbeafe', color: '#1e40af', badge: 'SALT', shape: 'salt_pack' },
  { file: 'tokla-tea.svg', title: 'Tokla Tea', subtitle: '५०० ग्राम सीटीसी', bg: '#edf5f0', secondary: '#d1fae5', color: '#065f46', badge: 'TEA', shape: 'tea_cup' },
  { file: 'white-sugar.svg', title: 'White Sugar', subtitle: '१ केजी सेतो चिनी', bg: '#f4f1ea', secondary: '#e7e2d8', color: '#292524', badge: 'SUGAR', shape: 'sugar_pack' },
  { file: 'wai-wai.svg', title: 'Wai Wai Noodles', subtitle: '७५ ग्राम', bg: '#fdf2f2', secondary: '#fecaca', color: '#991b1b', badge: 'SNACK', shape: 'noodle_bowl' },
  { file: 'current-noodles.svg', title: 'Current 2X Spicy', subtitle: 'पिरो चाउचाउ', bg: '#fdf2f0', secondary: '#fecaca', color: '#991b1b', badge: 'SPICY', shape: 'noodle_bowl' },
  { file: 'coca-cola.svg', title: 'Coca-Cola', subtitle: '५०० मिलि पेट बोतल', bg: '#fdf2f2', secondary: '#fecaca', color: '#991b1b', badge: 'DRINK', shape: 'soda_bottle' },
  { file: 'surf-excel.svg', title: 'Surf Excel', subtitle: '१ केजी प्याकेट', bg: '#edf6fc', secondary: '#bae6fd', color: '#075985', badge: 'SURF', shape: 'detergent_box' },
  { file: 'dettol-soap.svg', title: 'Dettol Soap', subtitle: '१०० ग्राम साबुन', bg: '#edf6f0', secondary: '#bbf7d0', color: '#166534', badge: 'SOAP', shape: 'soap_bar' },
  { file: 'agarbatti.svg', title: 'Zed Agarbatti', subtitle: 'सुगन्धित अगरबत्ती', bg: '#f6f2fb', secondary: '#e9d5ff', color: '#6b21a8', badge: 'PUJA', shape: 'puja_diya' },
  { file: 'placeholder.svg', title: 'Kirana Item', subtitle: 'New Kharel Kirana', bg: '#f4f1ea', secondary: '#e7e2d8', color: '#3f3a34', badge: 'KIRANA', shape: 'basket' }
];

for (const item of productIcons) {
  const artwork = renderArtwork(item.shape, item.color, item.secondary);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 280" fill="none">
  <rect width="320" height="280" rx="18" fill="${item.bg}"/>
  <circle cx="160" cy="112" r="58" fill="#fdfcf9" stroke="${item.color}" stroke-opacity="0.16" stroke-width="2"/>
  <rect x="18" y="18" width="84" height="28" rx="14" fill="#fdfcf9" stroke="${item.color}" stroke-opacity="0.25" stroke-width="1.5"/>
  <text x="60" y="36" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="800" fill="${item.color}" text-anchor="middle" letter-spacing="0.8">${item.badge}</text>
  ${artwork}
  <text x="160" y="208" font-family="system-ui, -apple-system, sans-serif" font-size="19" font-weight="800" fill="#1c1917" text-anchor="middle">${item.title}</text>
  <text x="160" y="236" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="600" fill="#44403c" text-anchor="middle">${item.subtitle}</text>
</svg>`;
  fs.writeFileSync(path.join(targetDir, item.file), svg, 'utf-8');
}

console.log(`Generated ${productIcons.length} clean vector product illustrations successfully.`);
