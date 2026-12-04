import { callPlatformAI, type PlatformMessage } from "./platformAi";

export interface AIMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

function balanceTruncatedJson(input: string): string {
  let str = input.trim();
  // Remove trailing incomplete key/value after last comma if string is open
  let inString = false;
  let escape = false;
  const stack: string[] = [];

  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (escape) {
      escape = false;
      continue;
    }
    if (ch === "\\") {
      escape = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (!inString) {
      if (ch === "{") stack.push("}");
      else if (ch === "[") stack.push("]");
      else if (ch === "}" || ch === "]") {
        if (stack.length > 0 && stack[stack.length - 1] === ch) {
          stack.pop();
        }
      }
    }
  }

  if (inString) {
    str += '"';
  }
  str = str.replace(/,\s*$/, "");
  while (stack.length > 0) {
    str += stack.pop();
  }
  return str;
}

export function parseResilientJson<T = Record<string, unknown>>(raw: string): T {
  let cleaned = raw
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();

  const firstBrace = cleaned.indexOf("{");
  if (firstBrace !== -1) {
    cleaned = cleaned.slice(firstBrace);
  }
  const lastBrace = cleaned.lastIndexOf("}");
  const Candidate =
    lastBrace !== -1 ? cleaned.slice(0, lastBrace + 1) : cleaned;

  try {
    return JSON.parse(Candidate) as T;
  } catch {
    const repaired = Candidate.replace(/,\s*([\]}])/g, "$1").replace(
      /\r\n/g,
      "\\n"
    );
    try {
      return JSON.parse(repaired) as T;
    } catch {
      const balanced = balanceTruncatedJson(cleaned).replace(
        /,\s*([\]}])/g,
        "$1"
      );
      return JSON.parse(balanced) as T;
    }
  }
}

function toDataUrl(img: string): string {
  return /^data:image\//.test(img) ? img : `data:image/jpeg;base64,${img}`;
}

/**
 * All AI goes through the main platform's `platform-ai` function (Gemini with fallbacks), paid with
 * ذروة العلم's keys on its server: no key in this project, none in the browser.
 */
export async function callGeminiAI(options: {
  systemInstruction?: string;
  messages?: AIMessage[];
  userPrompt?: string;
  images?: string[];
  jsonMode?: boolean;
  maxTokens?: number;
  temperature?: number;
  /** the signed-in user's token, forwarded from the request (bearerFrom) */
  accessToken: string;
}): Promise<{ text: string; provider: string; model: string }> {
  const {
    systemInstruction = "",
    messages = [],
    userPrompt = "",
    images = [],
    jsonMode = false,
    maxTokens = 1600,
    temperature = 0.35,
    accessToken,
  } = options;

  const out: PlatformMessage[] = messages
    .filter((m) => m.role !== "system")
    .map((m) => ({ role: m.role, content: m.content }));

  const prompt = jsonMode && userPrompt
    ? `${userPrompt}\n\nIMPORTANT: Return compact minified JSON on a single line without markdown code blocks or extra whitespace.`
    : userPrompt;
  if (images.length > 0) {
    out.push({
      role: "user",
      content: [
        ...(prompt ? [{ type: "text" as const, text: prompt }] : []),
        ...images.map((img) => ({ type: "image_url" as const, image_url: { url: toDataUrl(img) } })),
      ],
    });
  } else if (prompt) {
    out.push({ role: "user", content: prompt });
  }

  return callPlatformAI({ accessToken, system: systemInstruction, messages: out, maxTokens, temperature });
}
