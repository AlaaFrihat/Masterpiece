(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [
    ...root.querySelectorAll(selector),
  ];
  const catalog = [
    {
      id: "shop_0",
      name: "Fiddle Leaf Fig",
      price: 28.99,
      image:
        "https://lh3.googleusercontent.com/aida-public/AB6AXuA_L4cTO3ar9Qc7G98PzFmzbuGdY6qTgulnq3k7CDjmFsmgD_DaJIe6dNINqe8vDZ-G0qfc0pJdxNny4bkz0E4HaF7lk5yIdZQs9NojIEQ9swpJF6dzpp5ctCQmpO6CkByYxiThWF_1BBnXFAtayAh4RS9y5v5QF3pJkrZ7uZSHmm_nBUUrGUT96GCSh58kqHau4NJZlxoiZrCkQHvh28Kas-_XPbfJLAiglezWvBU",
      traits: "bright light statement upright",
    },
    {
      id: "shop_1",
      name: "Peace Lily",
      price: 24.99,
      image:
        "https://lh3.googleusercontent.com/aida-public/AB6AXuBiCLRIwpBaf_oISx8JvwjGS7rsX8bbq3oGKo8bdAVZ4HECVQtpqfyFy85E1C-HOSUoJYcuZZV5_dIH4TNjDapNax6yUsM5xsUqJRI0u1rIfK9yfveeA1ITl8_-RTq2OxQIvN2EXrkMpm-szPvji1eUfprAZ6mNbb7JJZo0d9u1ncJd3SXEYYOGeLNoS6U5GDcIxtEG59PZ5SdWH8njLIRcWLP0IRgR9SfBQ1Qpr4o",
      traits: "indirect light flowering humidity",
    },
    {
      id: "shop_2",
      name: "Monstera Deliciosa",
      price: 34.99,
      image:
        "https://lh3.googleusercontent.com/aida-public/AB6AXuAPrqRJnPE-vWiyezGmEus-FJNFeh_i3YPmHkJyLgFe_JdatXW4ZVJQqIoXblsfSxx6PlDpQGmVZqQkPtES8nAUHNaMCRaDfxPjucvWW5pvcp8WaMPneTFUH66M9LuaGdsRrInbMS3ZwPOK_weL2S57aiAEy7hhrBkK7d0UM512QQ2xoMSnqoj4H_gaAU0NWzXYv3EVqtw77x6mB4a0U3aCCbvpTwRFp9jaMP4bOwI",
      traits: "indirect light tropical large leaves",
    },
    {
      id: "shop_3",
      name: "Snake Plant",
      price: 19.99,
      image:
        "https://lh3.googleusercontent.com/aida-public/AB6AXuCKXARjf0gVPNC3kU-dNNyitZsSwFE7cRhw9nNsf6oYq4zRl76DCai_5R86v_aQqsNBN3hrYMVt66QFzoAEBuaEWJP-QVXHPTAItuuk-GInXfIcVZL_UwbAi7djHZKLB4_MMmEgzCf-CTGzXrSDGbv8HUbzamORDbTueRoXuZZqOi8GYQcLJN_1vRRVh_d_go-ZBjP4lB0WzV6dLea0LPjqEFiCh5VK_qWiR1cKgkE",
      traits: "easy care low light drought tolerant hardy",
    },
    {
      id: "shop_4",
      name: "ZZ Plant",
      price: 24.0,
      image:
        "https://lh3.googleusercontent.com/aida-public/AB6AXuDQO_VZuU8JeP2Bt1xnA4bChtzC7yJFh8-g_cK0cVQDv3-H7QefXz9cCfwX2gvehi_4N1C5eYlYVvjq9IsQsBWJeV2UsM15Im_LZLtZ1ylYGRD1fUGjS5DWtWRpW8pCHveLVayVWgI5K8K8QlbgEuXGiTQtpEb8sLqfIajY_eaxccJd2bCUTwRUgwhV9zHGdVMmUij5axqj-sVbff2qS-W5PBb_U_nHTES_5wpWHVg",
      traits: "easy care low light drought tolerant hardy",
    },
    {
      id: "shop_5",
      name: "Spider Plant",
      price: 15.0,
      image:
        "https://lh3.googleusercontent.com/aida-public/AB6AXuBdSaXdq9RUMt9Hk-R16fHUq_JLYN8QpvLlAYubwD-1e65fJ8hhKNSHcaSndOGVv_C9flReALihHWmtFi8shg2G8fz7KDZh4NC--e23Bbd3C7Icl85TmTQKmZA5aZ6WCykwXvHdzmmloi_9jfCI9c3B5lxx8bOM8pNHd9F3K1M9dsrCAq5IysVNbV9tXpbAl07R30uGsL7T2_SueDnoSFjvvSVwzYGSTQl2L2qpdJQ",
      traits: "easy care indirect light beginner pet friendly",
    },
    {
      id: "shop_7",
      name: "Lavender",
      price: 15.0,
      image:
        "https://images.unsplash.com/photo-1499002238440-d264edd596ec?auto=format&fit=crop&w=720&q=85",
      traits: "sun outdoor fragrant flowering",
    },
    {
      id: "shop_9",
      name: "Bamboo",
      price: 22.0,
      image:
        "https://images.unsplash.com/photo-1512428813834-c702c7702b78?auto=format&fit=crop&w=720&q=85",
      traits: "indirect light easy care calm",
    },
    {
      id: "pots-ceramic-planter",
      name: "Ceramic Planter",
      price: 24.5,
      image:
        "https://images.unsplash.com/photo-1599067900192-1e0ecf2ce134?auto=format&fit=crop&w=720&q=85",
      traits: "pot ceramic planter indoor drainage",
    },
    {
      id: "pots-green-plastic-planter",
      name: "Green Plastic Planter",
      price: 12.0,
      image:
        "https://images.unsplash.com/photo-1545239705-1564e58b9e4a?auto=format&fit=crop&w=720&q=85",
      traits: "pot planter plastic lightweight green",
    },
    {
      id: "pots-garden-care-kit",
      name: "Garden Care Kit",
      price: 16.0,
      image:
        "https://images.unsplash.com/photo-1783149173467-74e30fc23434?auto=format&fit=crop&w=720&q=85",
      traits: "care tools watering gardening kit",
    },
    {
      id: "seed-cherry-tomato-seeds",
      name: "Cherry Tomato Seeds",
      price: 3.5,
      image: "assets/logo.svg",
      traits: "seed vegetable edible beginner garden",
    },
    {
      id: "seed-sweet-basil-seeds",
      name: "Sweet Basil Seeds",
      price: 2.95,
      image: "assets/logo.svg",
      traits: "seed herb edible kitchen garden",
    },
    {
      id: "seed-sunflower-seeds",
      name: "Sunflower Seeds",
      price: 3.25,
      image: "assets/logo.svg",
      traits: "seed flower outdoor sunny garden",
    },
    {
      id: "seed-coriander-seeds",
      name: "Coriander Seeds",
      price: 2.25,
      image: "assets/logo.svg",
      traits: "seed herb edible kitchen garden",
    },
    {
      id: "fertilizer-organic-plant-food",
      name: "Organic Plant Food Concentrate",
      price: 10.5,
      image: "assets/fertilizers/organic-plant-food.svg",
      traits: "fertilizer organic liquid plant food indoor outdoor",
    },
    {
      id: "fertilizer-balanced-indoor-feed",
      name: "Balanced Indoor Plant Fertilizer",
      price: 8.75,
      image: "assets/fertilizers/indoor-balanced-feed.svg",
      traits: "fertilizer balanced indoor houseplant feed beginner",
    },
    {
      id: "fertilizer-seaweed-extract",
      name: "Seaweed Plant Tonic",
      price: 12.5,
      image: "assets/fertilizers/seaweed-tonic.svg",
      traits: "fertilizer seaweed organic garden tonic",
    },
    {
      id: "fertilizer-cactus-succulent-feed",
      name: "Cactus & Succulent Feed",
      price: 7.5,
      image: "assets/fertilizers/cactus-feed.svg",
      traits: "fertilizer cactus succulent feed low maintenance",
    },
    {
      id: "fertilizer-slow-release-pellets",
      name: "Slow-Release Plant Food Pellets",
      price: 9.25,
      image: "assets/fertilizers/slow-release-pellets.svg",
      traits:
        "fertilizer slow release pellets granules indoor outdoor steady feeding",
    },
    {
      id: "fertilizer-orchid-bloom-feed",
      name: "Orchid Bloom Fertilizer",
      price: 8.5,
      image: "assets/fertilizers/orchid-bloom-feed.svg",
      traits: "fertilizer orchid flowering bloom liquid feed",
    },
    {
      id: "fertilizer-tomato-vegetable-feed",
      name: "Tomato & Vegetable Fertilizer",
      price: 11.75,
      image: "assets/fertilizers/tomato-vegetable-feed.svg",
      traits: "fertilizer tomato vegetable fruiting garden organic",
    },
    {
      id: "fertilizer-root-growth-starter",
      name: "Root Growth Starter",
      price: 9.75,
      image: "assets/fertilizers/root-growth-starter.svg",
      traits: "fertilizer root growth transplant starter powder planting",
    },
    {
      id: "fertilizer-premium-worm-castings",
      name: "Premium Worm Castings",
      price: 13.5,
      image: "assets/fertilizers/worm-castings.svg",
      traits: "fertilizer worm castings organic soil amendment compost garden",
    },
    {
      id: "fertilizer-citrus-plant-feed",
      name: "Citrus Plant Fertilizer",
      price: 10.25,
      image: "assets/fertilizers/citrus-plant-feed.svg",
      traits: "fertilizer citrus lemon fruit tree liquid feed organic",
    },
    {
      id: "protection-neem-oil-spray",
      name: "Neem Oil Spray",
      price: 9.5,
      image: "assets/protection/neem-oil-spray.svg",
      traits: "pest insect aphid mite whitefly mildew neem organic spray",
    },
    {
      id: "protection-insecticidal-soap",
      name: "Insecticidal Soap Spray",
      price: 8.25,
      image: "assets/protection/insecticidal-soap.svg",
      traits: "pest insect aphid mealybug spider mite soap spray beginner",
    },
    {
      id: "protection-copper-fungicide",
      name: "Copper Fungicide Spray",
      price: 11,
      image: "assets/protection/copper-fungicide.svg",
      traits: "disease fungus fungal leaf spot rust blight copper fungicide spray",
    },
    {
      id: "protection-powdery-mildew-treatment",
      name: "Powdery Mildew Treatment",
      price: 10,
      image: "assets/protection/powdery-mildew-treatment.svg",
      traits: "disease fungus powdery mildew white coating spray",
    },
    {
      id: "protection-yellow-sticky-traps",
      name: "Yellow Sticky Traps",
      price: 5.5,
      image: "assets/protection/yellow-sticky-traps.svg",
      traits: "pest insect gnat whitefly flying sticky trap indoor beginner",
    },
    {
      id: "protection-gnat-control-granules",
      name: "Fungus Gnat Control Granules",
      price: 7.75,
      image: "assets/protection/gnat-control-granules.svg",
      traits: "pest insect gnat larvae soil granules organic potted",
    },
    {
      id: "protection-diatomaceous-earth",
      name: "Diatomaceous Earth Powder",
      price: 8,
      image: "assets/protection/diatomaceous-earth.svg",
      traits: "pest insect ant slug snail crawling powder organic barrier",
    },
    {
      id: "protection-tool-disinfectant",
      name: "Pruning Tool Disinfectant",
      price: 6.75,
      image: "assets/protection/tool-disinfectant.svg",
      traits: "disease spread clean tools pruning shears disinfectant spray",
    },
  ];
  const cities = {
    Amman: {
      ar: "عمّان",
      point: "Amman service area",
      pointAr: "نطاق خدمة عمّان",
      note: "Home delivery and prototype partner pickup options are available to explore.",
      noteAr:
        "تتوفر خيارات استكشافية للتوصيل المنزلي والاستلام من نقاط الشركاء التجريبية.",
    },
    Zarqa: {
      ar: "الزرقاء",
      point: "Zarqa service area",
      pointAr: "نطاق خدمة الزرقاء",
      note: "Check online delivery for this area; local pickup partners are still being added.",
      noteAr:
        "تحقق من التوصيل الإلكتروني لهذه المنطقة؛ يجري إعداد نقاط الاستلام المحلية.",
    },
    Irbid: {
      ar: "إربد",
      point: "Irbid service area",
      pointAr: "نطاق خدمة إربد",
      note: "Check online delivery for this area; local pickup partners are still being added.",
      noteAr:
        "تحقق من التوصيل الإلكتروني لهذه المنطقة؛ يجري إعداد نقاط الاستلام المحلية.",
    },
    Salt: {
      ar: "السلط",
      point: "Salt service area",
      pointAr: "نطاق خدمة السلط",
      note: "Check online delivery for this area; local pickup partners are still being added.",
      noteAr:
        "تحقق من التوصيل الإلكتروني لهذه المنطقة؛ يجري إعداد نقاط الاستلام المحلية.",
    },
    Aqaba: {
      ar: "العقبة",
      point: "Aqaba service area",
      pointAr: "نطاق خدمة العقبة",
      note: "Check online delivery for this area; local pickup partners are still being added.",
      noteAr:
        "تحقق من التوصيل الإلكتروني لهذه المنطقة؛ يجري إعداد نقاط الاستلام المحلية.",
    },
    Madaba: {
      ar: "مادبا",
      point: "Madaba service area",
      pointAr: "نطاق خدمة مادبا",
      note: "Check online delivery for this area; local pickup partners are still being added.",
      noteAr:
        "تحقق من التوصيل الإلكتروني لهذه المنطقة؛ يجري إعداد نقاط الاستلام المحلية.",
    },
  };

  const isAr = () => document.documentElement.lang === "ar";
  const text = (en, ar) => (isAr() ? ar : en);
  const safe = (value) =>
    String(value ?? "").replace(
      /[&<>"']/g,
      (char) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[char],
    );
  const money = (value) => "$" + Number(value || 0).toFixed(2);
  // Catalog images such as "assets/x.svg" are relative; make them root-based so they load from any page.
  const imgSrc = (src) =>
    /^(?:[a-z]+:|\/\/|\/|data:)/i.test(String(src || ""))
      ? String(src || "")
      : "/" + String(src || "");

  // Tool tabs: panels are closed by default; clicking an open tab closes it again.
  // Programmatic clicks (e.g. from the report) always open the panel.
  $$(".ai-tab").forEach((tab) =>
    tab.addEventListener("click", (event) => {
      const close = event.isTrusted && tab.classList.contains("is-active");
      $$(".ai-tab").forEach((item) => {
        const active = !close && item === tab;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-selected", String(active));
      });
      $$(".ai-panel").forEach((panel) => {
        const active = !close && panel.id === `panel-${tab.dataset.panel}`;
        panel.classList.toggle("is-active", active);
        panel.hidden = !active;
      });
      if (!close && event.isTrusted)
        $(`#panel-${tab.dataset.panel}`)?.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
        });
    }),
  );

  const categoryOf = (id) =>
    id.startsWith("seed-")
      ? "Seeds"
      : id.startsWith("fertilizer-")
        ? "Fertilizers"
        : id.startsWith("protection-")
          ? "Plant Protection"
          : id.startsWith("pots-")
            ? "Pots & Accessories"
            : "Plant";
  const productUrl = (id) =>
    id.startsWith("protection-")
      ? "/Shop/Seeds?category=protection"
      : id.startsWith("seed-") || id.startsWith("fertilizer-")
        ? "/Shop/Seeds"
        : id.startsWith("pots-")
          ? "/Shop/Pots"
          : "/Shop";
  // Maps what the user describes to catalog items that are genuinely relevant.
  const careRules = [
    { w: 1, re: /yellow|pale leaves|chlorosis|اصفرار|أصفر|اصفر|صفراء|شاحب/, ids: ["fertilizer-balanced-indoor-feed", "pots-ceramic-planter", "pots-garden-care-kit"], en: "Yellowing often comes from low nutrients or poor drainage.", ar: "الاصفرار يرتبط غالبًا بنقص التغذية أو ضعف الصرف." },
    { w: 1, re: /brown|crisp|dry tip|scorch|burn|بني|جاف|محروق|حروق/, ids: ["pots-garden-care-kit", "fertilizer-seaweed-extract"], en: "Helps keep watering steady and supports recovery when leaf edges dry out.", ar: "يساعد على ري منتظم ويدعم التعافي عند جفاف أطراف الأوراق." },
    { w: 1, re: /droop|wilt|limp|sagging|collaps|تدل|ذبول|تذبل|ذابل|متدلي/, ids: ["pots-garden-care-kit", "pots-ceramic-planter"], en: "Useful for checking soil moisture and giving roots good drainage.", ar: "مفيد لمتابعة رطوبة التربة وتوفير صرف جيد للجذور." },
    { w: 1, re: /overwater|soggy|root rot|\brot\b|waterlog|wet soil|عفن|تعفن|غمر|تربة رطبة|رطوبة زائدة|جذور/, ids: ["pots-ceramic-planter", "fertilizer-root-growth-starter"], en: "A pot with drainage and a root starter support plants stressed by wet soil.", ar: "أصيص بصرف جيد ومحفّز جذور يدعمان النبتة المتضررة من رطوبة التربة." },
    { w: 1, re: /slow growth|stunted|not growing|no new|leggy|weak growth|نمو بطيء|توقف النمو|لا ينمو|لا تنمو|ضعف النمو|ضعيفة|ضعيف/, ids: ["fertilizer-slow-release-pellets", "fertilizer-balanced-indoor-feed", "fertilizer-seaweed-extract"], en: "Steady feeding supports slow or weak growth.", ar: "التغذية المنتظمة تدعم النمو البطيء أو الضعيف." },
    { w: 1, re: /repot|transplant|root.?bound|new plant|إعادة زراعة|اعادة زراعة|تشتيل|نقل النبتة|نقلها/, ids: ["fertilizer-root-growth-starter", "pots-ceramic-planter", "fertilizer-premium-worm-castings"], en: "Handy when repotting or moving a plant.", ar: "مفيد عند إعادة زراعة النبتة أو نقلها." },
    { w: 1.2, re: /orchid|bloom|not flowering|flowering|أوركيد|ازهار|إزهار|تزهر|تزهير/, ids: ["fertilizer-orchid-bloom-feed"], en: "Made for orchids and plants that should bloom.", ar: "مخصص للأوركيد والنباتات المزهرة." },
    { w: 1.2, re: /cactus|succulent|صبار|صبّار|عصارية|عصاري/, ids: ["fertilizer-cactus-succulent-feed"], en: "Low-strength feed for cacti and succulents.", ar: "تغذية خفيفة للصبار والنباتات العصارية." },
    { w: 1.2, re: /tomato|vegetable|طماطم|خضار|خضروات/, ids: ["fertilizer-tomato-vegetable-feed"], en: "Feed for fruiting vegetables.", ar: "تغذية للخضروات المثمرة." },
    { w: 1.2, re: /citrus|lemon|orange|ليمون|حمضيات|برتقال/, ids: ["fertilizer-citrus-plant-feed"], en: "Feed made for citrus plants.", ar: "تغذية مخصصة للحمضيات." },
    { w: 1, re: /poor soil|tired soil|depleted soil|compost|تربة ضعيفة|تربة متعبة|كمبوست|سماد عضوي/, ids: ["fertilizer-premium-worm-castings", "fertilizer-organic-plant-food"], en: "Improves tired or poor soil.", ar: "يحسّن التربة الضعيفة أو المتعبة." },
    { w: 1, re: /pest|\bbugs?\b|insect|aphid|\bmites?\b|mealybug|whitefl|thrips|\bscale\b|webbing|sticky leaves|honeydew|infest|حشر|آفة|آفات|افات|منّ|بق دقيقي|قشرية|عنكبوت|ذبابة بيضاء|ذباب أبيض|نسيج عنكبوت/, ids: ["protection-insecticidal-soap", "protection-neem-oil-spray", "protection-yellow-sticky-traps"], en: "Targets common sap-sucking pests such as aphids, mites and mealybugs.", ar: "يستهدف الآفات الماصة الشائعة مثل المنّ والعناكب والبق الدقيقي." },
    { w: 1.1, re: /gnat|fruit fl|flies|ذباب التربة|ذبابة التربة|ذباب صغير|حشرات صغيرة طائرة|ذبان/, ids: ["protection-yellow-sticky-traps", "protection-gnat-control-granules"], en: "Catches adult gnats and treats larvae in the soil.", ar: "يصطاد الحشرات البالغة ويعالج اليرقات في التربة." },
    { w: 1, re: /\bants?\b|slug|snail|crawling|نمل|قواقع|حلزون|حشرات زاحفة/, ids: ["protection-diatomaceous-earth"], en: "A natural barrier against ants, slugs and crawling insects.", ar: "حاجز طبيعي ضد النمل والقواقع والحشرات الزاحفة." },
    { w: 1, re: /fungal|fungus|leaf spot|black spot|spots?\b|blight|\brust\b|black spot|mold|mould|disease|infect|فطر|فطري|فطريات|تبقع|لفحة|صدأ|مرض|عدوى|بقع/, ids: ["protection-copper-fungicide", "protection-neem-oil-spray", "protection-tool-disinfectant"], en: "Helps manage fungal leaf problems and keeps disease from spreading.", ar: "يساعد على معالجة المشاكل الفطرية في الأوراق ومنع انتشار المرض." },
    { w: 1.2, re: /powdery|mildew|white powder|white coating|white film|بياض|مسحوق أبيض|طبقة بيضاء/, ids: ["protection-powdery-mildew-treatment", "protection-neem-oil-spray"], en: "Made for the white powdery coating on leaves.", ar: "مخصص للطبقة البيضاء الشبيهة بالمسحوق على الأوراق." },
    { w: 0.9, re: /fertiliz|\bfeed\b|nutrient|تسميد|سماد|مغذي|مغذيات/, ids: ["fertilizer-balanced-indoor-feed", "fertilizer-organic-plant-food", "fertilizer-slow-release-pellets"], en: "A reliable all-round feed.", ar: "تغذية متوازنة مناسبة لمعظم النباتات." },
    { w: 0.5, re: /care|water|watering|عناية|العناية|الري|سقي|السقي/, ids: ["pots-garden-care-kit", "fertilizer-balanced-indoor-feed"], en: "Good basics for everyday plant care.", ar: "أساسيات مفيدة للعناية اليومية بالنبتة." },
    { w: 0.5, re: /monstera|fiddle|peace lily|snake plant|zz plant|spider plant|bamboo|مونستيرا|زنبق السلام|الثعبان|زاميا|العنكبوت|بامبو|خيزران/, ids: ["fertilizer-balanced-indoor-feed", "pots-ceramic-planter"], en: "A good match for indoor foliage plants like yours.", ar: "مناسب للنباتات الداخلية الورقية مثل نبتتك." },
  ];
  function suggestProducts(userText, replyText, { fallback = true } = {}) {
    const q = String(userText || "").toLowerCase();
    const r = String(replyText || "").toLowerCase();
    const scores = new Map();
    careRules.forEach((rule) => {
      const points = ((rule.re.test(q) ? 2 : 0) + (rule.w >= 1.2 && rule.re.test(r) ? 0.4 : 0)) * rule.w;
      if (!points) return;
      rule.ids.forEach((id, index) => {
        const value = points * (1 - index * 0.15);
        const current = scores.get(id);
        if (!current) scores.set(id, { value, rule, best: value });
        else {
          current.value += value;
          if (value > current.best) {
            current.best = value;
            current.rule = rule;
          }
        }
      });
    });
    const picked = [...scores.entries()]
      .sort((a, b) => b[1].value - a[1].value)
      .slice(0, 3)
      .map(([id, info]) => ({ id, reason: { en: info.rule.en, ar: info.rule.ar } }));
    const general = { en: "Good basics for everyday plant care.", ar: "أساسيات مفيدة للعناية اليومية بالنبتة." };
    if (!picked.length && !fallback) return [];
    if (!picked.length)
      ["pots-garden-care-kit", "fertilizer-balanced-indoor-feed", "fertilizer-organic-plant-food"].forEach((id) => picked.push({ id, reason: general }));
    return picked
      .map(({ id, reason }) => {
        const item = catalog.find((c) => c.id === id);
        return item ? { ...item, reason, category: categoryOf(id), url: productUrl(id) } : null;
      })
      .filter(Boolean);
  }
  let lastDiagnosisData = null;
  function readSaved(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback));
    } catch {
      return fallback;
    }
  }
  function lookupOrders(query) {
    const raw = query.trim().toLowerCase();
    const orders = window.AgrismartAuth
      ? window.AgrismartAuth.readUserData("agrismartOrders", [])
      : readSaved("agrismartOrders", []);
    const last = window.AgrismartAuth
      ? window.AgrismartAuth.readUserData("agrismartLastOrder", null)
      : readSaved("agrismartLastOrder", null);
    const all = Array.isArray(orders) ? [...orders] : [];
    if (last && !all.some((order) => order.id === last.id)) all.unshift(last);
    return all.filter(
      (order) =>
        String(order.id || "")
          .toLowerCase()
          .includes(raw) ||
        String(order.customerEmail || "").toLowerCase() === raw,
    );
  }
  $("#orderSearchForm").addEventListener("submit", (event) => {
    event.preventDefault();
    if (
      window.AgrismartAuth &&
      !window.AgrismartAuth.requireLogin("order lookup")
    )
      return;
    const query = $("#orderQuery").value;
    const results = lookupOrders(query);
    const target = $("#orderResults");
    if (!results.length) {
      target.innerHTML = `<div class="ai-empty-message">${text("No saved order matched. Check the order ID or email used at checkout, or sign in to My Account.", "لم نعثر على طلب محفوظ. تحقق من رقم الطلب أو البريد المستخدم عند الدفع، أو افتح حسابي.")}</div><p><a class="ai-text-link" href="customer/account.html">${text("Open My Account", "افتح حسابي")} →</a></p>`;
      return;
    }
    target.innerHTML = results
      .map((order) => {
        const products = Array.isArray(order.items)
          ? order.items
              .map((item) => `${safe(item.name)} × ${Number(item.qty) || 1}`)
              .join(" · ")
          : text("Order details are not available.", "تفاصيل الطلب غير متاحة.");
        const date = order.createdAt
          ? new Date(order.createdAt).toLocaleDateString(
              isAr() ? "ar-JO" : "en-US",
            )
          : text("Date unavailable", "التاريخ غير متاح");
        const status =
          order.status === "demo-recorded"
            ? text("Order received", "تم استلام الطلب")
            : safe(order.status || text("Processing", "قيد المعالجة"));
        return `<article class="ai-order-card"><div class="ai-order-card__top"><div><strong>${safe(order.id || text("Order", "طلب"))}</strong><small>${date}</small></div><span class="ai-order-status">${status}</span></div><div class="ai-order-items">${products}</div><div class="ai-order-card__top"><small>${text("Order total", "إجمالي الطلب")}</small><strong>${money(order.total)}</strong></div></article>`;
      })
      .join("");
  });

  function productCard(product) {
    return `<article class="ai-catalog-card"><img loading="lazy" src="${safe(imgSrc(product.image))}" alt="${safe(product.name)}"><div class="ai-catalog-card__body"><h4>${safe(product.name)}</h4><p>${safe(product.traits.split(" ").slice(0, 3).join(" · "))}</p><div class="ai-catalog-card__foot"><b>${money(product.price)}</b><button type="button" data-add-product="${safe(product.id)}">${text("Add", "أضف")}</button></div></div></article>`;
  }
  function searchProducts(query) {
    const q = query.trim().toLowerCase();
    const aliases = {
      نبتة: "plant",
      نبات: "plant",
      نباتات: "plant",
      "سهلة العناية": "easy care",
      "قليلة العناية": "easy care",
      "إضاءة منخفضة": "low light",
      "ضوء منخفض": "low light",
      بذور: "seed",
      سماد: "fertilizer",
      أسمدة: "fertilizer",
      تسميد: "fertilizer",
      زهور: "flower",
      أعشاب: "herb",
      خضروات: "vegetable",
      فراولة: "strawberry",
      ريحان: "basil",
      طماطم: "tomato",
      لافندر: "lavender",
      "زنبق السلام": "peace lily",
      مونستيرا: "monstera",
      "نبات العنكبوت": "spider plant",
      "نبات الثعبان": "snake plant",
      "نبات الزاميا": "zz plant",
      "دوار الشمس": "sunflower",
      أصيص: "planter",
      أصص: "planter",
      وعاء: "pot",
      ري: "watering",
      "أدوات العناية": "care tools",
    };
    const searchQuery = Object.entries(aliases).reduce(
      (value, [arabic, english]) => value.replaceAll(arabic, english),
      q,
    );
    const filtered = searchQuery
      ? catalog.filter((product) =>
          `${product.name} ${product.traits}`
            .toLowerCase()
            .includes(searchQuery),
        )
      : catalog.slice(0, 6);
    const target = $("#productResults");
    if (!filtered.length) {
      target.innerHTML = `<div class="ai-empty-message">${text("No close match in the current catalog. Try a plant name, “easy care”, “low light”, or browse by category.", "لا توجد نتيجة قريبة في الكتالوج الحالي. جرّب اسم نبتة أو «سهلة العناية» أو «إضاءة منخفضة»، أو تصفح حسب الفئة.")}</div>`;
      return;
    }
    target.innerHTML = filtered.map(productCard).join("");
    attachAddButtons(target);
  }
  $("#productSearchForm").addEventListener("submit", (event) => {
    event.preventDefault();
    if (
      window.AgrismartAuth &&
      !window.AgrismartAuth.requireLogin("the AI product finder")
    )
      return;
    searchProducts($("#productQuery").value);
  });
  $("#productQuery").addEventListener("input", () => {
    if (window.AgrismartAuth && !window.AgrismartAuth.isLoggedIn()) return;
    searchProducts($("#productQuery").value);
  });

  function showLocation(persist = false) {
    const key = $("#customerCity").value;
    const city = cities[key] || cities.Amman;
    if (persist) localStorage.setItem("agrismartPreferredCity", key);
    $("#storeResults").innerHTML =
      `<article class="ai-store-card"><div class="ai-store-card__top"><div><strong>${safe(isAr() ? city.pointAr : city.point)}</strong><small>${safe(city.ar ? (isAr() ? city.ar : key) : key)} · Jordan</small></div><span class="ai-order-status">${text("Area selected", "تم اختيار المنطقة")}</span></div><p class="ai-order-items">${safe(isAr() ? city.noteAr : city.note)}</p><span class="ai-store-card__tag">${text("Prototype coverage · confirm at checkout", "تغطية تجريبية · أكد التوفر عند الدفع")}</span><p><a class="ai-text-link" href="shop.html">${text("Shop products", "تسوق المنتجات")} →</a></p></article>`;
  }
  $("#locationForm").addEventListener("submit", (event) => {
    event.preventDefault();
    if (
      window.AgrismartAuth &&
      !window.AgrismartAuth.requireLogin("nearby store and delivery options")
    )
      return;
    showLocation(true);
  });
  $("#useLocation").addEventListener("click", () => {
    if (
      window.AgrismartAuth &&
      !window.AgrismartAuth.requireLogin("nearby store and delivery options")
    )
      return;
    const button = $("#useLocation");
    if (!navigator.geolocation) {
      $("#storeResults").innerHTML =
        `<div class="ai-empty-message">${text("Location is not available in this browser. Choose your city instead.", "الموقع الجغرافي غير متاح في هذا المتصفح. اختر مدينتك بدلًا من ذلك.")}</div>`;
      return;
    }
    button.disabled = true;
    button.textContent = text("Finding your area…", "جارٍ تحديد منطقتك…");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const centers = {
          Amman: [31.9539, 35.9106],
          Zarqa: [32.0728, 36.088],
          Irbid: [32.5556, 35.85],
          Salt: [32.0392, 35.7272],
          Aqaba: [29.5321, 35.0063],
          Madaba: [31.7167, 35.7931],
        };
        let nearest = "Amman";
        let min = Infinity;
        Object.entries(centers).forEach(([city, point]) => {
          const distance = Math.hypot(
            latitude - point[0],
            (longitude - point[1]) * Math.cos((latitude * Math.PI) / 180),
          );
          if (distance < min) {
            min = distance;
            nearest = city;
          }
        });
        $("#customerCity").value = nearest;
        button.disabled = false;
        button.textContent = "⌖ " + text("Use my location", "استخدم موقعي");
        showLocation(true);
      },
      () => {
        button.disabled = false;
        button.textContent = "⌖ " + text("Use my location", "استخدم موقعي");
        $("#storeResults").innerHTML =
          `<div class="ai-empty-message">${text("Location permission was not granted. Choose your city from the list.", "لم يتم السماح بمشاركة الموقع. اختر مدينتك من القائمة.")}</div>`;
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    );
  });

  function attachAddButtons(root = document) {
    $$("[data-add-product]", root).forEach((button) => {
      if (button.dataset.bound) return;
      button.dataset.bound = "true";
      button.addEventListener("click", () => {
        if (
          window.AgrismartAuth &&
          !window.AgrismartAuth.requireLogin("the shopping cart")
        )
          return;
        const productId = button.dataset.addProduct;
        const item = catalog.find((c) => c.id === productId);
        const name = item ? item.name : (button.dataset.productName || button.closest(".ai-example-product, .ai-product-mini, .ai-chat-product")?.querySelector("strong, h5, b")?.textContent?.trim() || "Recommended Product");
        const price = item ? Number(item.price) : Number(button.dataset.productPrice || 10.5);
        const image = imgSrc(item ? item.image : (button.dataset.productImage || "assets/fertilizers/organic-plant-food.svg"));
        const category = productId.startsWith("seed-")
          ? "Seeds"
          : productId.startsWith("fertilizer-")
            ? "Fertilizers"
  : productId.startsWith("protection-")
            ? "Plant Protection"
            : productId.startsWith("pots-")
              ? "Pots & Accessories"
              : "Plant";

        if (typeof window.addToCart === "function") {
          const added = window.addToCart(productId, name, price, image, 1, category);
          if (added !== false) {
            button.classList.add("is-added");
            const originalHtml = button.innerHTML;
            button.innerHTML = `<span>✓</span> <span>${text("Added to Cart ✓", "تمت الإضافة للسلة ✓")}</span>`;
            button.disabled = true;
            window.setTimeout(() => {
              button.innerHTML = originalHtml;
              button.classList.remove("is-added");
              button.disabled = false;
            }, 1800);
          }
        } else {
          let cart = window.AgrismartAuth
            ? window.AgrismartAuth.readUserData("agrismartCart", {})
            : readSaved("agrismartCart", {});
          if (!cart[productId])
            cart[productId] = {
              name: name,
              price: price,
              img: image,
              qty: 0,
              category: category,
            };
          cart[productId].qty += 1;
          if (window.AgrismartAuth)
            window.AgrismartAuth.writeUserData("agrismartCart", cart);
          else localStorage.setItem("agrismartCart", JSON.stringify(cart));
          window.dispatchEvent(new Event("agrismart:cartchange"));
          button.classList.add("is-added");
          const originalHtml = button.innerHTML;
          button.innerHTML = `<span>✓</span> <span>${text("Added to Cart ✓", "تمت الإضافة للسلة ✓")}</span>`;
          button.disabled = true;
          window.setTimeout(() => {
            button.innerHTML = originalHtml;
            button.classList.remove("is-added");
            button.disabled = false;
          }, 1800);
        }
      });
    });
  }

  attachAddButtons(document);
  searchProducts("");
  const globalSearch = new URLSearchParams(window.location.search).get(
    "search",
  );
  if (globalSearch) {
    const productsTab = $('[data-panel="products"]');
    productsTab?.click();
    $("#productQuery").value = globalSearch;
    searchProducts(globalSearch);
    $("#productQuery").focus({ preventScroll: true });
  }
  const preferredCity = localStorage.getItem("agrismartPreferredCity");
  if (
    preferredCity &&
    $("#customerCity").querySelector(
      `option[value="${CSS.escape(preferredCity)}"]`,
    )
  )
    $("#customerCity").value = preferredCity;
  showLocation();
  document.addEventListener("agrismart:languagechange", () => {
    if ($("#productResults")) searchProducts($("#productQuery").value);
    if ($("#storeResults")) showLocation();
    if ($("#orderResults") && $("#orderQuery").value)
      $("#orderSearchForm").requestSubmit();
    onWizardLanguageChange();
  });

  // Live, open-ended assistant backed by the Responses API on the local Node server.
  const chatMessages = $("#liveMessages");
  const chatForm = $("#chatForm");
  const chatInput = $("#chatInput");
  const serviceStatus = $("#aiServiceStatus");
  let conversation = [];
  let pendingPhoto = null;
  const chatCard = $("#aiChatCard");
  const syncChatState = () =>
    chatCard?.classList.toggle("is-empty", !chatMessages.children.length);
  new MutationObserver(syncChatState).observe(chatMessages, { childList: true });
  syncChatState();

  // ---- Guided care plan: photo, signs, plant, plan -------------------------
  const wiz = { step: 1, furthest: 1, phase: "idle", pending: null };
  const wizGrid = $("#aiWGrid");
  const wizSteps = $$(".aiW-step");
  const stepItems = $$("#aiSteps li");
  const stepError = $("#aiStepError");
  const resultEl = $("#diagnosisResult");
  const symptomInput = $("#symptomText");
  const plantInput = $("#plantName");
  const photoInput = $("#plantPhoto");
  let photoUrl = "";
  let photoFile = null;
  const SYMPTOM_LABELS = {
    yellow: ["Yellow leaves", "اصفرار الأوراق"],
    droop: ["Drooping", "تدلّي الأوراق"],
    spots: ["Spots or pests", "بقع أو آفات"],
    dry: ["Dry leaf edges", "جفاف أطراف الأوراق"],
    slow: ["Slow growth", "بطء النمو"],
  };
  const THUMB_ICON =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"></path><circle cx="9" cy="9.5" r="1.6"></circle><path d="m4 17 5-5 4 4 2-2 5 5"></path></svg>';

  function showStepError(message) {
    stepError.textContent = message;
    stepError.hidden = false;
  }
  function hideStepError() {
    stepError.hidden = true;
    stepError.textContent = "";
  }

  // Signs: chips add their label to the text box and never remove what was typed.
  const symptomChips = $$("#symptomChoices .ai-chip");
  const allSymptomLabels = Object.values(SYMPTOM_LABELS).flat();
  const typedParts = () =>
    symptomInput.value
      .split(/\s*[,،]\s*/)
      .map((part) => part.trim())
      .filter(Boolean);
  function syncSymptomChips() {
    const parts = typedParts();
    symptomChips.forEach((chip) => {
      const on = SYMPTOM_LABELS[chip.dataset.symptom].some((label) =>
        parts.includes(label),
      );
      chip.classList.toggle("is-selected", on);
      chip.setAttribute("aria-pressed", String(on));
    });
  }
  symptomChips.forEach((chip) => {
    chip.setAttribute("aria-pressed", "false");
    chip.addEventListener("click", () => {
      chip.classList.toggle("is-selected");
      const chosen = symptomChips
        .filter((item) => item.classList.contains("is-selected"))
        .map((item) => SYMPTOM_LABELS[item.dataset.symptom][isAr() ? 1 : 0]);
      const typed = typedParts().filter(
        (part) => !allSymptomLabels.includes(part),
      );
      symptomInput.value = [...typed, ...chosen].join(", ");
      syncSymptomChips();
      hideStepError();
      renderSummary();
    });
  });
  symptomInput.addEventListener("input", () => {
    syncSymptomChips();
    hideStepError();
    renderSummary();
  });

  // Plant: quick picks fill the name field.
  const plantChips = $$("#plantChoices .ai-chip");
  function syncPlantChips() {
    const value = plantInput.value.trim().toLowerCase();
    plantChips.forEach((chip) => {
      const on = Boolean(value) && chip.textContent.trim().toLowerCase() === value;
      chip.classList.toggle("is-selected", on);
      chip.setAttribute("aria-pressed", String(on));
    });
  }
  plantChips.forEach((chip) => {
    chip.setAttribute("aria-pressed", "false");
    chip.addEventListener("click", () => {
      const turnOn = !chip.classList.contains("is-selected");
      plantInput.value = turnOn ? chip.textContent.trim() : "";
      syncPlantChips();
      renderSummary();
    });
  });
  plantInput.addEventListener("input", () => {
    syncPlantChips();
    renderSummary();
  });

  // Photo: browse or drop; checked right away so a bad file is caught early.
  photoInput.addEventListener("change", async (event) => {
    if (
      window.AgrismartAuth &&
      !window.AgrismartAuth.requireLogin("plant diagnosis")
    ) {
      event.target.value = "";
      return;
    }
    const picked = event.target.files?.[0];
    if (!picked) return;
    let file = picked;
    try {
      if (window.rdArt?.shrinkImage) file = await window.rdArt.shrinkImage(picked);
      else if (picked.size > 900 * 1024) throw new Error("big");
    } catch {
      event.target.value = "";
      photoFile = null;
      showStepError(
        text(
          "Please choose a photo (JPG, PNG or WebP).",
          "اختر صورة (JPG أو PNG أو WebP).",
        ),
      );
      return;
    }
    photoFile = file;
    hideStepError();
    if (photoUrl) URL.revokeObjectURL(photoUrl);
    photoUrl = URL.createObjectURL(file);
    $("#photoPreviewImage").src = photoUrl;
    $("#photoFileName").textContent = file.name;
    $("#photoPreview").hidden = false;
    renderSummary();
  });
  $("#removePhoto").addEventListener("click", () => {
    photoFile = null;
    if (photoUrl) URL.revokeObjectURL(photoUrl);
    photoUrl = "";
    photoInput.value = "";
    $("#photoPreview").hidden = true;
    renderSummary();
  });
  const photoDrop = $("#photoDrop");
  ["dragenter", "dragover"].forEach((name) =>
    photoDrop.addEventListener(name, (event) => {
      event.preventDefault();
      photoDrop.classList.add("is-over");
    }),
  );
  ["dragleave", "drop"].forEach((name) =>
    photoDrop.addEventListener(name, (event) => {
      event.preventDefault();
      photoDrop.classList.remove("is-over");
    }),
  );
  photoDrop.addEventListener("drop", (event) => {
    const file = event.dataTransfer?.files?.[0];
    if (!file) return;
    try {
      const transfer = new DataTransfer();
      transfer.items.add(file);
      photoInput.files = transfer.files;
    } catch {
      return;
    }
    photoInput.dispatchEvent(new Event("change", { bubbles: true }));
  });

  // "Your plant so far": follows the answers, then keeps the submitted case.
  function caseInfo() {
    if (wiz.phase === "result" && lastDiagnosisData)
      return {
        plant: lastDiagnosisData.plant,
        signs: lastDiagnosisData.signs,
        photo: lastDiagnosisData.image,
      };
    if ((wiz.phase === "loading" || wiz.phase === "error") && wiz.pending)
      return wiz.pending;
    return {
      plant: plantInput.value.trim(),
      signs: symptomInput.value.trim(),
      photo: photoUrl,
    };
  }
  function renderSummary() {
    const info = caseInfo();
    const done = wiz.phase === "result" && Boolean(lastDiagnosisData);
    $("#sumThumb").innerHTML = info.photo
      ? '<img src="' + safe(info.photo) + '" alt="">'
      : THUMB_ICON;
    $("#sumName").textContent =
      info.plant || text("Plant not named yet", "لم تُحدَّد النبتة بعد");
    $("#sumSigns").textContent =
      info.signs ||
      (info.photo
        ? text("Photo added", "تمت إضافة صورة")
        : text("No signs added yet", "لم تُضف علامات بعد"));
    const sumTitle = $("#sumTitle");
    if (sumTitle) sumTitle.textContent = done ? text("What next?", "شو الخطوة الجاية؟") : text("Your plant so far", "نبتتك لحد الآن");
    $("#sumSkeleton").hidden = wiz.step === 4;
    $("#sumActions").hidden = !done;
    $("#askFollowUp").hidden = !done;
    const meta = $("#sumMeta");
    meta.hidden = !done;
    if (done) {
      const when = new Date(lastDiagnosisData.completedAt || Date.now());
      meta.textContent =
        text("Report ID", "رقم التقرير") +
        ": " +
        (lastDiagnosisData.reportId || "AG-DIAG") +
        " · " +
        text("Completed", "اكتمل") +
        ": " +
        when.toLocaleString(isAr() ? "ar-JO" : "en-US", {
          dateStyle: "medium",
          timeStyle: "short",
        });
    }
  }

  // Steps 1-3 are questions; step 4 is the plan.
  function setStep(n, { focus = true } = {}) {
    wiz.step = n;
    if (n < 4) wiz.furthest = Math.max(wiz.furthest, n);
    wizGrid.dataset.view = n === 4 ? "result" : "steps";
    // All questions share one screen; step 4 is the plan.
    wizSteps.forEach((el) => {
      el.hidden = n === 4;
      el.classList.toggle("is-active", n !== 4);
    });
    const busy = wiz.phase === "loading";
    stepItems.forEach((item, i) => {
      const num = i + 1;
      const button = $("button", item);
      item.dataset.state =
        num === n ? "current" : num < n ? "done" : "todo";
      if (num === n) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
      button.disabled =
        busy ||
        !(num <= wiz.furthest || (num === 4 && wiz.phase === "result"));
    });
    $("#wizSubmit").hidden = n === 4;
    hideStepError();
    renderSummary();
    if (focus) $("#aiStepTitle" + n)?.focus({ preventScroll: true });
  }
  stepItems.forEach((item) =>
    $("button", item).addEventListener("click", () => {
      const target = Number($("button", item).dataset.goto);
      if (target !== wiz.step) setStep(target);
    }),
  );
  $("#diagnosisForm").addEventListener("submit", (event) => {
    event.preventDefault();
    renderDiagnosis();
  });

  // The model answers in three parts; show them as separate rows when it did.
  const PLAN_KINDS = [
    {
      label: ["Most likely causes", "الأسباب الأكثر احتمالًا"],
      re: /^(?:the\s+)?(?:most\s+likely\s+|likely\s+|possible\s+|probable\s+)?causes?\b|^(?:الأسباب|السبب)/i,
    },
    {
      label: ["What to do now", "ما يجب فعله الآن"],
      re: /^(?:what\s+to\s+do|do\s+now|next\s+steps?|care\s+steps?|action\s+steps?|recommended\s+steps?)\b|^(?:ما\s+يجب|ماذا\s+أفعل|خطوات|افعل)/i,
    },
    {
      label: ["Warning signs", "علامات تستدعي الانتباه"],
      re: /^(?:warning\s+signs?|watch\s+(?:for|out)|red\s+flags?|when\s+to\s+(?:call|see|seek|worry))\b|^(?:علامات|تحذير|انتبه)/i,
    },
  ];
  function parseHeading(line) {
    if (!line.trim() || /^\s*[-*•]\s/.test(line)) return null;
    const t = line
      .replace(/^\s*#{1,6}\s*/, "")
      .replace(/\*+/g, "")
      .replace(/\(.*?\)/g, "")
      .replace(/^\s*\d+[.)]\s*/, "")
      .trim();
    const colon = t.search(/[:：]/);
    const head = (colon === -1 ? t : t.slice(0, colon))
      .replace(/[;.\s]+$/, "")
      .trim();
    if (!head || head.length > 45) return null;
    const kind = PLAN_KINDS.find((item) => item.re.test(head));
    return kind ? { kind, rest: colon === -1 ? "" : t.slice(colon + 1).trim() } : null;
  }
  let taskSeq = 0;
  function rowHtml(item) {
    const kindIndex = PLAN_KINDS.indexOf(item.kind);
    const body = item.lines.join("\n");
    const bullets = body
      .split(/\r?\n/)
      .map((line) => /^\s*(?:[-*•]|\d+[.)])\s+(.+)$/.exec(line))
      .filter(Boolean)
      .map((m) => m[1]);
    const inline = (line) =>
      escapeHtml(line)
        .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
        .replace(/`([^`]+)`/g, "<code>$1</code>");
    const heading = text(...item.kind.label);
    if (kindIndex === 1 && bullets.length)
      return (
        '<section class="aiW-row aiW-row--todo card"><div class="row row--between"><h3>' + heading + '</h3><span class="tagx aiW-count" data-total="' + bullets.length + '">' +
        text("0 of " + bullets.length + " done", "0 من " + bullets.length + " تمّت") + "</span></div>" +
        bullets.map((b) => '<label class="todo"><input type="checkbox" data-task="t' + ++taskSeq + '"><span>' + inline(b) + "</span></label>").join("") +
        "</section>"
      );
    if (kindIndex === 2)
      return (
        '<section class="aiW-row aiW-row--warn"><div class="bw bw--bad"><b>' + (window.rdArt ? window.rdArt.icon("alert") : "") + heading + "</b><div class=\"ai-report-copy\">" + renderMessageText(body) + "</div></div></section>"
      );
    return (
      '<section class="aiW-row card"><h3>' + heading + '</h3><div class="ai-report-copy">' + renderMessageText(body) + "</div></section>"
    );
  }
  function planHtml(reply) {
    const intro = [];
    const sections = [];
    let current = null;
    String(reply)
      .split(/\r?\n/)
      .forEach((line) => {
        const heading = parseHeading(line);
        if (heading) {
          current = { kind: heading.kind, lines: heading.rest ? [heading.rest] : [] };
          sections.push(current);
        } else if (current) current.lines.push(line);
        else intro.push(line);
      });
    const usable = sections.filter((item) => item.lines.join("").trim());
    if (new Set(usable.map((item) => item.kind)).size < 2)
      return '<div class="aiW-rows"><section class="aiW-row"><div class="ai-report-copy aiW-plan-copy">' + renderMessageText(reply) + "</div></section></div>";
    const introText = intro.join("\n").trim();
    return (
      (introText
        ? '<div class="ai-report-copy aiW-plan-copy">' + renderMessageText(introText) + "</div>"
        : "") +
      '<div class="aiW-rows">' +
      usable.map(rowHtml).join("") +
      "</div>"
    );
  }
  function renderPlanProduct(product) {
    const image = imgSrc(product.image);
    const why = product.reason
      ? safe(isAr() ? product.reason.ar : product.reason.en)
      : "";
    return (
      '<article class="aiW-product prod"><span class="pic"><img src="' + safe(image) + '" alt="" loading="lazy"></span><div><b>' +
      safe(product.name) + "</b>" + (why ? '<span class="muted small">' + why + "</span>" : "") + '</div><div class="row" style="gap:8px"><span class="price num" dir="ltr">' +
      money(product.price) + '</span><button type="button" class="btn btn--soft btn--sm" data-add-product="' + safe(product.id) +
      '" data-product-name="' + safe(product.name) + '" data-product-price="' + Number(product.price) +
      '" data-product-image="' + safe(image) + '">' + (window.rdArt ? window.rdArt.icon("cart") : "") + "<span>" + text("Add", "أضف") + "</span></button></div></article>"
    );
  }
  function renderDiagnosisResult(data) {
    const products = data.products.length
      ? data.products.map(renderPlanProduct).join("")
      : '<p class="aiW-note">' + text("No specific catalog product was recommended for this assessment.", "لم يُقترح منتج محدد من الكتالوج لهذا التقييم.") + "</p>";
    taskSeq = 0;
    resultEl.innerHTML =
      '<section class="verdict"><div><span class="kicker">' + (window.rdArt ? window.rdArt.icon("check") : "") + text("Your care plan is ready", "خطة العناية جاهزة") + "</span>" +
      '<h2 class="aiW-plan__title" tabindex="-1">' + text("Here is what we found", "هذا ما وجدناه") + "</h2>" +
      "<p>" + text("Based on your photo and what you told us. This is a helpful starting point, not a confirmed diagnosis.", "بناءً على صورتك وما كتبته. هذه نقطة بداية مفيدة وليست تشخيصاً مؤكداً.") + "</p></div>" +
      (window.rdArt ? window.rdArt.leafyArt() : "") + "</section>" +
      planHtml(data.reply) +
      '<section class="card aiW-products-card"><h3 class="aiW-products__title">' + text("Helpful from our nurseries", "مفيد من مشاتلنا") + ' <span class="muted small" style="font-weight:600">' + text("(optional)", "(اختياري)") + "</span></h3>" +
      '<div class="aiW-products">' + products + "</div></section>" +
      '<a class="ai-text-link" href="/Shop">' + text("Browse the full collection", "تصفح جميع المنتجات") + " →</a>" +
      '<p class="aiW-note">' + text("AI guidance is informational, may be incomplete, and is not a confirmed diagnosis. For severe or spreading plant damage, consult a local plant specialist.", "إرشادات الذكاء الاصطناعي معلومات أولية وقد تكون غير مكتملة، ولا تمثل تشخيصًا مؤكدًا. عند تفاقم الضرر أو انتشاره، استشر مختصًا محليًا بالنباتات.") + "</p>";
    attachAddButtons(resultEl);
    renderSummary();
  }
  function onWizardLanguageChange() {
    if (wiz.phase === "result" && lastDiagnosisData)
      renderDiagnosisResult(lastDiagnosisData);
    renderSummary();
  }

  resultEl.addEventListener("change", (event) => {
    if (!event.target.matches("input[data-task]")) return;
    const count = resultEl.querySelector(".aiW-count");
    if (!count) return;
    const done = resultEl.querySelectorAll("input[data-task]:checked").length;
    count.textContent = text(done + " of " + count.dataset.total + " done", done + " من " + count.dataset.total + " تمّت");
  });
  $("#editDiagnosis").addEventListener("click", () => setStep(1));
  $("#exportDiagnosis").addEventListener("click", () => window.print());
  $("#shareDiagnosis").addEventListener("click", async (event) => {
    const data = lastDiagnosisData;
    if (!data) return;
    const label = $("span", event.currentTarget);
    const original = label.textContent;
    try {
      const reportText =
        text("Report ID", "رقم التقرير") + ": " + (data.reportId || "AG-DIAG") + "\n\n" + data.reply;
      const title = text("Agrismart Plant Assessment", "تقييم أجري سمارت للنبات");
      if (navigator.share)
        await navigator.share({ title, text: reportText, url: location.href });
      else {
        await navigator.clipboard.writeText(title + "\n\n" + reportText);
        label.textContent = text("Copied", "تم النسخ");
      }
    } catch (error) {
      if (error.name !== "AbortError")
        label.textContent = text("Could not share", "تعذرت المشاركة");
    }
    window.setTimeout(() => (label.textContent = original), 2000);
  });

  async function renderDiagnosis() {
    if (wiz.phase === "loading") return;
    if (
      window.AgrismartAuth &&
      !window.AgrismartAuth.requireLogin("plant diagnosis")
    )
      return;
    const plant = plantInput.value.trim();
    const symptoms = symptomInput.value.trim();
    const query = (
      (plant ? text("Plant", "النبتة") + ": " + plant + ". " : "") +
      (symptoms ? text("Observed signs", "العلامات التي ألاحظها") + ": " + symptoms : "")
    ).trim();
    const file = photoFile;
    if (!query && !file) {
      setStep(1);
      showStepError(
        text(
          "Please describe a symptom or attach a plant photo first.",
          "يرجى وصف الأعراض أو إرفاق صورة للنبتة أولًا.",
        ),
      );
      symptomInput.focus();
      return;
    }
    if (file && file.size > 900 * 1024) {
      setStep(1);
      showStepError(
        text(
          "Please choose an image smaller than 900 KB.",
          "اختر صورة يقل حجمها عن ٩٠٠ كيلوبايت.",
        ),
      );
      return;
    }
    wiz.pending = { plant, signs: symptoms, photo: photoUrl };
    wiz.phase = "loading";
    setStep(4, { focus: false });
    resultEl.innerHTML =
      '<div class="card loading t-diag" role="status" aria-live="polite">' + (window.rdArt ? window.rdArt.growAnim() : "") +
      '<div><h2 class="step-title">' + text("Preparing your care plan…", "عم نجهّز خطة العناية…") + '</h2><p class="step-sub ai-diag-stage"></p></div>' +
      '<ul class="load-steps">' +
      [text("Looking at your photo and details", "عم نشوف صورتك وتفاصيلك"), text("Checking the likely causes", "عم نفحص الأسباب المحتملة"), text("Writing your care steps", "عم نكتب خطوات العناية")]
        .map((label) => '<li><span class="dot">' + (window.rdArt ? window.rdArt.icon("check") : "") + "</span>" + label + "</li>").join("") +
      '</ul><p class="hint">' +
      text("The AI runs on this computer, so this can take 1–2 minutes. Please keep this page open.", "المساعد يعمل على هذا الجهاز لذلك قد يستغرق التحليل من دقيقة إلى دقيقتين. أبقِ الصفحة مفتوحة.") +
      "</p></div>";
    $("#aiWizard").scrollIntoView({ behavior: "smooth", block: "start" });
    const startedAt = Date.now();
    const stageEl = resultEl.querySelector(".ai-diag-stage");
    const updateStage = () => {
      const secs = Math.floor((Date.now() - startedAt) / 1000);
      const stage =
        secs < 8
          ? text("Reading your description…", "قراءة وصفك للمشكلة…")
          : secs < 25
            ? text("Checking likely causes…", "فحص الأسباب المحتملة…")
            : secs < 60
              ? text("Writing your care steps…", "كتابة خطوات العناية…")
              : text("Almost there — finishing the answer…", "اقتربنا — جارٍ إنهاء الإجابة…");
      if (stageEl) stageEl.textContent = stage + " · " + secs + "s";
      const now = secs < 8 ? 0 : secs < 25 ? 1 : 2;
      resultEl.querySelectorAll(".load-steps li").forEach((li, i) => {
        li.className = i < now ? "is-done" : i === now ? "is-now" : "";
      });
    };
    updateStage();
    const stageTimer = window.setInterval(updateStage, 1000);
    try {
      const image = file
        ? {
            dataUrl: await new Promise((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () => resolve(String(reader.result));
              reader.onerror = () =>
                reject(new Error(text("The photo could not be read.", "تعذرت قراءة الصورة.")));
              reader.readAsDataURL(file);
            }),
          }
        : null;
      const instruction = text(
        "Give a careful initial plant-care assessment. Explain plausible causes and why, state what cannot be confirmed, and provide clear safe next steps and warning signs. Do not invent confidence scores, lab results, disease confirmation, store availability, or product claims. Recommend catalog products only when genuinely useful. Keep it under 220 words in this structure: 1) Most likely causes (max 3, one line each); 2) What to do now (3-4 short steps); 3) Warning signs. Use short bullets, no tables.",
        "قدّم تقييمًا أوليًا حذرًا للعناية بالنبتة. اشرح الأسباب المحتملة وسببها، ووضّح ما لا يمكن تأكيده، وقدّم خطوات آمنة وعلامات تستدعي الانتباه. لا تخترع نسب ثقة أو نتائج مخبرية أو تأكيد مرض أو توفر متجر أو ادعاءات عن منتج. اقترح منتجات الكتالوج عند فائدتها فقط. اجعل الرد أقل من 200 كلمة بهذا الترتيب: 1) الأسباب الأكثر احتمالًا (3 كحد أقصى، سطر لكل سبب)؛ 2) ما يجب فعله الآن (3-4 خطوات قصيرة)؛ 3) علامات تستدعي الانتباه. استخدم نقاطًا قصيرة بدون جداول.",
      );
      const data = await requestAssistantApi(
        [
          {
            role: "user",
            content:
              (query || text("Please assess the attached plant photo.", "يرجى تقييم صورة النبتة المرفقة.")) +
              "\n\n" +
              instruction,
          },
        ],
        image,
      );
      const createdAt = new Date();
      lastDiagnosisData = {
        reply: data.reply,
        products:
          Array.isArray(data.products) && data.products.length
            ? data.products
            : suggestProducts(plant + " " + symptoms, data.reply),
        image: image?.dataUrl || "",
        query: query || text("Photo assessment requested", "طلب تقييم صورة النبتة"),
        plant,
        signs: symptoms,
        completedAt: createdAt.toISOString(),
        reportId: "AG-DIAG-" + createdAt.getTime().toString().slice(-8),
      };
      wiz.phase = "result";
      setStep(4, { focus: false });
      renderDiagnosisResult(lastDiagnosisData);
      document.dispatchEvent(new CustomEvent("agrismart:diagnosis", { detail: { plant } }));
      resultEl.querySelector("h2")?.focus({ preventScroll: true });
    } catch (error) {
      wiz.phase = "error";
      resultEl.innerHTML =
        '<div class="aiW-failed card err-card" role="alert">' + (window.rdArt ? window.rdArt.errArt("offline") : "") + "<h2>" + text("We could not finish your plan", "ما قدرنا نكمّل خطتك") + "</h2><p class=\"muted\">" + safe(error.message) + '</p><div class="btns"><button type="button" class="btn ai-primary" id="wizRetry"><span>' +
        text("Try again", "حاول مجددًا") + '</span></button><button type="button" class="btn btn--ghost ai-secondary" id="wizEditAnswers"><span>' +
        text("Edit my answers", "عدّل إجاباتي") + "</span></button></div></div>";
      $("#wizRetry").addEventListener("click", renderDiagnosis);
      $("#wizEditAnswers").addEventListener("click", () => {
        wiz.phase = "idle";
        setStep(1);
      });
      setStep(4, { focus: false });
    } finally {
      window.clearInterval(stageTimer);
    }
  }
  setStep(1, { focus: false });

  const exampleDialog = $("#diagnosisExampleDialog");
  $("#openDiagnosisExample").addEventListener("click", () => {
    exampleDialog.showModal();
    attachAddButtons(exampleDialog);
  });
  $("#closeDiagnosisExample").addEventListener("click", () =>
    exampleDialog.close(),
  );
  exampleDialog.addEventListener("click", (event) => {
    if (event.target === exampleDialog) exampleDialog.close();
  });
  $("#startDiagnosisFromExample").addEventListener("click", () => {
    exampleDialog.close();
    if (wiz.phase !== "loading") setStep(1);
    $("#aiWizard").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  function setServiceStatus(online, label) {
    serviceStatus.classList.toggle("is-online", online);
    serviceStatus.classList.toggle("is-offline", !online);
    $("span", serviceStatus).textContent = label;
    serviceStatus.title = online ? "" : text("The AI helper runs on this computer. Ask the site team to start it.", "المساعد الذكي يعمل على هذا الجهاز. اطلب من فريق الموقع تشغيله.");
  }

  async function checkService() {
    try {
      const response = await fetch("/api/status", {
        headers: { accept: "application/json" },
      });
      if (!response.ok) throw new Error("Server is unavailable");
      const status = await response.json();
      if (status.configured)
        setServiceStatus(
          true,
          text("Assistant is ready", "المساعد جاهز"),
        );
      else if (status.reachable)
        setServiceStatus(
          false,
          text("The assistant is not set up yet", "المساعد غير مُعدّ بعد"),
        );
      else
        setServiceStatus(
          false,
          text("The assistant is offline", "المساعد غير متصل حالياً"),
        );
    } catch {
      setServiceStatus(
        false,
        text("Can't reach the assistant", "تعذّر الوصول إلى المساعد"),
      );
    }
  }

  function escapeHtml(value) {
    return String(value).replace(
      /[&<>"']/g,
      (char) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[char],
    );
  }
  function renderMessageText(value) {
    const lines = String(value).split(/\r?\n/);
    let html = "";
    let inList = false;
    const inline = (line) =>
      escapeHtml(line)
        .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
        .replace(/`([^`]+)`/g, "<code>$1</code>");
    lines.forEach((line) => {
      const bullet = /^\s*(?:[-*•]|\d+[.)])\s+(.+)$/.exec(line);
      if (bullet) {
        if (!inList) {
          html += "<ul>";
          inList = true;
        }
        html += `<li>${inline(bullet[1])}</li>`;
      } else {
        if (inList) {
          html += "</ul>";
          inList = false;
        }
        if (line.trim()) html += `<p>${inline(line)}</p>`;
      }
    });
    if (inList) html += "</ul>";
    return html;
  }
  function scrollChat() {
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  function addChatMessage(role, value, imageData = "") {
    const article = document.createElement("article");
    article.className = `ai-chat-message ai-chat-message--${role}`;
    const avatar = document.createElement("span");
    avatar.className = "ai-chat-avatar";
    avatar.setAttribute("aria-hidden", "true");
    if (role === "assistant") avatar.innerHTML = (window.rdArt ? window.rdArt.icon("sprout") : "") || "✿";
    const bubble = document.createElement("div");
    bubble.className = "ai-chat-bubble";
    bubble.setAttribute("dir", "auto");
    if (imageData) {
      const image = document.createElement("img");
      image.className = "ai-chat-image";
      image.src = imageData;
      image.alt = text(
        "Plant photo attached to your question",
        "صورة النبتة المرفقة مع سؤالك",
      );
      bubble.append(image);
    }
    bubble.insertAdjacentHTML("beforeend", renderMessageText(value));
    if (role === "assistant") article.append(avatar, bubble);
    else article.append(bubble);
    chatMessages.append(article);
    scrollChat();
    return { article, bubble };
  }

  function attachChatProducts(bubble, products) {
    if (!Array.isArray(products) || !products.length) return;
    const list = document.createElement("div");
    list.className = "ai-chat-products";
    products.forEach((product) => {
      const card = document.createElement("article");
      card.className = "ai-chat-product";
      const link = document.createElement("a");
      link.href = product.url || "/Shop";
      link.setAttribute("aria-label", product.name);
      const image = document.createElement("img");
      image.src = imgSrc(product.image);
      image.alt = "";
      link.append(image);
      const details = document.createElement("span");
      const name = document.createElement("b");
      name.textContent = product.name;
      const price = document.createElement("small");
      price.textContent = money(product.price);
      details.append(name, price);
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = text("Add", "أضف");
      button.addEventListener("click", () => {
        if (
          window.AgrismartAuth &&
          !window.AgrismartAuth.requireLogin("the shopping cart")
        )
          return;
        if (typeof window.addToCart === "function") {
          window.addToCart(
            product.id,
            product.name,
            Number(product.price),
            imgSrc(product.image),
            1,
            product.category,
          );
        } else {
          const cart = readSaved("agrismartCart", {});
          if (!cart[product.id])
            cart[product.id] = {
              name: product.name,
              price: Number(product.price),
              img: product.image,
              qty: 0,
              category: product.category,
            };
          cart[product.id].qty += 1;
          localStorage.setItem("agrismartCart", JSON.stringify(cart));
          window.dispatchEvent(new Event("agrismart:cartchange"));
        }
        button.textContent = text("Added ✓", "أُضيف ✓");
        button.disabled = true;
      });
      card.append(link, details, button);
      list.append(card);
    });
    bubble.append(list);
  }

  function addTypingIndicator() {
    const article = document.createElement("article");
    article.className = "ai-chat-message ai-chat-message--assistant";
    article.id = "aiTypingMessage";
    article.innerHTML =
      '<span class="ai-chat-avatar" aria-hidden="true">' + (window.rdArt ? window.rdArt.icon("sprout") : "✿") + '</span><div class="ai-chat-bubble ai-chat-typing" aria-label="Thinking"><i></i><i></i><i></i></div>';
    chatMessages.append(article);
    scrollChat();
    return article;
  }

  function maybeHandleLocalOrder(prompt) {
    // Only treat the message as an order request when it clearly is one:
    // an order number, or an explicit phrase such as "where is my order".
    const orderId = prompt.match(/AG-\d{8}-[A-Z0-9]+/i)?.[0];
    const englishIntent =
      /\b(my orders?|order (?:status|number|id|history|tracking)|track(?:ing)? (?:my|an?|the) (?:order|package|parcel|delivery|shipment)|where(?:'s| is) my (?:order|package|parcel|delivery)|delivery status)\b/i;
    const arabicIntent =
      /(?<![\u0621-\u064A])(?:طلبي|طلباتي|شحنتي|حالة (?:ال)?طلب|رقم (?:ال)?طلب|تتبع (?:ال)?(?:طلب|شحنة))(?![\u0621-\u064A])/;
    const intent =
      Boolean(orderId) || englishIntent.test(prompt) || arabicIntent.test(prompt);
    if (!intent) return false;
    const email = prompt.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0];
    if (!orderId && !email) {
      addChatMessage(
        "assistant",
        text(
          "I can search order records saved in this browser. Send me the order number (for example, AG-20261010-ABC123), or use the “Find an order” tool below. I won’t send your order details to the AI service.",
          "أستطيع البحث في الطلبات المحفوظة على هذا الجهاز. أرسل رقم الطلب (مثل AG-20261010-ABC123)، أو استخدم أداة «ابحث عن طلب» بالأسفل. لن أرسل تفاصيل طلبك إلى خدمة الذكاء الاصطناعي.",
        ),
      );
      return true;
    }
    const found = lookupOrders(orderId || email);
    if (!found.length) {
      addChatMessage(
        "assistant",
        text(
          "I couldn’t find that in the orders saved on this device. Check the ID/email, or sign in to My Account.",
          "لم أعثر على هذا الطلب ضمن الطلبات المحفوظة على هذا الجهاز. تحقق من الرقم أو البريد، أو سجّل الدخول إلى حسابي.",
        ),
      );
      return true;
    }
    found.slice(0, 3).forEach((order) => {
      const itemLines = Array.isArray(order.items)
        ? order.items
            .map((item) => `${item.name} × ${Number(item.qty) || 1}`)
            .join("\n")
        : "";
      const state =
        order.status === "demo-recorded"
          ? text("Received", "تم استلامه")
          : order.status || text("Processing", "قيد المعالجة");
      addChatMessage(
        "assistant",
        `${text("Order", "الطلب")} ${order.id}\n${text("Status", "الحالة")}: ${state}\n${text("Total", "الإجمالي")}: ${money(order.total)}\n${itemLines}`,
      );
    });
    return true;
  }

  function clearPendingPhoto() {
    pendingPhoto = null;
    $("#chatImageInput").value = "";
    $("#chatAttachment").hidden = true;
    $("#chatAttachmentPreview").removeAttribute("src");
  }

  $("#chatImageInput").addEventListener("change", (event) => {
    if (
      window.AgrismartAuth &&
      !window.AgrismartAuth.requireLogin("AI plant analysis")
    ) {
      event.target.value = "";
      return;
    }
    const file = event.target.files?.[0];
    if (!file) return;
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size > 900_000
    ) {
      addChatMessage(
        "assistant",
        text(
          "Please choose a PNG, JPEG, or WebP image smaller than 900 KB.",
          "اختر صورة PNG أو JPEG أو WebP بحجم أقل من ٩٠٠ كيلوبايت.",
        ),
      );
      event.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      pendingPhoto = { dataUrl: String(reader.result), name: file.name };
      $("#chatAttachmentPreview").src = pendingPhoto.dataUrl;
      $("#chatAttachmentName").textContent = file.name;
      $("#chatAttachment").hidden = false;
    };
    reader.readAsDataURL(file);
  });
  $("#removeChatAttachment").addEventListener("click", clearPendingPhoto);

  async function requestAssistantApi(messages, image = null) {
    if (
      window.AgrismartAuth &&
      !window.AgrismartAuth.requireLogin("Agrismart AI")
    )
      throw new Error(
        text(
          "Sign in to use Agrismart AI.",
          "سجّل الدخول لاستخدام مساعد أجري سمارت.",
        ),
      );
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify({
        messages,
        image: image ? { dataUrl: image.dataUrl } : null,
        language: isAr() ? "ar" : "en",
        city: localStorage.getItem("agrismartPreferredCity") || "",
      }),
    });
    if (response.status === 401) {
      localStorage.removeItem("agrismartSession");
      window.AgrismartAuth?.requireLogin("Agrismart AI");
      throw new Error(
        text(
          "Your session expired. Please sign in again to use Agrismart AI.",
          "انتهت جلستك. سجّل الدخول مرة أخرى لاستخدام مساعد أجري سمارت.",
        ),
      );
    }
    if (response.status === 429)
      throw new Error(
        text(
          "You're sending messages too quickly. Please wait a minute and try again.",
          "ترسل رسائل بسرعة كبيرة. انتظر دقيقة ثم حاول مجددًا.",
        ),
      );
    const data = await response.json().catch(() => ({}));
    if (!response.ok)
      throw new Error(
        data.error ||
          text(
            `The AI service is unavailable right now (error ${response.status}).`,
            `خدمة الذكاء الاصطناعي غير متاحة حاليًا (خطأ ${response.status}).`,
          ),
      );
    return data;
  }

  let chatBusy = false;
  async function sendChatMessage(value) {
    if (chatBusy) return;
    if (
      window.AgrismartAuth &&
      !window.AgrismartAuth.requireLogin("Agrismart AI")
    )
      return;
    const prompt = value.trim();
    if (!prompt && !pendingPhoto) return;
    const image = pendingPhoto;
    const messageText =
      prompt ||
      text(
        "Please look at this plant photo and tell me what you notice.",
        "انظر إلى صورة النبتة وأخبرني بما تلاحظه.",
      );
    addChatMessage("user", messageText, image?.dataUrl || "");
    chatInput.value = "";
    chatInput.style.height = "auto";
    clearPendingPhoto();

    // Order lookups are answered locally and never become part of the AI conversation.
    if (maybeHandleLocalOrder(messageText)) return;

    const userMessage = { role: "user", content: messageText };
    conversation.push(userMessage);
    chatBusy = true;
    const typing = addTypingIndicator();
    $("#chatSendButton").disabled = true;
    try {
      const data = await requestAssistantApi(conversation.slice(-16), image);
      typing.remove();
      conversation.push({ role: "assistant", content: data.reply });
      const rendered = addChatMessage("assistant", data.reply);
      attachChatProducts(
        rendered.bubble,
        Array.isArray(data.products) && data.products.length
          ? data.products
          : suggestProducts(messageText, data.reply, { fallback: false }),
      );
    } catch (error) {
      typing.remove();
      // Drop the unanswered question so it is not resent with the next message.
      const index = conversation.lastIndexOf(userMessage);
      if (index !== -1) conversation.splice(index, 1);
      addChatMessage("assistant", error.message);
    } finally {
      chatBusy = false;
      $("#chatSendButton").disabled = false;
      chatInput.focus();
      checkService();
    }
  }

  chatForm.addEventListener("submit", (event) => {
    event.preventDefault();
    sendChatMessage(chatInput.value);
  });
  chatInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      chatForm.requestSubmit();
    }
  });
  chatInput.addEventListener("input", () => {
    chatInput.style.height = "auto";
    chatInput.style.height = `${Math.min(chatInput.scrollHeight, 125)}px`;
  });
  $$(".ai-chat-suggestions [data-prompt]").forEach((button) =>
    button.addEventListener("click", () =>
      sendChatMessage(button.dataset.prompt),
    ),
  );
  $("#newChatButton").addEventListener("click", () => {
    conversation = [];
    chatMessages.innerHTML = "";
    chatInput.value = "";
    chatInput.style.height = "auto";
    clearPendingPhoto();
    chatInput.focus();
  });
  $("#askFollowUp").addEventListener("click", () => {
    if (location.hash !== "#chat/chat") location.hash = "chat/chat";
    $('[data-panel="chat"]').click();
    const data = lastDiagnosisData;
    if (data && !chatMessages.children.length) {
      conversation = [
        { role: "user", content: data.query },
        { role: "assistant", content: data.reply },
      ];
      addChatMessage(
        "assistant",
        text(
          "I have your care plan" + (data.plant ? " for " + data.plant : "") + ". What would you like to ask about it?",
          "لديّ خطة العناية" + (data.plant ? " الخاصة بـ " + data.plant : "") + ". ماذا تريد أن تسأل عنها؟",
        ),
      );
    }
    window.setTimeout(() => chatInput.focus({ preventScroll: true }), 120);
  });
  document.addEventListener("agrismart:languagechange", checkService);
  checkService();
})();
