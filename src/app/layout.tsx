import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "منصة بَيَان | المساعد الذكي والمصحح الوزاري للتعبير العربي",
  description:
    "منصة وزارية ذكية مدربة على معايير وزارة التربية والتعليم الأردنية (التوجيهي والحادي عشر) لتصحيح التعبير النصي وصور خط اليد (صورتين) مع الشات الذكي وجدولة التدريب.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link
          rel="preconnect"
          href="https://fonts.googleapis.com"
        />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Amiri:ital,wght@0,400;0,700;1,400&family=Cairo:wght@400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#f4f7f6] text-slate-900">
        {children}
      </body>
    </html>
  );
}
