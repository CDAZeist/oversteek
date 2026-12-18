import type { Metadata } from "next";
import "@fontsource/montserrat/900.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "maplibre-gl/dist/maplibre-gl.css";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Wijs het aan. Gevaarlijke plekken op de N-weg | CDA",
  description: "Waar is het gevaarlijk op de provinciale weg in jouw gemeente? Wijs het aan. Een actie van het CDA.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="nl">
      <body>
        <a className="skip" href="#inhoud">Ga direct naar de inhoud</a>
        <Header />
        <main id="inhoud">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
