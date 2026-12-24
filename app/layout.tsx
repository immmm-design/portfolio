import type { Metadata } from "next";
import { Fraunces, Geist } from "next/font/google";
import "./globals.css";
import { siteConfig } from "@/data/config";

const siteUrl = "https://portfolio1-zeta-olive.vercel.app";

// Fraunces, a soft display serif, sets the name and section titles; Geist
// carries everything else.
const fraunces = Fraunces({
  subsets: ["latin"],
  axes: ["opsz", "SOFT"],
  variable: "--font-fraunces",
  display: "swap",
});

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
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
  image: `${siteUrl}/ivan-makarenko.jpg`,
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
    <html lang="en" className={`dark ${fraunces.variable} ${geist.variable}`} suppressHydrationWarning>
      <head>
        {/* Dark is the default; a stored choice of light is applied before first paint. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{if(localStorage.getItem("ivan-theme")==="light"){document.documentElement.classList.remove("dark")}}catch(e){}})();`,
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
