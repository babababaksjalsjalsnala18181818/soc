import { Space_Grotesk, Inter } from "next/font/google";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import Providers from "@/components/Providers";
import Navbar from "@/components/Navbar";
import "./globals.css";

const display = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["500", "600", "700"],
});
const body = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["400", "500", "600"],
});

export const metadata = {
  title: "yankı — Discord ile bağlan",
  description: "Discord kimliğinle giriş yap, paylaş, mesajlaş, keşfet.",
};

export default async function RootLayout({ children }) {
  const session = await getServerSession(authOptions);

  return (
    <html lang="tr">
      <body className={`${display.variable} ${body.variable} font-body min-h-screen`}>
        <Providers session={session}>
          {session ? <Navbar /> : null}
          <main className={session ? "pb-20 md:pb-8 md:pl-20" : ""}>{children}</main>
        </Providers>
      </body>
    </html>
  );
}
