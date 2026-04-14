import type { Metadata } from "next";
import { Heebo } from "next/font/google";
import "./globals.css";
import { ClientBoot } from "@/components/ClientBoot";
import { getMetadataBaseUrl } from "@/lib/env/site-url";

const heebo = Heebo({
  subsets: ["latin", "hebrew"],
  variable: "--font-heebo",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: getMetadataBaseUrl(),
  title: {
    default: "תכנון תקציב Pro — תבניות Google Sheets",
    template: "%s | תכנון תקציב Pro",
  },
  description:
    "תבניות תקציב משפחתי בעברית ל-Google Sheets. רכישה חד־פעמית בשקלים, גישה מיידית.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="he" dir="rtl" className={`${heebo.variable} h-full`}>
      <body className="min-h-full font-sans">
        <ClientBoot />
        {children}
      </body>
    </html>
  );
}
