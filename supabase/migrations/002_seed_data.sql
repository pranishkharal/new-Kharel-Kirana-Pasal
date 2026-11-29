-- ============================================================================
-- NEW KHAREL KIRANA PASAL — SEED DATA
-- Pure authentic grocery staples (No dairy, no fresh fruits/vegetables, no clothes/shoes)
-- ============================================================================

-- 1. SHOP SETTINGS SINGLETON
INSERT INTO shop_settings (
    shop_name,
    shop_name_nepali,
    tagline,
    address,
    landmark,
    phone,
    whatsapp,
    opening_time,
    closing_time,
    weekly_off_notes,
    currency,
    currency_symbol,
    pickup_instructions,
    is_accepting_orders,
    min_order_amount
) VALUES (
    'New Kharel Kirana Pasal',
    'न्यु खरेल किराना पसल',
    '९ वर्षभन्दा बढीको स्थानीय विश्वसनीयता, सस्तो दर र गुणस्तरीय किराना सेवा',
    'Tulsipur-9, Beluwa, Dang, Nepal',
    'Pulchowk, Pateya Khola Pul pachhi Dhakeri/Doghre jane bato, left side (पतेया खोला पुल पछि दोगहरे जाने बाटो, देब्रे तर्फ)',
    '9848113881',
    '9848113881',
    '06:30 AM',
    '07:30 PM',
    'Open daily 6:30 AM – 7:30 PM (Saturday hours may vary; please call ahead)',
    'NPR',
    'रु.',
    'कृपया काउन्टरमा आफ्नो अर्डर नम्बर र नाम देखाउनुहोस्। सामान जाँचेर नगद भुक्तानी गरी बुझ्नुहोस्।',
    TRUE,
    50.00
) ON CONFLICT DO NOTHING;

-- 2. CATEGORIES
INSERT INTO categories (id, name, nepali_name, slug, description, icon_name, display_order, is_active)
VALUES
    ('c1111111-1111-1111-1111-111111111101', 'Rice & Grains', 'चामल र अन्न', 'rice-grains', 'प्रिमियम जिरा मसिनो, बासमती र दैनिक उपभोग्य चामल', 'Wheat', 1, TRUE),
    ('c1111111-1111-1111-1111-111111111102', 'Pulses & Lentils', 'दाल र गेडागुडी', 'pulses-lentils', 'रहर, मुसुरो, मास, चना र केराउका दालहरू', 'CircleDot', 2, TRUE),
    ('c1111111-1111-1111-1111-111111111103', 'Flours & Grains', 'आटा, मैदा र सुजी', 'flours-grains', 'ताजा चक्की आटा, मैदा, सुजी र बेसन', 'Boxes', 3, TRUE),
    ('c1111111-1111-1111-1111-111111111104', 'Cooking Oils & Ghee', 'खाने तेल र घ्यु', 'cooking-oils', 'शुद्ध तोरीको तेल, सूर्यमुखी तेल र वनस्पति घ्यु', 'Droplet', 4, TRUE),
    ('c1111111-1111-1111-1111-111111111105', 'Spices & Seasonings', 'मसला, बेसार र नुन', 'spices-seasonings', 'शुद्ध धुलो तथा गोटा मसला, आयो नुन र बेसार', 'Flame', 5, TRUE),
    ('c1111111-1111-1111-1111-111111111106', 'Tea, Sugar & Sweeteners', 'चियापत्ती र चिनी', 'tea-sugar', 'टोकला, सीटीसी चिया, सेतो चिनी र सक्खर', 'Coffee', 6, TRUE),
    ('c1111111-1111-1111-1111-111111111107', 'Biscuits & Snacks', 'बिस्कुट, चाउचाउ र खाजा', 'biscuits-snacks', 'वाईवाई, करेन्ट, म्यागी, पार्ले-जी, डाइजेस्टिभ र भुजिया', 'Utensils', 7, TRUE),
    ('c1111111-1111-1111-1111-111111111108', 'Beverages & Soft Drinks', 'पेय पदार्थ र जुस', 'beverages-drinks', 'कोकाकोला, फ्यान्टा, स्प्राइट, फ्रुटी र रियल जुस', 'CupSoda', 8, TRUE),
    ('c1111111-1111-1111-1111-111111111109', 'Puja & Ritual Essentials', 'पूजा सामग्री र अगरबत्ती', 'puja-essentials', 'अगरबत्ती, कपुर, धुप, दियो बत्ती र रोली अक्षता', 'Sparkles', 9, TRUE),
    ('c1111111-1111-1111-1111-111111111110', 'Cleaning & Personal Care', 'साबुन, सर्फ र सरसफाइ', 'cleaning-hygiene', 'लुगा धुने सर्फ, नुहाउने साबुन, कोलगेट र हार्पिक', 'Sparkle', 10, TRUE)
ON CONFLICT (slug) DO UPDATE 
SET name = EXCLUDED.name, nepali_name = EXCLUDED.nepali_name;

-- 3. PRODUCTS (Real Kirana staples with standard market pricing in NPR)
INSERT INTO products (
    id, category_id, sku, name, nepali_name, description, price, discount_price, unit, stock_quantity, low_stock_threshold, is_featured, is_active, image_url
) VALUES
    -- Rice & Grains
    ('p1111111-1111-1111-1111-111111111001', 'c1111111-1111-1111-1111-111111111101', 'RICE-JM-25KG', 'Jeera Masino Rice (25kg Sack)', 'जिरा मसिनो चामल (२५ केजी बोरा)', 'उच्च गुणस्तरको दैनिक उपभोग्य जिरा मसिनो चामल। मिठास र बास्नादार।', 2450.00, 2380.00, 'bori', 45, 10, TRUE, TRUE, '/images/products/jeera-rice.jpg'),
    ('p1111111-1111-1111-1111-111111111002', 'c1111111-1111-1111-1111-111111111101', 'RICE-BAS-01KG', 'Special Basmati Rice (1kg)', 'स्पेशल बासमती चामल (१ केजी)', 'लामो दाना भएको सुगन्धित बासमती चामल, पुलाउ तथा विशेष परिकारका लागि उपयुक्त।', 185.00, NULL, 'kg', 80, 15, TRUE, TRUE, '/images/products/basmati-rice.jpg'),
    ('p1111111-1111-1111-1111-111111111003', 'c1111111-1111-1111-1111-111111111101', 'RICE-SONA-25KG', 'Sona Mansuli Rice (25kg Sack)', 'सोना मन्सुली चामल (२५ केजी बोरा)', 'दैनिक भात खानको लागि सबैभन्दा किफायती र राम्रो चामल।', 1950.00, NULL, 'bori', 30, 8, FALSE, TRUE, '/images/products/sona-mansuli.jpg'),

    -- Pulses & Lentils
    ('p1111111-1111-1111-1111-111111111004', 'c1111111-1111-1111-1111-111111111102', 'DAL-RAHAR-01KG', 'Rahar Dal / Toor Dal (1kg)', 'रहर दाल (१ केजी)', 'पहेंलो सफा र स्वादिलो रहर दाल, सजिलै पाक्ने।', 220.00, 210.00, 'kg', 90, 20, TRUE, TRUE, '/images/products/rahar-dal.jpg'),
    ('p1111111-1111-1111-1111-111111111005', 'c1111111-1111-1111-1111-111111111102', 'DAL-MUSURO-01KG', 'Musuro Dal / Red Lentil (1kg)', 'मुसुरो दाल (१ केजी)', 'राम्रोसँग केलाइएको रातो मुसुरो दाल।', 170.00, NULL, 'kg', 110, 25, FALSE, TRUE, '/images/products/musuro-dal.jpg'),
    ('p1111111-1111-1111-1111-111111111006', 'c1111111-1111-1111-1111-111111111102', 'DAL-CHANA-01KG', 'Chana Dal (1kg)', 'चना दाल (१ केजी)', 'सफा, ठूलो दाना भएको स्वादिलो चना दाल।', 160.00, NULL, 'kg', 65, 15, FALSE, TRUE, '/images/products/chana-dal.jpg'),
    ('p1111111-1111-1111-1111-111111111007', 'c1111111-1111-1111-1111-111111111102', 'GEDAGUDI-KALA-CHANA', 'Black Gram / Kalo Chana (1kg)', 'कालो चना (१ केजी)', 'पोषणयुक्त कालो चना, तरकारी तथा उमारेर खानका लागि उपयुक्त।', 145.00, NULL, 'kg', 75, 15, FALSE, TRUE, '/images/products/kalo-chana.jpg'),

    -- Flours & Grains
    ('p1111111-1111-1111-1111-111111111008', 'c1111111-1111-1111-1111-111111111103', 'FLOUR-ATTA-05KG', 'Chakki Fresh Atta (5kg Pack)', 'चक्की ताजा आटा (५ केजी प्याकेट)', '१००% शुद्ध गहुँको चक्की आटा, नरम र फुल्ने रोटीका लागि।', 410.00, 395.00, 'packet', 50, 12, TRUE, TRUE, '/images/products/chakki-atta.jpg'),
    ('p1111111-1111-1111-1111-111111111009', 'c1111111-1111-1111-1111-111111111103', 'FLOUR-MAIDA-01KG', 'Refined Wheat Flour / Maida (1kg)', 'मैदा (१ केजी)', 'मःमः, पुरी तथा विभिन्न परिकारका लागि सफा मैदा।', 85.00, NULL, 'kg', 70, 15, FALSE, TRUE, '/images/products/maida.jpg'),
    ('p1111111-1111-1111-1111-111111111010', 'c1111111-1111-1111-1111-111111111103', 'FLOUR-SUJI-500G', 'Pure Suji / Semolina (500g)', 'सुजी (५०० ग्राम)', 'हलुवा तथा खाजा परिकार बनाउन उत्तम सुजी।', 55.00, NULL, 'packet', 60, 15, FALSE, TRUE, '/images/products/suji.jpg'),
    ('p1111111-1111-1111-1111-111111111011', 'c1111111-1111-1111-1111-111111111103', 'FLOUR-BESAN-500G', 'Chana Besan (500g Pack)', 'शुद्ध चनाको बेसन (५०० ग्राम)', 'पकोडा र कढीका लागि १००% शुद्ध चनाको बेसन।', 90.00, NULL, 'packet', 45, 10, FALSE, TRUE, '/images/products/besan.jpg'),

    -- Cooking Oils & Ghee
    ('p1111111-1111-1111-1111-111111111012', 'c1111111-1111-1111-1111-111111111104', 'OIL-MUSTARD-01L', 'Pure Mustard Oil / Tori ko Tel (1 Litre Pouch)', 'शुद्ध तोरीको तेल (१ लिटर पाउच)', 'गाढा स्वाद र प्राकृतिक बास्ना भएको शुद्ध तोरीको तेल।', 260.00, 250.00, 'litre', 120, 25, TRUE, TRUE, '/images/products/mustard-oil.jpg'),
    ('p1111111-1111-1111-1111-111111111013', 'c1111111-1111-1111-1111-111111111104', 'OIL-SUNFLOWER-01L', 'Refined Sunflower Oil (1 Litre Pouch)', 'सूर्यमुखी तेल (१ लिटर पाउच)', 'हलुका र स्वास्थ्यवर्द्धक रिफाइन्ड सनफ्लावर तेल।', 240.00, NULL, 'litre', 95, 20, FALSE, TRUE, '/images/products/sunflower-oil.jpg'),
    ('p1111111-1111-1111-1111-111111111014', 'c1111111-1111-1111-1111-111111111104', 'GHEE-DDC-500ML', 'Standard Pure Ghee (500ml Pack)', 'शुद्ध घ्यु (५०० मिलि)', 'परम्परागत स्वाद र बास्नायुक्त शुद्ध घ्यु।', 650.00, 630.00, 'packet', 35, 10, TRUE, TRUE, '/images/products/pure-ghee.jpg'),

    -- Spices & Seasonings
    ('p1111111-1111-1111-1111-111111111015', 'c1111111-1111-1111-1111-111111111105', 'SPICE-TURMERIC-200G', 'Pure Turmeric Powder / Besar (200g)', 'शुद्ध बेसार धुलो (२०० ग्राम)', 'नेपाली घरेलु खानाको लागि प्राकृतिक रङ्ग र बास्ना दिने बेसार।', 90.00, NULL, 'packet', 85, 20, FALSE, TRUE, '/images/products/turmeric.jpg'),
    ('p1111111-1111-1111-1111-111111111016', 'c1111111-1111-1111-1111-111111111105', 'SPICE-SALT-AAYO-01KG', 'Aayo Nun / Iodized Salt (1kg Pack)', 'आयो नुन (१ केजी प्याकेट)', 'स्वास्थ्यका लागि आयोडिनयुक्त नेपाल सरकार प्रमाणित आयो नुन।', 26.00, NULL, 'packet', 200, 40, TRUE, TRUE, '/images/products/aayo-nun.jpg'),
    ('p1111111-1111-1111-1111-111111111017', 'c1111111-1111-1111-1111-111111111105', 'SPICE-JEERA-DHULO-100G', 'Cumin Powder / Jeera Dhulo (100g)', 'जिरा धुलो (१०० ग्राम)', 'ताजा भुटेर पिँधिएको बास्नादार जिराको धुलो।', 110.00, NULL, 'packet', 60, 15, FALSE, TRUE, '/images/products/jeera-powder.jpg'),
    ('p1111111-1111-1111-1111-111111111018', 'c1111111-1111-1111-1111-111111111105', 'SPICE-MEAT-MASALA-100G', 'Special Meat Masala (100g Pack)', 'स्पेशल मिट मसला (१०० ग्राम)', 'मासु तथा विशेष परिकारलाई स्वादिलो बनाउने मसला मिश्रण।', 95.00, NULL, 'packet', 70, 15, FALSE, TRUE, '/images/products/meat-masala.jpg'),

    -- Tea & Sugar
    ('p1111111-1111-1111-1111-111111111019', 'c1111111-1111-1111-1111-111111111106', 'TEA-TOKLA-500G', 'Tokla CTC Tea (500g Pack)', 'टोकला सीटीसी चिया (५०० ग्राम)', 'कडा लिकर र उत्कृष्ट स्वाद दिने प्रसिद्ध नेपाली चिया।', 260.00, 245.00, 'packet', 90, 20, TRUE, TRUE, '/images/products/tokla-tea.jpg'),
    ('p1111111-1111-1111-1111-111111111020', 'c1111111-1111-1111-1111-111111111106', 'SUGAR-WHITE-01KG', 'White Refined Sugar / Chini (1kg)', 'सेतो चिनी (१ केजी)', 'सफा, सेतो दाना भएको चिनी।', 105.00, NULL, 'kg', 180, 30, TRUE, TRUE, '/images/products/white-sugar.jpg'),

    -- Biscuits & Snacks
    ('p1111111-1111-1111-1111-111111111021', 'c1111111-1111-1111-1111-111111111107', 'NOODLE-WAIWAI-75G', 'Wai Wai Instant Noodles (Pack of 1)', 'वाई वाई चाउचाउ (१ प्याकेट)', 'नेपालको सबैभन्दा लोकप्रिय स्वादिलो चाउचाउ।', 25.00, NULL, 'packet', 240, 50, TRUE, TRUE, '/images/products/wai-wai.jpg'),
    ('p1111111-1111-1111-1111-111111111022', 'c1111111-1111-1111-1111-111111111107', 'NOODLE-CURRENT-HOT', 'Current 2X Spicy Noodles', 'करेन्ट २X पिरो चाउचाउ', 'अत्यधिक पिरो र स्वादिलो करेन्ट नुडल्स।', 50.00, NULL, 'packet', 120, 25, FALSE, TRUE, '/images/products/current-noodles.jpg'),
    ('p1111111-1111-1111-1111-111111111023', 'c1111111-1111-1111-1111-111111111107', 'SNACK-BHUJIYA-ALOO-150G', 'Aloo Bhujiya Namkeen (150g)', 'आलु भुजिया नमकिन (१५० ग्राम)', 'कुरमुरे र स्वादिलो खाजा नमकिन।', 85.00, NULL, 'packet', 75, 15, FALSE, TRUE, '/images/products/aloo-bhujiya.jpg'),
    ('p1111111-1111-1111-1111-111111111024', 'c1111111-1111-1111-1111-111111111107', 'BISC-DIGESTIVE-100G', 'Britannia Digestive Biscuit', 'डाइजेस्टिभ बिस्कुट', 'फाइबरयुक्त स्वस्थ र चियासँग खान उत्तम बिस्कुट।', 65.00, NULL, 'packet', 80, 20, FALSE, TRUE, '/images/products/digestive.jpg'),

    -- Beverages
    ('p1111111-1111-1111-1111-111111111025', 'c1111111-1111-1111-1111-111111111108', 'DRINK-COKE-500ML', 'Coca-Cola (500ml Pet Bottle)', 'कोका-कोला (५०० मिलि)', 'रिफ्रेसिङ चिसो कोका-कोला।', 65.00, NULL, 'bottle', 90, 20, TRUE, TRUE, '/images/products/coca-cola.jpg'),
    ('p1111111-1111-1111-1111-111111111026', 'c1111111-1111-1111-1111-111111111108', 'DRINK-REAL-JUICE-01L', 'Real Mixed Fruit Juice (1 Litre)', 'रियल मिक्स्ड फ्रुट जुस (१ लिटर)', '१००% प्राकृतिक फलफूलको जुस, परिवारका लागि स्वस्थकर।', 270.00, 255.00, 'packet', 40, 10, FALSE, TRUE, '/images/products/real-juice.jpg'),

    -- Puja Essentials
    ('p1111111-1111-1111-1111-111111111027', 'c1111111-1111-1111-1111-111111111109', 'PUJA-AGARBATTI-ZED', 'Zed Black Premium Agarbatti (Box)', 'जेड ब्ल्याक प्रिमियम अगरबत्ती', 'सुगन्धित लामो समयसम्म बल्ने अगरबत्ती।', 60.00, NULL, 'packet', 100, 20, TRUE, TRUE, '/images/products/agarbatti.jpg'),
    ('p1111111-1111-1111-1111-111111111028', 'c1111111-1111-1111-1111-111111111109', 'PUJA-KAPUR-PURE', 'Pure Camphor / Kapur (Small Box)', 'शुद्ध कपुर (बट्टा)', 'आरती तथा पूजाका लागि शुद्ध कपुर।', 45.00, NULL, 'packet', 70, 15, FALSE, TRUE, '/images/products/kapur.jpg'),

    -- Cleaning & Hygiene
    ('p1111111-1111-1111-1111-111111111029', 'c1111111-1111-1111-1111-111111111110', 'CLEAN-SURF-EXCEL-01KG', 'Surf Excel Quick Wash (1kg Pack)', 'सर्फ एक्सेल (१ केजी)', 'कपडाको कडा मैला हटाउने उत्कृष्ट सर्फ।', 275.00, 260.00, 'packet', 60, 15, TRUE, TRUE, '/images/products/surf-excel.jpg'),
    ('p1111111-1111-1111-1111-111111111030', 'c1111111-1111-1111-1111-111111111110', 'CLEAN-DETTOL-SOAP-100G', 'Dettol Original Germ Protection Soap', 'डेटोल साबुन (१०० ग्राम)', 'रोगका कीटाणुबाट जोगाउने सुरक्षित नुहाउने साबुन।', 60.00, NULL, 'piece', 110, 25, FALSE, TRUE, '/images/products/dettol-soap.jpg'),
    ('p1111111-1111-1111-1111-111111111031', 'c1111111-1111-1111-1111-111111111110', 'CLEAN-COLGATE-150G', 'Colgate Strong Teeth Toothpaste (150g)', 'कोलगेट मञ्जन (१५० ग्राम)', 'बलियो दाँत र ताजा सासका लागि दैनिक मञ्जन।', 130.00, NULL, 'piece', 80, 20, FALSE, TRUE, '/images/products/colgate.jpg')
ON CONFLICT (sku) DO NOTHING;
