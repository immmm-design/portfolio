import type { Metadata } from "next";
import { Archivo, B612 } from "next/font/google";
import "./globals.css";
import { siteConfig } from "@/data/config";

const siteUrl = "https://portfolio1-zeta-olive.vercel.app";

// Archivo carries headings and body (its width axis gives the condensed
// display cuts); B612, drawn for Airbus cockpit displays, letters the
// drawing annotations.
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

const b612 = B612({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-b612",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: siteConfig.title,
  description: siteConfig.description,
  alternates: { canonical: "/" },
  openGraph: {
    title: siteConfig.title,
    description: siteConfig.description,
    url: siteUrl,
    siteName: "Ivan Makarenko",
    type: "profile",
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.description,
  },
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Ivan Makarenko",
  jobTitle: "Technical Product Manager",
  description: siteConfig.description,
  url: siteUrl,
  image: `${siteUrl}/me-photo.jpg`,
  email: `mailto:${siteConfig.email}`,
  telephone: siteConfig.phone,
  address: {
    "@type": "PostalAddress",
    addressLocality: "New York",
    addressRegion: "NY",
    addressCountry: "US",
  },
  alumniOf: [
    {
      "@type": "CollegeOrUniversity",
      name: "Columbia University, School of Professional Studies",
    },
    {
      "@type": "CollegeOrUniversity",
      name: "Arizona State University, Ira A. Fulton Schools of Engineering",
    },
  ],
  knowsAbout: [
    "Technical Product Management",
    "Robotics",
    "Hardware Product Development",
    "Manufacturing",
    "Design for Manufacturing",
    "AI-Enabled Products",
    "Large Language Model Applications",
  ],
  sameAs: [siteConfig.linkedin],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${archivo.variable} ${b612.variable}`} suppressHydrationWarning>
      <head>
        {/* Applies the stored theme, else the system preference, before first paint. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var d=false;try{var t=localStorage.getItem("ivan-theme");d=t?t==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches}catch(e){}if(d){document.documentElement.classList.add("dark")}})();`,
          }}
        />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
