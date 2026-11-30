import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Digital Heroes | Web-to-Print Platform (Level 2)",
  description: "Six print divisions, one owned platform. Labels & Stickers, Race Numbers, MTB Boards, Stamps, Trophies, Laser-cut work.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-industrial-950 text-slate-100 flex flex-col min-h-screen selection:bg-terracotta-500 selection:text-white">
        <Navbar />
        <main className="flex-1 flex flex-col">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
