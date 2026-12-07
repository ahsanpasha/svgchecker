import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kids Color Online — SVG & Image Coloring Studio",
  description:
    "Upload any SVG, WebP, PNG, or JPG coloring page and tap any area to fill with solid colors, gradients, and playful patterns!",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#FDF9F0] text-[#1E293B] font-sans">
        {children}
      </body>
    </html>
  );
}
