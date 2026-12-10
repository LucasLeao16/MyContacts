import type { Metadata } from "next";
import { Sora } from "next/font/google";

import Header from "@/components/Header";
import Toaster from "@/components/Toaster";

import "./globals.css";

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MyContacts",
  description: "Agenda de contatos com categorias",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${sora.variable} antialiased`}>
      <body>
        <Toaster />
        <div className="mx-auto w-full max-w-[500px] px-4">
          <Header />
          {children}
        </div>
      </body>
    </html>
  );
}
