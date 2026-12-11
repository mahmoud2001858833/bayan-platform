/**
 * مدقق بَيَان بالقواعد: فحص حتمي (بلا ذكاء اصطناعي) لأخطاء الإملاء والترقيم والعامية وبعض الأخطاء
 * النحوية الشائعة في العربية، ولأخطاء الكتابة الشائعة في الإنجليزية.
 *
 * كل ملاحظة تحمل موضعها الدقيق في النص (start/end) والقاعدة التي تستند إليها، وتُعلَّم:
 *  - certain: خطأ مؤكد بالقاعدة (يُصحَّح تلقائياً عند «صوّب المؤكد» ويُحتسب في سقف علامة اللغة).
 *  - غير ذلك: «تحقّق» — احتمال قوي يحتاج نظر الطالب (لا يُخصم عليه).
 * القاعدة: لا نُدرج قاعدة قد تُخطّئ صواباً شائعاً؛ ما كان ملتبساً يُعرض بدائل لا تصويباً واحداً.
 */

export type RuleCategory = "إملاء" | "همزات" | "ترقيم" | "نحو" | "عامية" | "أسلوب" | "تكرار" | "Spelling" | "Grammar" | "Punctuation" | "Style";

export interface RuleFinding {
  /** معرّف ثابت للقاعدة */
  ruleId: string;
  category: RuleCategory;
  /** النص كما ورد عند الطالب */
  match: string;
  start: number;
  end: number;
  /** التصويب الواحد إن كان محسوماً */
  fix: string | null;
  /** بدائل حين لا يُحسم التصويب من السياق */
  alternatives?: string[];
  /** شرح القاعدة بلغة الطالب */
  rule: string;
  certain: boolean;
}

// ───────────────────────── أدوات عامة ─────────────────────────

const AR_LETTERS = "ء-غف-يٱ";
const AR_MARKS = "ً-ْٰـ"; // التشكيل والألف الخنجرية والتطويل
const AR_WORD = new RegExp(`[${AR_LETTERS}${AR_MARKS}]+`, "g");
const MARKS_RE = new RegExp(`[${AR_MARKS}]`, "g");

/** يحذف التشكيل والتطويل للمقارنة فقط */
export function bare(s: string): string {
  return s.replace(MARKS_RE, "");
}

type Tok = { text: string; bare: string; start: number; end: number };

function arabicTokens(text: string): Tok[] {
  const out: Tok[] = [];
  for (const m of text.matchAll(AR_WORD)) {
    out.push({ text: m[0], bare: bare(m[0]), start: m.index!, end: m.index! + m[0].length });
  }
  return out;
}

/** السوابق المتصلة بالكلمة، وأيّها يُسمح به لكل نوع من الكلمات (حتى لا تُقرأ «كان» كاف + «ان») */
const NOUN_PRE = ["", "و", "ف", "ب", "ل", "وب", "ول", "ال", "وال", "فال", "بال", "كال", "لل", "ولل", "فلل", "وبال"];
const AL_PRE = ["ال", "وال", "فال", "بال", "كال", "لل", "ولل", "فلل", "وبال", "فبال", "وكال"];

/** كل تقسيمات الكلمة إلى سابقة مسموحة + جذع (الأقصر سابقةً أولاً) */
function splits(word: string, allowed: string[] = NOUN_PRE): { prefix: string; stem: string }[] {
  return allowed
    .filter((p) => word.startsWith(p) && word.length - p.length >= 2)
    .sort((a, b) => a.length - b.length)
    .map((p) => ({ prefix: p, stem: word.slice(p.length) }));
}

// ───────────────────────── قواميس العربية ─────────────────────────

/** همزة قطع أُهملت في كلمات شائعة: الصورة بلا همزة ← الصواب (حين يُحسم) أو بدائل، والسوابق المسموحة معها */
type QatEntry = { fix: string | string[]; pre: string[] };
const PARTICLE_PRE = ["", "و", "ف"];
const qat = (fix: string | string[], pre: string[] = NOUN_PRE): QatEntry => ({ fix, pre });
const QAT_MISSING: Record<string, QatEntry> = {
  // حروف وضمائر (لا تدخل عليها «ال»)
  الى: qat("إلى", PARTICLE_PRE), اليه: qat("إليه", PARTICLE_PRE), اليها: qat("إليها", PARTICLE_PRE),
  اليهم: qat("إليهم", PARTICLE_PRE), اليك: qat("إليك", PARTICLE_PRE), الينا: qat("إلينا", PARTICLE_PRE),
  اذا: qat("إذا", PARTICLE_PRE), اذ: qat("إذ", PARTICLE_PRE), اذن: qat("إذن", PARTICLE_PRE), او: qat("أو", [""]),
  انا: qat("أنا", PARTICLE_PRE), انت: qat("أنت", PARTICLE_PRE), انتم: qat("أنتم", PARTICLE_PRE), انتن: qat("أنتن", PARTICLE_PRE),
  ايضا: qat("أيضًا", ["", "و"]), اين: qat("أين", PARTICLE_PRE),
  ان: qat(["أنْ", "إنْ", "أنّ", "إنّ"], ["", "و", "ف", "ل"]), انه: qat(["أنّه", "إنّه"], ["", "و", "ف", "ل", "ب"]),
  انها: qat(["أنّها", "إنّها"], ["", "و", "ف", "ل", "ب"]), انهم: qat(["أنّهم", "إنّهم"], ["", "و", "ف", "ل", "ب"]),
  اننا: qat(["أنّنا", "إنّنا"], ["", "و", "ف", "ل", "ب"]), انني: qat(["أنّني", "إنّني"], ["", "و", "ف", "ل", "ب"]),
  الا: qat(["إلّا", "ألا"], ["", "و"]), اما: qat(["أمّا", "إمّا"], PARTICLE_PRE),
  // أسماء وصفات
  اكثر: qat("أكثر"), اقل: qat("أقل"), اهم: qat("أهم", ["", "ب", "ال", "وال", "بال", "لل"]), اكبر: qat("أكبر"),
  اصغر: qat("أصغر"), احسن: qat("أحسن"), افضل: qat("أفضل"), اجمل: qat("أجمل"), اعظم: qat("أعظم"), اسرع: qat("أسرع"),
  اصبح: qat("أصبح", PARTICLE_PRE), اصبحت: qat("أصبحت", PARTICLE_PRE), اصبحنا: qat("أصبحنا", PARTICLE_PRE),
  اول: qat("أول"), اولا: qat("أولًا", PARTICLE_PRE), احد: qat("أحد", ["", "ف", "ب", "ل", "ال"]), اخرى: qat("أخرى"),
  اجل: qat("أجل", ["", "ل", "و"]), اسرة: qat("أسرة"), ابناء: qat("أبناء"), اطفال: qat("أطفال"), اخلاق: qat("أخلاق"),
  انسان: qat("إنسان"), اسلام: qat("إسلام"), ارض: qat("أرض", ["", "و", "ب", "ال", "وال", "بال", "لل"]),
  امة: qat("أمة", ["", "و", "ال", "وال", "بال", "لل"]), اهل: qat("أهل"), اعلام: qat("إعلام"), امن: qat(["أمن", "آمن"], ["", "ال", "وال", "بال", "لل"]),
  اردن: qat("أردن", ["ال", "وال", "فال", "بال", "لل"]), امام: qat(["أمام", "إمام"], ["", "و", "ال"]), اخر: qat(["آخر", "أُخَر"], ["", "و", "ال", "وال"]),
};
/** كلمات تُكتب بالألف الممدودة «آ» */
const MADD_PRE = ["", "و", "ال", "وال", "بال", "لل", "فال"];
const MADD_MISSING: Record<string, string> = { اخرين: "آخرين", اخرون: "آخرون", اراء: "آراء", امال: "آمال", اثار: "آثار", ايات: "آيات", اباء: "آباء", ادم: "آدم" };

/** أسماء همزتها همزة وصل كُتبت قطعاً */
const WASL_NOUNS: Record<string, string> = {
  إبن: "ابن", إبنة: "ابنة", إسم: "اسم", إسمي: "اسمي", إثنان: "اثنان", إثنين: "اثنين", إثنتان: "اثنتان",
  إثنتين: "اثنتين", إمرأة: "امرأة", إمرؤ: "امرؤ", إبنه: "ابنه", إبني: "ابني", إستعمال: "استعمال",
};

/** أخطاء رسم شائعة محسومة */
const MISSPELLED: Record<string, { fix: string; rule: string }> = {
  لاكن: { fix: "لكن", rule: "«لكنْ» تُكتب بلا ألف بعد اللام (تُنطق ولا تُكتب)." },
  لاكنّ: { fix: "لكنّ", rule: "«لكنّ» تُكتب بلا ألف بعد اللام." },
  هاذا: { fix: "هذا", rule: "أسماء الإشارة «هذا، هذه، ذلك» تُحذف منها الألف رسماً." },
  هاذه: { fix: "هذه", rule: "أسماء الإشارة «هذا، هذه، ذلك» تُحذف منها الألف رسماً." },
  هاذي: { fix: "هذه", rule: "اسم الإشارة للمؤنث «هذه»." },
  هاذان: { fix: "هذان", rule: "تُحذف الألف بعد الهاء في «هذان»." },
  ذالك: { fix: "ذلك", rule: "«ذلك» تُكتب بلا ألف بعد الذال." },
  ذالكم: { fix: "ذلكم", rule: "«ذلكم» تُكتب بلا ألف بعد الذال." },
  هاكذا: { fix: "هكذا", rule: "«هكذا» تُكتب بلا ألف بعد الهاء." },
  هكذى: { fix: "هكذا", rule: "«هكذا» تنتهي بألف قائمة." },
  اللذي: { fix: "الذي", rule: "الاسم الموصول المفرد «الذي» بلام واحدة (اللذان واللذين للمثنى فقط)." },
  اللذى: { fix: "الذي", rule: "«الذي» بلام واحدة وياء منقوطة." },
  اللتي: { fix: "التي", rule: "الاسم الموصول المفرد «التي» بلام واحدة." },
  الذى: { fix: "الذي", rule: "الياء المتطرفة في «الذي» منقوطة." },
  التى: { fix: "التي", rule: "الياء المتطرفة في «التي» منقوطة." },
  فى: { fix: "في", rule: "حرف الجر «في» ينتهي بياء منقوطة." },
  هى: { fix: "هي", rule: "الضمير «هي» ينتهي بياء منقوطة." },
  حتي: { fix: "حتى", rule: "«حتى» تنتهي بألف مقصورة غير منقوطة." },
  متي: { fix: "متى", rule: "«متى» تنتهي بألف مقصورة غير منقوطة." },
  شيئ: { fix: "شيء", rule: "الهمزة المتطرفة بعد ياء ساكنة تُكتب على السطر: «شيء»." },
  شئ: { fix: "شيء", rule: "تُكتب «شيء» بياء ثم همزة على السطر." },
  إنشاءالله: { fix: "إن شاء الله", rule: "«إن شاء الله» ثلاث كلمات: حرف شرط وفعل ولفظ الجلالة." },
  انشالله: { fix: "إن شاء الله", rule: "«إن شاء الله» ثلاث كلمات منفصلة." },
  إنشالله: { fix: "إن شاء الله", rule: "«إن شاء الله» ثلاث كلمات منفصلة." },
  مسؤوليه: { fix: "مسؤولية", rule: "التاء المربوطة تُنقط." },
};

/** ألفاظ عامية ← بدائلها الفصيحة */
const COLLOQUIAL: Record<string, string[]> = {
  اللي: ["الذي", "التي", "الذين"], هيك: ["هكذا", "كذلك"], كتير: ["كثير"], كتيرة: ["كثيرة"], منيح: ["جيد", "حسن"],
  مش: ["ليس", "غير"], هلأ: ["الآن"], هلق: ["الآن"], هسا: ["الآن"], هسه: ["الآن"], كمان: ["أيضًا"],
  عشان: ["لأنّ", "من أجل"], علشان: ["لأنّ", "من أجل"], منشان: ["من أجل"], ليش: ["لماذا"], شو: ["ماذا", "ما"],
  وين: ["أين"], هاد: ["هذا"], هاي: ["هذه"], هدول: ["هؤلاء"], زي: ["مثل"], بس: ["لكنْ", "فقط"],
  اشي: ["شيء"], إشي: ["شيء"], برضو: ["أيضًا"], لسا: ["ما زال", "لم... بعد"], لسه: ["ما زال", "لم... بعد"],
  بدي: ["أريد"], بدك: ["تريد"], بدنا: ["نريد"], بدهم: ["يريدون"], رح: ["سوف", "سـ"], مبارح: ["أمس"],
  بكرا: ["غدًا"], بكرة: ["غدًا"], تبع: ["الخاص بـ"], تبعي: ["الخاص بي"], كتار: ["كثيرون"], هالقد: ["هذا القدر"],
  منيحة: ["جيدة"], كويس: ["جيد"], كويسة: ["جيدة"], ماشي: ["حسنًا"], يلا: ["هيّا"],
};

/** كلمات «ال...ه» صحيحة بالهاء (لا تُحسب تاءً مربوطة) */
const REAL_HA = new Set([
  "الله", "لله", "الإله", "الاله", "الوجه", "الفقه", "الشبه", "الكره", "التشابه", "المتشابه", "التنزه", "المنتزه",
  "المتنزه", "الأبله", "الابله", "الوله", "الكنه", "المشبه", "الشره", "البله", "التفقه", "الأوجه", "الاوجه", "المكره",
  "التأله", "التنبه", "التوجه", "التفكه", "الفواكه", "النبه", "المنبه", "المشتبه", "المموه", "المرفه", "الترفه",
  "التأوه", "المتأله", "المتوجه", "التموه", "النزه", "التشبه", "المتشبه", "الأشبه", "الاشبه", "الأكره", "التبله",
]);
/** «ال...اه» التي أصلها تاء مربوطة (الباقي مثل المياه والاتجاه صحيح بالهاء) */
const ALEF_TA = new Set([
  "حياه", "صلاه", "زكاه", "نجاه", "فتاه", "قناه", "مساواه", "معاناه", "مباراه", "مواساه", "مراعاه", "ملاقاه",
  "مداراه", "محاكاه", "مناجاه", "مواجهه",
]);

// ───────────────────────── فحص العربية ─────────────────────────

/** هل في الكلمة «ال» التعريف بعد السوابق؟ */
function hasAlPrefix(w: string) {
  return /^([وف]?[بكل]?ال|[وف]?لل)/.test(w);
}
/** كلمة صحيحة بالهاء (الله، الوجه، الفقه… مع سوابقها) */
function isRealHa(w: string) {
  const rest = w.replace(/^[وفبكل]{0,2}/, "");
  return ["الله", "لله", "اله", "إله"].includes(rest) || REAL_HA.has(rest) || REAL_HA.has("ال" + rest) || REAL_HA.has(rest.replace(/^ال/, "ال"));
}

const NC = "[^اأإآءوي]"; // حرف صحيح (ليس ألفاً ولا همزة ولا حرف علة)
const WASL_PATTERNS = [
  new RegExp(`^إ${NC}ت${NC}ا${NC}(ة|ات)?$`), // افتعال: اعتماد، اهتمام، اجتماع
  new RegExp(`^إ(زد|[صضط]ط)${NC}ا${NC}(ة|ات)?$`), // ازدهار، اصطدام، اضطراب
  new RegExp(`^إن${NC}${NC}ا${NC}(ة|ات)?$`), // انفعال: انسحاب، انطلاق
  new RegExp(`^إست${NC}${NC}ا${NC}(ة|ات)?$`), // استفعال: استخدام، استقرار
  new RegExp(`^إست${NC}${NC}${NC}$`), // استفعل: استخدم
  new RegExp(`^إ${NC}ت${NC}${NC}$`), // افتعل: اعتمد
];
function isWaslPattern(stem: string) {
  return WASL_PATTERNS.some((re) => re.test(stem));
}

export function checkArabic(text: string): RuleFinding[] {
  const out: RuleFinding[] = [];
  const toks = arabicTokens(text);
  const push = (f: RuleFinding) => out.push(f);

  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    const w = t.bare;

    // ١) أخطاء رسم محسومة
    const mis = MISSPELLED[w];
    if (mis && mis.rule) {
      push({ ruleId: "spell", category: "إملاء", match: t.text, start: t.start, end: t.end, fix: mis.fix, rule: mis.rule, certain: true });
      continue;
    }

    // ٢) العامية
    if (COLLOQUIAL[w]) {
      const alts = COLLOQUIAL[w];
      push({
        ruleId: "colloquial", category: "عامية", match: t.text, start: t.start, end: t.end,
        fix: alts.length === 1 ? alts[0] : null, alternatives: alts.length > 1 ? alts : undefined,
        rule: "لفظ عامي؛ التعبير الوزاري يُكتب بالفصحى.", certain: true,
      });
      continue;
    }

    // ٣) «إن شاء الله» مكتوبة «انشاء الله»
    if ((w === "انشاء" || w === "إنشاء") && toks[i + 1]?.bare === "الله" && text.slice(t.end, toks[i + 1].start).trim() === "") {
      const next = toks[i + 1];
      push({
        ruleId: "inshallah", category: "إملاء", match: text.slice(t.start, next.end), start: t.start, end: next.end,
        fix: "إن شاء الله", rule: "«إن شاء الله»: «إنْ» الشرطية ثم الفعل «شاء»؛ أما «إنشاء» فمعناها البناء والتأسيس.", certain: true,
      });
      i++;
      continue;
    }

    // ٤) همزة وصل كُتبت قطعاً: أسماء محفوظة، ومصادر وأفعال الخماسي والسداسي
    const wasl = splits(w).find(({ stem }) => stem.startsWith("إ") && (WASL_NOUNS[stem] || isWaslPattern(stem)));
    if (wasl) {
      const waslNoun = WASL_NOUNS[wasl.stem];
      push({
        ruleId: "hamzat-wasl", category: "همزات", match: t.text, start: t.start, end: t.end,
        fix: wasl.prefix + (waslNoun ?? "ا" + wasl.stem.slice(1)),
        rule: waslNoun
          ? "همزة هذه الكلمة همزة وصل (من الأسماء المحفوظة: ابن، اسم، اثنان، امرأة)، فتُكتب ألفاً بلا همزة."
          : "مصادر وأفعال الخماسي والسداسي (مثل: اعتماد، استخدام، انطلاق) همزتها همزة وصل، فلا تُكتب تحت الألف.",
        certain: true,
      });
      continue;
    }

    // ٥) ألف المد والهمزة المهملة في كلمات شائعة
    if (w === "الان" || w === "والان" || w === "فالان") {
      push({ ruleId: "madd", category: "همزات", match: t.text, start: t.start, end: t.end, fix: w.slice(0, w.length - 4) + "الآن", rule: "«الآن» تُكتب بألف المد «آ».", certain: true });
      continue;
    }
    const madd = splits(w, MADD_PRE).find(({ stem }) => MADD_MISSING[stem]);
    if (madd) {
      push({ ruleId: "madd", category: "همزات", match: t.text, start: t.start, end: t.end, fix: madd.prefix + MADD_MISSING[madd.stem], rule: "تُكتب هذه الكلمة بألف المد «آ» (همزة بعدها ألف).", certain: true });
      continue;
    }
    const q = splits(w, [...new Set([...NOUN_PRE, ...PARTICLE_PRE])]).find(({ prefix, stem }) => QAT_MISSING[stem]?.pre.includes(prefix));
    if (q) {
      const entry = QAT_MISSING[q.stem];
      const fixes = Array.isArray(entry.fix) ? entry.fix : [entry.fix];
      push({
        ruleId: "hamzat-qat", category: "همزات", match: t.text, start: t.start, end: t.end,
        fix: fixes.length === 1 ? q.prefix + fixes[0] : null,
        alternatives: fixes.length > 1 ? fixes.map((f) => q.prefix + f) : undefined,
        rule: fixes.length > 1
          ? "همزة القطع لا تُحذف؛ اختر الصورة المناسبة للمعنى: المفتوحة فوق الألف أو المكسورة تحتها."
          : "همزة القطع تُكتب ولا تُحذف (تُنطق في أول الكلام ووسطه).",
        certain: true,
      });
      continue;
    }

    // ٦) ألف تنوين النصب بعد همزة مسبوقة بألف: بناءاً ← بناءً
    if (/اءا$/.test(w)) {
      push({ ruleId: "tanween-hamza", category: "همزات", match: t.text, start: t.start, end: t.end, fix: w.slice(0, -1) + "ً", rule: "الهمزة المتطرفة بعد ألف لا تُزاد بعدها ألف تنوين النصب: «بناءً، مساءً، عطاءً».", certain: true });
      continue;
    }

    // ٧) تاء مربوطة كُتبت هاءً (مع «ال» فقط، فالضمير لا يجتمع مع «ال»)
    const ta = splits(w, AL_PRE).find(({ stem }) => stem.length >= 3 && stem.endsWith("ه"));
    if (ta && !REAL_HA.has("ال" + ta.stem) && !REAL_HA.has(w)) {
      const beforeHa = ta.stem.at(-2)!;
      const flag = beforeHa === "ا" ? ALEF_TA.has(ta.stem) : !"يو".includes(beforeHa);
      if (flag) {
        push({ ruleId: "ta-marbuta", category: "إملاء", match: t.text, start: t.start, end: t.end, fix: ta.prefix + ta.stem.slice(0, -1) + "ة", rule: "التاء المربوطة تُنقط (ة)؛ تُعرف بأنها تُنطق تاءً عند الوصل: «الحياةُ جميلة».", certain: true });
        continue;
      }
    }

    // ٧ب) اسم وصفته منتهيان بهاء بلا «ال» (قيمه عظيمه): الأرجح تاءان مربوطتان
    const nxt = toks[i + 1];
    if (
      nxt && /^\s+$/.test(text.slice(t.end, nxt.start)) && w.length >= 3 && nxt.bare.length >= 4 &&
      /[^اويه]ه$/.test(w) && /[^اويه]ه$/.test(nxt.bare) && !hasAlPrefix(w) && !hasAlPrefix(nxt.bare) &&
      !isRealHa(w) && !isRealHa(nxt.bare)
    ) {
      push({ ruleId: "ta-marbuta", category: "إملاء", match: t.text, start: t.start, end: t.end, fix: w.slice(0, -1) + "ة", rule: "يبدو أنها تاء مربوطة (موصوف وصفته بالتاء نفسها: «قيمةٌ عظيمةٌ»)؛ إن كانت ضميراً (كتابُه) فاتركها.", certain: false });
      push({ ruleId: "ta-marbuta", category: "إملاء", match: nxt.text, start: nxt.start, end: nxt.end, fix: nxt.bare.slice(0, -1) + "ة", rule: "الصفة تتبع الموصوف في التأنيث بالتاء المربوطة: «قيمةٌ عظيمةٌ».", certain: false });
      i++;
      continue;
    }

    // ٨) نحو: «لم/لن/أن/كي» + فعل من الأفعال الخمسة بالنون
    const prev = toks[i - 1];
    if (prev && ["لم", "لن", "أن", "كي", "لكي"].includes(prev.bare.replace(/^[وف]/, "")) && text.slice(prev.end, t.start).trim() === "" && /^[يت][^\s]{3,}ون$/.test(w) && !/[اوي]ون$/.test(w)) {
      const fixW = w.slice(0, -1) + "ا";
      push({
        ruleId: "five-verbs", category: "نحو", match: text.slice(prev.start, t.end), start: prev.start, end: t.end,
        fix: `${prev.text} ${fixW}`,
        rule: "الأفعال الخمسة تُحذف نونها بعد أدوات النصب (أن، لن، كي) والجزم (لم): «لن يذهبوا، لم تكتبي».",
        certain: false,
      });
      continue;
    }

    // ٩) «لم» + فعل أجوف لم يُحذف حرف علته
    if (prev && prev.bare.replace(/^[وف]/, "") === "لم" && text.slice(prev.end, t.start).trim() === "") {
      const hollow: Record<string, string> = { يكون: "يكنْ", تكون: "تكنْ", نكون: "نكنْ", أكون: "أكنْ", يقول: "يقلْ", تقول: "تقلْ", يقوم: "يقمْ", تقوم: "تقمْ", يعود: "يعدْ", تعود: "تعدْ", يزال: "يزلْ", يستطيع: "يستطعْ", تستطيع: "تستطعْ", يبقى: "يبقَ", يسعى: "يسعَ", ينسى: "ينسَ", يمشي: "يمشِ", يدعو: "يدعُ", يرى: "يرَ" };
      if (hollow[w]) {
        push({ ruleId: "jazm-weak", category: "نحو", match: text.slice(prev.start, t.end), start: prev.start, end: t.end, fix: `${prev.text} ${hollow[w]}`, rule: "«لم» تجزم المضارع، فيُحذف حرف العلة من الفعل الأجوف والناقص: «لم يكنْ، لم يقلْ، لم يسعَ».", certain: true });
        continue;
      }
    }

    // ١٠) «سوف لن / سوف لا»
    if (w === "سوف" && ["لن", "لا"].includes(toks[i + 1]?.bare ?? "")) {
      const n = toks[i + 1];
      push({ ruleId: "sawfa-lan", category: "نحو", match: text.slice(t.start, n.end), start: t.start, end: n.end, fix: "لن", rule: "«سوف» للإثبات في المستقبل ولا تدخل على النفي؛ النفي في المستقبل بـ«لن»: «لن أتأخر».", certain: true });
      i++;
      continue;
    }

    // ١١) تكرار الكلمة متتالية
    const nx = toks[i + 1];
    if (nx && nx.bare === w && w.length > 1 && /^\s+$/.test(text.slice(t.end, nx.start))) {
      push({ ruleId: "repeat", category: "تكرار", match: text.slice(t.start, nx.end), start: t.start, end: nx.end, fix: t.text, rule: "تكررت الكلمة مرتين متتاليتين.", certain: !["جدا", "جداً", "رويدا"].includes(w) });
      i++;
      continue;
    }

    // ١٢) أسلوب: «كافة» في أول التركيب، «تواجد» بمعنى الوجود
    if (w === "كافة" && nx && nx.bare.startsWith("ال")) {
      push({ ruleId: "kaffa", category: "أسلوب", match: text.slice(t.start, nx.end), start: t.start, end: nx.end, fix: `${nx.text} كافّةً`, rule: "الأفصح أن تأتي «كافّة» حالاً بعد الاسم: «الطلابُ كافّةً» لا «كافّة الطلاب».", certain: false });
      continue;
    }
    if (/^(ت|ي|وت|وي)?تواجد/.test(w) || /^(ال|وال|بال)تواجد$/.test(w)) {
      push({ ruleId: "tawajud", category: "أسلوب", match: t.text, start: t.start, end: t.end, fix: null, alternatives: ["وجود", "يوجد", "حضور"], rule: "«التواجد» من الوَجْد (شدة الحب)؛ للدلالة على الحضور استخدم «الوجود/يوجد».", certain: false });
    }
  }

  // ١٣) الواو منفصلة عن الكلمة بعدها
  for (const m of text.matchAll(new RegExp(`(^|[\\s،؛:.؟!])(و)\\s+(?=[${AR_LETTERS}])`, "g"))) {
    const s = m.index! + m[1].length;
    const e = m.index! + m[0].length;
    const nextWord = /^\S+/.exec(text.slice(e))?.[0] ?? "";
    out.push({ ruleId: "waw-detached", category: "إملاء", match: text.slice(s, e) + nextWord, start: s, end: e + nextWord.length, fix: "و" + nextWord, rule: "واو العطف حرف واحد يُكتب متصلاً بالكلمة بعده: «والعلم» لا «و العلم».", certain: true });
  }

  out.push(...checkArabicPunctuation(text));
  return dedupe(out);
}

function checkArabicPunctuation(text: string): RuleFinding[] {
  const out: RuleFinding[] = [];
  const arabicAround = new RegExp(`[${AR_LETTERS}]`);

  // مسافة قبل علامة الترقيم (نعرض الكلمة معها ليتضح الخطأ)
  for (const m of text.matchAll(/(\S+)([ \t]+)([،؛؟!:.]+)/g)) {
    if (/\d$/.test(m[1]) && m[3] === ".") continue;
    if (/[،؛؟!:.]$/.test(m[1])) continue;
    out.push({ ruleId: "space-before-punct", category: "ترقيم", match: m[0], start: m.index!, end: m.index! + m[0].length, fix: m[1] + m[3], rule: "علامة الترقيم تلتصق بالكلمة قبلها بلا مسافة، وتأتي المسافة بعدها.", certain: true });
  }
  // لا مسافة بعد علامة الترقيم
  for (const m of text.matchAll(new RegExp(`([،؛؟!:])([${AR_LETTERS}«(]\\S*)`, "g"))) {
    out.push({ ruleId: "space-after-punct", category: "ترقيم", match: m[0], start: m.index!, end: m.index! + m[0].length, fix: `${m[1]} ${m[2]}`, rule: "تُترك مسافة بعد علامة الترقيم قبل الكلمة التالية.", certain: true });
  }
  for (const m of text.matchAll(new RegExp(`([${AR_LETTERS}])\\.([${AR_LETTERS}]\\S*)`, "g"))) {
    out.push({ ruleId: "space-after-punct", category: "ترقيم", match: `.${m[2]}`, start: m.index! + 1, end: m.index! + 2 + m[2].length, fix: `. ${m[2]}`, rule: "تُترك مسافة بعد النقطة قبل الجملة التالية.", certain: true });
  }
  // علامات لاتينية في نص عربي
  const latin: Record<string, { fix: string; name: string }> = { ",": { fix: "،", name: "الفاصلة العربية «،»" }, "?": { fix: "؟", name: "علامة الاستفهام العربية «؟»" }, ";": { fix: "؛", name: "الفاصلة المنقوطة العربية «؛»" } };
  for (const m of text.matchAll(/[,?;]/g)) {
    const around = text.slice(Math.max(0, m.index! - 3), m.index! + 3);
    if (!arabicAround.test(around)) continue;
    const l = latin[m[0]];
    out.push({ ruleId: "latin-punct", category: "ترقيم", match: m[0], start: m.index!, end: m.index! + 1, fix: l.fix, rule: `في النص العربي تُستخدم ${l.name}.`, certain: true });
  }
  // تكرار العلامة
  for (const m of text.matchAll(/([،؛])\1+|([!؟?])\2{1,}/g)) {
    const one = (m[1] ?? m[2])!;
    out.push({ ruleId: "double-punct", category: "ترقيم", match: m[0], start: m.index!, end: m.index! + m[0].length, fix: one === "?" ? "؟" : one, rule: "علامة واحدة تكفي؛ تكرار علامات التعجب والاستفهام لا يُستخدم في الكتابة الرسمية.", certain: one === "،" || one === "؛" });
  }

  // فقرة لا تنتهي بعلامة ترقيم، وجملة طويلة بلا ترقيم
  let offset = 0;
  const lines = text.split("\n");
  lines.forEach((line, idx) => {
    const trimmed = line.trimEnd();
    const words = trimmed.trim().split(/\s+/).filter(Boolean);
    const isTitle = idx === firstNonEmpty(lines) && words.length <= 12;
    if (!isTitle && words.length >= 8 && arabicAround.test(trimmed) && !/[.؟!:…»)"]$/.test(trimmed)) {
      const lastWord = /\S+$/.exec(trimmed)![0];
      const s = offset + trimmed.length - lastWord.length;
      out.push({ ruleId: "para-end", category: "ترقيم", match: lastWord, start: s, end: s + lastWord.length, fix: lastWord + ".", rule: "تنتهي الفقرة بنقطة (أو علامة استفهام/تعجب إن كانت الجملة كذلك).", certain: true });
    }
    // ٣٥ كلمة متتالية بلا أي علامة
    let run = 0, runStart = -1;
    for (const m of line.matchAll(/\S+/g)) {
      if (run === 0) runStart = m.index!;
      run++;
      if (/[،؛.؟!:]/.test(m[0])) run = 0;
      else if (run === 35) {
        const s = offset + runStart;
        const firstWords = line.slice(runStart).split(/\s+/).slice(0, 4).join(" ");
        out.push({ ruleId: "long-run", category: "ترقيم", match: firstWords + "…", start: s, end: s + firstWords.length, fix: null, rule: "جملة طويلة جداً (٣٥ كلمة فأكثر) بلا فاصلة ولا نقطة؛ قسّمها بالفواصل والنقاط ليتضح المعنى.", certain: false });
      }
    }
    offset += line.length + 1;
  });

  // علامات التنصيص الإنجليزية في نص عربي
  for (const m of text.matchAll(/"([^"\n]{1,200})"/g)) {
    if (!arabicAround.test(m[1])) continue;
    out.push({ ruleId: "quotes", category: "ترقيم", match: m[0], start: m.index!, end: m.index! + m[0].length, fix: `«${m[1]}»`, rule: "علامتا التنصيص في العربية «…» للاقتباس والشواهد.", certain: false });
  }
  return out;
}

function firstNonEmpty(lines: string[]) {
  return lines.findIndex((l) => l.trim().length > 0);
}

// ───────────────────────── فحص الإنجليزية ─────────────────────────

const EN_MISSPELLED: Record<string, string> = {
  alot: "a lot", dont: "don't", doesnt: "doesn't", cant: "can't", wont: "won't", didnt: "didn't", isnt: "isn't",
  arent: "aren't", wasnt: "wasn't", werent: "weren't", havent: "haven't", hasnt: "hasn't", shouldnt: "shouldn't",
  couldnt: "couldn't", wouldnt: "wouldn't", im: "I'm", ive: "I've", thats: "that's", theres: "there's", whats: "what's",
  irregardless: "regardless", informations: "information", advices: "advice", knowledges: "knowledge",
  furnitures: "furniture", equipments: "equipment", homeworks: "homework", childs: "children", teached: "taught",
  buyed: "bought", thinked: "thought", goed: "went", catched: "caught", recieve: "receive", beleive: "believe",
  definately: "definitely", seperate: "separate", untill: "until", tommorow: "tomorrow", tomorow: "tomorrow",
  enviroment: "environment", goverment: "government", wich: "which", becuase: "because", beacuse: "because",
  freind: "friend", beautifull: "beautiful", succesful: "successful", sucessful: "successful", occured: "occurred",
  begining: "beginning", arguement: "argument", truely: "truly", writting: "writing", studing: "studying",
  techonology: "technology", tecnology: "technology", teh: "the", wierd: "weird", neccessary: "necessary",
  necesary: "necessary", responsability: "responsibility", oppurtunity: "opportunity", oportunity: "opportunity",
  acheive: "achieve", acheivement: "achievement", existance: "existence", independant: "independent",
  libary: "library", probaly: "probably", realy: "really", finaly: "finally", basicly: "basically",
  thier: "their", wether: "whether", accross: "across", adress: "address",
  agressive: "aggressive", apparantly: "apparently", calender: "calendar", comming: "coming", commited: "committed",
  embarass: "embarrass", foriegn: "foreign", fourty: "forty", grammer: "grammar", happend: "happened",
  knowlege: "knowledge", noticable: "noticeable", occassion: "occasion", posession: "possession", publically: "publicly",
  recomend: "recommend", refered: "referred", relevent: "relevant", rythm: "rhythm", tounge: "tongue", useing: "using",
  vaccum: "vacuum", visable: "visible",
};
const EN_PHRASES: { re: RegExp; fix: (m: RegExpMatchArray) => string; rule: string; category: RuleCategory; certain: boolean }[] = [
  { re: /\b(could|should|would|must|might) of\b/gi, fix: (m) => `${m[1]} have`, rule: "After modal verbs use «have», not «of»: could have, should have.", category: "Grammar", certain: true },
  { re: /\b(more|most) (better|worse|easier|harder|bigger|smaller|faster|best|worst|easiest)\b/gi, fix: (m) => m[2], rule: "Don't combine more/most with a comparative/superlative form (double comparison).", category: "Grammar", certain: true },
  { re: /\b(he|she|it) don't\b/gi, fix: (m) => `${m[1]} doesn't`, rule: "Third person singular takes «doesn't».", category: "Grammar", certain: true },
  { re: /\btheir (is|are|was|were)\b/gi, fix: (m) => `there ${m[1]}`, rule: "«There is/are» introduces existence; «their» is possessive.", category: "Grammar", certain: true },
  { re: /\byour (welcome|right|wrong|going)\b/gi, fix: (m) => `you're ${m[1]}`, rule: "«you're» = you are; «your» is possessive.", category: "Grammar", certain: true },
  { re: /\bits (a|an|the|not|very|so|important|necessary|true|clear)\b/gi, fix: (m) => `it's ${m[1]}`, rule: "«it's» = it is; «its» is possessive.", category: "Grammar", certain: true },
  { re: /\bin the other hand\b/gi, fix: () => "on the other hand", rule: "The linking phrase is «on the other hand».", category: "Style", certain: true },
  { re: /\bdiscuss about\b/gi, fix: () => "discuss", rule: "«discuss» takes a direct object (no «about»).", category: "Grammar", certain: true },
  { re: /\bin conclude\b/gi, fix: () => "in conclusion", rule: "The phrase is «In conclusion».", category: "Grammar", certain: true },
];

export function checkEnglish(text: string): RuleFinding[] {
  const out: RuleFinding[] = [];
  const toks = [...text.matchAll(/[A-Za-z']+/g)].map((m) => ({ text: m[0], low: m[0].toLowerCase(), start: m.index!, end: m.index! + m[0].length }));

  toks.forEach((t, i) => {
    if (t.text === "i") {
      out.push({ ruleId: "en-i", category: "Spelling", match: "i", start: t.start, end: t.end, fix: "I", rule: "The pronoun «I» is always a capital letter.", certain: true });
      return;
    }
    const fix = EN_MISSPELLED[t.low];
    if (fix) {
      const cased = /^[A-Z]/.test(t.text) ? fix[0].toUpperCase() + fix.slice(1) : fix;
      out.push({ ruleId: "en-spell", category: "Spelling", match: t.text, start: t.start, end: t.end, fix: cased, rule: "Common spelling mistake.", certain: true });
      return;
    }
    const nx = toks[i + 1];
    if (nx && nx.low === t.low && /^\s+$/.test(text.slice(t.end, nx.start)) && !["had", "that"].includes(t.low)) {
      out.push({ ruleId: "repeat", category: "Style", match: text.slice(t.start, nx.end), start: t.start, end: nx.end, fix: t.text, rule: "The same word is repeated twice.", certain: true });
    }
    if (nx && /^\s+$/.test(text.slice(t.end, nx.start))) {
      if (t.low === "a" && /^[aeio]/i.test(nx.low) && !/^(one|once|eu|uni|use|usu|ur)/i.test(nx.low)) {
        out.push({ ruleId: "en-an", category: "Grammar", match: text.slice(t.start, nx.end), start: t.start, end: nx.end, fix: `${t.text === "A" ? "An" : "an"} ${nx.text}`, rule: "Use «an» before a vowel sound.", certain: false });
      } else if (t.low === "an" && /^[bcdfgjklmnpqrstvwxyz]/i.test(nx.low) && !/^(hour|honest|honou?r|heir)/i.test(nx.low)) {
        out.push({ ruleId: "en-an", category: "Grammar", match: text.slice(t.start, nx.end), start: t.start, end: nx.end, fix: `${t.text === "An" ? "A" : "a"} ${nx.text}`, rule: "Use «a» before a consonant sound.", certain: false });
      }
    }
  });

  for (const p of EN_PHRASES) {
    for (const m of text.matchAll(p.re)) {
      out.push({ ruleId: "en-phrase", category: p.category, match: m[0], start: m.index!, end: m.index! + m[0].length, fix: p.fix(m), rule: p.rule, certain: p.certain });
    }
  }
  // capital letter at the start of a sentence
  for (const m of text.matchAll(/(^|[.!?]\s+|\n\s*)([a-z])/g)) {
    const s = m.index! + m[1].length;
    out.push({ ruleId: "en-cap", category: "Punctuation", match: m[2], start: s, end: s + 1, fix: m[2].toUpperCase(), rule: "A sentence starts with a capital letter.", certain: true });
  }
  // spaces around punctuation
  for (const m of text.matchAll(/([A-Za-z']+)([ \t]+)([,.;:!?])/g)) {
    out.push({ ruleId: "space-before-punct", category: "Punctuation", match: m[0], start: m.index!, end: m.index! + m[0].length, fix: m[1] + m[3], rule: "No space before a punctuation mark.", certain: true });
  }
  for (const m of text.matchAll(/([,;:!?])([A-Za-z']+)/g)) {
    out.push({ ruleId: "space-after-punct", category: "Punctuation", match: m[0], start: m.index!, end: m.index! + m[0].length, fix: `${m[1]} ${m[2]}`, rule: "Leave one space after a punctuation mark.", certain: true });
  }
  for (const m of text.matchAll(/([a-z]{2})\.([A-Z][a-z]*)/g)) {
    const s = m.index! + 2;
    out.push({ ruleId: "space-after-punct", category: "Punctuation", match: "." + m[2], start: s, end: s + 1 + m[2].length, fix: ". " + m[2], rule: "Leave one space after a full stop.", certain: true });
  }
  // paragraph without a final full stop
  let offset = 0;
  const lines = text.split("\n");
  lines.forEach((line, idx) => {
    const trimmed = line.trimEnd();
    const words = trimmed.trim().split(/\s+/).filter(Boolean);
    const isTitle = idx === firstNonEmpty(lines) && words.length <= 12;
    if (!isTitle && words.length >= 8 && /[A-Za-z]/.test(trimmed) && !/[.?!:"')]$/.test(trimmed)) {
      const lastWord = /\S+$/.exec(trimmed)![0];
      const s = offset + trimmed.length - lastWord.length;
      out.push({ ruleId: "para-end", category: "Punctuation", match: lastWord, start: s, end: s + lastWord.length, fix: lastWord + ".", rule: "A paragraph ends with a full stop.", certain: true });
    }
    offset += line.length + 1;
  });
  return dedupe(out);
}

// ───────────────────────── تطبيق التصويبات ─────────────────────────

function dedupe(list: RuleFinding[]): RuleFinding[] {
  const sorted = [...list].sort((a, b) => a.start - b.start || b.end - a.end);
  const out: RuleFinding[] = [];
  let lastEnd = -1;
  for (const f of sorted) {
    if (f.start < lastEnd) continue; // ملاحظتان على الموضع نفسه: تبقى الأولى
    out.push(f);
    lastEnd = f.end;
  }
  return out;
}

export function checkText(text: string, lang: "arabic" | "english"): RuleFinding[] {
  return lang === "english" ? checkEnglish(text) : checkArabic(text);
}

/** يطبق ملاحظة واحدة إن كان موضعها ما زال يحمل النص نفسه، وإلا يبحث عن أول ظهور له */
export function applyFinding(text: string, f: RuleFinding, replacement = f.fix ?? ""): string {
  if (text.slice(f.start, f.end) === f.match) return text.slice(0, f.start) + replacement + text.slice(f.end);
  const at = text.indexOf(f.match);
  return at === -1 ? text : text.slice(0, at) + replacement + text.slice(at + f.match.length);
}

/** يطبق كل التصويبات المؤكدة ذات التصويب الواحد (من آخر النص لأوله كي لا تختل المواضع) */
export function applyCertainFixes(text: string, findings: RuleFinding[]): string {
  let out = text;
  for (const f of [...findings].filter((x) => x.certain && x.fix !== null).sort((a, b) => b.start - a.start)) {
    if (out.slice(f.start, f.end) === f.match) out = out.slice(0, f.start) + f.fix + out.slice(f.end);
  }
  return out;
}

/** يصوّب نصاً مولّداً (من الذكاء الاصطناعي) بالقواعد المؤكدة قبل عرضه، دون المساس بما يحتاج نظراً */
export function polishGenerated(text: string, lang: "arabic" | "english"): string {
  let out = text;
  for (let pass = 0; pass < 2; pass++) {
    const fixes = checkText(out, lang).filter((f) => f.certain && f.fix !== null && f.category !== "عامية" && f.ruleId !== "para-end");
    if (!fixes.length) break;
    out = applyCertainFixes(out, fixes);
  }
  return out;
}

export const CATEGORY_TONE: Record<string, "red" | "amber" | "blue" | "violet"> = {
  إملاء: "red", همزات: "red", Spelling: "red", نحو: "violet", Grammar: "violet", ترقيم: "blue", Punctuation: "blue",
  عامية: "amber", أسلوب: "amber", تكرار: "amber", Style: "amber",
};

/** قواعد يلتزم بها النموذج حين يكتب أو يصحّح بالعربية (المدقق يعيد فحص ما يكتبه) */
export const ARABIC_RULES_BRIEF = `قواعد لغوية ملزمة في كل ما تكتبه:
- همزة الوصل في مصادر وأفعال الخماسي والسداسي وأمرها (اعتماد، استخدام، انطلاق) وفي: ابن، اسم، اثنان، امرأة؛ وهمزة القطع في غيرها (إلى، إذا، أو، أنّ، أكثر، إنسان).
- التاء المربوطة منقوطة (الحياة، المدرسة)، والألف المقصورة في (على، حتى، متى، إلى) والياء في (في، الذي، التي).
- لا ألف بعد تنوين الهمزة المسبوقة بألف (بناءً، مساءً)، و«إن شاء الله» ثلاث كلمات، و«لكن، هذا، ذلك» بلا ألف.
- الأفعال الخمسة تُحذف نونها بعد النواصب والجوازم، و«لم» تجزم فتحذف حرف العلة (لم يكنْ)، والنفي في المستقبل بـ«لن» لا «سوف لن».
- علامات الترقيم العربية (، ؛ ؟) ملتصقة بالكلمة قبلها وبعدها مسافة، وواو العطف متصلة بما بعدها.
- لا تصوّب ما هو صحيح، ولا تخترع قاعدة؛ إن كان في المسألة وجهان صحيحان فاذكرهما.`;
