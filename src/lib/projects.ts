export type ProjectStatus = string;

export type ProjectPreviewType = "bundled" | "external" | null;

export type PortfolioProject = {
  slug: string;
  number: string;
  name: string;
  mark: string;
  category: string;
  year: string;
  summary: string;
  overview: string;
  stack: string[];
  status: ProjectStatus;
  previewUrl: string | null;
  previewType: ProjectPreviewType;
  previewNote: string;
};

export const projects: PortfolioProject[] = [
  {
    slug: "esdbd",
    number: "01",
    name: "ESDBD",
    mark: "E",
    category: "eFootball community platform",
    year: "2026",
    summary: "A competitive eFootball community platform built around tournaments, clubs, rankings, and match operations.",
    overview: "The supplied portfolio describes a sports community product with tournament operations, club management, player profiles, rankings, and match workflows. Its client and API need separate deployment.",
    stack: ["React", "TypeScript", "TanStack", "Supabase", "Cloudflare"],
    status: "Separate deployment required",
    previewUrl: null,
    previewType: null,
    previewNote: "No ESDBD source archive or hosted URL was included. The portfolio notes that its client and API deploy separately, so this page does not pretend an embedded preview is live.",
  },
  {
    slug: "f4f-arena",
    number: "02",
    name: "F4F Arena",
    mark: "F4F",
    category: "Esports community",
    year: "2026",
    summary: "An esports identity and community site for Fearless For The Fight.",
    overview: "A static esports website with a dedicated contact page and supplied F4F Arena brand artwork. The original HTML is bundled here as a local preview.",
    stack: ["HTML", "CSS", "Tailwind CSS", "GSAP"],
    status: "Local preview included",
    previewUrl: "/previews/f4f/index.html",
    previewType: "bundled",
    previewNote: "This is the website bundled with the portfolio, not a separately hosted production domain. Its Tailwind CSS is bundled locally; its original Font Awesome and font resources load from their public CDNs.",
  },
  {
    slug: "international-top-up-zone",
    number: "03",
    name: "International Top Up Zone",
    mark: "ITZ",
    category: "Digital commerce",
    year: "2026",
    summary: "A digital top-up storefront and order-management product.",
    overview: "The supplied portfolio describes a Laravel and PHP commerce app with account and order workflows. The app's own source archive was not part of the uploaded ZIP, so its implementation cannot be inspected here.",
    stack: ["Laravel", "PHP", "MySQL", "Filament"],
    status: "PHP hosting required",
    previewUrl: null,
    previewType: null,
    previewNote: "No runnable International Top Up Zone source or hosted URL was included. A Laravel application needs its own PHP server and database; this static portfolio does not fake an embedded preview. The supplied portfolio README reports that a separate Laravel archive contained secrets and unsafe utility endpoints. Rotate any credentials from that copy and audit its endpoints before hosting.",
  },
  {
    slug: "faiks-ai",
    number: "04",
    name: "FAIKS AI",
    mark: "AI",
    category: "AI product",
    year: "2026",
    summary: "A focused assistant concept for useful everyday and business workflows.",
    overview: "The supplied portfolio describes an AI assistant direction focused on practical workflows, a clear interface, and future integrations.",
    stack: ["React", "Supabase", "AI workflows"],
    status: "In development",
    previewUrl: null,
    previewType: null,
    previewNote: "No project source archive or live website URL was included. This case-study page uses only the description in the supplied portfolio source.",
  },
  {
    slug: "faiks-agency",
    number: "05",
    name: "FAIKS AGENCY",
    mark: "FA",
    category: "Digital studio",
    year: "2026",
    summary: "A developing studio direction for websites, digital production, and business automation.",
    overview: "The supplied portfolio describes a service-studio concept exploring AI-assisted production and organized business workflows.",
    stack: ["AI workflows", "Web apps", "Automation"],
    status: "In development",
    previewUrl: null,
    previewType: null,
    previewNote: "No project source archive or live website URL was included. This page sticks to the description in the supplied portfolio source.",
  },
  {
    slug: "faipay",
    number: "06",
    name: "FAIPAY",
    mark: "FP",
    category: "Fintech concept",
    year: "2026",
    summary: "A Bangladesh-first concept for checking payment notifications against orders.",
    overview: "The supplied portfolio describes an Android-first payment-verification direction for sellers. It is a concept, not a claim that payment processing is active.",
    stack: ["Android", "API", "Payment verification"],
    status: "Concept",
    previewUrl: null,
    previewType: null,
    previewNote: "No FAIPAY source archive or live URL was included. No payment processing is represented as active.",
  },
];

export function getProjectBySlug(slug: string): PortfolioProject | undefined {
  return projects.find((project) => project.slug === slug);
}