import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { VideoGallery } from "@/components/portfolio/VideoGallery";
import { publishedVideosQuery } from "@/lib/portfolio-data";

export const Route = createFileRoute("/journal")({
  loader: ({ context }) => context.queryClient.ensureQueryData(publishedVideosQuery),
  head: () => ({
    meta: [
      { title: "Journal & Media — Faik Mahmud" },
      { name: "description", content: "Notes, experiments, and selected media from Faik Mahmud’s work." },
      { property: "og:title", content: "Journal & Media — Faik Mahmud" },
      { property: "og:description", content: "A small shelf for notes and media when Faik has something useful to share." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: JournalPage,
});

function JournalPage() {
  const { data: videos } = useSuspenseQuery(publishedVideosQuery);

  return (
    <main className="page shell">
      <header className="page-intro">
        <span className="eyebrow">NOTES & SELECTED MEDIA</span>
        <h1 className="page-title">A small shelf<br />for <em>good work.</em></h1>
        <p className="page-intro__copy">Occasional notes, experiments, and clips from things I’m learning or building. Video is one part of a broader practice, not the headline.</p>
      </header>

      <section aria-label="Published notes and videos" className="journal-layout">
        <div>
          <span className="eyebrow">NOTES & EXPERIMENTS</span>
          <p className="journal-copy">I’d rather share something when it has a point than fill a page for the sake of activity. When a note or media piece is ready, it will live here.</p>
        </div>
        <div className="journal-shelf">
          <div className="journal-shelf__top"><span>MEDIA SHELF</span><span>CURATED, NOT CONSTANT</span></div>
          <VideoGallery videos={videos} />
        </div>
      </section>
    </main>
  );
}