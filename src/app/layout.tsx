import type { Metadata, Viewport } from "next";
import "@fontsource/be-vietnam-pro/vietnamese-400.css";
import "@fontsource/be-vietnam-pro/latin-400.css";
import "@fontsource/be-vietnam-pro/vietnamese-600.css";
import "@fontsource/be-vietnam-pro/latin-600.css";
import "@fontsource/noto-serif/vietnamese-700.css";
import "@fontsource/noto-serif/latin-700.css";
import "./spring.css";
import "./living-world.css";

export const metadata: Metadata = {
  title: "LỘC — Vạn Giới Khai Xuân",
  description: "Du xuân trong một làng Việt, chơi hội, ghi dấu và gửi lời chúc.",
  manifest: "/loc.webmanifest",
  appleWebApp: { capable: true, title: "LỘC" },
  icons: { icon: "/assets/loc-192.png", apple: "/assets/loc-192.png" },
};

export const viewport: Viewport = { themeColor: "#24151d", viewportFit: "cover" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="vi"><body>{children}</body></html>;
}
