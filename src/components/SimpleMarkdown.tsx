"use client";
/** عرض خفيف لردود المعلّم: عناوين، نقاط، قوائم مرقّمة، وخط عريض — بلا مكتبات وبلا HTML خام. */
import React from "react";

function inline(text: string, key: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((p, i) =>
    p.startsWith("**") && p.endsWith("**") ? (
      <strong key={`${key}-${i}`} className="font-extrabold text-slate-900">{p.slice(2, -2)}</strong>
    ) : (
      <React.Fragment key={`${key}-${i}`}>{p}</React.Fragment>
    )
  );
}

export default function SimpleMarkdown({ text }: { text: string }) {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const out: React.ReactNode[] = [];
  lines.forEach((raw, i) => {
    const line = raw.trimEnd();
    if (!line.trim()) {
      out.push(<div key={i} className="h-2" />);
      return;
    }
    const h = /^\s*#{1,4}\s+(.*)$/.exec(line);
    if (h) {
      out.push(<p key={i} className="mt-1 font-extrabold text-emerald-900">{inline(h[1], `h${i}`)}</p>);
      return;
    }
    const b = /^\s*[-*•]\s+(.*)$/.exec(line);
    if (b) {
      out.push(
        <p key={i} className="flex gap-2">
          <span className="text-emerald-600" aria-hidden>•</span>
          <span>{inline(b[1], `b${i}`)}</span>
        </p>
      );
      return;
    }
    const n = /^\s*(\d+|[٠-٩]+)[.)]\s+(.*)$/.exec(line);
    if (n) {
      out.push(
        <p key={i} className="flex gap-2">
          <span className="font-extrabold text-emerald-700">{n[1]}.</span>
          <span>{inline(n[2], `n${i}`)}</span>
        </p>
      );
      return;
    }
    out.push(<p key={i}>{inline(line, `p${i}`)}</p>);
  });
  return <div className="space-y-0.5 leading-7">{out}</div>;
}
