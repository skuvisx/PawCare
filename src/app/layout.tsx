import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { PawCareProvider } from "@/context/PawCareContext";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "PawCare Pluit — Sistem Terintegrasi Pet Shop & Grooming",
  description:
    "Platform Enterprise Architecture (EAP & Zachman Framework) untuk operasional Pet Shop, POS, Booking Grooming, Inventaris, CRM, dan Manajemen Proyek TI PawCare Pluit, Jakarta Utara.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${plusJakarta.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#FAF8F5] text-[#1C2420] font-sans selection:bg-[#1B4D3E]/15 selection:text-[#1B4D3E]">
        <PawCareProvider>{children}</PawCareProvider>
      </body>
    </html>
  );
}
