import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DRAW 3 WORDS｜三詞繪畫挑戰",
  description: "抽出三個詞，限時畫出你的腦洞！"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-Hant"><body>{children}</body></html>;
}
