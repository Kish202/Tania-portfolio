import Providers from "./providers";
import "./globals.css";

export const metadata = {
  title: "Taniah's Portfolio",
  description: "Software Developer & ML Enthusiast",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
