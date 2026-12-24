import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tiramisu by Tarannum — Fresh Square Tiramisu Boxes",
  description:
    "Handcrafted square tiramisu boxes for home orders, weddings, corporate bulk gifting, and café supply.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,600;0,9..144,700;1,9..144,500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#FAF3E8] text-[#2E1B12]">{children}</body>
    </html>
  );
}
