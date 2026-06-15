import { createFileRoute } from "@tanstack/react-router";
import SiteNavbar from "@/components/SiteNavbar";
import Hero from "@/components/Hero";
import Solutions from "@/components/landing/Solutions";
import Features from "@/components/landing/Features";
import Contact from "@/components/landing/Contact";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Asclena — AI-Assisted Diagnostic Decision Support" },
      {
        name: "description",
        content:
          "Asclena integrates medical imaging and labs to provide explainable, risk-aware diagnostic suggestions for clinicians.",
      },
      { property: "og:title", content: "Asclena — AI-Assisted Diagnostic Decision Support" },
      {
        property: "og:description",
        content: "Patient-centric, explainable, risk-aware AI for modern healthcare.",
      },
    ],
  }),
  component: IndexPage,
});

function IndexPage() {
  return (
    <main className="bg-background">
      <SiteNavbar />
      <Hero />
      <Solutions />
      <Features />
      <Contact />
    </main>
  );
}
