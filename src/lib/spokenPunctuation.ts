/**
 * الإملاء الصوتي: يحوّل الكلمات المنطوقة إلى علامات ترقيم وأوامر تحرير، ثم يضبط المسافات حولها.
 *   «فاصلة» ← «،»   «نقطة» ← «.»   «علامة استفهام» ← «؟»   «فقرة جديدة» ← فقرة بمسافة بادئة …
 * تبقى الكلمة كلمةً حين يدل السياق على معناها: «نقطة مهمة»، «في هذه النقطة»، «a period of time».
 */

export type DictationLang = "arabic" | "english";

const DELETE_WORD = "\u0000DEL\u0000";
type Cmd = { phrases: string[]; out: string; keepIf?: (prev: string, next: string) => boolean };

const AR_NUQTA_NOUN_NEXT = /^(مهمة|مهمه|أساسية|اساسية|اساسيه|جوهرية|تحول|تحوّل|البداية|البدايه|الانطلاق|انطلاق|الضعف|ضعف|القوة|قوة|التقاء|الالتقاء|الماء|الغليان|التجمد|الانصهار|الصفر|الأصل|الاصل|ارتكاز|الارتكاز|مركزية|فاصلة|فاصله|حاسمة|نظام|النظام|البيع|تفتيش|في|من|على|أخرى|اخرى|ثانية|أولى|اولى|الأولى|الاولى|الثانية)$/;
const AR_NUQTA_NOUN_PREV = /^(في|عند|هذه|هذي|تلك|كل|أول|اول|آخر|اخر|إلى|الى|من|أي|اي|أهم|اهم|عن|على)$/;

const ARABIC: Cmd[] = [
  { phrases: ["فاصلة منقوطة", "فاصله منقوطه", "فاصلة منقوطه", "فاصله منقوطة"], out: "؛" },
  { phrases: ["علامة استفهام", "علامه استفهام", "إشارة استفهام", "اشارة استفهام", "اشاره استفهام", "علامة سؤال", "علامه سؤال"], out: "؟" },
  { phrases: ["علامة تعجب", "علامه تعجب", "إشارة تعجب", "اشارة تعجب", "اشاره تعجب"], out: "!" },
  { phrases: ["نقطتين رأسيتين", "نقطتان رأسيتان", "نقطتين راسيتين", "نقطتين فوق بعض", "نقطتين", "نقطتان", "نقطتان فوق بعض"], out: ":" },
  { phrases: ["ثلاث نقاط", "ثلاث نقط", "نقاط الحذف", "علامة حذف"], out: "…" },
  { phrases: ["فقرة جديدة", "فقره جديده", "فقرة جديده", "فقره جديدة", "بداية فقرة", "بدايه فقره"], out: "\n\n    " },
  { phrases: ["سطر جديد", "على سطر جديد", "سطر جديده", "انزل سطر", "نزل سطر"], out: "\n" },
  { phrases: ["افتح قوس", "فتح قوس", "قوس مفتوح", "افتح القوس"], out: "(" },
  { phrases: ["اغلق قوس", "أغلق قوس", "سكر قوس", "سكّر قوس", "قفل قوس", "قوس مغلق", "اغلق القوس", "أغلق القوس", "سكر القوس"], out: ")" },
  { phrases: ["افتح تنصيص", "افتح علامة تنصيص", "فتح تنصيص", "افتح اقتباس", "بداية اقتباس", "بدايه اقتباس", "افتح علامتي تنصيص"], out: "«" },
  { phrases: ["اغلق تنصيص", "أغلق تنصيص", "سكر تنصيص", "اغلق علامة تنصيص", "أغلق علامة تنصيص", "نهاية اقتباس", "نهايه اقتباس", "اغلق اقتباس", "أغلق اقتباس", "سكر اقتباس"], out: "»" },
  { phrases: ["امسح آخر كلمة", "امسح اخر كلمة", "امسح اخر كلمه", "احذف آخر كلمة", "احذف اخر كلمة", "احذف اخر كلمه", "امسح الكلمة", "امسح الكلمه"], out: DELETE_WORD },
  { phrases: ["شرطة", "شرطه", "شحطة", "شحطه"], out: " – " },
  { phrases: ["فاصلة", "فاصله", "فاصلا"], out: "،" },
  {
    phrases: ["نقطة آخر السطر", "نقطة نهاية", "نقطه نهايه", "نقطة", "نقطه"],
    out: ".",
    keepIf: (prev, next) => AR_NUQTA_NOUN_NEXT.test(next) || AR_NUQTA_NOUN_PREV.test(prev),
  },
];

const ENGLISH: Cmd[] = [
  { phrases: ["semicolon", "semi colon", "semi-colon"], out: ";" },
  { phrases: ["question mark"], out: "?" },
  { phrases: ["exclamation mark", "exclamation point"], out: "!" },
  { phrases: ["colon"], out: ":" },
  { phrases: ["comma"], out: "," },
  { phrases: ["full stop", "full-stop"], out: "." },
  { phrases: ["period"], out: ".", keepIf: (prev, next) => /^(a|the|this|that|each|every|long|short|trial|grace|same|first|second|whole)$/i.test(prev) || /^(of|in|when|during)$/i.test(next) },
  { phrases: ["dot dot dot", "ellipsis"], out: "…" },
  { phrases: ["new paragraph", "next paragraph"], out: "\n\n" },
  { phrases: ["new line", "next line", "newline"], out: "\n" },
  { phrases: ["open bracket", "open parenthesis", "open paren", "open brackets"], out: "(" },
  { phrases: ["close bracket", "close parenthesis", "close paren", "close brackets"], out: ")" },
  { phrases: ["open quote", "begin quote", "open quotes", "quote unquote"], out: "“" },
  { phrases: ["close quote", "end quote", "close quotes", "unquote"], out: "”" },
  { phrases: ["delete last word", "delete that word", "scratch that", "delete word"], out: DELETE_WORD },
  { phrases: ["dash"], out: " – " },
  { phrases: ["hyphen"], out: "-" },
];

/** قائمة الأوامر لعرضها للطالب */
export const DICTATION_HELP: Record<DictationLang, { say: string; writes: string }[]> = {
  arabic: [
    { say: "فاصلة", writes: "،" }, { say: "فاصلة منقوطة", writes: "؛" }, { say: "نقطة", writes: "." },
    { say: "نقطتين", writes: ":" }, { say: "علامة استفهام", writes: "؟" }, { say: "علامة تعجب", writes: "!" },
    { say: "ثلاث نقاط", writes: "…" }, { say: "افتح تنصيص / أغلق تنصيص", writes: "« »" }, { say: "افتح قوس / أغلق قوس", writes: "( )" },
    { say: "سطر جديد", writes: "↵" }, { say: "فقرة جديدة", writes: "فقرة + مسافة بادئة" }, { say: "امسح آخر كلمة", writes: "⌫" },
  ],
  english: [
    { say: "comma", writes: "," }, { say: "full stop / period", writes: "." }, { say: "question mark", writes: "?" },
    { say: "exclamation mark", writes: "!" }, { say: "colon / semicolon", writes: ": ;" }, { say: "open quote / close quote", writes: "“ ”" },
    { say: "open bracket / close bracket", writes: "( )" }, { say: "new line", writes: "↵" }, { say: "new paragraph", writes: "¶" },
    { say: "delete last word", writes: "⌫" },
  ],
};

const ATTACH_LEFT = /^[،؛:.؟!…),»”;?!]/; // تلتصق بما قبلها
const OPENERS = /[(«“]$/;

function escapeRe(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** يحوّل مقطعاً منطوقاً إلى قطع: نص عادي أو علامة/أمر */
function tokenize(segment: string, lang: DictationLang): string[] {
  const cmds = lang === "english" ? ENGLISH : ARABIC;
  const words = segment.trim().split(/\s+/).filter(Boolean);
  const all = cmds.flatMap((c) => c.phrases.map((p) => ({ p: p.split(" "), c }))).sort((a, b) => b.p.length - a.p.length);
  const out: string[] = [];
  let buf: string[] = [];
  const flush = () => {
    if (buf.length) out.push(buf.join(" "));
    buf = [];
  };
  for (let i = 0; i < words.length; ) {
    const hit = all.find(({ p }) => p.every((w, k) => (words[i + k] ?? "").toLowerCase().replace(/[.,!?]$/, "") === w.toLowerCase()));
    if (hit) {
      const prev = (buf.at(-1) ?? "").replace(/[.,!?]$/, "");
      const next = (words[i + hit.p.length] ?? "").replace(/[.,!?]$/, "");
      if (!hit.c.keepIf?.(prev, next)) {
        flush();
        out.push("\u0001" + hit.c.out);
        i += hit.p.length;
        continue;
      }
    }
    buf.push(words[i]);
    i++;
  }
  flush();
  return out;
}

/** يدمج نصاً جديداً في موضع المؤشر مع ضبط المسافات حول العلامات */
export function insertDictation(value: string, caret: number, segment: string, lang: DictationLang, commandsOn = true): { value: string; caret: number } {
  let before = value.slice(0, caret);
  const after = value.slice(caret);
  const pieces = commandsOn ? tokenize(segment, lang) : [segment.trim()];

  for (const piece of pieces) {
    if (!piece) continue;
    if (piece.startsWith("\u0001")) {
      const sym = piece.slice(1);
      if (sym === DELETE_WORD) {
        before = before.replace(/\s*\S+\s*$/, "");
        if (before && !/\s$/.test(before)) before += " ";
        continue;
      }
      if (sym.startsWith("\n")) {
        before = before.replace(/[ \t]+$/, "") + sym;
        continue;
      }
      if (ATTACH_LEFT.test(sym)) {
        before = before.replace(/[ \t]+$/, "") + sym + " ";
        continue;
      }
      if (/^[(«“]$/.test(sym)) {
        before = before + (before && !/[\s(«]$/.test(before) ? " " : "") + sym;
        continue;
      }
      before = before.replace(/[ \t]+$/, "") + sym; // شرطة
      continue;
    }
    let text = piece;
    if (lang === "english") {
      text = text.replace(/\bi\b/g, "I");
      if (!before.trim() || /[.?!]\s*$|\n\s*$/.test(before)) text = text[0].toUpperCase() + text.slice(1);
    }
    const needSpace = before.length > 0 && !/[\s]$/.test(before) && !OPENERS.test(before);
    before += (needSpace ? " " : "") + text;
  }
  // مسافة واحدة قبل النص التالي إن لزم
  let joinAfter = after;
  if (after && /^[^\s،؛:.؟!,;?!)»]/.test(after) && !/\s$/.test(before)) joinAfter = " " + after;
  if (/ $/.test(before) && /^\s/.test(after)) before = before.replace(/ $/, "");
  return { value: before + joinAfter, caret: before.length };
}

/** معاينة المقطع المؤقت كما سيُكتب (لعرضه أثناء الكلام) */
export function previewDictation(segment: string, lang: DictationLang, commandsOn = true): string {
  return insertDictation("", 0, segment, lang, commandsOn).value.trim();
}
