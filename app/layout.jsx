import "./globals.css";

export const metadata = {
  title: "BLCV Product Strategist Dashboard",
  description: "BLCV strategy score, competitor comparison, holdings, sectors, alerts and source status.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
