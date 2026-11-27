import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Taiwanese Corporate Bankruptcy Risk Analysis",
  description:
    "Executive Risk Intelligence Dashboard untuk Pemantauan Risiko Kebangkrutan Korporasi Taiwan",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="dark">
      <body className="min-h-screen bg-[#080c14] text-slate-100 antialiased selection:bg-sky-500/30 selection:text-sky-100">
        {children}
      </body>
    </html>
  );
}
