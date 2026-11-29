import fs from "fs";
import path from "path";

export interface AIMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

function loadEnvKeyFallback(): string {
  if (process.env.OPENROUTER_API_KEY?.trim()) {
    return process.env.OPENROUTER_API_KEY.trim();
  }
  if (process.env.VITE_OPENROUTER_API_KEY?.trim()) {
    return process.env.VITE_OPENROUTER_API_KEY.trim();
  }
  if (process.env.GEMINI_API_KEY?.trim()) {
    return process.env.GEMINI_API_KEY.trim();
  }
  if (process.env.GOOGLE_API_KEY?.trim()) {
    return process.env.GOOGLE_API_KEY.trim();
  }

  try {
    const envPath = path.join(process.cwd(), ".env.local");
    if (fs.existsSync(envPath)) {
      const content = fs.readFileSync(envPath, "utf8");
      const orMatch = content.match(
        /(?:OPENROUTER_API_KEY|VITE_OPENROUTER_API_KEY)\s*=\s*([^\s#]+)/
      );
      if (orMatch?.[1]) return orMatch[1].trim();
      const gemMatch = content.match(
        /(?:GEMINI_API_KEY|GOOGLE_API_KEY)\s*=\s*([^\s#]+)/
      );
      if (gemMatch?.[1]) return gemMatch[1].trim();
    }
  } catch {
    // ignore fs errors
  }

  return "";
}

export function resolveActiveApiKey(clientKey?: string): string {
  if (clientKey && clientKey.trim().length > 10) {
    return clientKey.trim();
  }
  return loadEnvKeyFallback();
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

function stripBase64DataUrl(dataUrl: string): {
  mimeType: string;
  base64Data: string;
  fullDataUrl: string;
} {
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (match) {
    return {
      mimeType: match[1],
      base64Data: match[2],
      fullDataUrl: dataUrl,
    };
  }
  return {
    mimeType: "image/jpeg",
    base64Data: dataUrl,
    fullDataUrl: `data:image/jpeg;base64,${dataUrl}`,
  };
}

export async function callGeminiAI(options: {
  systemInstruction?: string;
  messages?: AIMessage[];
  userPrompt?: string;
  images?: string[];
  jsonMode?: boolean;
  maxTokens?: number;
  temperature?: number;
  clientApiKey?: string;
}): Promise<{ text: string; provider: string; model: string }> {
  const {
    systemInstruction = "",
    messages = [],
    userPrompt = "",
    images = [],
    jsonMode = false,
    maxTokens = 1600,
    temperature = 0.35,
    clientApiKey,
  } = options;

  const apiKey = resolveActiveApiKey(clientApiKey);
  if (!apiKey) {
    throw new Error("NO_API_KEY_CONFIGURED");
  }

  const isOpenRouter = apiKey.startsWith("sk-or-");

  if (isOpenRouter) {
    const models = [
      "google/gemini-2.5-flash",
      "google/gemini-2.0-flash-exp:free",
      "google/gemma-3-27b-it:free",
      "meta-llama/llama-3.3-70b-instruct:free",
    ];
    let lastError = "";

    for (const model of models) {
      let currentMaxTokens = Math.min(maxTokens, 1800);

      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const orMessages: Record<string, unknown>[] = [];
          if (systemInstruction) {
            orMessages.push({
              role: "system",
              content: systemInstruction,
            });
          }

          if (messages.length > 0) {
            for (const m of messages) {
              orMessages.push({
                role: m.role,
                content: m.content,
              });
            }
          }

          if (userPrompt || images.length > 0) {
            const finalUserPrompt = jsonMode
              ? `${userPrompt}\n\nIMPORTANT: Return compact minified JSON on a single line without markdown code blocks or extra whitespace.`
              : userPrompt;

            if (images.length > 0) {
              const contentParts: Record<string, unknown>[] = [];
              if (finalUserPrompt) {
                contentParts.push({ type: "text", text: finalUserPrompt });
              }
              for (const img of images) {
                const parsed = stripBase64DataUrl(img);
                contentParts.push({
                  type: "image_url",
                  image_url: { url: parsed.fullDataUrl },
                });
              }
              orMessages.push({
                role: "user",
                content: contentParts,
              });
            } else if (finalUserPrompt) {
              orMessages.push({
                role: "user",
                content: finalUserPrompt,
              });
            }
          }

          const bodyPayload: Record<string, unknown> = {
            model,
            messages: orMessages,
            max_tokens: currentMaxTokens,
            temperature,
            reasoning: { max_tokens: 0, exclude: true },
          };

          if (jsonMode && model.startsWith("google/gemini")) {
            bodyPayload.response_format = { type: "json_object" };
          }

          const res = await fetch(
            "https://openrouter.ai/api/v1/chat/completions",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${apiKey}`,
                "HTTP-Referer": "http://localhost:3005",
                "X-Title": "Bayan Ministry Platform",
              },
              body: JSON.stringify(bodyPayload),
              cache: "no-store",
            }
          );

          const data = await res.json();
          if (!res.ok) {
            const errMsg = data?.error?.message || `HTTP ${res.status}`;
            lastError = errMsg;

            const affordMatch = errMsg.match(/can only afford\s+(\d+)/i);
            if (affordMatch && attempt === 0) {
              const affordable = parseInt(affordMatch[1], 10);
              if (affordable >= 350) {
                currentMaxTokens = Math.max(350, affordable - 80);
                continue;
              }
            }
            break;
          }

          const text = data?.choices?.[0]?.message?.content || "";
          if (text) {
            return { text, provider: "openrouter", model };
          }
        } catch (err: unknown) {
          lastError = err instanceof Error ? err.message : String(err);
          break;
        }
      }
    }

    throw new Error(`OpenRouter AI Error: ${lastError}`);
  }

  const geminiModels = ["gemini-2.5-flash", "gemini-2.0-flash"];
  let lastGemError = "";

  for (const model of geminiModels) {
    try {
      const contents: Record<string, unknown>[] = [];

      if (messages.length > 0) {
        for (const m of messages) {
          if (m.role === "system") continue;
          contents.push({
            role: m.role === "assistant" ? "model" : "user",
            parts: [{ text: m.content }],
          });
        }
      }

      if (userPrompt || images.length > 0) {
        const parts: Record<string, unknown>[] = [];
        if (userPrompt) {
          parts.push({ text: userPrompt });
        }
        for (const img of images) {
          const parsed = stripBase64DataUrl(img);
          parts.push({
            inlineData: {
              mimeType: parsed.mimeType,
              data: parsed.base64Data,
            },
          });
        }
        contents.push({
          role: "user",
          parts,
        });
      }

      const payload: Record<string, unknown> = {
        contents,
        generationConfig: {
          temperature,
          maxOutputTokens: maxTokens,
          ...(jsonMode ? { responseMimeType: "application/json" } : {}),
        },
      };

      if (systemInstruction) {
        payload.systemInstruction = {
          parts: [{ text: systemInstruction }],
        };
      }

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
          apiKey
        )}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          cache: "no-store",
        }
      );

      const data = await res.json();
      if (!res.ok) {
        lastGemError = data?.error?.message || `HTTP ${res.status}`;
        continue;
      }

      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
      if (text) {
        return { text, provider: "google-gemini", model };
      }
    } catch (err: unknown) {
      lastGemError = err instanceof Error ? err.message : String(err);
    }
  }

  throw new Error(`Gemini API Error: ${lastGemError}`);
}
