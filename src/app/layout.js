import { IBM_Plex_Sans_Arabic, Almarai } from "next/font/google"; // [NEW] Arabic Fonts
import "./globals.css";

// [NEW] Configure Fonts
const ibmPlexSansArabic = IBM_Plex_Sans_Arabic({
  variable: "--font-ibm-plex",
  weight: ["100", "200", "300", "400", "500", "600", "700"],
  subsets: ["arabic"],
  display: "swap",
});

const almarai = Almarai({
  variable: "--font-almarai",
  weight: ["300", "400", "700", "800"],
  subsets: ["arabic"],
  display: "swap",
});

// [MODIFY] Metadata for Arabic Context
export const metadata = {
  title: "مُلخّص ذكي | Arabic AI Summarizer",
  description: "تلخيص النصوص العربية بدقة وسرعة باستخدام الذكاء الاصطناعي الهجين.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl">
      <body
        className={`${ibmPlexSansArabic.variable} ${almarai.variable} antialiased font-sans bg-background text-foreground`}
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
