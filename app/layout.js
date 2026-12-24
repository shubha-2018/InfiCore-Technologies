import "./globals.css";

export const metadata = {
  title: "InfiCore Technologies — Web, Mobile App, Game & E-Governance Development",
  description:
    "InfiCore Technologies is a full-stack software company in India building web, mobile, Flutter, AR/VR, game and enterprise solutions for government departments, startups and growing brands.",
  icons: { icon: "/logo.png", apple: "/logo.png" },
};

export const viewport = {
  themeColor: "#0b1220",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Sora:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
