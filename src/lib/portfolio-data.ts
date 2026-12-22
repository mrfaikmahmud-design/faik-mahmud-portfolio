import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import type { PortfolioProject, ProjectPreviewType } from "@/lib/projects";

export type PortfolioSettings = {
  heroKicker: string;
  heroHeadline: string;
  heroEmphasis: string;
  heroIntro: string;
  approachHeading: string;
  approachCopy: string;
  socialLinks: Record<string, string>;
};

export type PortfolioVideo = Tables<"portfolio_media">;

const defaultSettings: PortfolioSettings = {
  heroKicker: "Independent developer · Bangladesh",
  heroHeadline: "Ideas get real",
  heroEmphasis: "on the web.",
  heroIntro: "I’m Faik Mahmud — a web developer and vibe coder turning early ideas into clear, useful digital products.",
  approachHeading: "Start with the problem. Make the useful thing.",
  approachCopy: "Good digital work needs more than a clever interface. I care about what it helps someone do, how clearly it works, and the details that make it feel considered.",
  socialLinks: {},
};

function parseSocialLinks(value: Tables<"portfolio_settings">["social_links"]): Record<string, string> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const links: Record<string, string> = {};
  for (const [label, url] of Object.entries(value)) {
    if (typeof url !== "string") continue;
    try {
      const parsed = new URL(url);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") links[label] = parsed.href;
    } catch {
      continue;
    }
  }
  return links;
}

function mapProject(row: Tables<"portfolio_projects">): PortfolioProject {
  const previewType: ProjectPreviewType = row.preview_type === "bundled" || row.preview_type === "external"
    ? row.preview_type
    : null;

  return {
    slug: row.slug,
    number: String(row.sort_order).padStart(2, "0"),
    name: row.name,
    mark: row.mark,
    category: row.category,
    year: row.year,
    summary: row.summary,
    overview: row.overview,
    stack: row.stack,
    status: row.status,
    previewUrl: row.preview_url,
    previewType,
    previewNote: row.preview_note,
  };
}

export const portfolioSettingsQuery = queryOptions({
  queryKey: ["portfolio", "settings"],
  queryFn: async (): Promise<PortfolioSettings> => {
    const { data, error } = await supabase
      .from("portfolio_settings")
      .select("hero_kicker, hero_headline, hero_emphasis, hero_intro, approach_heading, approach_copy, social_links")
      .eq("id", "main")
      .maybeSingle();
    if (error) throw error;
    if (!data) return defaultSettings;
    return {
      heroKicker: data.hero_kicker,
      heroHeadline: data.hero_headline,
      heroEmphasis: data.hero_emphasis,
      heroIntro: data.hero_intro,
      approachHeading: data.approach_heading,
      approachCopy: data.approach_copy,
      socialLinks: parseSocialLinks(data.social_links),
    };
  },
});

export const visibleProjectsQuery = queryOptions({
  queryKey: ["portfolio", "projects", "visible"],
  queryFn: async (): Promise<PortfolioProject[]> => {
    const { data, error } = await supabase
      .from("portfolio_projects")
      .select("*")
      .eq("is_visible", true)
      .order("sort_order", { ascending: true })
      .order("slug", { ascending: true });
    if (error) throw error;
    return (data ?? []).map(mapProject);
  },
});

export function projectQuery(slug: string) {
  return queryOptions({
    queryKey: ["portfolio", "project", slug],
    queryFn: async (): Promise<PortfolioProject | null> => {
      const { data, error } = await supabase
        .from("portfolio_projects")
        .select("*")
        .eq("slug", slug)
        .eq("is_visible", true)
        .maybeSingle();
      if (error) throw error;
      return data ? mapProject(data) : null;
    },
  });
}

export const publishedVideosQuery = queryOptions({
  queryKey: ["portfolio", "media", "published"],
  queryFn: async (): Promise<PortfolioVideo[]> => {
    const { data, error } = await supabase
      .from("portfolio_media")
      .select("id, title, description, video_path, thumbnail_path, published, created_at, updated_at")
      .eq("published", true)
      .order("created_at", { ascending: false })
      .order("id", { ascending: false });
    if (error) throw error;
    return data ?? [];
  },
});

export { defaultSettings };