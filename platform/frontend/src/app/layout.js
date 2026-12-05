import { Inter, Poppins } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-poppins",
});

export const metadata = {
  title: "Kiku — Smart Animated Keychain Platform",
  description: "Control your ESP32-powered animated OLED keychain over Web Bluetooth.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${poppins.variable}`}>
      <body className="min-h-screen font-sans antialiased selection:bg-neon-cyan selection:text-black">
        {children}
      </body>
    </html>
  );
}
