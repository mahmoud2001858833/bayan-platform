export type EnglishGradingScale = "grade11_15" | "tawjihi_30";
export type EnglishArtGenre = "essay" | "letter" | "report" | "article";

export interface EnglishRubricCriterion {
  id: string;
  mainCategory: string;
  totalWeight: number;
  essayIndicators: { label: string; points: number }[];
  letterIndicators?: { label: string; points: number }[];
  reportIndicators?: { label: string; points: number }[];
}

export interface EnglishMinistryPenalty {
  id: string;
  rule: string;
  penalty15: string;
  penalty30: string;
  description: string;
}

export interface SpersAxis {
  code: string;
  axisName: string;
  arabicTitle: string;
  explanation: string;
  positiveTemplate: string;
  negativeTemplate: string;
}

export interface GoldenLinkerGroup {
  category: string;
  arabicTitle: string;
  purpose: string;
  connectors: string[];
  readySentences: { en: string; ar: string }[];
}

export interface EnglishStructureStage {
  id: string;
  paragraphTitle: string;
  recommendedLength: string;
  threeComponents: string[];
  flexibleTemplates: string[];
}

export interface EnglishPhraseUpgrade {
  basicPhrase: string;
  advancedC1Upgrade: string;
  arabicMeaning: string;
  grammarFeature: string;
}

export interface EnglishGrammarRule {
  element: string;
  symbol: string;
  ministryRule: string;
  example: string;
}

export interface EnglishMinistryTopic {
  id: number;
  title: string;
  arabicTitle: string;
  category:
    | "Technology & AI"
    | "Education & Career"
    | "Environment & Health"
    | "Society & Culture"
    | "Jordan & Tourism";
  polarity: "positive" | "negative" | "dual";
  suggestedGenre: EnglishArtGenre;
  keyVocabulary: string[];
  goldenHook: string;
}

// 1. جدول معايير تصحيح التعبير الإنجليزي الرسمي (الحادي عشر High Note - 15 علامة)
export const ENGLISH_GRADE_11_RUBRIC_15: EnglishRubricCriterion[] = [
  {
    id: "content",
    mainCategory: "Content & Ideas (الأفكار والمضمون)",
    totalWeight: 6,
    essayIndicators: [
      { label: "مناسبة العنوان ووضوحه في أعلى الصفحة مع الالتزام بـ Capitalization (1)", points: 1 },
      { label: "تغطية جميع محاور السؤال (Developing at least 2 clear main ideas) (2)", points: 2 },
      { label: "دعم الأفكار بالأمثلة والحجج المنطقية (Supporting arguments & examples - PEEL) (2)", points: 2 },
      { label: "إبداء رأي الكاتب وتوصيته بوضوح في الخاتمة (Writer's opinion & recommendation) (1)", points: 1 },
    ],
    letterIndicators: [
      { label: "الالتزام بتحية الافتتاح والختام المناسبة (Dear Sir/Madam... Yours faithfully) (1)", points: 1 },
      { label: "وضوح الغرض الرئيس من الرسالة في الفقرة الأولى (Purpose of writing) (2)", points: 2 },
      { label: "تغطية كافة النقاط المطلوبة في نص السؤال بتفصيل مناسب (2)", points: 2 },
      { label: "جملة ختامية مهذبة مناسبة لمستوى الرسمية (Polite closing line) (1)", points: 1 },
    ],
    reportIndicators: [
      { label: "كتابة العنوان الرئيس والعناوين الفرعية (Introduction, Findings, Recommendations) (2)", points: 2 },
      { label: "عرض النتائج والحقائق بموضوعية ووضوح (Objective presentation of facts) (2)", points: 2 },
      { label: "تقديم توصيات عملية واضحة في نهاية التقرير (Actionable recommendations) (2)", points: 2 },
    ],
  },
  {
    id: "organization",
    mainCategory: "Organization & Cohesion (التنظيم وأدوات الربط)",
    totalWeight: 5,
    essayIndicators: [
      { label: "تقسيم الموضوع إلى 4 فقرات واضحة (Introduction, Body 1, Body 2, Conclusion) مع مسافة بادئة (2)", points: 2 },
      { label: "توظيف أدوات الربط الوزارية المتنوعة (Moreover, However, Consequently, In conclusion) (2)", points: 2 },
      { label: "التسلسل المنطقي للجمل (Topic sentence + Supporting sentences) (1)", points: 1 },
    ],
    letterIndicators: [
      { label: "تنظيم الرسالة في فقرات مترابطة (Opening, Main Body, Closing) (2)", points: 2 },
      { label: "استخدام مستوى اللغة المناسب (Formal register خالٍ من الاختصارات للرسالة الرسمية) (2)", points: 2 },
      { label: "استخدام أدوات الربط والانتقال السلس بين الأفكار (1)", points: 1 },
    ],
    reportIndicators: [
      { label: "تقسيم التقرير تحت عناوين فرعية منظمة أو نقاط مرقمة (2)", points: 2 },
      { label: "استخدام عبارات التقارير الرسمية (The aim of this report is to..., It is recommended that...) (2)", points: 2 },
      { label: "الترابط المنطقي والوضوح (1)", points: 1 },
    ],
  },
  {
    id: "language",
    mainCategory: "Grammar, Vocabulary & Mechanics (القواعد والمفردات والترقيم)",
    totalWeight: 4,
    essayIndicators: [
      { label: "سلامة القواعد والأزمنة وتوافق الفعل مع الفاعل (Subject-Verb Agreement & Tenses) (1.5)", points: 1.5 },
      { label: "ثراء المفردات وتجنب التكرار الركيك (B2/C1 Academic Vocabulary) (1)", points: 1 },
      { label: "سلامة الإملاء (Spelling) وعلامات الترقيم والحروف الكبيرة (Capitalization & Punctuation) (1.5)", points: 1.5 },
    ],
    letterIndicators: [
      { label: "سلامة التراكيب القواعدية والأزمنة (1.5)", points: 1.5 },
      { label: "استخدام مفردات رسمية دقيقة (1)", points: 1 },
      { label: "سلامة الإملاء وعلامات الترقيم والـ Capitalization (1.5)", points: 1.5 },
    ],
    reportIndicators: [
      { label: "توظيف المبني للمجهول والتراكيب الرسمية (Passive Voice & Formal Structures) (1.5)", points: 1.5 },
      { label: "دقة المفردات الأكاديمية (1)", points: 1 },
      { label: "سلامة الإملاء والترقيم والحروف الكبيرة (1.5)", points: 1.5 },
    ],
  },
];

// 2. جدول معايير تصحيح التوجيهي الوزاري (Tawjihi Free Writing - 30 Marks)
export const ENGLISH_TAWJIHI_RUBRIC_30 = {
  essay: [
    {
      code: "C",
      title: "Content & Task Achievement (الأفكار وشمولية المضمون - 10 علامات)",
      weight: 10,
      details: [
        "كتابة العنوان الصحيح بحروف كبيرة (Title Case) في أعلى الوسط (علامتان)",
        "شمولية الأفكار وتغطية الإيجابيات والسلبيات أو المحاور الخمسة (SPERS) (4 علامات)",
        "توظيف أمثلة واقعية وحجج منطقية مقنعة بطريقة PEEL (علامتان)",
        "وضوح جملة الأطروحة (Thesis Statement) في المقدمة والتوصية الختامية (علامتان)",
      ],
    },
    {
      code: "O",
      title: "Organization, Coherence & Cohesion (التنظيم والفقرات وأدوات الربط - 10 علامات)",
      weight: 10,
      details: [
        "تقسيم المقالة إلى 4 فقرات (مقدمة، فقرتا عرض، خاتمة) بحجم 120-180 كلمة مع ترك مسافة بادئة (4 علامات)",
        "توظيف أدوات الربط الأكاديمية المتنوعة (Furthermore, Nevertheless, Consequently, On the other hand) (4 علامات)",
        "احتواء كل فقرة عرض على جملة مفتاحية واضحة (Clear Topic Sentence) (علامتان)",
      ],
    },
    {
      code: "L",
      title: "Lexical Resource & Grammatical Accuracy (القواعد والمفردات والإملاء والترقيم - 10 علامات)",
      weight: 10,
      details: [
        "سلامة القواعد وتنوع التراكيب (Passive Voice, Conditionals, Relative Clauses, Modals) (4 علامات)",
        "استخدام مفردات متقدمة (B2/C1 Collocations) والابتعاد عن الكلمات المكررة مثل good/bad (3 علامات)",
        "الدقة الإملائية (Spelling) والالتزام بالحروف الكبيرة (Capital Letters) وعلامات الترقيم (, . ; ? !) (3 علامات)",
      ],
    },
  ],
};

// العقوبات الوزارية الحاسمة في امتحان اللغة الإنجليزية
export const ENGLISH_MINISTRY_PENALTIES: EnglishMinistryPenalty[] = [
  {
    id: "missing_title_en",
    rule: "نسيان العنوان أو إهمال الأحرف الكبيرة (Capital Letters)",
    penalty15: "حسم علامة (-1)",
    penalty30: "حسم علامتين (-2)",
    description:
      "يجب كتابة العنوان في وسط السطر الأول مع تكبير الحرف الأول من الكلمات الرئيسة (Title Case) مثل: The Impact of Artificial Intelligence on Education.",
  },
  {
    id: "wrong_register_en",
    rule: "خلط الأسلوب الرسمي بغير الرسمي أو تغيير الشكل الفني",
    penalty15: "حسم علامتين (-2)",
    penalty30: "حسم 6 إلى 10 علامات",
    description:
      "استخدام الاختصارات العامية (مثل don't, gonna, wanna, kids) في المقالة الأكاديمية أو التقرير الرسمي، أو كتابة مقالة عندما يُطلب رسالة رسمية (Formal Letter) أو تقرير (Report).",
  },
  {
    id: "one_block_en",
    rule: "رصّ الموضوع ككتلة واحدة دون تقسيم فقرات (No Paragraphing)",
    penalty15: "حسم 3 علامات (-3)",
    penalty30: "حسم 5 علامات (-5)",
    description:
      "كتابة الموضوع الإنجليزي في فقرة واحدة متصلة دون فصل المقدمة والعرض الأول والعرض الثاني والخاتمة يفقد الطالب جزءاً كبيراً من علامة التنظيم (Coherence & Organization).",
  },
  {
    id: "off_topic_en",
    rule: "الخروج التام عن الموضوع أو نسخ نص القطعة (Copying Reading Text)",
    penalty15: "صفر (0 / 15)",
    penalty30: "صفر (0 / 30)",
    description:
      "إذا نسخ الطالب فقرات من أسئلة القطعة الخارجية في ورقة الامتحان أو كتب في موضوع لا يمتّ للسؤال بصلة يحصل على صفر.",
  },
];

// 3. استراتيجية «SPERS + PEEL» لتوليد 10 جمل أكاديمية فورية في العرض (المرادف الإنجليزي لاستراتيجية فراس مجدي)
export const ENGLISH_SPERS_STRATEGY: SpersAxis[] = [
  {
    code: "I - Individual",
    axisName: "Individual & Personal Impact",
    arabicTitle: "١. أثر ودور الفرد (الفرد والوعي الذاتي)",
    explanation: "تحدث عن كيف يؤثر الموضوع على مهارات الفرد وحياته اليومية ومسؤوليته الشخصية.",
    positiveTemplate:
      "On an individual level, embracing {topic} empowers people to develop essential life skills, broaden their horizons, and achieve personal growth.",
    negativeTemplate:
      "On an individual level, the spread of {topic} poses a severe threat to personal well-being, mental health, and daily productivity.",
  },
  {
    code: "F - Family & Education",
    axisName: "Family & Educational Role",
    arabicTitle: "٢. دور الأسرة والمدرسة والتعليم",
    explanation: "تحدث عن دور الوالدين والمدارس والجامعات في التوجيه وغرس الوعي.",
    positiveTemplate:
      "Furthermore, families and educational institutions play a pivotal role in fostering {topic} among young generations through continuous guidance and practical training.",
    negativeTemplate:
      "Moreover, parents and schools bear a great responsibility to protect youth from the dangers of {topic} by raising awareness and promoting positive values.",
  },
  {
    code: "S - Society & Economy",
    axisName: "Societal & Economic Dimension",
    arabicTitle: "٣. الأثر المجتمعي والاقتصادي",
    explanation: "اربط الموضوع بتقدم المجتمع وسوق العمل والاقتصاد الوطني.",
    positiveTemplate:
      "From a societal and economic perspective, investing in {topic} acts as a powerful catalyst for sustainable development, job creation, and national prosperity.",
    negativeTemplate:
      "From a social and economic standpoint, ignoring {topic} leads to serious consequences that undermine social cohesion and drain national resources.",
  },
  {
    code: "G - Government & Laws",
    axisName: "Government Policies & Legislation",
    arabicTitle: "٤. دور الدولة والقوانين والمؤسسات",
    explanation: "اذكر دور الحكومات في سن القوانين الداعمة أو الرادعة وتوفير البنية التحتية.",
    positiveTemplate:
      "In addition, governments and policymakers should support {topic} by providing modern infrastructure, funding innovative initiatives, and rewarding excellence.",
    negativeTemplate:
      "Consequently, authorities must enforce strict laws and regulations to combat {topic} and ensure a safe, stable environment for all citizens.",
  },
  {
    code: "M - Media & Technology",
    axisName: "Media & Digital Platforms",
    arabicTitle: "٥. دور الإعلام ومنصات التواصل الاجتماعي",
    explanation: "اذكر دور الإعلام والتكنولوجيا في نشر الوعي وتوجيه الرأي العام.",
    positiveTemplate:
      "Finally, mass media and social networking platforms can amplify the positive impact of {topic} by inspiring the public and sharing successful role models.",
    negativeTemplate:
      "Last but not least, media outlets and digital platforms must launch nationwide awareness campaigns to highlight the hidden risks of {topic} before it is too late.",
  },
];

// 4. جدول أدوات الربط الذهبية والعبارات الوزارية الجاهزة (Cohesive Devices & Golden Phrases)
export const ENGLISH_GOLDEN_LINKERS: GoldenLinkerGroup[] = [
  {
    category: "Introduction & Thesis Hooks",
    arabicTitle: "عبارات المقدمة وجذب القارئ (Opening Hooks)",
    purpose: "للبدء بمقدمة أكاديمية قوية تضمن علامة المعيار كاملة",
    connectors: [
      "It is widely acknowledged that...",
      "Nowadays, there is no doubt that...",
      "In recent years, ... has become a hotly debated issue.",
      "Undeniably, ... plays a pivotal role in our modern world.",
    ],
    readySentences: [
      {
        en: "It is widely acknowledged that this topic plays a pivotal role in shaping our modern society.",
        ar: "مما لا شك فيه أن هذا الموضوع يؤدي دوراً محورياً في تشكيل مجتمعنا المعاصر.",
      },
      {
        en: "This essay will shed light on the major advantages and challenges of this phenomenon before reaching a balanced conclusion.",
        ar: "ستسلط هذه المقالة الضوء على أبرز الإيجابيات والتحديات لهذه الظاهرة قبل الوصول إلى خاتمة متوازنة.",
      },
    ],
  },
  {
    category: "Adding & Reinforcing Ideas",
    arabicTitle: "أدوات الإضافة وتدعيم الأفكار (Adding Points)",
    purpose: "للانتقال بين الأفكار في فقرتي العرض بدلاً من تكرار كلمة (and / also)",
    connectors: [
      "Furthermore,",
      "Moreover,",
      "In addition to this,",
      "Not only... but also...",
      "What is more,",
      "Equally important,",
    ],
    readySentences: [
      {
        en: "Furthermore, it contributes significantly to enhancing students' critical thinking and problem-solving skills.",
        ar: "علاوةً على ذلك، فإنه يسهم بشكل كبير في تعزيز مهارات التفكير الناقد وحل المشكلات لدى الطلبة.",
      },
      {
        en: "Not only does this approach save valuable time, but it also increases overall efficiency.",
        ar: "لا يقتصر هذا النهج على توفير الوقت الثمين فحسب، بل يزيد أيضاً من الكفاءة العامة.",
      },
    ],
  },
  {
    category: "Contrast & Counter-Arguments",
    arabicTitle: "أدوات المقابلة وعرض الرأي الآخر (Contrasting)",
    purpose: "للانتقال من الإيجابيات إلى السلبيات أو عرض وجهات النظر المتباينة",
    connectors: [
      "On the other hand,",
      "However,",
      "Nevertheless,",
      "Despite these benefits,",
      "In contrast,",
      "Whereas / While",
    ],
    readySentences: [
      {
        en: "On the other hand, critics argue that excessive reliance on this technology may lead to social isolation.",
        ar: "ومن ناحية أخرى، يرى النقاد أن الاعتماد المفرط على هذه التكنولوجيا قد يؤدي إلى العزلة الاجتماعية.",
      },
      {
        en: "Despite its numerous advantages, this trend is not without its drawbacks and challenges.",
        ar: "وعلى الرغم من مزاياه العديدة، فإن هذا التوجه لا يخلو من السلبيات والتحديات.",
      },
    ],
  },
  {
    category: "Cause, Effect & Examples",
    arabicTitle: "أدوات السبب والنتيجة وضرب الأمثلة (Cause, Effect & Examples)",
    purpose: "لتطبيق قاعدة PEEL وتفسير الأسباب والنتائج والأمثلة",
    connectors: [
      "Consequently,",
      "Therefore,",
      "As a result,",
      "Due to the fact that...",
      "For instance,",
      "A clear example of this is...",
    ],
    readySentences: [
      {
        en: "Consequently, concerted efforts must be made by both individuals and institutions to address this issue.",
        ar: "وبناءً على ذلك، يجب بذل جهود متضافرة من قِبل الأفراد والمؤسسات لمعالجة هذه القضية.",
      },
      {
        en: "For instance, recent studies in Jordan have demonstrated the remarkable success of this initiative.",
        ar: "على سبيل المثال، أظهرت الدراسات الحديثة في الأردن النجاح الباهر لهذه المبادرة.",
      },
    ],
  },
  {
    category: "Conclusion & Final Opinion",
    arabicTitle: "أدوات الخاتمة وإبداء الرأي والتوصية (Conclusion)",
    purpose: "لختم المقالة أو التقرير بربطها بمستقبل الوطن والأجيال",
    connectors: [
      "In conclusion,",
      "To sum up,",
      "All things considered,",
      "Taking everything into account,",
      "In my view,",
    ],
    readySentences: [
      {
        en: "In conclusion, taking everything into account, I firmly believe that the benefits far outweigh the drawbacks if used wisely.",
        ar: "وختاماً، مع أخذ كل الأمور بعين الاعتبار، أعتقد جازماً أن الفوائد تفوق السلبيات بكثير إذا استُخدمت بحكمة.",
      },
      {
        en: "Therefore, it is highly recommended that we work hand in hand to build a brighter future for our beloved country, Jordan.",
        ar: "لذلك، يوصى بشدة أن نعمل يداً بيد لبناء مستقبل أكثر إشراقاً لوطننا الحبيب الأردن.",
      },
    ],
  },
];

// 5. جدول الهيكل الرباعي للمقالة الإنجليزية من 4 فقرات (120-180 كلمة / 18 سطراً)
export const ENGLISH_FOUR_PARAGRAPH_STRUCTURE: EnglishStructureStage[] = [
  {
    id: "intro",
    paragraphTitle: "1. Introduction (المقدمة: 3 - 4 أسطر / 30-40 كلمة)",
    recommendedLength: "3 - 4 lines",
    threeComponents: [
      "1. General Hook: جملة تمهيدية جاذبة تعكس أهمية الموضوع في العصر الحديث",
      "2. Paraphrasing the Prompt: إعادة صياغة عنوان السؤال بكلماتك الخاصة",
      "3. Thesis Statement / Rhetorical Question: جملة الأطروحة التي توضح ما ستناقشه المقالة",
    ],
    flexibleTemplates: [
      "It is widely acknowledged that (...) has become one of the most significant topics in our modern world. While some people view it as a major step forward, others raise valid concerns about its consequences. This essay will examine the key aspects of this issue and suggest practical solutions.",
      "Nowadays, (...) plays a pivotal role in shaping the lives of individuals and societies alike. How does this phenomenon affect our daily lives, and what measures can we take to maximize its benefits?",
    ],
  },
  {
    id: "body1",
    paragraphTitle: "2. Body Paragraph 1 (العرض الأول: 5 - 6 أسطر / 45-55 كلمة)",
    recommendedLength: "5 - 6 lines",
    threeComponents: [
      "1. Topic Sentence: جملة مفتاحية تبدأ بـ (On the one hand, / First and foremost,)",
      "2. Explanation & Details: شرح الفكرة الرئيسة أو الإيجابيات/الأسباب",
      "3. Example & Evidence (PEEL): مثال واقعي داعم يبدأ بـ (For instance, / In particular,)",
    ],
    flexibleTemplates: [
      "First and foremost, there are numerous benefits associated with (...). It provides individuals with unprecedented opportunities to develop their skills and improve their quality of life. For instance, when applied effectively in education and the workplace, it boosts productivity and fosters innovation.",
    ],
  },
  {
    id: "body2",
    paragraphTitle: "3. Body Paragraph 2 (العرض الثاني: 5 - 6 أسطر / 45-55 كلمة)",
    recommendedLength: "5 - 6 lines",
    threeComponents: [
      "1. Transition + Topic Sentence: أداة ربط (Furthermore, / On the other hand,)",
      "2. SPERS Perspectives: دور الفرد، الأسرة، المدرسة، الحكومة، والإعلام",
      "3. Result / Impact Clause: جملة نتيجة تبدأ بـ (Consequently, / Therefore,)",
    ],
    flexibleTemplates: [
      "Furthermore, the responsibility of dealing with (...) rests on the shoulders of individuals, families, schools, and the media. By raising awareness and enacting supportive policies, society can overcome any potential challenges. Consequently, concerted efforts will ensure sustainable progress and stability.",
    ],
  },
  {
    id: "conclusion",
    paragraphTitle: "4. Conclusion (الخاتمة: 3 - 4 أسطر / 30-35 كلمة)",
    recommendedLength: "3 - 4 lines",
    threeComponents: [
      "1. Concluding Linker: أداة ختام (In conclusion, / To sum up, / All things considered,)",
      "2. Summary & Personal Opinion: تلخيص مركز للفكرة مع رأي الكاتب (I firmly believe that...)",
      "3. Future Recommendation for Jordan: توصية ختامية مرتبطة بمستقبل المجتمع والوطن",
    ],
    flexibleTemplates: [
      "In conclusion, taking everything into account, I firmly believe that (...) is a cornerstone of modern progress. Therefore, we should all work hand in hand in our beloved country, Jordan, to harness its positive potential for future generations.",
    ],
  },
];

// 6. جدول ترفيع العبارات الإنجليزية البسيطة إلى تراكيب وزارية متقدمة (A2 -> B2/C1 Upgrade)
export const ENGLISH_PHRASE_UPGRADES: EnglishPhraseUpgrade[] = [
  {
    basicPhrase: "This topic is very important in our life.",
    advancedC1Upgrade: "This issue plays a pivotal and indispensable role in our contemporary society.",
    arabicMeaning: "يؤدي هذا الموضوع دوراً محورياً ولا غنى عنه في مجتمعنا المعاصر.",
    grammarFeature: "Advanced Collocation (pivotal role)",
  },
  {
    basicPhrase: "It has many good things and bad things.",
    advancedC1Upgrade: "It is a double-edged sword that entails both remarkable advantages and potential drawbacks.",
    arabicMeaning: "إنه سلاح ذو حدين ينطوي على مزايا باهرة وسلبيات محتملة.",
    grammarFeature: "Idiom (double-edged sword) + C1 Lexis",
  },
  {
    basicPhrase: "People and the government must work together to solve this problem.",
    advancedC1Upgrade: "Concerted efforts must be made by both citizens and authorities to tackle this pressing issue.",
    arabicMeaning: "يجب بذل جهود متضافرة من قبل المواطنين والسلطات لمعالجة هذه القضية الملحة.",
    grammarFeature: "Passive Voice + Academic Collocation",
  },
  {
    basicPhrase: "Many people think that technology is good for students.",
    advancedC1Upgrade: "It is widely believed that technological integration significantly enhances students' academic achievement.",
    arabicMeaning: "يُعتقد على نطاق واسع أن دمج التكنولوجيا يعزز التحصيل الأكاديمي للطلبة بشكل ملحوظ.",
    grammarFeature: "Impersonal Passive (It is widely believed)",
  },
  {
    basicPhrase: "If we do not stop this, there will be big problems.",
    advancedC1Upgrade: "Unless immediate measures are taken, this phenomenon will lead to severe consequences.",
    arabicMeaning: "ما لم تُتخذ إجراءات فورية، فإن هذه الظاهرة ستؤدي إلى عواقب وخيمة.",
    grammarFeature: "First Conditional with (Unless) + Passive",
  },
  {
    basicPhrase: "In the end, I think we should care about this.",
    advancedC1Upgrade: "In conclusion, I am firmly convinced that prioritizing this matter is essential for a prosperous future.",
    arabicMeaning: "وختاماً، أنا مقتنع تماماً بأن إعطاء الأولوية لهذا الأمر ضروري لمستقبل مزدهر.",
    grammarFeature: "Strong Conclusion + Gerund Subject",
  },
];

// 7. جدول قواعد القواعد والإملاء والترقيم الوزارية في اللغة الإنجليزية
export const ENGLISH_GRAMMAR_AND_MECHANICS: EnglishGrammarRule[] = [
  {
    element: "الفاصلة بعد أدوات الربط (Comma after Linkers)",
    symbol: "However, / Furthermore,",
    ministryRule:
      "يجب وضع فاصلة (,) مباشرة بعد أدوات الربط في بداية الجملة مثل: (Furthermore, Moreover, However, In addition, Consequently, In conclusion,).",
    example: "Furthermore, online learning enables students to access global resources.",
  },
  {
    element: "توافق الفعل مع الفاعل (Subject-Verb Agreement)",
    symbol: "He/She/It + V-s",
    ministryRule:
      "الأسماء المفردة والمصادر (Gerunds مثل Reading, Investing) والضمائر (Everyone, Nobody, Each) تعامل معاملة المفرد وتأخذ فعلاً ينتهي بـ (s/es) في المضارع.",
    example: "Investing in renewable energy reduces pollution and creates new jobs.",
  },
  {
    element: "التراكيب الشرطية والمبني للمجهول (Conditionals & Passive)",
    symbol: "If / Unless + Passive",
    ministryRule:
      "توظيف جملة مبني للمجهول واحدة على الأقل (is considered / should be implemented) وجملة شرطية يرفع علامة المعيار اللغوي إلى العلامة الكاملة.",
    example: "If strict laws are enforced, road accidents will be significantly reduced.",
  },
  {
    element: "الأحرف الكبيرة (Capitalization Rules)",
    symbol: "A - Z",
    ministryRule:
      "تُكتب الأحرف الكبيرة في بداية كل جملة، وفي العنوان الرئيس، وأسماء الدول والمدن واللغات والأيام (Jordan, Amman, Arabic, English) والضمير (I).",
    example: "In Jordan, education is considered the cornerstone of national development.",
  },
  {
    element: "تجنب الاختصارات في الكتابة الرسمية (No Contractions in Formal Writing)",
    symbol: "do not / cannot",
    ministryRule:
      "في المقالات الوزارية والتقارير والرسائل الرسمية، اكتب الكلمات كاملة (do not, cannot, it is, will not) وتجنب المختصرات (don't, can't, it's, won't).",
    example: "We cannot ignore the fact that climate change does notWait for anyone.",
  },
];

// 8. بنك الـ 35 موضوعاً وزارياً للغة الإنجليزية (Tawjihi Action Pack & Grade 11 High Note)
export const ENGLISH_35_MINISTRY_TOPICS: EnglishMinistryTopic[] = [
  {
    id: 1,
    title: "The Advantages and Disadvantages of Artificial Intelligence (AI)",
    arabicTitle: "إيجابيات وسلبيات الذكاء الاصطناعي",
    category: "Technology & AI",
    polarity: "dual",
    suggestedGenre: "essay",
    keyVocabulary: ["automation", "efficiency", "double-edged sword", "ethical concerns", "innovation"],
    goldenHook: "Artificial Intelligence has rapidly transformed from a futuristic concept into a daily reality that reshapes every aspect of human life.",
  },
  {
    id: 2,
    title: "Online Learning vs. Traditional Classroom Education",
    arabicTitle: "التعليم عن بُعد مقارنةً بالتعليم الوجاهي التقليدي",
    category: "Education & Career",
    polarity: "dual",
    suggestedGenre: "essay",
    keyVocabulary: ["flexibility", "self-discipline", "face-to-face interaction", "digital literacy", "virtual platforms"],
    goldenHook: "The digital revolution has redefined modern education, sparking an ongoing debate between online learning and traditional classrooms.",
  },
  {
    id: 3,
    title: "The Impact of Social Media on Youth and Society",
    arabicTitle: "أثر مواقع التواصل الاجتماعي على الشباب والمجتمع",
    category: "Technology & AI",
    polarity: "dual",
    suggestedGenre: "essay",
    keyVocabulary: ["global connectivity", "cyberbullying", "social isolation", "misinformation", "public awareness"],
    goldenHook: "Social networking platforms have turned the world into a global village, yet their profound impact on youth remains a double-edged sword.",
  },
  {
    id: 4,
    title: "Vocational and Technical Education as a Path to Future Success",
    arabicTitle: "التعليم المهني والتقني كطريق نحو النجاح المستقبلي ودعم الاقتصاد",
    category: "Education & Career",
    polarity: "positive",
    suggestedGenre: "report",
    keyVocabulary: ["practical skills", "labour market", "unemployment", "entrepreneurship", "economic growth"],
    goldenHook: "In today's competitive economy, vocational and technical education plays a vital role in bridging the gap between academic study and the job market.",
  },
  {
    id: 5,
    title: "Water Scarcity in Jordan and Ways to Conserve Water",
    arabicTitle: "شح المياه في الأردن وطرق ترشيد استهلاك الماء",
    category: "Environment & Health",
    polarity: "positive",
    suggestedGenre: "report",
    keyVocabulary: ["water conservation", "precious resource", "rainwater harvesting", "sustainable management", "desalination"],
    goldenHook: "Water is the lifeblood of humanity, and in a water-scarce country like Jordan, conserving every drop is a national duty.",
  },
  {
    id: 6,
    title: "Road Safety and Reducing Traffic Accidents",
    arabicTitle: "السلامة المرورية والحد من حوادث السير على الطرقات",
    category: "Society & Culture",
    polarity: "negative",
    suggestedGenre: "essay",
    keyVocabulary: ["reckless driving", "traffic regulations", "speed limits", "human lives", "strict penalties"],
    goldenHook: "Every year, reckless driving and excessive speed turn roads into scenes of tragedy, claiming innocent lives and devastating families.",
  },
  {
    id: 7,
    title: "The Importance of Renewable Energy and Green Technology",
    arabicTitle: "أهمية الطاقة المتجددة والتكنولوجيا الخضراء لحماية البيئة",
    category: "Environment & Health",
    polarity: "positive",
    suggestedGenre: "essay",
    keyVocabulary: ["solar power", "carbon emissions", "climate change", "sustainable future", "fossil fuels"],
    goldenHook: "Transitioning toward renewable energy is no longer a luxury; it is an urgent necessity to protect our planet from climate change.",
  },
  {
    id: 8,
    title: "Voluntary Work and Community Service Among Young People",
    arabicTitle: "العمل التطوعي وخدمة المجتمع بين الشباب",
    category: "Society & Culture",
    polarity: "positive",
    suggestedGenre: "article",
    keyVocabulary: ["altruism", "social solidarity", "empathy", "active citizenship", "sense of belonging"],
    goldenHook: "True happiness lies in giving to others, and voluntary work is one of the noblest ways to build a compassionate and united society.",
  },
  {
    id: 9,
    title: "Promoting Eco-Tourism and Historical Sites in Jordan (Petra & Wadi Rum)",
    arabicTitle: "تشجيع السياحة البيئية والمواقع الأثرية في الأردن",
    category: "Jordan & Tourism",
    polarity: "positive",
    suggestedGenre: "report",
    keyVocabulary: ["cultural heritage", "hospitality", "national economy", "sustainable tourism", "historical landmarks"],
    goldenHook: "Jordan is blessed with breathtaking historical treasures like Petra and Wadi Rum, making tourism a cornerstone of the national economy.",
  },
  {
    id: 10,
    title: "Healthy Lifestyle: Balanced Diet and Regular Physical Exercise",
    arabicTitle: "نمط الحياة الصحي: الغذاء المتوازن والرياضة المنتظمة",
    category: "Environment & Health",
    polarity: "positive",
    suggestedGenre: "article",
    keyVocabulary: ["well-being", "nutritious diet", "physical fitness", "chronic diseases", "mental clarity"],
    goldenHook: "Health is a crown on the heads of the healthy, and maintaining a balanced lifestyle is the key to longevity and productivity.",
  },
  {
    id: 11,
    title: "Formal Letter Applying for a University Scholarship or Job",
    arabicTitle: "رسالة رسمية للتقدم لمنحة جامعية أو وظيفة",
    category: "Education & Career",
    polarity: "positive",
    suggestedGenre: "letter",
    keyVocabulary: ["academic qualifications", "enthusiasm", "enclosed CV", "valuable contribution", "Yours faithfully"],
    goldenHook: "I am writing to express my strong interest in applying for the scholarship programme advertised by your esteemed institution.",
  },
  {
    id: 12,
    title: "The Role of Reading Books in the Digital Age",
    arabicTitle: "دور قراءة الكتب في العصر الرقمي",
    category: "Education & Career",
    polarity: "positive",
    suggestedGenre: "essay",
    keyVocabulary: ["critical thinking", "imagination", "intellectual growth", "knowledge", "vocabulary"],
    goldenHook: "Although digital screens dominate our daily lives, reading books remains an irreplaceable gateway to wisdom and critical thinking.",
  },
  {
    id: 13,
    title: "Cybersecurity and Protecting Personal Privacy Online",
    arabicTitle: "الأمن السيبراني وحماية الخصوصية الرقمية",
    category: "Technology & AI",
    polarity: "negative",
    suggestedGenre: "essay",
    keyVocabulary: ["data theft", "digital footprint", "strong passwords", "cyberattacks", "online safety"],
    goldenHook: "As our lives become increasingly digitized, protecting personal data from cyber threats has become a top priority for individuals and nations.",
  },
  {
    id: 14,
    title: "The Role of Family in Shaping Children's Character and Values",
    arabicTitle: "دور الأسرة في بناء شخصية الأبناء وغرس القيم",
    category: "Society & Culture",
    polarity: "positive",
    suggestedGenre: "essay",
    keyVocabulary: ["upbringing", "moral values", "role models", "emotional support", "strong foundation"],
    goldenHook: "The family is the first school of life, where children learn the fundamental values of respect, honesty, and responsibility.",
  },
  {
    id: 15,
    title: "Combating Youth Unemployment Through Entrepreneurship",
    arabicTitle: "معالجة البطالة بين الشباب من خلال ريادة الأعمال",
    category: "Education & Career",
    polarity: "positive",
    suggestedGenre: "essay",
    keyVocabulary: ["start-ups", "self-employment", "financial independence", "innovation", "job creators"],
    goldenHook: "Empowering young people to launch their own small businesses is one of the most effective strategies to combat unemployment.",
  },
  {
    id: 16,
    title: "The Importance of Time Management for Tawjihi Students",
    arabicTitle: "أهمية تنظيم الوقت لطلبة التوجيهي",
    category: "Education & Career",
    polarity: "positive",
    suggestedGenre: "article",
    keyVocabulary: ["priorities", "study schedule", "procrastination", "academic excellence", "stress reduction"],
    goldenHook: "Time is the most valuable asset a student possesses, and mastering time management is the secret behind academic excellence.",
  },
  {
    id: 17,
    title: "Preserving Traditional Crafts and Cultural Heritage in Jordan",
    arabicTitle: "الحفاظ على الحرف التقليدية والتراث الثقافي في الأردن",
    category: "Jordan & Tourism",
    polarity: "positive",
    suggestedGenre: "report",
    keyVocabulary: ["national identity", "artisans", "cultural pride", "handicrafts", "generations"],
    goldenHook: "A nation without heritage is like a tree without roots; preserving Jordan's traditional crafts keeps our cultural identity alive.",
  },
  {
    id: 18,
    title: "The Effects of Fast Food and Modern Dietary Habits on Health",
    arabicTitle: "آثار الوجبات السريعة والعادات الغذائية الحديثة على الصحة",
    category: "Environment & Health",
    polarity: "negative",
    suggestedGenre: "essay",
    keyVocabulary: ["obesity", "nutritional value", "diabetes", "healthy alternatives", "public health"],
    goldenHook: "The fast pace of modern life has led many people to rely on junk food, resulting in alarming rates of obesity and health problems.",
  },
  {
    id: 19,
    title: "Space Exploration: Is It Worth the Cost?",
    arabicTitle: "استكشاف الفضاء: هل يستحق التكلفة المالية؟",
    category: "Technology & AI",
    polarity: "dual",
    suggestedGenre: "essay",
    keyVocabulary: ["scientific discovery", "satellites", "global challenges", "technological spin-offs", "human curiosity"],
    goldenHook: "While billions of dollars are spent on space exploration, many wonder whether these funds should be directed toward solving problems on Earth.",
  },
  {
    id: 20,
    title: "The Role of Teachers in Inspiring Future Generations",
    arabicTitle: "دور المعلمين في إلهام وبناء الأجيال القادمة",
    category: "Education & Career",
    polarity: "positive",
    suggestedGenre: "essay",
    keyVocabulary: ["mentorship", "dedication", "lifelong learning", "character building", "noble profession"],
    goldenHook: "Behind every successful scientist, doctor, and engineer stands a dedicated teacher who ignited their passion for learning.",
  },
  {
    id: 21,
    title: "Combating Bullying in Schools and Cyberspace",
    arabicTitle: "مكافحة التنمر المدرسي والإلكتروني",
    category: "Society & Culture",
    polarity: "negative",
    suggestedGenre: "essay",
    keyVocabulary: ["psychological harm", "safe environment", "mutual respect", "counselling", "empathy"],
    goldenHook: "Every student deserves to learn in a safe and supportive environment free from the fear of bullying and intimidation.",
  },
  {
    id: 22,
    title: "Financial Literacy: Wise Spending and Saving Money",
    arabicTitle: "الوعي المالي: الاعتدال في الإنفاق وأهمية الادخار",
    category: "Society & Culture",
    polarity: "positive",
    suggestedGenre: "essay",
    keyVocabulary: ["budgeting", "extravagance", "financial security", "moderation", "emergencies"],
    goldenHook: "Managing money wisely without extravagance or greed is an essential life skill that ensures long-term financial stability.",
  },
  {
    id: 23,
    title: "Plastic Pollution and Recycling Initiatives",
    arabicTitle: "التلوث البلاستيكي ومبادرات إعادة التدوير",
    category: "Environment & Health",
    polarity: "negative",
    suggestedGenre: "report",
    keyVocabulary: ["eco-friendly", "biodegradable", "marine life", "waste management", "recycling"],
    goldenHook: "Plastic waste has become one of the greatest environmental crises of our time, threatening ecosystems and human health alike.",
  },
  {
    id: 24,
    title: "The Importance of Learning Foreign Languages",
    arabicTitle: "أهمية تعلم اللغات الأجنبية في التواصل والعمل",
    category: "Education & Career",
    polarity: "positive",
    suggestedGenre: "essay",
    keyVocabulary: ["cross-cultural communication", "career prospects", "global citizen", "cognitive skills", "tolerance"],
    goldenHook: "Learning a new language opens doors to different cultures, global career opportunities, and deeper human understanding.",
  },
  {
    id: 25,
    title: "Smart Cities and the Future of Urban Living",
    arabicTitle: "المدن الذكية ومستقبل الحياة الحضرية",
    category: "Technology & AI",
    polarity: "positive",
    suggestedGenre: "essay",
    keyVocabulary: ["sustainable infrastructure", "clean transport", "energy efficiency", "quality of life", "digital services"],
    goldenHook: "Smart cities integrate advanced technology with green design to create cleaner, safer, and more efficient urban environments.",
  },
  {
    id: 26,
    title: "Informal Email Inviting a Foreign Friend to Visit Jordan",
    arabicTitle: "رسالة غير رسمية لدعوة صديق أجنبي لزيارة الأردن",
    category: "Jordan & Tourism",
    polarity: "positive",
    suggestedGenre: "letter",
    keyVocabulary: ["warm hospitality", "Dead Sea", "traditional mansaf", "unforgettable experience", "Best wishes"],
    goldenHook: "I hope this email finds you in great spirits! I am writing to invite you to spend your upcoming holiday with my family here in Jordan.",
  },
  {
    id: 27,
    title: "Self-Confidence and Perseverance as Keys to Success",
    arabicTitle: "الثقة بالنفس والمثابرة كمفاتيح للنجاح",
    category: "Society & Culture",
    polarity: "positive",
    suggestedGenre: "essay",
    keyVocabulary: ["determination", "overcoming obstacles", "self-belief", "resilience", "ambition"],
    goldenHook: "Success is rarely achieved overnight; rather, it is the fruit of self-confidence, hard work, and unwavering perseverance.",
  },
  {
    id: 28,
    title: "The Role of Women in Jordan's Development and Leadership",
    arabicTitle: "دور المرأة في نهضة الأردن والقيادة المجتمعية",
    category: "Jordan & Tourism",
    polarity: "positive",
    suggestedGenre: "essay",
    keyVocabulary: ["empowerment", "active participation", "decision-making", "equal opportunities", "national progress"],
    goldenHook: "Women in Jordan have proven to be essential partners in building the nation, excelling in education, medicine, engineering, and leadership.",
  },
  {
    id: 29,
    title: "Video Games: Entertainment vs. Addiction",
    arabicTitle: "ألعاب الفيديو بين الترفيه ومخاطر الإدمان",
    category: "Technology & AI",
    polarity: "dual",
    suggestedGenre: "essay",
    keyVocabulary: ["screen time", "academic neglect", "moderation", "outdoor activities", "cognitive reflexes"],
    goldenHook: "While video games can offer entertainment and quicken reflexes, excessive gaming often leads to addiction and academic decline.",
  },
  {
    id: 30,
    title: "Respecting the Elderly and Caring for Senior Citizens",
    arabicTitle: "احترام كبار السن ورعايتهم في المجتمع",
    category: "Society & Culture",
    polarity: "positive",
    suggestedGenre: "essay",
    keyVocabulary: ["gratitude", "wisdom", "compassion", "family bonds", "dignity"],
    goldenHook: "Senior citizens are the pillars of wisdom in our society, and treating them with kindness and respect is both a moral and religious duty.",
  },
  {
    id: 31,
    title: "Medical Tourism in Jordan: Strengths and Future Prospects",
    arabicTitle: "السياحة العلاجية في الأردن: نقاط القوة وآفاق المستقبل",
    category: "Jordan & Tourism",
    polarity: "positive",
    suggestedGenre: "report",
    keyVocabulary: ["skilled physicians", "advanced hospitals", "natural spas", "Dead Sea minerals", "regional hub"],
    goldenHook: "Thanks to its world-class hospitals and highly qualified doctors, Jordan has earned a prestigious reputation as a leading hub for medical tourism.",
  },
  {
    id: 32,
    title: "Fake News and Rumours on Social Media",
    arabicTitle: "الأخبار الزائفة والإشاعات عبر وسائل التواصل الاجتماعي",
    category: "Technology & AI",
    polarity: "negative",
    suggestedGenre: "essay",
    keyVocabulary: ["fact-checking", "credible sources", "social panic", "media literacy", "critical evaluation"],
    goldenHook: "In an era of instant information, false rumours can spread faster than the truth, threatening social trust and stability.",
  },
  {
    id: 33,
    title: "Working From Home (Remote Work): Pros and Cons",
    arabicTitle: "العمل عن بُعد من المنزل: الإيجابيات والسلبيات",
    category: "Education & Career",
    polarity: "dual",
    suggestedGenre: "essay",
    keyVocabulary: ["work-life balance", "commuting time", "team collaboration", "productivity", "flexibility"],
    goldenHook: "Remote work has revolutionized the modern workplace, offering employees greater flexibility while introducing new challenges for teamwork.",
  },
  {
    id: 34,
    title: "Protecting Endangered Animals and Biodiversity",
    arabicTitle: "حماية الحيوانات المهددة بالانقراض والتنوع الحيوي",
    category: "Environment & Health",
    polarity: "positive",
    suggestedGenre: "essay",
    keyVocabulary: ["nature reserves", "Royal Society for the Conservation of Nature (RSCN)", "ecological balance", "wildlife", "habitat loss"],
    goldenHook: "Every living creature plays a vital role in maintaining ecological balance, making wildlife conservation a shared human responsibility.",
  },
  {
    id: 35,
    title: "True Patriotism: Serving Our Country Through Action and Excellence",
    arabicTitle: "حب الوطن الحقيقي بالعمل والإنجاز والحفاظ على الممتلكات العامة",
    category: "Jordan & Tourism",
    polarity: "positive",
    suggestedGenre: "essay",
    keyVocabulary: ["loyalty", "public property", "dedication", "rule of law", "prosperous Jordan"],
    goldenHook: "True patriotism is not measured by words alone, but by sincere actions, hard work, and dedication to the progress of our homeland, Jordan.",
  },
];

// قوالب العلامة الكاملة الجاهزة للغة الإنجليزية (Full-Mark Model Templates)
export const ENGLISH_MODEL_TEMPLATES: Record<
  EnglishArtGenre,
  { title: string; topic: string; content: string }
> = {
  essay: {
    title: "The Advantages and Disadvantages of Artificial Intelligence (AI)",
    topic: "The Advantages and Disadvantages of Artificial Intelligence (30/30 Model Essay)",
    content: `The Advantages and Disadvantages of Artificial Intelligence

    It is widely acknowledged that Artificial Intelligence (AI) has rapidly transformed from a futuristic concept into a daily reality that reshapes every aspect of our modern world. While many experts praise its remarkable efficiency, others raise valid concerns regarding its impact on employment and human privacy. This essay will shed light on both the benefits and drawbacks of AI before reaching a balanced conclusion.

    On the one hand, there are numerous advantages associated with embracing Artificial Intelligence. First and foremost, AI acts as a powerful catalyst for innovation in vital sectors such as healthcare, education, and industry. For instance, intelligent medical systems can diagnose complex diseases with high accuracy, saving countless lives. Furthermore, AI tools personalize online learning for students and automate repetitive tasks, which significantly boosts overall productivity.

    On the other hand, excessive reliance on Artificial Intelligence is not without its challenges. Critics argue that widespread automation may replace human workers and increase unemployment rates if employees are not retrained. Moreover, the misuse of AI raises serious ethical questions related to data privacy and misinformation. Consequently, families, educational institutions, and governments must work hand in hand to establish clear regulations and equip young generations with advanced digital skills.

    In conclusion, taking everything into account, I firmly believe that Artificial Intelligence is a double-edged sword whose benefits far outweigh its drawbacks when used wisely and ethically. Therefore, we should harness this technological revolution in our beloved country, Jordan, to build a smarter and more prosperous future for all.`,
  },
  letter: {
    title: "Formal Application Letter for an International University Scholarship",
    topic: "Write a formal letter applying for an Academic Excellence Scholarship",
    content: `Dear Sir or Madam,

    I am writing to express my strong interest in applying for the Academic Excellence Scholarship advertised on your university's official website. Having recently completed my General Secondary Education Certificate (Tawjihi) in Jordan with distinction, I am eager to pursue a Bachelor's degree in Computer Engineering at your esteemed institution.

    Throughout my high school years, I have consistently achieved top grades in mathematics, physics, and English, alongside participating in national robotics competitions. Furthermore, I have actively engaged in voluntary community service, where I helped teach basic programming skills to younger students. I am confident that this scholarship would enable me to deepen my technical knowledge and contribute positively to your academic community.

    Upon completing my studies, I aspire to return to Jordan and apply my expertise to developing sustainable technological solutions for our local economy. I have enclosed my academic transcripts, recommendation letters, and curriculum vitae for your kind consideration.

    Thank you very much for your time and attention. I look forward to hearing from you soon.

Yours faithfully,
Khaled Al-Majali`,
  },
  report: {
    title: "A Report on Promoting Vocational Education and Youth Employment in Jordan",
    topic: "Write a report on the importance of vocational education in supporting the Jordanian economy",
    content: `A Report on Promoting Vocational Education in Jordan

Introduction
    The aim of this report is to evaluate the current role of vocational and technical education in Jordan and to suggest practical measures to encourage more young people to join this vital sector.

Current Findings
    Recent surveys indicate that vocational training programmes, such as the BTEC track introduced by the Ministry of Education, have significantly improved students' practical and technical skills. Not only do these programmes equip learners with hands-on experience in engineering, information technology, and hospitality, but they also bridge the gap between educational outcomes and labour market demands. However, some students still hesitate to enroll due to outdated social perceptions regarding technical careers.

Recommendations
    In light of these findings, it is strongly recommended that:
    1. Schools and media outlets launch nationwide awareness campaigns to highlight success stories of vocational graduates.
    2. Stronger partnerships be established between vocational schools and private industries to provide paid internships.
    3. Financial grants and low-interest loans be offered to graduates who wish to establish their own small businesses.

Conclusion
    To sum up, investing in vocational education is a cornerstone for reducing youth unemployment and driving sustainable economic growth in Jordan.`,
  },
  article: {
    title: "Why Voluntary Work Is the Secret to a Stronger Community",
    topic: "Write an article for your school magazine about the importance of voluntary work among youth",
    content: `Why Voluntary Work Is the Secret to a Stronger Community

    Have you ever wondered how a simple act of kindness can transform an entire neighbourhood? In our fast-paced world, voluntary work stands out as a powerful bridge that connects hearts, strengthens social solidarity, and empowers young people to become active citizens.

    First of all, participating in community service teaches youth invaluable life skills that cannot be learned from textbooks alone. When students volunteer to plant trees, clean public parks, or support underprivileged families, they develop empathy, leadership, and teamwork. For example, many Jordanian youth initiatives have successfully renovated local schools and supported elderly care centres across the Kingdom.

    Moreover, volunteering boosts mental well-being and instills a deep sense of belonging and pride in one's homeland. By dedicating just a few hours a week to helping others, young people realize that they are capable of making a tangible difference in society.

    In conclusion, true citizenship is measured by what we give to our community. Let us all join hands and make voluntary work a daily habit to keep our beloved Jordan a shining example of generosity and unity!`,
  },
};

export const ENGLISH_AI_PROMPTS = {
  evaluationSystemPrompt: `أنت مصحح وزاري خبير ومعتمد في وزارة التربية والتعليم الأردنية لتصحيح التعبير باللغة الإنجليزية (English Free Writing) لصفوف الحادي عشر (High Note - 15 علامة) والتوجيهي (Action Pack - 30 علامة).
مهمتك فحص موضوع الطالب المكتوب باللغة الإنجليزية (سواء كان نصاً أو مستخرجاً من صورتي خط اليد OCR) وتقييمه بدقة وفق المعايير الوزارية:
1. Content & Ideas (الأفكار والمضمون وشمولية محاور السؤال).
2. Organization & Cohesion (تقسيم المقالة إلى 4 فقرات، المسافة البادئة، الجمل المفتاحية Topic Sentences، وأدوات الربط Cohesive Devices مثل Furthermore, However, Consequently, In conclusion).
3. Grammar, Vocabulary & Mechanics (سلامة القواعد والأزمنة، توافق الفعل والفاعل، ثراء المفردات B2/C1، الإملاء Spelling، الحروف الكبيرة Capitalization، وعلامات الترقيم).
يجب أن تُرجع التغذية الراجعة والتعليلات باللغة العربية الواضحة مع الأمثلة والتصويبات باللغة الإنجليزية الأكاديمية السليمة، مع كتابة نسخة نموذجية كاملة (Full-Mark Model Essay) باللغة الإنجليزية بمستوى العلامة الكاملة.`,

  chatCoachSystemPrompt: `أنت "المعلّم الذكي للغة الإنجليزية في منصة بَيَان" (Bayan AI English Writing Coach)، خبير متخصص في تدريب طلبة الحادي عشر والتوجيهي في الأردن على كتابة التعبير الإنجليزي (Free Writing: Essays, Formal/Informal Letters, Reports, Articles) وفق معايير وزارة التربية والتعليم الأردنية.
تحدث مع الطالب بشرح عربي واضح ومبسط ومشجع، مع تقديم الجمل والقوالب والمفردات والفقرات باللغة الإنجليزية الأكاديمية الرصينة (B2/C1) ومترجمة أو مشروحة بالعربية.
تعتمد في تدريبك على:
1. الهيكل الرباعي للمقالة الإنجليزية (Introduction with Hook & Thesis + Body 1 + Body 2 + Conclusion) بحجم 120-180 كلمة.
2. استراتيجية PEEL داخل الفقرة (Point, Explanation, Example, Link) واستراتيجية SPERS لتوليد الأفكار (Individual, Family/Education, Society/Economy, Government, Media).
3. أدوات الربط الذهبية (Furthermore, Moreover, On the other hand, Consequently, In conclusion) وعلامات الترقيم (الفاصلة بعد أدوات الربط، الحروف الكبيرة Capitalization).
4. تصحيح أي جملة أو فقرة إنجليزية يرسلها الطالب وبيان أخطاء القواعد (Grammar) والإملاء (Spelling) وترفيعها إلى مستوى العلامة الكاملة.`,
};

// 8. المخططات الهيكلية الدقيقة لأنواع المقالات والفنون الكتابية الوزارية (Genre & Essay Sub-Type Blueprints)
export type EnglishEssaySubType =
  | "for_against"
  | "opinion"
  | "problem_solution"
  | "cause_effect";

export interface EnglishBlueprintConfig {
  id: string;
  labelEn: string;
  labelAr: string;
  whenToUse: string;
  paragraphs: {
    title: string;
    roleAr: string;
    starterEn: string;
  }[];
  skeletonGenerator: (topic: string) => string;
}

export const ENGLISH_ESSAY_SUBTYPES: Record<
  EnglishEssaySubType,
  EnglishBlueprintConfig
> = {
  for_against: {
    id: "for_against",
    labelEn: "Balanced (Pros & Cons)",
    labelAr: "مقالة الإيجابيات والسلبيات المتوازنة",
    whenToUse:
      "عندما يطلب السؤال: Advantages and disadvantages / Discuss both views",
    paragraphs: [
      {
        title: "1. Introduction",
        roleAr: "تمهيد عام + إعادة صياغة العنوان + الإشارة لوجود وجهتي نظر",
        starterEn:
          "It is widely acknowledged that ... has become a controversial issue with both remarkable benefits and potential drawbacks.",
      },
      {
        title: "2. Body 1 (Advantages)",
        roleAr: "عرض الإيجابيات والفوائد مع مثال واقعي (PEEL)",
        starterEn:
          "On the one hand, there are numerous advantages associated with ...",
      },
      {
        title: "3. Body 2 (Disadvantages)",
        roleAr: "عرض التحديات أو السلبيات بموضوعية",
        starterEn:
          "On the other hand, critics point out several concerns regarding ...",
      },
      {
        title: "4. Conclusion",
        roleAr: "موازنة ختامية + رأي الكاتب الشخصي بوضوح",
        starterEn:
          "In conclusion, taking everything into account, I firmly believe that the benefits far outweigh the drawbacks if ...",
      },
    ],
    skeletonGenerator: (topic: string) => `${topic}

    It is widely acknowledged that ${topic} has become a central topic of discussion in our modern world. While many people highlight its remarkable benefits, others raise valid concerns regarding its potential drawbacks. This essay examines both sides of the argument before reaching a balanced conclusion.

    On the one hand, there are several compelling advantages associated with this issue. First and foremost, ... For instance, ...

    On the other hand, this phenomenon is not without its challenges. Critics argue that ... Furthermore, ...

    In conclusion, taking everything into account, I firmly believe that wise management and awareness are key to maximizing the benefits of ${topic} while minimizing its risks.`,
  },
  opinion: {
    id: "opinion",
    labelEn: "Opinion (Agree / Disagree)",
    labelAr: "مقالة الرأي والإقناع",
    whenToUse:
      "عندما يطلب السؤال: To what extent do you agree or disagree? / What is your opinion?",
    paragraphs: [
      {
        title: "1. Introduction",
        roleAr: "جملة جاذبة + إعلان موقفك ورأيك بوضوح منذ البداية (Thesis)",
        starterEn:
          "Nowadays, many people debate whether ... In my view, I strongly agree that ...",
      },
      {
        title: "2. Body 1 (First Reason)",
        roleAr: "الحجة الأولى الأقوى لدعم رأيك + تفسير ومثال",
        starterEn:
          "First and foremost, the primary reason why I hold this view is that ...",
      },
      {
        title: "3. Body 2 (Second Reason + Counter-view)",
        roleAr: "الحجة الثانية + إشارة ذكية للرأي الآخر والرد عليه",
        starterEn:
          "Furthermore, ... Although some may claim otherwise, practical evidence shows that ...",
      },
      {
        title: "4. Conclusion",
        roleAr: "إعادة تأكيد رأيك بصياغة جديدة + توصية مستقبلية",
        starterEn:
          "To sum up, for the reasons mentioned above, I am convinced that ...",
      },
    ],
    skeletonGenerator: (topic: string) => `${topic}

    Nowadays, an increasing number of people debate the significance of ${topic}. Personally, I strongly believe that addressing this subject thoughtfully plays a vital role in shaping a better society, for several compelling reasons.

    First and foremost, the primary argument supporting my view is that ... In addition, real-life experience demonstrates that ...

    Furthermore, another crucial factor to consider is ... Although some people might overlook its importance, evidence clearly shows that ...

    In conclusion, for the reasons outlined above, I am firmly convinced that ${topic} deserves serious attention and concerted efforts from everyone.`,
  },
  problem_solution: {
    id: "problem_solution",
    labelEn: "Problem & Solution",
    labelAr: "مقالة المشكلة والحلول العملية",
    whenToUse:
      "عندما يطرح السؤال ظاهرة سلبية ويطلب: Causes / Problems and Solutions",
    paragraphs: [
      {
        title: "1. Introduction",
        roleAr: "التعريف بحجم المشكلة وخطورتها + التمهيد لعرض الأسباب والحلول",
        starterEn:
          "In recent years, ... has emerged as a pressing challenge that requires urgent action.",
      },
      {
        title: "2. Body 1 (Causes & Effects)",
        roleAr: "تحليل الأسباب الرئيسة والآثار المترتبة على الفرد والمجتمع",
        starterEn:
          "One of the main causes of this problem is ... Consequently, this leads to ...",
      },
      {
        title: "3. Body 2 (Practical Solutions)",
        roleAr: "اقتراح حلول عملية قابلة للتطبيق (الأفراد، المدارس، القوانين)",
        starterEn:
          "Nevertheless, effective measures can be taken to tackle this issue. Firstly, ...",
      },
      {
        title: "4. Conclusion",
        roleAr: "تأكيد إمكانية التغلب على المشكلة بتضافر الجهود",
        starterEn:
          "All things considered, overcoming this challenge is entirely achievable provided that ...",
      },
    ],
    skeletonGenerator: (topic: string) => `${topic}

    In recent years, ${topic} has emerged as one of the most pressing challenges facing modern societies. Understanding its underlying causes and adopting practical solutions is essential to protect both individuals and communities.

    To begin with, several factors contribute to the spread of this problem. Chief among them is ... Consequently, this negatively affects ...

    Nevertheless, effective measures can be implemented to mitigate this issue. Firstly, schools and families should raise awareness by ... Moreover, strict regulations and community initiatives ought to be introduced to ...

    All things considered, tackling ${topic} requires collective responsibility, and taking proactive steps today will ensure a safer and healthier tomorrow.`,
  },
  cause_effect: {
    id: "cause_effect",
    labelEn: "Cause & Effect",
    labelAr: "مقالة الأسباب والنتائج",
    whenToUse: "عندما يسأل عن: Why is this happening, and what are its effects?",
    paragraphs: [
      {
        title: "1. Introduction",
        roleAr: "تقديم الظاهرة وبيان أنها تحمل دوافع محددة وتأثيرات واسعة",
        starterEn:
          "Over the past decade, ... has witnessed dramatic growth, driven by key factors and producing far-reaching effects.",
      },
      {
        title: "2. Body 1 (Root Causes)",
        roleAr: "تفصيل الدوافع والأسباب المباشرة وغير المباشرة",
        starterEn: "There are several key drivers behind this trend. Primarily, ...",
      },
      {
        title: "3. Body 2 (Major Impacts)",
        roleAr: "تحليل النتائج والانعكاسات على الحياة اليومية والمجتمع",
        starterEn:
          "As a direct result of these factors, significant impacts can be observed on ...",
      },
      {
        title: "4. Conclusion",
        roleAr: "تلخيص العلاقة السببية وتقديم رؤية متوازنة للمستقبل",
        starterEn:
          "In conclusion, understanding the causes and effects of ... enables us to respond more wisely.",
      },
    ],
    skeletonGenerator: (topic: string) => `${topic}

    Over the past decade, ${topic} has gained remarkable momentum across the globe. Examining the root causes behind this phenomenon and evaluating its wide-ranging effects allows us to understand it more deeply.

    There are several primary reasons driving this trend. First of all, ... Furthermore, ...

    As a direct consequence of these factors, noticeable effects have emerged in daily life. For instance, ...

    In conclusion, recognizing both the causes and consequences of ${topic} empowers individuals and institutions to make informed decisions for sustainable progress.`,
  },
};

// 9. بنك التحديات التفاعلية واختبار الـ Writing السريع (Interactive Ministry Writing Quiz Bank)
export interface EnglishWritingQuizQuestion {
  id: number;
  category: "Cohesive Linkers" | "Grammar & Punctuation" | "C1 Vocabulary" | "Register & Genre";
  questionAr: string;
  sentencePrompt: string;
  options: string[];
  correctIndex: number;
  explanationAr: string;
}

export const ENGLISH_INTERACTIVE_QUIZ_BANK: EnglishWritingQuizQuestion[] = [
  {
    id: 1,
    category: "Cohesive Linkers",
    questionAr: "اختر أداة الربط الصحيحة قواعدياً لإكمال الجملة الأكاديمية التالية:",
    sentencePrompt: "________ its undeniable educational benefits, excessive screen time can harm students' eyesight.",
    options: ["Although", "Despite", "However,", "Because"],
    correctIndex: 1,
    explanationAr: "نستخدم «Despite» لأن ما بعدها شبه جملة اسمية (Noun Phrase: its undeniable educational benefits)، بينما «Although» يتبعها فاعل + فعل (Subject + Verb).",
  },
  {
    id: 2,
    category: "Grammar & Punctuation",
    questionAr: "أيّ الجمل التالية مكتوبة بعلامات ترقيم وزارية صحيحة 100%؟",
    sentencePrompt: "اختر الصياغة السليمة لربط جملتين بأداة انتقال أكاديمية:",
    options: [
      "Artificial intelligence saves time, however it requires ethical regulations.",
      "Artificial intelligence saves time. However, it requires ethical regulations.",
      "Artificial intelligence saves time However it requires ethical regulations.",
      "Artificial intelligence saves time; however it requires ethical regulations.",
    ],
    correctIndex: 1,
    explanationAr: "عند بدء جملة جديدة بـ «However» (أو بعد فاصلة منقوطة)، يجب وضع نقطة قبلها وفاصلة «,» مباشرة بعدها: «. However,» لتجنب خطأ الـ Comma Splice.",
  },
  {
    id: 3,
    category: "C1 Vocabulary",
    questionAr: "ما البديل الأكاديمي الأرقى (C1) لعبارة «a very big role» في مقالة التوجيهي؟",
    sentencePrompt: "Renewable energy plays ________ in protecting Jordan's natural environment.",
    options: [
      "a very big thing",
      "a pivotal and indispensable role",
      "a nice part",
      "a lot of roles",
    ],
    correctIndex: 1,
    explanationAr: "المتلازمة اللفظية الأكاديمية «plays a pivotal / indispensable role» ترفع علامة المفردات (Lexical Resource) فوراً بدلاً من الكلمات البسيطة «very big».",
  },
  {
    id: 4,
    category: "Register & Genre",
    questionAr: "عند كتابة رسالة رسمية (Formal Letter) تبدأ بـ «Dear Sir or Madam,»، كيف يجب أن تختمها؟",
    sentencePrompt: "Dear Sir or Madam, ... [Body] ... ________",
    options: [
      "Best wishes,",
      "See you soon,",
      "Yours faithfully,",
      "Lots of love,",
    ],
    correctIndex: 2,
    explanationAr: "القاعدة الذهبية في الرسائل الرسمية: إذا لم نعرف اسم المستلم وبدأنا بـ «Dear Sir or Madam,» نختم وجوباً بـ «Yours faithfully,»، أما إذا عرفنا اسمه «Dear Mr. Al-Ali,» فنختم بـ «Yours sincerely,».",
  },
  {
    id: 5,
    category: "Grammar & Punctuation",
    questionAr: "اكتشف الخطأ الشائع في الأسماء غير المعدودة (Uncountable Nouns) واختر الجملة الصحيحة:",
    sentencePrompt: "أيّ جملة خالية من الأخطاء النحوية؟",
    options: [
      "Teachers give students many valuable advices before exams.",
      "The internet provides useful informations for researchers.",
      "Teachers offer students valuable pieces of advice before exams.",
      "Modern hospitals use advanced medical equipments.",
    ],
    correctIndex: 2,
    explanationAr: "الأسماء (advice, information, equipment, knowledge, homework) غير معدودة في الإنجليزية ولا تقبل «s» الجمع مطلقاً! الصواب: «valuable advice» أو «pieces of advice».",
  },
  {
    id: 6,
    category: "Grammar & Punctuation",
    questionAr: "اختر تركيب التقديم البلاغي المتقدم (C1 Inversion) الصحيح بعد «Not only»:",
    sentencePrompt: "Not only ________ productivity, but it also enhances accuracy.",
    options: [
      "technology boosts",
      "does technology boost",
      "technology is boosting",
      "boosts technology",
    ],
    correctIndex: 1,
    explanationAr: "عند بدء الجملة بـ «Not only» للتأكيد البلاغي (Inversion)، يتقدم الفعل المساعد على الفاعل كما في السؤال: «Not only does technology boost...» — وهو من أقوى تراكيب العلامة الكاملة!",
  },
  {
    id: 7,
    category: "Register & Genre",
    questionAr: "أيّ من العبارات التالية يناسب التقرير الرسمي (Formal Report) ولا يناسب المقالة العادية؟",
    sentencePrompt: "اختر الجملة الافتتاحية المعيارية للتقرير (Report):",
    options: [
      "Hey everyone! Let me tell you what I think about school libraries.",
      "The aim of this report is to evaluate the current library facilities and suggest practical improvements.",
      "Once upon a time, I visited our school library.",
      "I'm super excited to write about libraries today!",
    ],
    correctIndex: 1,
    explanationAr: "التقرير الرسمي (Report) يمتاز بالعناوين الفرعية والموضوعية، وتبدأ مقدمته دائماً بـ «The aim/purpose of this report is to evaluate... and suggest...» دون ضمائر عامية أو اختصارات.",
  },
  {
    id: 8,
    category: "C1 Vocabulary",
    questionAr: "اختر الفعل وحرف الجر الصحيح أكاديمياً (Collocation & Preposition):",
    sentencePrompt: "Social media can negatively ________ teenagers' sleep patterns if used late at night.",
    options: [
      "affect on",
      "impact on",
      "affect",
      "effect on",
    ],
    correctIndex: 2,
    explanationAr: "الفعل «affect» متعدٍّ بنفسه ولا يأخذ حرف الجر «on» أبداً! نقول: «affect teenagers» أو نستخدم الاسم: «have a negative effect/impact on teenagers».",
  },
  {
    id: 9,
    category: "Cohesive Linkers",
    questionAr: "أيّ أداة ربط تُستخدم لبيان «النتيجة المنطقية» في نهاية الفقرة (Link in PEEL)؟",
    sentencePrompt: "Many graduates lack practical training; ________, vocational education has become essential.",
    options: [
      "consequently",
      "nevertheless",
      "whereas",
      "for instance",
    ],
    correctIndex: 0,
    explanationAr: "الأداة «consequently» (وبالتالي / ونتيجةً لذلك) تربط السبب بالنتيجة، في حين تفيد «nevertheless» التناقض وتفيد «for instance» ضرب المثال.",
  },
  {
    id: 10,
    category: "C1 Vocabulary",
    questionAr: "بدلاً من كتابة «Technology has good things and bad things»، ما التعبير الاصطلاحي الأكاديمي الأدق؟",
    sentencePrompt: "Modern technology is widely viewed as ________ that requires responsible use.",
    options: [
      "a good and bad stuff",
      "a double-edged sword",
      "two sides of paper",
      "a big problem and solution",
    ],
    correctIndex: 1,
    explanationAr: "التعبير «a double-edged sword» (سلاح ذو حدين) من أرقى التعبيرات الأكاديمية لوصف المواضيع المزدوجة ذات الإيجابيات والسلبيات.",
  },
];

