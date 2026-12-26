import type { Metadata } from "next";
import TemplatesGallery from "./templates-gallery";

export const metadata: Metadata = {
  title: "Private Templates | JS Salman",
  description: "Password-protected private template collection.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function TemplatesPage() {
  return <TemplatesGallery />;
}
