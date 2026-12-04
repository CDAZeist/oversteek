import type { Metadata } from "next";
import "@fontsource/montserrat/400.css";
import "@fontsource/montserrat/600.css";
import "@fontsource/montserrat/800.css";
import "maplibre-gl/dist/maplibre-gl.css";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "De gevaarlijkste oversteek van jouw gemeente | CDA",
  description: "Nomineer de gevaarlijkste oversteek op een provinciale weg in jouw gemeente.",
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
