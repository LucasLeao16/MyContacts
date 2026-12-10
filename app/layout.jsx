import { Sora } from "next/font/google";

import Header from "@/components/Header";
import ToastContainer from "@/components/Toast/ToastContainer";

import "./globals.css";

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
});

export const metadata = {
  title: "MyContacts",
  description: "Agenda de contatos com categorias",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR" className={`${sora.variable} antialiased`}>
      <body>
        <ToastContainer />
        <div className="mx-auto w-full max-w-[500px] px-4">
          <Header />
          {children}
        </div>
      </body>
    </html>
  );
}
