/*
 * Product details content (description, care, placement, tags, rating) for every plant in the
 * shop. product.js picks the active plant and calls AgrismartProductContent.render(...), so the
 * Details page shows the plant that was opened and not a fixed Peace Lily template.
 * Every text has an English and an Arabic version: [en, ar].
 */
(function () {
  "use strict";

  const LABELS = {
    benefits: ["Key Benefits:", "أهم المزايا:"],
    care: ["Care Tips:", "نصائح العناية:"],
    placement: ["Best Placement:", "أفضل مكان لها:"],
    light: ["Light:", "الإضاءة:"],
    water: ["Water:", "الري:"],
    temp: ["Temperature:", "الحرارة:"],
    feed: ["Fertilizer:", "التسميد:"],
    pets: ["Pets:", "الحيوانات الأليفة:"],
    review: ["Review", "تقييم"],
    sold: ["sold", "مباع"],
    sku: ["SKU :", "رمز المنتج :"],
    tags: ["Tags :", "الوسوم :"],
    inStock: ["In Stock", "متوفر"],
    out: ["Out of stock", "نفد من المخزون"],
    left: ["Only {n} left", "بقي {n} فقط"],
    related: ["Explore Our <span class=\"text-[#1aa349]\">Other Plants</span>", "اكتشف <span class=\"text-[#1aa349]\">نباتات أخرى</span>"],
    glanceLight: ["Light", "الإضاءة"],
    glanceWater: ["Water", "الري"],
    glanceTemp: ["Temperature", "الحرارة"],
    glanceLevel: ["Care level", "مستوى العناية"],
    glanceSafety: ["Safety", "السلامة"],
    safetyShort: ["Read the label, wear gloves, keep away from children and pets.", "اقرأ العبوة، وارتدِ قفازات، وأبعده عن الأطفال والحيوانات الأليفة."],
    glanceSun: ["Sun", "الشمس"],
    glanceDepth: ["Sow depth", "عمق الزراعة"],
    glanceGerm: ["Germination", "الإنبات"],
    glanceOften: ["How often", "كم مرة"],
    fullSun: ["Full sun", "شمس كاملة"],
    partSun: ["Part sun", "شمس جزئية"],
    surface: ["On the surface (needs light)", "على السطح (يحتاج ضوءاً)"],
    inPot: ["Grow in a pot", "يُزرع في أصيص"],
    growing: ["Growing conditions:", "ظروف النمو:"],
    gSun: ["Sun:", "الشمس:"],
    gDepth: ["Sowing depth:", "عمق الزراعة:"],
    gGerm: ["Germination:", "الإنبات:"],
    gTemp: ["Best temperature:", "أفضل حرارة:"],
    gSpace: ["Spacing:", "المسافة بين النباتات:"],
    gHarvest: ["Time to harvest or bloom:", "المدة حتى الحصاد أو الإزهار:"],
    tip: ["Tip:", "نصيحة:"],
    howTo: ["How to use:", "طريقة الاستخدام:"],
    howToSafe: ["How to use it safely:", "طريقة الاستخدام الآمن:"],
    safetyFirst: ["Safety first", "السلامة أولاً"],
    useSafely: ["Using it safely", "للاستخدام الآمن"],
    labelWins: ["These are general guidelines. The instructions on the product label always come first.", "هذه إرشادات عامة. تعليمات العبوة هي المرجع الأول دائماً."],
    botanical: ["Botanical name:", "الاسم العلمي:"],
    highlights: ["Highlights:", "أبرز المزايا:"],
    soldBy: ["Sold by:", "البائع:"],
    available: ["Available:", "المتوفر:"],
    category: ["Category:", "التصنيف:"],
    pack: ["Pack:", "العبوة:"],
    good: ["Good to know:", "معلومة مفيدة:"],
    backPots: ["← Back to Pots & Accessories", "العودة إلى الأصص والإكسسوارات"],
    backSeeds: ["← Back to Seeds & Fertilizers", "العودة إلى البذور والأسمدة"],
    relatedKicker: ["More to love", "قد يعجبك أيضاً"],
    details: ["Product details:", "تفاصيل المنتج:"],
    nurseryKicker: ["From the same nursery", "من نفس المشتل"],
    nurseryTitle: ["More from <span class=\"text-[#1aa349]\">Al-Rawabi Nursery</span>", "المزيد من <span class=\"text-[#1aa349]\">مشتل الروابي</span>"],
    visit: ["Visit the nursery storefront →", "زيارة صفحة المشتل ←"],
  };

  const PETS = {
    safe: ["Pet-safe: non-toxic to cats and dogs.", "آمن للحيوانات الأليفة: غير سام للقطط والكلاب."],
    toxic: [
      "Toxic if chewed. Keep it out of reach of cats and dogs.",
      "سام عند مضغه. أبعده عن متناول القطط والكلاب.",
    ],
    varies: [
      "Mildly irritating if eaten. Keep it away from pets that nibble plants.",
      "قد يسبب تهيجاً بسيطاً عند أكله. أبعده عن الحيوانات التي تقضم النباتات.",
    ],
  };

  const DATA = {
    "Fiddle Leaf Fig": {
      ar: "فيكس أوراق الكمان", sku: "AGP-FLF-01", tag: ["Indoor", "داخلي"], cat: ["Statement Indoor Tree", "شجرة داخلية لافتة"],
      rating: 4.9, reviews: 155, sold: 520, old: 35.99, pets: "toxic",
      sum: [
        "The Fiddle Leaf Fig is the designer's favourite: big, violin-shaped leaves on a slim trunk that turn a bare corner into a feature. It likes a bright spot and a steady routine.",
        "تين الكمان من أكثر النباتات المفضلة في التصميم الداخلي: أوراق كبيرة بشكل الكمان على ساق نحيلة تحوّل أي زاوية فارغة إلى مركز اهتمام. يحب مكاناً مضيئاً وروتين ري ثابتاً.",
      ],
      ben: [
        ["Statement look", "مظهر لافت", "One plant is enough to dress a living room corner.", "نبتة واحدة تكفي لتزيين زاوية في غرفة الجلوس."],
        ["Grows with you", "تكبر معك", "Can reach floor-to-ceiling height indoors with a bright spot and time.", "قد تصل إلى ارتفاع السقف داخل البيت إذا توفر لها ضوء ووقت."],
        ["Fresh green all year", "أخضر طوال السنة", "Keeps its large glossy leaves in every season.", "تحافظ على أوراقها الكبيرة اللامعة في كل الفصول."],
      ],
      care: {
        light: ["Bright, indirect light. A spot near an east or south window works well.", "ضوء ساطع غير مباشر. مكان قرب نافذة شرقية أو جنوبية مناسب."],
        water: ["Water when the top 3 cm of soil is dry. Do not leave water in the saucer.", "اسقها عندما تجف أول 3 سم من التربة. لا تترك الماء في الصحن."],
        temp: ["Prefers 15–29°C and no cold drafts.", "تفضل حرارة بين 15 و29 درجة بعيداً عن تيارات الهواء البارد."],
        feed: ["Feed once a month in spring and summer.", "سمّدها مرة في الشهر في الربيع والصيف."],
      },
      place: [
        ["Living rooms and entrances with plenty of bright, filtered light.", "غرف الجلوس والمداخل ذات الإضاءة الجيدة المفلترة."],
        ["Avoid moving it often: it dislikes sudden changes.", "تجنب تغيير مكانها كثيراً فهي لا تحب التغيير المفاجئ."],
      ],
    },
    "Peace Lily": {
      ar: "زنبق السلام", sku: "AGP-PLY-02", tag: ["Indoor", "داخلي"], cat: ["Indoor Plant", "نبات داخلي"],
      rating: 4.6, reviews: 78, sold: 280, old: 29.99, pets: "toxic",
      sum: [
        "The Peace Lily is one of the most popular indoor plants, loved for its elegant white blooms and glossy, dark green leaves. Despite its name, it is not a true lily but a member of the Araceae family.",
        "زنبق السلام من أكثر النباتات الداخلية شعبية بفضل أزهاره البيضاء الأنيقة وأوراقه الخضراء الداكنة اللامعة. ورغم اسمه فهو ليس زنبقاً حقيقياً بل من الفصيلة الأروائية.",
      ],
      ben: [
        ["Air-purifying", "ينقّي الهواء", "NASA's Clean Air Study found Peace Lilies effective at removing common indoor toxins.", "أظهرت دراسة ناسا للهواء النظيف فعالية زنبق السلام في إزالة ملوثات الهواء الداخلية الشائعة."],
        ["Low maintenance", "عناية قليلة", "Thrives in low to medium light, ideal for offices and homes.", "ينمو جيداً في الإضاءة المنخفضة إلى المتوسطة، مناسب للمكاتب والبيوت."],
        ["Natural humidifier", "مرطّب طبيعي", "Releases moisture into the air and improves indoor humidity.", "يطلق الرطوبة في الهواء ويحسّن رطوبة الغرفة."],
        ["Symbol of peace", "رمز للسلام", "Commonly associated with calmness, purity and positive energy.", "يُربط عادةً بالهدوء والنقاء والطاقة الإيجابية."],
      ],
      care: {
        light: ["Indirect, filtered light. Avoid direct sun, it can scorch the leaves.", "ضوء غير مباشر ومفلتر. تجنب الشمس المباشرة لأنها قد تحرق الأوراق."],
        water: ["Keep soil lightly moist; water when the top 2–3 cm feels dry.", "حافظ على رطوبة خفيفة في التربة، واسقها عندما تجف أول 2–3 سم."],
        temp: ["Enjoys room temperatures between 18–27°C.", "تفضل حرارة الغرفة بين 18 و27 درجة."],
        feed: ["Feed every 6–8 weeks during spring and summer.", "سمّدها كل 6 إلى 8 أسابيع في الربيع والصيف."],
      },
      place: [
        ["Living rooms, bedrooms or workspaces where you want elegance and cleaner air.", "غرف الجلوس والنوم أو أماكن العمل حيث تريد أناقة وهواء أنظف."],
        ["A great choice for low-light corners where most plants struggle.", "خيار ممتاز للزوايا قليلة الضوء التي تعاني فيها معظم النباتات."],
      ],
    },
    "Monstera Deliciosa": {
      ar: "مونستيرا ديليسيوسا", sku: "AGP-MON-03", tag: ["Indoor", "داخلي"], cat: ["Tropical Foliage Plant", "نبات استوائي ورقي"],
      rating: 4.9, reviews: 275, sold: 450, old: 49.99, pets: "toxic",
      sum: [
        "Monstera Deliciosa, the Swiss cheese plant, is known for its large split leaves. It grows fast, forgives small mistakes and gives any room a tropical feel.",
        "المونستيرا أو نبتة الجبنة السويسرية معروفة بأوراقها الكبيرة المشقوقة. تنمو بسرعة وتتسامح مع الأخطاء الصغيرة وتعطي أي غرفة طابعاً استوائياً.",
      ],
      ben: [
        ["Tropical character", "طابع استوائي", "Large, deeply cut leaves add instant texture to a room.", "أوراق كبيرة عميقة التشقق تضيف ملمساً مميزاً للغرفة."],
        ["Fast and forgiving", "سريعة النمو ومتسامحة", "A good first big plant: it recovers well from a missed watering.", "خيار جيد كأول نبتة كبيرة: تتعافى بسهولة إذا نسيت ريّها."],
        ["Easy to train", "سهلة التوجيه", "Add a moss pole and the leaves grow larger and more split.", "أضف عموداً من الطحلب فتكبر الأوراق ويزداد تشققها."],
      ],
      care: {
        light: ["Bright, indirect light. It tolerates medium light but grows slower.", "ضوء ساطع غير مباشر. تتحمل الإضاءة المتوسطة لكن نموها أبطأ."],
        water: ["Water when the top 5 cm of soil is dry, about once a week.", "اسقها عندما تجف أول 5 سم من التربة، تقريباً مرة في الأسبوع."],
        temp: ["Happy between 18–30°C. Keep away from cold windows in winter.", "ترتاح بين 18 و30 درجة. أبعدها عن النوافذ الباردة شتاءً."],
        feed: ["Feed monthly in spring and summer.", "سمّدها شهرياً في الربيع والصيف."],
      },
      place: [
        ["Living rooms and offices with a bright corner and room to spread.", "غرف الجلوس والمكاتب ذات الزاوية المضيئة والمساحة الكافية."],
        ["Wipe the leaves now and then so they stay glossy and catch more light.", "امسح الأوراق من وقت لآخر لتبقى لامعة وتلتقط ضوءاً أكثر."],
      ],
    },
    "Snake Plant": {
      ar: "نبتة جلد النمر", sku: "AGP-SNK-04", tag: ["Indoor", "داخلي"], cat: ["Easy-care Indoor Plant", "نبات داخلي سهل العناية"],
      rating: 4.8, reviews: 92, sold: 400, old: 27.0, pets: "varies",
      sum: [
        "The Snake Plant has tall, upright leaves with bold stripes. It is one of the toughest houseplants: it handles low light, dry air and the odd forgotten watering.",
        "السنسفيريا لها أوراق عمودية طويلة بخطوط واضحة. من أقوى النباتات المنزلية: تتحمل الإضاءة القليلة والهواء الجاف ونسيان الري أحياناً.",
      ],
      ben: [
        ["Almost unkillable", "شبه مستحيل أن تموت", "Perfect if you travel often or are new to plants.", "مثالية إن كنت تسافر كثيراً أو بدأت بالنباتات حديثاً."],
        ["Works in low light", "تنمو في الإضاءة القليلة", "Fits dim corners, hallways and bedrooms.", "تناسب الزوايا الخافتة والممرات وغرف النوم."],
        ["Clean, modern shape", "شكل عصري نظيف", "Its upright leaves suit small spaces and narrow pots.", "أوراقها العمودية تناسب المساحات الصغيرة والأصص الضيقة."],
      ],
      care: {
        light: ["Low to bright indirect light. Direct midday sun can mark the leaves.", "إضاءة منخفضة إلى ساطعة غير مباشرة. شمس الظهيرة المباشرة قد تترك علامات على الأوراق."],
        water: ["Water every 2–3 weeks and let the soil dry fully between waterings.", "اسقها كل 2 إلى 3 أسابيع واترك التربة تجف تماماً بين الريّات."],
        temp: ["Comfortable between 15–29°C.", "ترتاح بين 15 و29 درجة."],
        feed: ["Feed 2–3 times during the growing season.", "سمّدها 2 إلى 3 مرات خلال موسم النمو."],
      },
      place: [
        ["Bedrooms, offices and hallways where light is limited.", "غرف النوم والمكاتب والممرات حيث الإضاءة محدودة."],
        ["Use a pot with drainage: wet roots are the one thing it dislikes.", "استخدم أصيصاً بفتحة تصريف: الجذور المبللة هي الشيء الوحيد الذي لا تحبه."],
      ],
    },
    "ZZ Plant": {
      ar: "نبتة الزاميا", sku: "AGP-ZZP-05", tag: ["Indoor", "داخلي"], cat: ["Low-light Indoor Plant", "نبات داخلي للإضاءة القليلة"],
      rating: 4.7, reviews: 95, sold: 350, old: null, pets: "toxic",
      sum: [
        "The ZZ Plant has shiny, deep green leaves that look polished. It stores water in its roots, so it copes with low light and long gaps between waterings.",
        "نبات زد زد أوراقه خضراء داكنة لامعة وكأنها مصقولة. يخزن الماء في جذوره فيتحمل الإضاءة القليلة والفترات الطويلة بين الريّات.",
      ],
      ben: [
        ["Handles neglect", "يتحمل الإهمال", "Stores water in its roots and bounces back from dry spells.", "يخزن الماء في جذوره ويتعافى من فترات الجفاف."],
        ["Low light friendly", "مناسب للإضاءة القليلة", "Stays healthy in offices and rooms with small windows.", "يبقى بصحة جيدة في المكاتب والغرف ذات النوافذ الصغيرة."],
        ["Glossy all year", "لامع طوال السنة", "Keeps its shine and shape without special effort.", "يحافظ على لمعانه وشكله دون جهد خاص."],
      ],
      care: {
        light: ["Low to bright indirect light. Avoid long hours of direct sun.", "إضاءة منخفضة إلى ساطعة غير مباشرة. تجنب الشمس المباشرة الطويلة."],
        water: ["Water every 2–3 weeks, only when the soil is completely dry.", "اسقه كل 2 إلى 3 أسابيع فقط عندما تجف التربة تماماً."],
        temp: ["Comfortable between 18–26°C.", "يرتاح بين 18 و26 درجة."],
        feed: ["Feed every 2 months in spring and summer.", "سمّده كل شهرين في الربيع والصيف."],
      },
      place: [
        ["Offices, shelves and rooms with little natural light.", "المكاتب والأرفف والغرف قليلة الإضاءة الطبيعية."],
        ["Overwatering is the main risk, so when in doubt, wait a few more days.", "الإفراط في الري هو الخطر الرئيسي، فإذا شككت انتظر بضعة أيام إضافية."],
      ],
    },
    "Spider Plant": {
      ar: "نبتة العنكبوت", sku: "AGP-SPD-06", tag: ["Indoor", "داخلي"], cat: ["Hanging Indoor Plant", "نبات داخلي معلّق"],
      rating: 4.7, reviews: 89, sold: 180, old: 16.5, pets: "safe",
      sum: [
        "The Spider Plant has arching green and white leaves and grows little baby plants on long stems. It is cheerful, fast growing and safe around pets.",
        "نبات العنكبوت أوراقه منحنية بلونين الأخضر والأبيض، وينتج نباتات صغيرة على سيقان طويلة. نبات مبهج وسريع النمو وآمن حول الحيوانات الأليفة.",
      ],
      ben: [
        ["Pet-friendly", "آمن للحيوانات", "Non-toxic to cats and dogs, a good pick for homes with pets.", "غير سام للقطط والكلاب، خيار جيد للبيوت التي فيها حيوانات أليفة."],
        ["Makes new plants", "ينتج نباتات جديدة", "The baby plants can be re-potted to share or fill more pots.", "يمكن زراعة النباتات الصغيرة في أصص جديدة للإهداء أو لملء أصص أخرى."],
        ["Great in baskets", "مناسب للسلال", "Its arching leaves look best in hanging pots and on shelves.", "أوراقه المنحنية تبدو أجمل في الأصص المعلقة وعلى الأرفف."],
      ],
      care: {
        light: ["Bright, indirect light. Tolerates medium light.", "ضوء ساطع غير مباشر. يتحمل الإضاءة المتوسطة."],
        water: ["Water weekly and keep the soil slightly moist, not soggy.", "اسقه أسبوعياً وحافظ على رطوبة خفيفة دون إغراق."],
        temp: ["Comfortable between 13–27°C.", "يرتاح بين 13 و27 درجة."],
        feed: ["Feed monthly in spring and summer.", "سمّده شهرياً في الربيع والصيف."],
      },
      place: [
        ["Kitchens, shelves and hanging baskets in bright rooms.", "المطابخ والأرفف والسلال المعلقة في الغرف المضيئة."],
        ["Brown tips are usually from dry air or tap water: use filtered water if you can.", "أطراف الأوراق البنية سببها غالباً الهواء الجاف أو ماء الصنبور: استخدم ماءً مفلتراً إن أمكن."],
      ],
    },
    Orchid: {
      ar: "أوركيد", sku: "AGP-ORC-07", tag: ["Outdoor", "خارجي"], cat: ["Flowering Plant", "نبات مزهر"],
      rating: 4.6, reviews: 82, sold: 221, old: 52.0, pets: "safe",
      sum: [
        "The Orchid brings long-lasting blooms on arching stems. Once you learn its simple routine it flowers again and again, and it is safe around pets.",
        "يمنح الأوركيد أزهاراً تدوم طويلاً على سيقان منحنية. وبعد أن تتعلم روتينه البسيط يزهر مراراً، وهو آمن حول الحيوانات الأليفة.",
      ],
      ben: [
        ["Long-lasting flowers", "أزهار تدوم طويلاً", "A single stem can stay in bloom for weeks.", "الساق الواحدة قد تبقى مزهرة لأسابيع."],
        ["Re-blooms", "يزهر من جديد", "With the right light it flowers again every year.", "مع الإضاءة المناسبة يزهر مجدداً كل سنة."],
        ["A thoughtful gift", "هدية مميزة", "Elegant, compact and suited to almost any room.", "أنيق وصغير الحجم ويناسب أي غرفة تقريباً."],
      ],
      care: {
        light: ["Bright, indirect light. Morning sun is fine, harsh afternoon sun is not.", "ضوء ساطع غير مباشر. شمس الصباح مناسبة وشمس العصر القوية لا."],
        water: ["Water about once a week, let the roots dry slightly in between.", "اسقه تقريباً مرة في الأسبوع واترك الجذور تجف قليلاً بين الريّات."],
        temp: ["Comfortable between 18–28°C.", "يرتاح بين 18 و28 درجة."],
        feed: ["Use a diluted orchid feed every 2–4 weeks while growing.", "استخدم سماد الأوركيد المخفف كل 2 إلى 4 أسابيع أثناء النمو."],
      },
      place: [
        ["Bright windowsills, dining tables and bathrooms with a window.", "حافات النوافذ المضيئة وطاولات الطعام والحمامات التي فيها نافذة."],
        ["Keep it away from heaters and fruit bowls, both shorten the blooms.", "أبعده عن المدافئ وأطباق الفاكهة فكلاهما يقصّر عمر الأزهار."],
      ],
    },
    Lavender: {
      ar: "لافندر", sku: "AGP-LAV-08", tag: ["Outdoor", "خارجي"], cat: ["Fragrant Outdoor Plant", "نبات عطري خارجي"],
      rating: 4.8, reviews: 105, sold: 300, old: 28.0, pets: "varies",
      sum: [
        "Lavender gives silvery foliage, purple flower spikes and a calming scent. It loves sun and dry, well-drained soil, and it attracts bees and butterflies.",
        "يمنح اللافندر أوراقاً فضية وسنابل أرجوانية ورائحة مهدئة. يحب الشمس والتربة الجافة جيدة التصريف، ويجذب النحل والفراشات.",
      ],
      ben: [
        ["Calming scent", "رائحة مهدئة", "Dry the flowers for sachets, tea blends and tidy drawers.", "جفف الأزهار لاستخدامها في الأكياس العطرية وخلطات الشاي والأدراج."],
        ["Drought tolerant", "يتحمل الجفاف", "Once settled it needs little water.", "بعد أن يستقر يحتاج ماءً قليلاً."],
        ["Pollinator friendly", "صديق للملقّحات", "Bees and butterflies visit it through summer.", "يزوره النحل والفراشات طوال الصيف."],
      ],
      care: {
        light: ["Full sun, at least 6 hours a day.", "شمس كاملة، 6 ساعات على الأقل يومياً."],
        water: ["Water when the soil is dry, about once a week in summer.", "اسقه عندما تجف التربة، تقريباً مرة في الأسبوع صيفاً."],
        temp: ["Hardy between 5–35°C; dislikes wet, cold soil.", "يتحمل حرارة بين 5 و35 درجة، ولا يحب التربة الباردة المبللة."],
        feed: ["Little needed: a light feed once in spring.", "يحتاج القليل: تسميد خفيف مرة في الربيع."],
      },
      place: [
        ["Sunny balconies, terraces and garden borders.", "الشرفات والتراسات المشمسة وحواف الحدائق."],
        ["Trim lightly after flowering to keep a compact shape.", "قصّه قصاً خفيفاً بعد الإزهار ليحافظ على شكله المتماسك."],
      ],
    },
    Hibiscus: {
      ar: "هيبسكس", sku: "AGP-HIB-09", tag: ["Outdoor", "خارجي"], cat: ["Flowering Outdoor Plant", "نبات خارجي مزهر"],
      rating: 4.7, reviews: 80, sold: 180, old: 70.0, pets: "safe",
      sum: [
        "The Hibiscus produces large, bright blooms through the warm months. It likes sun, warmth and regular watering, and it is not toxic to cats and dogs.",
        "ينتج الهيبسكس أزهاراً كبيرة زاهية طوال الأشهر الدافئة. يحب الشمس والدفء والري المنتظم، وهو غير سام للقطط والكلاب.",
      ],
      ben: [
        ["Big colourful blooms", "أزهار كبيرة ملونة", "Each flower lasts a day, with new buds opening all season.", "كل زهرة تدوم يوماً، وتتفتح براعم جديدة طوال الموسم."],
        ["Pet-friendly", "آمن للحيوانات", "Non-toxic to cats and dogs.", "غير سام للقطط والكلاب."],
        ["Easy to shape", "سهل التشكيل", "Prune in early spring for a fuller plant with more flowers.", "قلّمه في بداية الربيع ليصبح أكثر كثافة وأغزر إزهاراً."],
      ],
      care: {
        light: ["Full sun to bright light, at least 5–6 hours a day.", "شمس كاملة أو ضوء ساطع، 5 إلى 6 ساعات على الأقل يومياً."],
        water: ["Keep the soil evenly moist; water often in summer, less in winter.", "حافظ على رطوبة متوازنة في التربة؛ ري متكرر صيفاً وأقل شتاءً."],
        temp: ["Prefers 18–30°C. Bring it indoors if nights drop near freezing.", "يفضل حرارة بين 18 و30 درجة. أدخله إلى الداخل إذا اقتربت الليالي من التجمد."],
        feed: ["Feed every 2 weeks during the growing season.", "سمّده كل أسبوعين خلال موسم النمو."],
      },
      place: [
        ["Sunny balconies, patios and the front of the garden.", "الشرفات المشمسة والباحات وواجهة الحديقة."],
        ["Shelter it from strong wind so the buds do not drop.", "احمه من الرياح القوية حتى لا تسقط البراعم."],
      ],
    },
    Bamboo: {
      ar: "بامبو", sku: "AGP-BAM-10", tag: ["Indoor", "داخلي"], cat: ["Indoor Bamboo", "بامبو داخلي"],
      rating: 4.5, reviews: 83, sold: 150, old: 25.0, pets: null,
      sum: [
        "Bamboo adds clean vertical lines and a calm, minimal look. It grows happily in a bright room and is easy to keep looking tidy.",
        "يضيف البامبو خطوطاً عمودية نظيفة ومظهراً هادئاً بسيطاً. ينمو جيداً في غرفة مضيئة ويسهل إبقاؤه مرتباً.",
      ],
      ben: [
        ["Calm, minimal look", "مظهر هادئ وبسيط", "Slim stems suit modern rooms, desks and entrances.", "السيقان النحيلة تناسب الغرف العصرية والمكاتب والمداخل."],
        ["Easy routine", "روتين سهل", "Steady moisture and bright light are most of what it needs.", "رطوبة ثابتة وضوء ساطع هما معظم ما يحتاجه."],
        ["Fits small spaces", "يناسب المساحات الصغيرة", "Grows upward, so it takes little floor space.", "ينمو للأعلى فيأخذ مساحة قليلة من الأرض."],
      ],
      care: {
        light: ["Bright, indirect light. Avoid long hours of direct sun.", "ضوء ساطع غير مباشر. تجنب الشمس المباشرة لساعات طويلة."],
        water: ["Keep the soil or water level steady; refresh the water weekly if grown in water.", "حافظ على ثبات رطوبة التربة أو مستوى الماء، وبدّل الماء أسبوعياً إذا زُرع في الماء."],
        temp: ["Comfortable between 18–30°C.", "يرتاح بين 18 و30 درجة."],
        feed: ["A light, diluted feed once a month in spring and summer.", "سماد خفيف مخفف مرة في الشهر في الربيع والصيف."],
      },
      place: [
        ["Desks, entrances and bright living room corners.", "المكاتب والمداخل وزوايا غرفة الجلوس المضيئة."],
        ["Turn the pot every few weeks so the stems grow evenly.", "أدر الأصيص كل بضعة أسابيع لتنمو السيقان بشكل متساوٍ."],
      ],
    },
    Succulent: {
      ar: "نبتة عصارية", sku: "AGP-SUC-11", tag: ["Indoor", "داخلي"], cat: ["Succulent", "نبات عصاري"],
      rating: 4.7, reviews: 120, sold: 200, old: 24.0, pets: "varies",
      sum: [
        "Succulents store water in thick leaves, so they suit sunny windows and busy people. Small, tidy and available in many shapes, they look great in groups.",
        "تخزن العصاريات الماء في أوراقها السميكة، لذلك تناسب النوافذ المشمسة والأشخاص المشغولين. صغيرة ومرتبة وبأشكال كثيرة، وتبدو رائعة في مجموعات.",
      ],
      ben: [
        ["Very low water", "ماء قليل جداً", "Water roughly every two weeks and enjoy a no-fuss plant.", "اسقها تقريباً كل أسبوعين واستمتع بنبتة لا تحتاج مجهوداً."],
        ["Small and flexible", "صغيرة ومرنة", "Fits desks, windowsills and mini arrangements.", "تناسب المكاتب وحافات النوافذ والتنسيقات الصغيرة."],
        ["Easy to multiply", "سهلة التكاثر", "Leaves and offsets root easily to make new plants.", "الأوراق والفسائل تتجذر بسهولة لتعطي نباتات جديدة."],
      ],
      care: {
        light: ["Bright light with a few hours of direct sun.", "ضوء ساطع مع بضع ساعات من الشمس المباشرة."],
        water: ["Water every 2 weeks; let the soil dry fully in between.", "اسقها كل أسبوعين واترك التربة تجف تماماً بينهما."],
        temp: ["Comfortable between 10–29°C.", "ترتاح بين 10 و29 درجة."],
        feed: ["Diluted feed once or twice in spring and summer.", "سماد مخفف مرة أو مرتين في الربيع والصيف."],
      },
      place: [
        ["Sunny windowsills, desks and balcony shelves.", "حافات النوافذ المشمسة والمكاتب وأرفف الشرفة."],
        ["Use a gritty, well-draining mix and a pot with a drainage hole.", "استخدم تربة رملية جيدة التصريف وأصيصاً بفتحة تصريف."],
      ],
    },
    Ficus: {
      ar: "فيكس", sku: "AGP-FIC-12", tag: ["Indoor", "داخلي"], cat: ["Indoor Tree", "شجرة داخلية"],
      rating: 4.7, reviews: 76, sold: 150, old: 33.0, pets: "varies",
      sum: [
        "The Ficus (rubber plant) has thick, glossy leaves on a sturdy stem and grows into a handsome indoor tree. It is dependable once it has found its spot.",
        "الفيكس (نبات المطاط) له أوراق سميكة لامعة على ساق قوية، ويكبر ليصبح شجرة داخلية جميلة. يمكن الاعتماد عليه بعد أن يستقر في مكانه.",
      ],
      ben: [
        ["Bold glossy leaves", "أوراق لامعة وجريئة", "Large leaves give a rich green look all year.", "الأوراق الكبيرة تعطي مظهراً أخضر غنياً طوال السنة."],
        ["Grows into a tree", "ينمو ليصبح شجرة", "Gets taller steadily with bright light.", "يزداد طوله باستمرار مع الإضاءة الساطعة."],
        ["Steady and sturdy", "ثابت وقوي", "Handles normal room conditions once settled.", "يتحمل ظروف الغرفة العادية بعد استقراره."],
      ],
      care: {
        light: ["Bright, indirect light. Tolerates medium light with slower growth.", "ضوء ساطع غير مباشر. يتحمل الإضاءة المتوسطة مع نمو أبطأ."],
        water: ["Water when the top 3 cm of soil is dry.", "اسقه عندما تجف أول 3 سم من التربة."],
        temp: ["Comfortable between 15–27°C and away from cold drafts.", "يرتاح بين 15 و27 درجة بعيداً عن تيارات الهواء البارد."],
        feed: ["Feed monthly in spring and summer.", "سمّده شهرياً في الربيع والصيف."],
      },
      place: [
        ["Living rooms and offices with a bright, steady spot.", "غرف الجلوس والمكاتب ذات المكان المضيء الثابت."],
        ["Wipe the leaves with a damp cloth to keep them shiny.", "امسح الأوراق بقطعة قماش رطبة لتبقى لامعة."],
      ],
    },
  };

  const isAr = () => (localStorage.getItem("agrismartLanguage") || "en") === "ar";
  const pick = (pair) => (isAr() ? pair[1] : pair[0]);
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = (n) => `$${Number(n).toFixed(2)}`;

  function stars(rating) {
    const full = Math.round(rating);
    let out = "";
    for (let i = 1; i <= 5; i += 1) {
      out += i <= full
        ? '<i class="fa-solid fa-star"></i>'
        : '<i class="fa-regular fa-star text-gray-300"></i>';
    }
    return out;
  }

  function set(id, html) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html;
    return el;
  }

  function renderRelated(current, catalog) {
    const grid = document.getElementById("pd-related");
    if (!grid) return;
    const seen = new Set();
    const items = Object.values(catalog).filter((p) => {
      if (!DATA[p.name] || p.name === current.name || seen.has(p.name)) return false;
      seen.add(p.name);
      return true;
    }).slice(0, 5);
    grid.innerHTML = items.map((p) => {
      const d = DATA[p.name];
      const name = isAr() ? d.ar : p.name;
      const href = `/Shop/Details?id=${encodeURIComponent(p.id)}&name=${encodeURIComponent(p.name)}`;
      const off = d.old && d.old > p.price ? Math.round((1 - p.price / d.old) * 100) : 0;
      return `
        <a href="${href}" class="bg-white rounded-2xl border border-gray-100 p-3 shadow-[0_2px_10px_rgba(0,0,0,0.03)] hover:shadow-md transition-shadow relative flex flex-col justify-between no-underline">
          <div class="relative bg-[#f5f8f5] rounded-xl p-4 flex items-center justify-center h-44">
            <span class="absolute top-2 left-2 bg-gray-600/70 text-white text-[10px] px-2 py-0.5 rounded-full font-medium">${esc(pick(d.tag))}</span>
            <img alt="${esc(name)}" class="max-h-36 w-auto object-contain" src="${esc(p.img)}" />
          </div>
          <div class="pt-3">
            <h3 class="text-xs font-bold text-gray-900 truncate">${esc(name)}</h3>
            <div class="flex items-center space-x-1 text-[11px] text-gray-500 mt-1">
              <i class="fa-solid fa-star text-amber-400"></i>
              <span class="font-bold text-gray-700">${d.rating}</span>
              <span>(${d.reviews})</span>
              <span>•</span>
              <span>${d.sold} ${esc(pick(LABELS.sold))}</span>
            </div>
            <div class="flex items-center space-x-1.5 mt-2">
              ${off ? `<span class="bg-[#c62828] text-white text-[10px] font-bold px-1 rounded">${off}%</span>` : ""}
              <span class="text-xs font-bold text-gray-900">${money(p.price)}</span>
              ${off ? `<span class="text-[11px] text-gray-500 line-through">${money(d.old)}</span>` : ""}
            </div>
          </div>
        </a>`;
    }).join("");
    const kicker = document.getElementById("pd-related-kicker");
    if (kicker) kicker.textContent = pick(LABELS.relatedKicker);
    const heading = document.getElementById("pd-related-title");
    if (heading) heading.innerHTML = pick(LABELS.related);
  }

  // ── Products listed by a nursery (merchant dashboard) ──
  // They have no hand-written care guide, so the page shows only what the nursery entered
  // (botanical name, highlights, stock) instead of inventing care advice.
  const SELLER = ["Al-Rawabi Botanical Nursery", "مشتل الروابي النباتي"];
  const MERCHANT_CATEGORY = {
    outdoor: ["Outdoor Plant", "نبات خارجي"],
    indoor: ["Indoor Plant", "نبات داخلي"],
    pots: ["Pots & Accessories", "أصص وإكسسوارات"],
    seeds: ["Seeds & Fertilizers", "بذور وأسمدة"],
  };
  const splitTraits = (v) => String(v || "").split("·").map((t) => t.trim()).filter(Boolean);

  function merchantData(mp, stock) {
    const traits = splitTraits(mp.traits);
    const traitsAr = splitTraits(mp.traitsAr);
    const botanical = mp.botanical || "";
    const name = mp.name;
    const nameAr = mp.nameAr || mp.name;
    return {
      ar: nameAr,
      tagExtra: SELLER,
      sku: "AGM-" + String(mp.id).replace(/^merch_/i, "").toUpperCase().padStart(3, "0"),
      cat: MERCHANT_CATEGORY[mp.category] || MERCHANT_CATEGORY.indoor,
      rating: 4.9, reviews: 24, sold: mp.sold || 0, old: null, pets: null,
      sum: [
        `${name}${botanical ? ` (${botanical})` : ""}, sold by ${SELLER[0]}.${traits.length ? " " + traits.join(", ") + "." : ""}`,
        `${nameAr}، من ${SELLER[1]}.${traitsAr.length ? " " + traitsAr.join("، ") + "." : ""}`,
      ],
      descHtml() {
        const rows = [];
        if (botanical) rows.push([LABELS.botanical, [botanical, botanical]]);
        if (traits.length) rows.push([LABELS.highlights, [traits.join(" · "), (traitsAr.length ? traitsAr : traits).join(" · ")]]);
        rows.push([LABELS.soldBy, SELLER]);
        rows.push([LABELS.available, [`${stock} in stock`, `${stock} قطعة متوفرة`]]);
        return `<p>${esc(pick(this.sum))}</p>` +
          `<div><h4 class="font-bold text-gray-900 mb-2">${esc(pick(LABELS.details))}</h4>` +
          `<ul class="space-y-1.5 list-disc pl-5 rtl:pl-0 rtl:pr-5">${rows.map((r) =>
            `<li><strong class="text-gray-800">${esc(pick(r[0]))}</strong> ${esc(pick(r[1]))}</li>`).join("")}</ul></div>` +
          `<a href="/Home/Stores" class="inline-block font-semibold text-[#126e33] underline">${esc(pick(LABELS.visit))}</a>`;
      },
    };
  }

  // ── Items from the Pots & Accessories and Seeds & Fertilizers pages ──
  // The card link carries name, price, image, pack and category. There is no hand-written product
  // copy for these, so the page adds short guidance for the category and never invents ratings.
  const ITEM_INFO = {
    ceramic: {
      label: ["Ceramic Pots", "أصص سيراميك"],
      sum: ["A ceramic planter gives your plant a sturdy, finished home.", "أصيص سيراميك يمنح نبتتك بيتاً ثابتاً بمظهر أنيق."],
      tips: [
        ["Ceramic is heavy and stable, which suits tall plants.", "السيراميك ثقيل وثابت، مما يناسب النباتات الطويلة."],
        ["If the pot has no drainage hole, keep the plant in a liner pot inside it.", "إذا لم يكن في الأصيص فتحة تصريف فضع النبتة في أصيص داخلي."],
        ["Wipe with a damp cloth to keep the glaze clean.", "امسحه بقطعة قماش رطبة ليبقى الطلاء نظيفاً."],
      ],
    },
    plastic: {
      label: ["Plastic Pots", "أصص بلاستيك"],
      sum: ["A light, durable planter that is easy to move and easy to clean.", "أصيص خفيف ومتين يسهل نقله وتنظيفه."],
      tips: [
        ["Light enough to move when you change the room layout or the season.", "خفيف بما يكفي لنقله عند تغيير ترتيب الغرفة أو الفصل."],
        ["Check the base for drainage holes before planting.", "تحقق من وجود فتحات تصريف في القاعدة قبل الزراعة."],
      ],
    },
    stands: {
      label: ["Plant Stands", "حوامل نباتات"],
      sum: ["A stand lifts your plant for more light and a cleaner display.", "حامل يرفع نبتتك لتحصل على ضوء أكثر وعرض أرتب."],
      tips: [
        ["Place it on a level floor so it does not wobble.", "ضعه على أرض مستوية حتى لا يهتز."],
        ["Use a saucer under the pot to protect the stand from water.", "استخدم صحناً تحت الأصيص لحماية الحامل من الماء."],
      ],
    },
    care: {
      label: ["Care Tools", "أدوات العناية"],
      sum: ["Tools that make pruning, watering and repotting easier.", "أدوات تسهّل التقليم والري وإعادة التشتيل."],
      tips: [
        ["Clean blades after use so diseases do not spread between plants.", "نظّف الشفرات بعد الاستخدام حتى لا تنتقل الأمراض بين النباتات."],
        ["Store tools dry to keep them sharp.", "احفظ الأدوات جافة لتبقى حادة."],
      ],
    },
    vegetables: {
      label: ["Vegetable Seeds", "بذور خضار"],
      sum: ["Seeds for a home vegetable patch, pot or balcony.", "بذور لحديقة خضار منزلية أو أصيص أو شرفة."],
      tips: [
        ["Most vegetables grow best with plenty of sun.", "تنمو معظم الخضار بأفضل شكل مع الكثير من الشمس."],
        ["Keep the soil evenly moist until the seedlings appear.", "حافظ على رطوبة متوازنة في التربة حتى تظهر الشتلات."],
        ["Check the packet for sowing depth and spacing.", "راجع العبوة لمعرفة عمق الزراعة والمسافات."],
      ],
    },
    herbs: {
      label: ["Herb Seeds", "بذور أعشاب"],
      sum: ["Seeds for fresh herbs on a sunny windowsill or in the garden.", "بذور لأعشاب طازجة على حافة نافذة مشمسة أو في الحديقة."],
      tips: [
        ["Herbs like a bright spot and well-drained soil.", "تحب الأعشاب مكاناً مضيئاً وتربة جيدة التصريف."],
        ["Harvest often: regular picking keeps the plants bushy.", "احصد باستمرار: القطف المنتظم يحافظ على كثافة النبات."],
      ],
    },
    flowers: {
      label: ["Flower Seeds", "بذور زهور"],
      sum: ["Seeds for colour in beds, borders and pots.", "بذور لإضافة اللون إلى الأحواض والحدود والأصص."],
      tips: [
        ["Sow outdoors after the last frost, or start indoors earlier.", "ازرعها في الخارج بعد آخر صقيع، أو ابدأ في الداخل مبكراً."],
        ["Check the packet for how much sun each flower needs.", "راجع العبوة لمعرفة كمية الشمس التي تحتاجها كل زهرة."],
      ],
    },
    fruits: {
      label: ["Fruit Seeds", "بذور فاكهة"],
      sum: ["Seeds for growing your own fruit with a bit of patience.", "بذور لزراعة فاكهتك بنفسك مع قليل من الصبر."],
      tips: [
        ["Most fruit plants need full sun and warmth.", "تحتاج معظم نباتات الفاكهة إلى شمس كاملة ودفء."],
        ["Start early in the season and give them room to grow.", "ابدأ مبكراً في الموسم وامنحها مساحة لتنمو."],
      ],
    },
    fertilizers: {
      label: ["Fertilizers", "الأسمدة"],
      sum: ["Plant food for steady growth during the growing season.", "غذاء للنباتات لنمو ثابت خلال موسم النمو."],
      tips: [
        ["Follow the dose on the label: more is not better.", "اتبع الجرعة المكتوبة على العبوة: الزيادة ليست أفضل."],
        ["Feed in spring and summer, and less in winter.", "سمّد في الربيع والصيف، وأقل في الشتاء."],
      ],
    },
    protection: {
      label: ["Plant Protection", "حماية النباتات"],
      sum: ["Help against common plant pests and diseases.", "مساعدة ضد آفات وأمراض النباتات الشائعة."],
      tips: [
        ["Read the label for the pests it treats and how to apply it.", "اقرأ العبوة لمعرفة الآفات التي يعالجها وطريقة الاستخدام."],
        ["Test on one leaf first and wait a day before treating the whole plant.", "جرّبه على ورقة واحدة وانتظر يوماً قبل معالجة النبتة كلها."],
      ],
    },
  };
  const QUALITY = {
    organic: ["Organic", "عضوي"],
    heirloom: ["Heirloom", "متوارث"],
    beginner: ["Beginner friendly", "مناسب للمبتدئين"],
  };
  const ITEM_PAGE = {
    pots: { name: ["Pots & Accessories", "أصص وإكسسوارات"], href: "/Shop/Pots", back: "backPots" },
    seeds: { name: ["Seeds & Fertilizers", "بذور وأسمدة"], href: "/Shop/Seeds", back: "backSeeds" },
  };

  // ── Guides: growing conditions and safe use (product-guides.js) ──
  const guides = () => window.AgrismartProductGuides || null;
  const callout = (cls, html) => `<div class="rounded-xl border p-4 ${cls}">${html}</div>`;
  const list = (items) => `<ul class="space-y-1.5 list-disc pl-5 rtl:pl-0 rtl:pr-5">${items}</ul>`;
  const heading = (key) => `<h4 class="font-bold text-gray-900 mb-2">${esc(pick(LABELS[key]))}</h4>`;

  function glanceChip(label, value, warn) {
    const tone = warn ? "border-amber-200 bg-amber-50 basis-full" : "border-emerald-100 bg-emerald-50";
    return `<div class="rounded-xl border ${tone} px-3 py-2">` +
      `<div class="text-[10px] uppercase tracking-wide text-gray-600 font-semibold">${esc(pick(label))}</div>` +
      `<div class="text-xs font-bold text-gray-800">${esc(value)}</div></div>`;
  }

  function renderGlance(chips) {
    const el = document.getElementById("pd-glance");
    if (!el) return;
    el.innerHTML = chips.map((c) => glanceChip(c[0], c[1], c[2])).join("");
    el.classList.toggle("hidden", chips.length === 0);
  }

  function plantGlance(name) {
    const g = guides() && guides().plant(name);
    if (!g) return [];
    return [
      [LABELS.glanceLight, pick(g.light)],
      [LABELS.glanceWater, pick(g.water)],
      [LABELS.glanceTemp, `\u2066${g.temp}°C\u2069`],
      [LABELS.glanceLevel, pick(g.level)],
    ];
  }

  const seedDepth = (v) => (v === "surface" ? pick(LABELS.surface) : `${v} ${isAr() ? "سم" : "cm"}`);
  const seedSpace = (v) => (v === "pot" ? pick(LABELS.inPot) : `${v} ${isAr() ? "سم" : "cm"}`);

  function itemGlance(product) {
    const g = guides();
    if (!g) return [];
    const { type, kind } = product.item;
    if (kind === "fertilizers" || kind === "protection") {
      const x = kind === "fertilizers" ? g.fertilizer(product.name) : g.protection(product.name);
      if (!x) return [];
      const chips = [[LABELS.glanceOften, pick(x.often)]];
      if (kind === "protection") chips.push([LABELS.glanceSafety, pick(LABELS.safetyShort), true]);
      return chips;
    }
    if (type !== "seeds") return [];
    const s = g.seed(product.name);
    if (!s) return [];
    return [
      [LABELS.glanceSun, pick(s.sun === "full" ? LABELS.fullSun : LABELS.partSun)],
      [LABELS.glanceDepth, seedDepth(s.depth)],
      [LABELS.glanceGerm, pick(s.germ)],
      [LABELS.glanceTemp, `\u2066${s.temp}°C\u2069`],
    ];
  }

  function guideSection(product) {
    const g = guides();
    if (!g) return "";
    const { type, kind } = product.item;
    if (kind === "fertilizers" || kind === "protection") {
      const isProt = kind === "protection";
      const x = isProt ? g.protection(product.name) : g.fertilizer(product.name);
      if (!x) return "";
      const rules = isProt ? g.protectionSafety : g.fertilizerSafety;
      const firstAid = isProt ? `<p class="mt-3 text-xs font-semibold">${esc(pick(g.firstAid))}</p>` : "";
      return `<div>${heading(isProt ? "howToSafe" : "howTo")}<ol class="space-y-1.5 list-decimal pl-5 rtl:pl-0 rtl:pr-5">${x.how.map((s) => `<li>${esc(pick(s))}</li>`).join("")}</ol></div>` +
        callout("bg-amber-50 border-amber-200 text-amber-900",
          `<h4 class="font-bold mb-2">${esc(pick(isProt ? LABELS.safetyFirst : LABELS.useSafely))}</h4>${list(rules.map((r) => `<li>${esc(pick(r))}</li>`).join(""))}${firstAid}` +
          `<p class="mt-2 text-xs">${esc(pick(LABELS.labelWins))}</p>`);
    }
    if (type !== "seeds") return "";
    const s = g.seed(product.name);
    if (!s) return "";
    const rows = [
      [LABELS.gSun, pick(s.sun === "full" ? LABELS.fullSun : LABELS.partSun)],
      [LABELS.gDepth, seedDepth(s.depth)],
      [LABELS.gGerm, pick(s.germ)],
      [LABELS.gTemp, `\u2066${s.temp}°C\u2069`],
      [LABELS.gSpace, seedSpace(s.space)],
      [LABELS.gHarvest, pick(s.harvest)],
    ];
    return `<div>${heading("growing")}${list(rows.map((r) => `<li><strong class="text-gray-800">${esc(pick(r[0]))}</strong> ${esc(r[1])}</li>`).join(""))}</div>` +
      callout("bg-emerald-50 border-emerald-100 text-gray-700", `<strong class="text-gray-900">${esc(pick(LABELS.tip))}</strong> ${esc(pick(s.tip))}`);
  }

  function itemData(product) {
    const item = product.item;
    const info = ITEM_INFO[item.kind] || null;
    const label = info ? info.label : [item.cat || "Product", item.cat || "منتج"];
    const page = ITEM_PAGE[item.type] || ITEM_PAGE.pots;
    let hash = 0;
    for (const ch of product.id) hash = (hash * 31 + ch.charCodeAt(0)) % 1000;
    const qualities = item.quality.split(/\s+/).filter((q) => QUALITY[q]);
    return {
      ar: product.name,
      sku: `AG${item.type === "pots" ? "P" : "S"}-${String(hash).padStart(3, "0")}`,
      cat: label, rating: null, old: null, pets: null,
      tagExtra: ["Agrismart", "أجري سمارت"],
      glance: () => itemGlance(product),
      sum: [
        item.desc || (info ? info.sum[0] : product.name),
        info ? info.sum[1] : product.name,
      ],
      page,
      descHtml() {
        const rows = [[LABELS.category, label]];
        if (item.pack) rows.push([LABELS.pack, [item.pack, item.pack]]);
        if (qualities.length) {
          rows.push([LABELS.highlights, [qualities.map((q) => QUALITY[q][0]).join(" · "), qualities.map((q) => QUALITY[q][1]).join(" · ")]]);
        }
        const guide = guideSection(product);
        // The product guide already covers usage, so the generic category tips only show without one.
        const tips = info && !guide ? `<div><h4 class="font-bold text-gray-900 mb-2">${esc(pick(LABELS.good))}</h4>` +
          `<ul class="space-y-1.5 list-disc pl-5 rtl:pl-0 rtl:pr-5">${info.tips.map((t) => `<li>${esc(pick(t))}</li>`).join("")}</ul></div>` : "";
        return `<p>${esc(pick(this.sum))}</p>` +
          `<div><h4 class="font-bold text-gray-900 mb-2">${esc(pick(LABELS.details))}</h4>` +
          `<ul class="space-y-1.5 list-disc pl-5 rtl:pl-0 rtl:pr-5">${rows.map((r) =>
            `<li><strong class="text-gray-800">${esc(pick(r[0]))}</strong> ${esc(pick(r[1]))}</li>`).join("")}</ul></div>` +
          guide +
          tips +
          `<a href="${page.href}" class="inline-block font-semibold text-[#126e33] underline">${esc(pick(LABELS[page.back]))}</a>`;
      },
    };
  }

  function readMerchantProducts() {
    try {
      const list = JSON.parse(localStorage.getItem("agrismartMerchantProducts") || "[]");
      return Array.isArray(list) ? list : [];
    } catch (_) {
      return [];
    }
  }

  function renderMerchantRelated(product) {
    const grid = document.getElementById("pd-related");
    if (!grid) return;
    const section = grid.closest("section");
    const items = readMerchantProducts().filter((p) => String(p.id) !== String(product.id)).slice(0, 5);
    if (section) section.classList.toggle("hidden", items.length === 0);
    grid.innerHTML = items.map((p) => {
      const name = isAr() ? (p.nameAr || p.name) : p.name;
      const href = `/Shop/Details?id=${encodeURIComponent(p.id)}&name=${encodeURIComponent(p.name)}`;
      const cat = (MERCHANT_CATEGORY[p.category] || MERCHANT_CATEGORY.indoor);
      return `
        <a href="${href}" class="bg-white rounded-2xl border border-gray-100 p-3 shadow-[0_2px_10px_rgba(0,0,0,0.03)] hover:shadow-md transition-shadow relative flex flex-col justify-between no-underline">
          <div class="relative bg-[#f5f8f5] rounded-xl p-4 flex items-center justify-center h-44">
            <span class="absolute top-2 left-2 bg-gray-600/70 text-white text-[10px] px-2 py-0.5 rounded-full font-medium">${esc(pick(cat))}</span>
            <img alt="${esc(name)}" class="max-h-36 w-auto object-contain" src="${esc(p.image || "")}" />
          </div>
          <div class="pt-3">
            <h3 class="text-xs font-bold text-gray-900">${esc(name)}</h3>
            <div class="flex items-center space-x-1 text-[11px] text-gray-500 mt-1">
              <i class="fa-solid fa-star text-amber-400"></i><span class="font-bold text-gray-700">4.9</span><span>(24)</span>
            </div>
            <div class="mt-2 text-xs font-bold text-gray-900">${money(p.price)}</div>
          </div>
        </a>`;
    }).join("");
    const kicker = document.getElementById("pd-related-kicker");
    if (kicker) kicker.textContent = pick(LABELS.nurseryKicker);
    const heading = document.getElementById("pd-related-title");
    if (heading) heading.innerHTML = pick(LABELS.nurseryTitle);
  }

  function render(product, catalog) {
    const stock0 = product.merchant
      ? Number(product.stock) || 0
      : (window.AgrismartStock && window.AgrismartStock.getStock(product.id, product.name)) || product.stock || 10;
    const d = DATA[product.name] ||
      (product.merchant ? merchantData(product.merchant, stock0) : product.item ? itemData(product) : null);
    if (!d) return false;

    const stock = stock0;
    const chip = document.getElementById("pd-stock");
    if (chip) {
      let cls = "bg-emerald-50 text-emerald-700 border-emerald-300";
      let text = pick(LABELS.inStock);
      if (stock <= 0) { cls = "bg-red-50 text-red-700 border-red-300"; text = pick(LABELS.out); }
      else if (stock <= 5) { cls = "bg-amber-50 text-amber-800 border-amber-300"; text = pick(LABELS.left).replace("{n}", stock); }
      chip.className = `${cls} border text-[11px] font-bold px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0`;
      chip.textContent = text;
    }

    const cat = document.getElementById("pd-category");
    if (cat) cat.textContent = pick(d.cat);
    if (product.merchant) {
      const title = document.getElementById("pd-title");
      if (title) title.textContent = isAr() ? d.ar : product.name;
    }

    // Items without real rating data show no rating at all.
    set("pd-rating", d.rating == null ? "" :
      `<div class="flex text-amber-400 text-sm">${stars(d.rating)}</div>` +
      `<span class="font-bold text-gray-700">${d.rating}</span>` +
      `<span class="text-gray-500 font-normal">(${d.reviews} ${esc(pick(LABELS.review))})</span>`);

    set("pd-summary", esc(pick(d.sum)));
    renderGlance(d.glance ? d.glance() : plantGlance(product.name));

    const care = d.care ? ["light", "water", "temp", "feed"].map((k) =>
      `<li><strong class="text-gray-800">${esc(pick(LABELS[k]))}</strong> ${esc(pick(d.care[k]))}</li>`) : [];
    if (d.pets) care.push(`<li><strong class="text-gray-800">${esc(pick(LABELS.pets))}</strong> ${esc(pick(PETS[d.pets]))}</li>`);

    set("desc", d.descHtml ? d.descHtml() :
      `<p>${esc(pick(d.sum))}</p>` +
      `<div><h4 class="font-bold text-gray-900 mb-2">${esc(pick(LABELS.benefits))}</h4>` +
      `<ul class="space-y-1.5 list-disc pl-5 rtl:pl-0 rtl:pr-5">${d.ben.map((b) =>
        `<li><strong class="text-gray-800">${esc(pick([b[0], b[1]]))}:</strong> ${esc(pick([b[2], b[3]]))}</li>`).join("")}</ul></div>` +
      `<div><h4 class="font-bold text-gray-900 mb-2">${esc(pick(LABELS.care))}</h4>` +
      `<ul class="space-y-1 list-disc pl-5 rtl:pl-0 rtl:pr-5">${care.join("")}</ul></div>` +
      `<div><h4 class="font-bold text-gray-900 mb-2">${esc(pick(LABELS.placement))}</h4>` +
      `<ul class="space-y-1 list-disc pl-5 rtl:pl-0 rtl:pr-5">${d.place.map((x) => `<li>${esc(pick(x))}</li>`).join("")}</ul></div>`);

    set("pd-sku", `<span class="font-bold text-gray-800">${esc(pick(LABELS.sku))}</span> ${esc(d.sku)}`);
    // Items have no Arabic name of their own: use the title language.js already translated.
    const shownName = product.item
      ? ((document.getElementById("pd-title") || {}).textContent || product.name)
      : isAr() ? d.ar : product.name;
    const tags = [pick(d.cat), shownName, d.tagExtra ? pick(d.tagExtra) : isAr() ? "نباتات" : "Plants"];
    set("pd-tags", `<span class="font-bold text-gray-800">${esc(pick(LABELS.tags))}</span> ${tags.map(esc).join(isAr() ? "، " : ", ")}`);

    document.title = isAr()
      ? `أجري سمارت - تفاصيل ${product.item ? ((document.getElementById("pd-title") || {}).textContent || product.name) : d.ar}`
      : `Agrismart - ${product.name} Product Details`;

    const img = document.getElementById("main-product-img");
    if (img) img.alt = isAr() ? d.ar : product.name;

    // Only Peace Lily has extra photo angles; hide the thumbnail strip for the other plants.
    const thumbs = document.getElementById("thumbnail-container");
    if (thumbs) thumbs.classList.toggle("hidden", product.name !== "Peace Lily");

    // The size / material / colour pickers are decorative (they change neither price nor cart).
    const crumb = document.querySelector('[data-purpose="breadcrumbs-banner"] a[href="/Shop"], [data-purpose="breadcrumbs-banner"] a[data-pd-crumb]');
    if (crumb) {
      const target = product.item ? d.page : { name: ["Plants", "النباتات"], href: "/Shop" };
      crumb.setAttribute("data-pd-crumb", "1");
      crumb.href = target.href;
      crumb.textContent = pick(target.name);
    }
    const relatedSection = document.getElementById("pd-related") && document.getElementById("pd-related").closest("section");
    if (product.item) {
      document.querySelectorAll(".option-group, .color-group").forEach((g) => g.parentElement && g.parentElement.classList.add("hidden"));
      if (relatedSection) relatedSection.classList.add("hidden");
    } else if (product.merchant) {
      document.querySelectorAll(".option-group, .color-group").forEach((g) => g.parentElement && g.parentElement.classList.add("hidden"));
      renderMerchantRelated(product);
    } else {
      renderRelated(product, catalog);
    }
    return true;
  }

  window.AgrismartProductContent = { render, has: (name) => Boolean(DATA[name]), readMerchantProducts, oldPrice: (name) => (DATA[name] && DATA[name].old) || null };
})();
