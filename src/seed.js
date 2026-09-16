require("dotenv").config();
const connectDB = require("./config/db");
const Admin = require("./models/Admin");
const CaseStudy = require("./models/CaseStudy");
const Category = require("./models/Category");
const Insight = require("./models/Insight");

function sectionsFromLegacy(item) {
  return [
    { title: "The challenge", body: item.challenge },
    { title: "What BizGate did", body: item.whatWeDid },
    { title: "Outcome / results", body: item.outcome },
  ].filter((section) => section.body);
}

async function ensureCategoriesFromCases() {
  const cases = await CaseStudy.find().select("category categorySlug");
  const map = new Map();

  for (const item of cases) {
    const name = item.category || "General";
    const slug = item.categorySlug || "general";
    if (!map.has(slug)) map.set(slug, name);
  }

  if (!map.size) {
    [
      ["Sales", "sales"],
      ["Marketing", "marketing"],
      ["Digital", "digital"],
    ].forEach(([name, slug]) => map.set(slug, name));
  }

  let created = 0;
  for (const [slug, name] of map.entries()) {
    const exists = await Category.findOne({ slug });
    if (!exists) {
      await Category.create({ name, slug, order: created + 1, isActive: true });
      created += 1;
    }
  }
  if (created) console.log(`Categories created: ${created}`);
  else console.log(`Categories already exist (${await Category.countDocuments()})`);
}

async function seed() {
  await connectDB();

  const email = (process.env.ADMIN_EMAIL || "masri@bizgate.info").toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "Mari$UAE#8573";
  const name = process.env.ADMIN_NAME || "Masri";

  const existing = await Admin.findOne({ email });
  if (existing) {
    console.log(`Admin already exists: ${email}`);
  } else {
    await Admin.create({ name, email, password });
    console.log(`Admin created: ${email}`);
  }

  const count = await CaseStudy.countDocuments();
  if (true) { // Force re-seed to align with PDF
    await CaseStudy.deleteMany({});
    await CaseStudy.insertMany([
      {
        title: "A UAE Tourism Authority — Destination-Wide Reputation and Quality Intelligence",
        title_ar: "جهة سياحية إماراتية — ذكاء السمعة والجودة على مستوى الوجهة",
        slug: "uae-tourism-authority",
        category: "Destination",
        categorySlug: "destination",
        clientName: "A UAE Tourism Authority",
        isAnonymous: true,
        challenge:
          "The authority required a single, comparable view of hotel reputation across its destination. Guest feedback was distributed across multiple platforms, hotel response performance varied, and management needed more consistent intelligence about hospitality quality.",
        challenge_ar:
          "احتاجت الجهة إلى رؤية موحّدة وقابلة للمقارنة لسمعة الفنادق على مستوى الوجهة. وكانت آراء الضيوف موزعة عبر منصات متعددة، كما تفاوت أداء الفنادق في الرد على التقييمات، بينما احتاجت الإدارة إلى معلومات أكثر اتّساقاً حول جودة قطاع الضيافة.",
        whatWeDid:
          "BizGate supported the implementation of destination-wide reputation monitoring and established a consistent benchmarking structure across participating hotels. Our work included: monitoring and comparing hotel reputation performance; analysing guest sentiment and recurring quality themes; preparing executive and stakeholder reports; meeting directly with hotel management teams; conducting on-site training and performance workshops; presenting insights and listening to hotel feedback; supporting improvements in review-response practices.",
        whatWeDid_ar:
          "دعمت بيزجيت تطبيق برنامج لمتابعة السمعة على مستوى الوجهة، ووضعت إطاراً موحّداً لمقارنة أداء الفنادق المشاركة. شملت أعمالنا: متابعة أداء السمعة الرقمية للفنادق ومقارنته؛ تحليل انطباعات الضيوف وموضوعات الجودة المتكررة؛ إعداد التقارير للقيادات والجهات المعنية؛ الاجتماع مباشرة مع إدارات الفنادق؛ تقديم التدريب الميداني وورش عمل الأداء؛ عرض النتائج والاستماع إلى ملاحظات الفنادق؛ دعم تحسين ممارسات الرد على التقييمات.",
        outcome:
          "The authority gained a clearer destination-wide view of hotel reputation and guest sentiment. Hotels received practical feedback and guidance, while management gained more consistent information to support stakeholder engagement and quality improvement.",
        outcome_ar:
          "حصلت الجهة على رؤية أوضح لسمعة الفنادق وانطباعات الضيوف على مستوى الوجهة. كما تلقت الفنادق ملاحظات وتوجيهات عملية، بينما حصلت الإدارة على معلومات أكثر اتّساقاً لدعم التواصل مع الشركاء وتحسين الجودة.",
        sections: [
          {
            title: "The Challenge",
            body: "The authority required a single, comparable view of hotel reputation across its destination. Guest feedback was distributed across multiple platforms, hotel response performance varied, and management needed more consistent intelligence about hospitality quality.",
          },
          {
            title: "Our Approach",
            body: "BizGate supported the implementation of destination-wide reputation monitoring and established a consistent benchmarking structure across participating hotels. Our work included: monitoring and comparing hotel reputation performance; analysing guest sentiment and recurring quality themes; preparing executive and stakeholder reports; meeting directly with hotel management teams; conducting on-site training and performance workshops; presenting insights and listening to hotel feedback; supporting improvements in review-response practices.",
          },
          {
            title: "The Impact",
            body: "The authority gained a clearer destination-wide view of hotel reputation and guest sentiment. Hotels received practical feedback and guidance, while management gained more consistent information to support stakeholder engagement and quality improvement.",
          },
        ],
        sections_ar: [
          {
            title: "التحدي",
            body: "احتاجت الجهة إلى رؤية موحّدة وقابلة للمقارنة لسمعة الفنادق على مستوى الوجهة. وكانت آراء الضيوف موزعة عبر منصات متعددة، كما تفاوت أداء الفنادق في الرد على التقييمات، بينما احتاجت الإدارة إلى معلومات أكثر اتّساقاً حول جودة قطاع الضيافة.",
          },
          {
            title: "منهجية العمل",
            body: "دعمت بيزجيت تطبيق برنامج لمتابعة السمعة على مستوى الوجهة، ووضعت إطاراً موحّداً لمقارنة أداء الفنادق المشاركة. شملت أعمالنا: متابعة أداء السمعة الرقمية للفنادق ومقارنته؛ تحليل انطباعات الضيوف وموضوعات الجودة المتكررة؛ إعداد التقارير للقيادات والجهات المعنية؛ الاجتماع مباشرة مع إدارات الفنادق؛ تقديم التدريب الميداني وورش عمل الأداء؛ عرض النتائج والاستماع إلى ملاحظات الفنادق؛ دعم تحسين ممارسات الرد على التقييمات.",
          },
          {
            title: "الأثر",
            body: "حصلت الجهة على رؤية أوضح لسمعة الفنادق وانطباعات الضيوف على مستوى الوجهة. كما تلقت الفنادق ملاحظات وتوجيهات عملية، بينما حصلت الإدارة على معلومات أكثر اتّساقاً لدعم التواصل مع الشركاء وتحسين الجودة.",
          },
        ],
        coverImage: "/service-advisory.jpg",
        gallery: ["/service-lobby.jpg", "/hero-hotel.jpg"],
        videos: [],
        icons: [],
        order: 1,
        isActive: true,
      },
      {
        title: "A Regional Hotel Group — Group-Wide Guest Experience Performance",
        title_ar: "مجموعة فندقية إقليمية — إدارة أداء تجربة الضيف على مستوى المجموعة",
        slug: "regional-hotel-group",
        category: "Guest Experience",
        categorySlug: "guest-experience",
        clientName: "A Regional Hotel Group",
        isAnonymous: true,
        challenge:
          "A multi-property hotel group had guest feedback distributed across numerous review platforms. Management lacked a consistent way to compare properties, identify recurring service issues and establish group-wide priorities.",
        challenge_ar:
          "كانت آراء ضيوف المجموعة موزعة عبر عدد كبير من منصات التقييم، ولم تتوفر للإدارة وسيلة موحّدة لمقارنة المنشآت، وتحديد مشكلات الخدمة المتكررة، ووضع أولويات مشتركة على مستوى المجموعة.",
        whatWeDid:
          "BizGate consolidated performance information into a unified management view and analysed guest sentiment to identify the themes with the greatest operational impact. Our work included: comparing reputation and guest-experience performance across properties; identifying recurring strengths and service gaps; preparing group and property-level management reports; conducting on-site meetings with management and operational teams; providing property-specific insights and feedback; training teams on review-response strategy; aligning leadership around shared improvement priorities.",
        whatWeDid_ar:
          "جمعت بيزجيت معلومات الأداء ضمن رؤية إدارية موحّدة، وحلّلت انطباعات الضيوف لتحديد الموضوعات ذات التأثير الأكبر في العمليات. شملت أعمالنا: مقارنة أداء السمعة وتجربة الضيف بين المنشآت؛ تحديد نقاط القوة وفجوات الخدمة المتكررة؛ إعداد تقارير للإدارة على مستوى المجموعة وكل منشأة؛ عقد اجتماعات ميدانية مع الإدارات والفِرق التشغيلية؛ تقديم رؤى وملاحظات خاصة بكل منشأة؛ تدريب الفِرق على استراتيجية الرد على التقييمات؛ توحيد رؤية القيادات حول أولويات التحسين المشتركة.",
        outcome:
          "The group moved from fragmented scores to a clearer portfolio-wide view of the guest experience. Management teams gained practical priorities, stronger performance visibility and a more consistent approach to responding to guest feedback.",
        outcome_ar:
          "انتقلت المجموعة من درجات ومعلومات متفرقة إلى رؤية أوضح لتجربة الضيف عبر محفظتها الفندقية. وحصلت الإدارات على أولويات عملية ورؤية أقوى للأداء ومنهجية أكثر اتّساقاً في التعامل مع آراء الضيوف.",
        sections: [
          {
            title: "The Challenge",
            body: "A multi-property hotel group had guest feedback distributed across numerous review platforms. Management lacked a consistent way to compare properties, identify recurring service issues and establish group-wide priorities.",
          },
          {
            title: "Our Approach",
            body: "BizGate consolidated performance information into a unified management view and analysed guest sentiment to identify the themes with the greatest operational impact. Our work included: comparing reputation and guest-experience performance across properties; identifying recurring strengths and service gaps; preparing group and property-level management reports; conducting on-site meetings with management and operational teams; providing property-specific insights and feedback; training teams on review-response strategy; aligning leadership around shared improvement priorities.",
          },
          {
            title: "The Impact",
            body: "The group moved from fragmented scores to a clearer portfolio-wide view of the guest experience. Management teams gained practical priorities, stronger performance visibility and a more consistent approach to responding to guest feedback.",
          },
        ],
        sections_ar: [
          {
            title: "التحدي",
            body: "كانت آراء ضيوف المجموعة موزعة عبر عدد كبير من منصات التقييم، ولم تتوفر للإدارة وسيلة موحّدة لمقارنة المنشآت، وتحديد مشكلات الخدمة المتكررة، ووضع أولويات مشتركة على مستوى المجموعة.",
          },
          {
            title: "منهجية العمل",
            body: "جمعت بيزجيت معلومات الأداء ضمن رؤية إدارية موحّدة، وحلّلت انطباعات الضيوف لتحديد الموضوعات ذات التأثير الأكبر في العمليات. شملت أعمالنا: مقارنة أداء السمعة وتجربة الضيف بين المنشآت؛ تحديد نقاط القوة وفجوات الخدمة المتكررة؛ إعداد تقارير للإدارة على مستوى المجموعة وكل منشأة؛ عقد اجتماعات ميدانية مع الإدارات والفِرق التشغيلية؛ تقديم رؤى وملاحظات خاصة بكل منشأة؛ تدريب الفِرق على استراتيجية الرد على التقييمات؛ توحيد رؤية القيادات حول أولويات التحسين المشتركة.",
          },
          {
            title: "الأثر",
            body: "انتقلت المجموعة من درجات ومعلومات متفرقة إلى رؤية أوضح لتجربة الضيف عبر محفظتها الفندقية. وحصلت الإدارات على أولويات عملية ورؤية أقوى للأداء ومنهجية أكثر اتّساقاً في التعامل مع آراء الضيوف.",
          },
        ],
        coverImage: "/service-marketing.jpg",
        gallery: ["/service-resort.jpg", "/cta-growth.jpg"],
        videos: [],
        icons: [],
        order: 2,
        isActive: true,
      },
      {
        title: "Canary Technologies — Middle East Market Development",
        title_ar: "شركة Canary Technologies — تطوير أسواق الشرق الأوسط",
        slug: "canary-technologies-market-entry",
        category: "Technology",
        categorySlug: "technology",
        clientName: "Canary Technologies",
        isAnonymous: false,
        challenge:
          "Canary Technologies, a US-based hospitality guest-experience technology company, had a strong international product but limited recognition and market access in the Middle East. Regional growth required trusted relationships, relevant positioning, cultural understanding and local client support.",
        challenge_ar:
          "امتلكت شركة Canary Technologies، وهي شركة أمريكية متخصصة في تقنيات تجربة الضيف لقطاع الضيافة، حلاً تقنياً ناجحاً عالمياً، لكنها كانت محدودة الحضور والوصول إلى السوق في الشرق الأوسط. وتطلّب نموها الإقليمي علاقات موثوقة، وتموضعاً مناسباً، وفهماً لثقافة السوق، ودعماً محلياً للعملاء.",
        whatWeDid:
          "Appointed preferred regional partner, BizGate developed and supported Canary's regional route to market. Our work included: assessing market opportunities and regional requirements; adapting the company's positioning to local priorities; introducing the solutions to hotel owners, groups and decision-makers; supporting sales discussions and commercial follow-up; assisting with client onboarding and relationships; providing Arabic-language and cultural market support; sharing regional insights and partner feedback with the technology provider.",
        whatWeDid_ar:
          "بصفتها الشريك الإقليمي المعتمد، طوّرت بيزجيت مسار دخول Canary إلى المنطقة ودعمت تنفيذه. شملت أعمالنا: دراسة فرص السوق ومتطلباته الإقليمية؛ تكييف تموضع الشركة مع أولويات السوق المحلي؛ تعريف مالكي الفنادق والمجموعات وصنّاع القرار بالحلول؛ دعم مناقشات المبيعات والمتابعة التجارية؛ المساعدة في تأهيل العملاء وإدارة العلاقات معهم؛ تقديم الدعم باللغة العربية وفهم ثقافة السوق؛ نقل رؤى السوق وملاحظات الشركاء إلى الشركة التقنية.",
        outcome:
          "Canary strengthened its presence across Saudi Arabia, the UAE, Egypt and Qatar. It gained better access to hospitality decision-makers, more relevant regional positioning and locally supported relationships with clients and partners. BizGate remains Canary's preferred regional partner.",
        outcome_ar:
          "عزّزت Canary حضورها في السعودية والإمارات ومصر وقطر، وحصلت على وصول أفضل إلى صنّاع القرار في قطاع الضيافة، وتموضع أكثر ملاءمة للمنطقة، وعلاقات مع العملاء والشركاء مدعومة محلياً. ولا تزال بيزجيت الشريك الإقليمي المعتمد لشركة Canary.",
        sections: [
          {
            title: "The Challenge",
            body: "Canary Technologies, a US-based hospitality guest-experience technology company, had a strong international product but limited recognition and market access in the Middle East. Regional growth required trusted relationships, relevant positioning, cultural understanding and local client support.",
          },
          {
            title: "Our Approach",
            body: "Appointed preferred regional partner, BizGate developed and supported Canary's regional route to market. Our work included: assessing market opportunities and regional requirements; adapting the company's positioning to local priorities; introducing the solutions to hotel owners, groups and decision-makers; supporting sales discussions and commercial follow-up; assisting with client onboarding and relationships; providing Arabic-language and cultural market support; sharing regional insights and partner feedback with the technology provider.",
          },
          {
            title: "The Impact",
            body: "Canary strengthened its presence across Saudi Arabia, the UAE, Egypt and Qatar. It gained better access to hospitality decision-makers, more relevant regional positioning and locally supported relationships with clients and partners. BizGate remains Canary's preferred regional partner.",
          },
        ],
        sections_ar: [
          {
            title: "التحدي",
            body: "امتلكت شركة Canary Technologies، وهي شركة أمريكية متخصصة في تقنيات تجربة الضيف لقطاع الضيافة، حلاً تقنياً ناجحاً عالمياً، لكنها كانت محدودة الحضور والوصول إلى السوق في الشرق الأوسط. وتطلّب نموها الإقليمي علاقات موثوقة، وتموضعاً مناسباً، وفهماً لثقافة السوق، ودعماً محلياً للعملاء.",
          },
          {
            title: "منهجية العمل",
            body: "بصفتها الشريك الإقليمي المعتمد، طوّرت بيزجيت مسار دخول Canary إلى المنطقة ودعمت تنفيذه. شملت أعمالنا: دراسة فرص السوق ومتطلباته الإقليمية؛ تكييف تموضع الشركة مع أولويات السوق المحلي؛ تعريف مالكي الفنادق والمجموعات وصنّاع القرار بالحلول؛ دعم مناقشات المبيعات والمتابعة التجارية؛ المساعدة في تأهيل العملاء وإدارة العلاقات معهم؛ تقديم الدعم باللغة العربية وفهم ثقافة السوق؛ نقل رؤى السوق وملاحظات الشركاء إلى الشركة التقنية.",
          },
          {
            title: "الأثر",
            body: "عزّزت Canary حضورها في السعودية والإمارات ومصر وقطر، وحصلت على وصول أفضل إلى صنّاع القرار في قطاع الضيافة، وتموضع أكثر ملاءمة للمنطقة، وعلاقات مع العملاء والشركاء مدعومة محلياً. ولا تزال بيزجيت الشريك الإقليمي المعتمد لشركة Canary.",
          },
        ],
        coverImage: "/hero-growth.jpg",
        gallery: ["/cta-hotel.jpg", "/service-digital.jpg"],
        videos: [],
        icons: [],
        order: 3,
        isActive: true,
      },
    ]);
    console.log("Case studies seeded with exact PDF content (EN + AR)");

    // Seed Insights
    await Insight.deleteMany({});
    await Insight.insertMany([
      {
        title: "Why Digital Reputation Is Now an Executive Hospitality Priority",
        title_ar: "لماذا أصبحت السمعة الرقمية أولوية للإدارة العليا في قطاع الضيافة؟",
        slug: "digital-reputation-executive-priority",
        category: "Digital Reputation",
        coverImage: "/service-digital.jpg",
        summary: "Online reputation influences how travellers evaluate hotels and destinations. It also provides leadership teams with valuable evidence about service quality, guest expectations and operational performance.",
        summary_ar: "تؤثر السمعة الرقمية في طريقة تقييم المسافرين للفنادق والوجهات، كما توفر للقيادات معلومات قيّمة حول جودة الخدمة وتوقعات الضيوف والأداء التشغيلي.",
        content: "Online reputation has transitioned from a marketing metric to a core business driver in the hospitality industry. Today, an overwhelming majority of travellers consult online reviews before booking a hotel or visiting a destination. This shift has made digital reputation a key factor in occupancy rates, pricing power, and overall revenue generation.\n\nFor executive leadership teams, guest feedback contains a wealth of operational intelligence. When systematically captured and analysed, review data reveals specific strengths and weaknesses in service delivery, facility maintenance, and guest satisfaction across different properties.\n\nRather than treating reviews as isolated customer service issues, leading hotel groups and destination management organisations now integrate digital reputation metrics into their executive dashboards. By doing so, they can establish clear benchmarks, align staff incentives with guest satisfaction, and make data-driven decisions about capital investments and operational improvements.",
        content_ar: "تحولت السمعة الرقمية من مجرد مقياس تسويقي إلى محرك أعمال أساسي في قطاع الضيافة. واليوم، تستشير الغالبية العظمى من المسافرين التقييمات عبر الإنترنت قبل حجز فندق أو زيارة وجهة ما. وقد جعل هذا التحول السمعة الرقمية عاملاً رئيسياً في تحديد معدلات الإشغال، والقدرة على تحديد الأسعار، وتوليد الإيرادات بشكل عام.\n\nبالنسبة لفرق الإدارة العليا، تحتوي تعليقات الضيوف على ثروة من المعلومات التشغيلية. وعند رصد بيانات التقييمات وتحليلها بشكل منهجي، فإنها تكشف عن نقاط قوة وضعف محددة في تقديم الخدمات، وصيانة المرافق، ورضا الضيوف عبر مختلف المنشآت.\n\nوبدلاً من التعامل مع التقييمات كمسائل خدمة عملاء معزولة، تقوم المجموعات الفندقية الرائدة ومنظمات إدارة الوجهات الآن بدمج مقاييس السمعة الرقمية في لوحات معلوماتها التنفيذية. ومن خلال القيام بذلك، يمكنهم وضع معايير مقارنة واضحة، وتوجيه حوافز الموظفين لتتوافق مع رضا الضيوف، واتخاذ قرارات قائمة على البيانات بشأن الاستثمارات الرأسمالية والتحسينات التشغيلية.",
        order: 1,
        isActive: true,
      },
      {
        title: "Made in the UAE: How a Young Nation Became a Global Hospitality Benchmark",
        title_ar: "صُنع في الإمارات: كيف أصبحت دولة فتية معياراً عالمياً للضيافة؟",
        slug: "made-in-uae-hospitality-benchmark",
        category: "Destination Intelligence",
        coverImage: "/service-advisory.jpg",
        summary: "A look at how long-term vision, investment, quality standards and constant innovation helped establish the UAE as one of the world's leading hospitality destinations.",
        summary_ar: "نظرة على دور الرؤية طويلة المدى والاستثمار ومعايير الجودة والابتكار المستمر في ترسيخ مكانة الإمارات كواحدة من أبرز وجهات الضيافة عالمياً.",
        content: "Over the past few decades, the United Arab Emirates has established itself as a premier global hub for tourism and hospitality. This achievement is not accidental; it is the result of a deliberate, long-term strategic vision combined with massive infrastructure investment and a relentless focus on quality.\n\nFrom the iconic luxury resorts of Dubai to the cultural landmarks of Abu Dhabi, the UAE has set new international standards for guest experience and service delivery. Tourism authorities work closely with hotel operators to implement rigorous quality programs, monitor destination-wide reputation, and ensure consistent service standards.\n\nFurthermore, the UAE's hospitality sector continues to lead in innovation, adopting new digital solutions and smart services to enhance the guest journey. By maintaining a balance between traditional Arabian hospitality and cutting-edge technology, the nation has created a resilient tourism ecosystem that serves as a model for destinations worldwide.",
        content_ar: "على مدى العقود القليلة الماضية، رسخت دولة الإمارات العربية المتحدة مكانتها كمركز عالمي رائد للسياحة والضيافة. هذا الإنجاز ليس وليد الصدفة؛ بل هو ثمرة رؤية استراتيجية مدروسة طويلة المدى اقترنت باستثمارات ضخمة في البنية التحتية وتركيز دؤوب على الجودة.\n\nمن المنتجعات الفاخرة الشهيرة في دبي إلى المعالم الثقافية في أبوظبي، وضعت دولة الإمارات معايير دولية جديدة لتجربة الضيوف وتقديم الخدمات. وتعمل الهيئات السياحية عن كثب مع مشغلي الفنادق لتطبيق برامج جودة صارمة، ومراقبة السمعة على مستوى الوجهة بالكامل، وضمان اتساق مستويات الخدمة.\n\nعلاوة على ذلك، يستمر قطاع الضيافة في الإمارات في قيادة مسيرة الابتكار، متبنياً حلولاً رقمية جديدة وخدمات ذكية لتعزيز رحلة الضيوف. ومن خلال الحفاظ على التوازن بين كرم الضيافة العربية الأصيلة والتكنولوجيا المتطورة، نجحت الدولة في إنشاء منظومة سياحية مرنة تشكل نموذجاً يحتذى به للوجهات السياحية في جميع أنحاء العالم.",
        order: 2,
        isActive: true,
      },
      {
        title: "Why Hospitality AI Still Needs Human Judgment",
        title_ar: "لماذا لا يزال الذكاء الاصطناعي في الضيافة بحاجة إلى الخبرة البشرية؟",
        slug: "hospitality-ai-human-judgment",
        category: "Hospitality Technology & AI",
        coverImage: "/hero-growth.jpg",
        summary: "Artificial intelligence can accelerate analysis and automate routine tasks, but protecting brand voice, understanding cultural context and making sensitive guest-experience decisions remain human responsibilities.",
        summary_ar: "يمكن للذكاء الاصطناعي تسريع التحليل وتنفيذ المهام المتكررة، لكن الحفاظ على هوية العلامة التجارية والقرارات الحساسة المتعلقة بتجربة الضيف تظل مسؤوليات بشرية.",
        content: "Artificial intelligence is transforming how hospitality teams process guest feedback, identify operational trends, and draft communications. By automating large-scale data analysis, AI enables operators to surface issues and respond to guest inquiries faster than ever before. However, the hospitality business remains fundamentally built on human connection.\n\nWhile AI can draft a response to a review, it lacks the emotional intelligence, cultural understanding, and nuanced judgment required to handle complex guest issues. A poorly drafted, robotic response can alienate customers and damage a hotel's brand reputation, particularly in regions like the GCC where hospitality is deeply personal and relationship-driven.\n\nTo build a sustainable reputation, hotels must adopt a collaborative approach: utilizing AI to accelerate data analysis and routine tasks, while keeping experienced human professionals in control of brand voice, cultural adaptation, and final decision-making.",
        content_ar: "تغير تقنيات الذكاء الاصطناعي طريقة تعامل فرق الضيافة مع تعليقات الضيوف، وتحديد الاتجاهات التشغيلية، وصياغة المراسلات. ومن خلال أتمتة تحليل البيانات واسع النطاق، يتيح الذكاء الاصطناعي للمشغلين إبراز القضايا والرد على استفسارات الضيوف بشكل أسرع من أي وقت مضى. ومع ذلك، فإن قطاع الضيافة يقوم في جوهره على التواصل الإنساني.\n\nوفي حين يمكن للذكاء الاصطناعي صياغة رد على تقييم ما، فإنه يفتقر إلى الذكاء العاطفي والفهم الثقافي والحكم الدقيق اللازم للتعامل مع قضايا الضيوف المعقدة. ويمكن أن يؤدي الرد الآلي الضعيف إلى نفور العملاء وتشويه سمعة العلامة التجارية للفندق، لا سيما في مناطق مثل دول مجلس التعاون الخليجي حيث تتسم الضيافة بالطابع الشخصي والعلائقي العميق.\n\nولبناء سمعة مستدامة، يجب على الفنادق اعتماد نهج تعاوني: الاستفادة من الذكاء الاصطناعي لتسريع تحليل البيانات والمهام المتكررة، مع إبقاء المهنيين البشر ذوي الخبرة متحكمين في صوت العلامة التجارية، والتكيف الثقافي، واتخاذ القرار النهائي.",
        order: 3,
        isActive: true,
      },
    ]);
    console.log("Insights seeded successfully.");
  } else {
    console.log(`Case studies already exist (${count})`);

    const legacy = await CaseStudy.find({
      $or: [
        { categorySlug: { $exists: false } },
        { categorySlug: "" },
        { sections: { $exists: false } },
        { sections: { $size: 0 } },
      ],
    });

    for (const item of legacy) {
      if (!item.category || item.category === "General") {
        if (item.slug?.includes("sales")) {
          item.category = "Sales";
          item.categorySlug = "sales";
        } else if (item.slug?.includes("brand") || item.slug?.includes("marketing")) {
          item.category = "Marketing";
          item.categorySlug = "marketing";
        } else if (item.slug?.includes("digital")) {
          item.category = "Digital";
          item.categorySlug = "digital";
        } else {
          item.category = item.category || "General";
          item.categorySlug = item.categorySlug || "general";
        }
      }
      if (!item.categorySlug) item.categorySlug = "general";
      if (!item.sections?.length) {
        item.sections = sectionsFromLegacy(item);
      }
      await item.save();
    }

    if (legacy.length) {
      console.log(`Backfilled category/sections on ${legacy.length} case studies`);
    }
  }

  await ensureCategoriesFromCases();

  console.log("\nLogin credentials:");
  console.log(`Email: ${email}`);
  console.log(`Password: ${password}`);
  process.exit(0);
}

seed().catch((error) => {
  console.error("Seed failed:", error.message);
  process.exit(1);
});
