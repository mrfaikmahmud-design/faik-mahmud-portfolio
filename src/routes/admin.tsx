import { createFileRoute } from "@tanstack/react-router";
import { PortfolioAdmin } from "@/components/portfolio/PortfolioAdmin";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Private Admin — Faik Mahmud" },
      { name: "description", content: "Private portfolio content management for Faik Mahmud." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Private Admin — Faik Mahmud" },
      { property: "og:description", content: "Private portfolio content management." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  return <PortfolioAdmin />;
}