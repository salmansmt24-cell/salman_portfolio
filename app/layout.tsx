import type { Metadata } from "next";

const siteUrl = "https://www.jssalman.online";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "WordPress Developer in Dhaka, Bangladesh | Md. Salman Dewan",
    template: "%s | Md. Salman Dewan",
  },
  description:
    "Md. Salman Dewan is a WordPress developer and web designer in Dhaka, Bangladesh, helping businesses build, improve and manage responsive websites.",
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "Md. Salman Dewan",
    title: "WordPress Developer in Dhaka, Bangladesh | Md. Salman Dewan",
    description:
      "WordPress development, website design and ecommerce website support by Md. Salman Dewan.",
    locale: "en_US",
    images: [{ url: "/assets/images/salman-profile.png", alt: "Md. Salman Dewan, WordPress Developer and Web Designer" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "WordPress Developer in Dhaka, Bangladesh | Md. Salman Dewan",
    description:
      "WordPress development, website design and ecommerce website support by Md. Salman Dewan.",
    images: ["/assets/images/salman-profile.png"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet" />
        <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&family=Caveat:wght@500;600&display=swap" rel="stylesheet" />
        <link href="/assets/css/style.css" rel="stylesheet" />
      </head>
      <body>
        {children}
        <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js" defer></script>
      </body>
    </html>
  );
}
