"use client";

import React, { useRef, useState, useEffect } from "react";
import DictationButton from "@/components/DictationButton";
import SimpleMarkdown from "@/components/SimpleMarkdown";
import {
  Bot,
  Send,
  Sparkles,
  Loader2,
  Compass,
  Feather,
  Quote,
  BookCheck,
  Mail,
  ShieldAlert,
  ArrowUpRight,
  Wand2,
  Trash2,
} from "lucide-react";
import { GradingScale } from "@/data/ministryKnowledgeBase";
import { authFetch } from "@/lib/supabase";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  model?: string;
}

interface MinistryChatCoachProps {
  currentTopic: string;
  scale: GradingScale;
  editorText?: string;
  subject?: "arabic" | "english";
  onInsertIntoEditor?: (text: string) => void;
  compact?: boolean;
}

export default function MinistryChatCoach({
  currentTopic,
  scale,
  editorText = "",
  subject = "arabic",
  onInsertIntoEditor,
  compact = false,
}: MinistryChatCoachProps) {
  const isEn = subject === "english";

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMessages([
      {
        id: "welcome",
        role: "assistant",
        content: isEn
          ? `أهلاً بك في **المعلّم الذكي للغة الإنجليزية في منصة بَيَان** (بذكاء آفاق العلم)! 🇬🇧🎓

موضوعك الإنجليزي الحالي: **«${currentTopic}»**.
اسألني بالعربية أو بالإنجليزية أو اضغط على أحد الأزرار الذكية لأساعدك في:
- تفكيك عنوان الموضوع الإنجليزي وبناء خطة الـ 4 فقرات (Introduction, Body 1, Body 2, Conclusion).
- توليد جمل أكاديمية جاهزة بطريقة **SPERS + PEEL** مع ترجمتها.
- تزويدك بأدوات الربط الذهبية (**Cohesive Devices: Furthermore, However, Consequently**) ومفردات مستوى **B2/C1**.
- **فحص وتصحيح ما تكتبه في المحرر الإنجليزي لحظياً** (قواعد، إملاء، ترقيم) وترفيعه للعلامة الكاملة.`
          : `أهلاً بك في **المعلّم الذكي لمنصة بَيَان** (بذكاء آفاق العلم)! 🎓✨

موضوعك الحالي: **«${currentTopic}»**.
اكتب أي سؤال حر في الأسفل أو اضغط على أحد الأزرار الذكية لأقوم بـ:
- تفكيك أي عنوان وزاري وبناء خطة الـ 18 سطراً المخصصة له.
- توليد خارطة أفكار وجمل فصيحة بطريقة **«فراس مجدي درس إعلام»**.
- ابتكار **صور فنية واستعارات** أو **التوسيع لشاهد قرآني/نبوي/شعري**.
- **قراءة وتصحيح ما تكتبه في المحرر النصي لحظياً** وترفيعه للعلامة الكاملة.`,
        model: "google/gemini-2.5-flash",
      },
    ]);
  }, [isEn, currentTopic]);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const sendPrompt = async (promptText: string) => {
    const clean = promptText.trim();
    if (!clean || isLoading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: clean,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput("");
    setIsLoading(true);

    try {
      const res = await authFetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages
            .filter((m) => m.id !== "welcome")
            .map((m) => ({
              role: m.role,
              content: m.content,
            })),
          currentTopic,
          scale,
          editorText,
          subject,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "تعذّر الاتصال بالمعلم الذكي.");
      }
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: data.reply || "عذراً، لم أتمكن من توليد الرد.",
          model: data.model || "gemini-2.5-flash",
        },
      ]);
    } catch (err: unknown) {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: `⚠️ تنبيه: ${
            err instanceof Error ? err.message : "حدث خطأ في الاتصال بالمعلم الذكي."
          }`,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const quickPrompts = isEn
    ? [
        {
          label: "تفكيك العنوان وخطة الـ 4 فقرات",
          icon: Compass,
          prompt: `حلّل لي موضوع اللغة الإنجليزية (${currentTopic}) واعرض لي خطة الـ 4 فقرات (Introduction, Body 1, Body 2, Conclusion) مع جمل إنجليزية جاهزة ومترجمة.`,
        },
        {
          label: "خارطة «SPERS + PEEL» بالإنجليزية",
          icon: Sparkles,
          prompt: `ولّد لي 5 جمل أكاديمية بمستوى B2/C1 بطريقة SPERS (الفرد، الأسرة والمدرسة، المجتمع والاقتصاد، الحكومة، الإعلام) لموضوع (${currentTopic}) مع ترجمتها للعربية.`,
        },
        {
          label: "أدوات ربط ومفردات ذهبية (C1)",
          icon: Feather,
          prompt: `أعطني أهم المفردات المتقدمة (Collocations) وأدوات الربط الوزارية (Cohesive Devices) المناسبة لموضوع (${currentTopic}) في جمل جاهزة.`,
        },
        ...(editorText.trim().length > 10
          ? [
              {
                label: "افحص وصحّح ما كتبته في المحرر الإنجليزي",
                icon: Wand2,
                prompt: `اقرأ النص الإنجليزي الذي كتبته في المحرر الآن، وبيّن لي كم يستحق من ${
                  scale === "grade11_15" ? "15" : "30"
                }، وما أخطاء الـ Grammar والـ Spelling فيه، وكيف أرفعه للعلامة الكاملة.`,
              },
            ]
          : []),
        {
          label: "قالب الرسالة الرسمية والتقرير (Report & Letter)",
          icon: Mail,
          prompt: `اشرح لي الفرق بين هيكل الرسالة الرسمية (Formal Letter) والتقرير (Report) في امتحان الوزارة مع القوالب الجاهزة لموضوع (${currentTopic}).`,
        },
        {
          label: "قواعد Grammar والترقيم والـ Capitalization",
          icon: BookCheck,
          prompt: "ما أهم قواعد الـ Grammar والـ Spelling والفاصلة بعد أدوات الربط التي يحاسب عليها مصحح الوزارة في التعبير الإنجليزي؟",
        },
      ]
    : [
        {
          label: "تفكيك العنوان وخطة 18 سطراً",
          icon: Compass,
          prompt: `حلّل لي عنوان الموضوع الوزاري (${currentTopic}) بعمق وحدد لي خطة الفقرات الأربع بالتفصيل حتى لا أخرج عن الموضوع وأحصل على العلامة الكاملة.`,
        },
        {
          label: "خارطة «فراس مجدي» لموضوعي",
          icon: Sparkles,
          prompt: `ولّد لي 5 فقرات قصيرة (10 أسطر فصيحة) بطريقة فراس مجدي درس إعلام (الفرد، الأسرة، المجتمع، الدين، الإعلام) مخصصة لموضوع: (${currentTopic}).`,
        },
        {
          label: "صور فنية واستعارات مبتكرة",
          icon: Feather,
          prompt: `ابتكر لي 5 صور فنية وتشبيهات واستعارات بليغة جاهزة للإدراج في موضوع: (${currentTopic}).`,
        },
        {
          label: "شواهد مع التوسيع والتمهيد",
          icon: Quote,
          prompt: `أعطني آية قرآنية وحديثاً شريفاً وبيت شعر تناسب موضوع (${currentTopic}) مع كتابة سطر التمهيد (التوسيع للشاهد) وسطر التعليق لكل شاهد.`,
        },
        ...(editorText.trim().length > 10
          ? [
              {
                label: "افحص وصحّح ما كتبته في المحرر",
                icon: Wand2,
                prompt: `اقرأ النص الذي كتبته في المحرر الآن، وبيّن لي كم يستحق من ${
                  scale === "grade11_15" ? "15" : "30"
                }، وما الأخطاء الإملائية أو الأسلوبية فيه، وكيف أرفعه للعلامة الكاملة.`,
              },
            ]
          : []),
        {
          label: "قالب الرسالة الشخصية (30/30)",
          icon: Mail,
          prompt: `اكتب لي نموذج رسالة شخصية وزارية كاملة الأركان الخمسة بمستوى 30/30 حول موضوع: (${currentTopic}).`,
        },
        {
          label: "قواعد الهمزات والتاء والترقيم",
          icon: BookCheck,
          prompt: "لخّص لي أهم قواعد الهمزات والتاء المربوطة والهاء وعلامات الترقيم التي يحاسب عليها المصحح الوزاري مع أمثلة.",
        },
        {
          label: "العقوبات الوزارية الحاسمة",
          icon: ShieldAlert,
          prompt: "ما العقوبات الوزارية الحاسمة في تصحيح التعبير لصفوف الحادي عشر والتوجيهي وكيف أتجنبها؟",
        },
      ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
      <div
        className={`bg-gradient-to-l ${
          isEn
            ? "from-blue-900 via-indigo-900 to-slate-900"
            : "from-emerald-800 via-teal-800 to-slate-900"
        } text-white p-4 flex items-center justify-between`}
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center">
            <Bot className="w-6 h-6 text-emerald-300" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-sm sm:text-base">
                {isEn
                  ? "المعلّم الذكي للتعبير الإنجليزي (AI English Coach)"
                  : "المعلّم الذكي في منصة بَيَان"}
              </h3>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-400/20 text-emerald-200 border border-emerald-400/30">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                ذكاء آفاق العلم
              </span>
            </div>
            <p className="text-[11px] text-slate-200">
              {isEn
                ? "مدرّب ذكي على معايير وزارة التربية والتعليم الأردنية (High Note & Tawjihi Action Pack)"
                : "ذكاء اصطناعي حيّ مدرّب على معايير وزارة التربية والتعليم الأردنية"}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMessages((prev) => [prev[0]])}
          className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition"
          title="مسح المحادثة"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <div className="p-3 bg-slate-50 border-b border-slate-200 flex flex-wrap gap-1.5">
        {quickPrompts.map((qp, idx) => {
          const Icon = qp.icon;
          return (
            <button
              key={idx}
              type="button"
              disabled={isLoading}
              onClick={() => sendPrompt(qp.prompt)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-slate-700 hover:text-emerald-900 text-xs font-bold transition shadow-2xs disabled:opacity-50"
            >
              <Icon className="w-3.5 h-3.5 text-emerald-600" />
              <span>{qp.label}</span>
            </button>
          );
        })}
      </div>

      <div
        ref={chatContainerRef}
        className={`p-4 space-y-4 overflow-y-auto bg-[#f8fafc] ${
          compact ? "max-h-[430px]" : "max-h-[560px]"
        }`}
      >
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${
              msg.role === "user" ? "justify-start" : "justify-end"
            }`}
          >
            <div
              className={`max-w-[92%] rounded-2xl p-4 text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-emerald-700 text-white rounded-tr-xs"
                  : "bg-white border border-slate-200 text-slate-800 rounded-tl-xs shadow-xs"
              }`}
            >
              <SimpleMarkdown text={msg.content} />
              {msg.role === "assistant" &&
                onInsertIntoEditor &&
                msg.id !== "welcome" && (
                  <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span className="text-[10px] text-slate-400">ذكاء آفاق العلم</span>
                    <button
                      type="button"
                      onClick={() => onInsertIntoEditor(msg.content)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-900 bg-emerald-50 px-2.5 py-1 rounded-lg transition"
                    >
                      <ArrowUpRight className="w-3.5 h-3.5" />
                      <span>إدراج في المحرر النصي</span>
                    </button>
                  </div>
                )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-end">
            <div className="bg-white border border-emerald-200 rounded-2xl px-4 py-3 text-xs font-bold text-emerald-800 flex items-center gap-2 shadow-xs">
              <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
              <span>يكتب المعلّم إجابتك الآن…</span>
            </div>
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendPrompt(input);
        }}
        className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
      >
        <DictationButton lang={isEn ? "english" : "arabic"} value={input} onChange={setInput} textareaRef={inputRef} size="sm" />
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            isEn
              ? "اسأل بالعربية أو بالإنجليزية عن أي موضوع تعبير إنجليزي، أو أرسل جملة لتصحيحها..."
              : "اكتب أي سؤال للمعلّم الذكي أو اطلب فقرة أو شاهداً أو تصحيحاً..."
          }
          className="flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs transition"
        >
          <Send className="w-4 h-4" />
          <span>إرسال</span>
        </button>
      </form>
    </div>
  );
}
