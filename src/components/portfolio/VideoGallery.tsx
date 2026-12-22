import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { PortfolioVideo } from "@/lib/portfolio-data";

export function VideoGallery({ videos }: { videos: PortfolioVideo[] }) {
  const [signedFiles, setSignedFiles] = useState<Record<string, { video?: string; thumbnail?: string }>>({});

  useEffect(() => {
    let active = true;

    const loadFiles = async () => {
      const signed = await Promise.all(videos.map(async (video) => {
        const [videoFile, thumbnailFile] = await Promise.all([
          supabase.storage.from("portfolio-media").createSignedUrl(video.video_path, 3600),
          video.thumbnail_path
            ? supabase.storage.from("portfolio-media").createSignedUrl(video.thumbnail_path, 3600)
            : Promise.resolve({ data: null, error: null }),
        ]);

        return [video.id, {
          ...(videoFile.data?.signedUrl ? { video: videoFile.data.signedUrl } : {}),
          ...(thumbnailFile.data?.signedUrl ? { thumbnail: thumbnailFile.data.signedUrl } : {}),
        }] as const;
      }));

      if (active) setSignedFiles(Object.fromEntries(signed));
    };

    if (videos.length > 0) void loadFiles();
    else setSignedFiles({});

    return () => {
      active = false;
    };
  }, [videos]);

  if (videos.length === 0) {
    return (
      <div className="journal-shelf__empty">
        <h2>Nothing published here yet.</h2>
        <p>There are no public videos in the media library yet. New pieces can be added from the private content studio when they’re ready.</p>
      </div>
    );
  }

  return (
    <div className="media-grid">
      {videos.map((video) => (
        <article className="media-card" key={video.id}>
          {signedFiles[video.id]?.video ? (
            <video controls preload="none" poster={signedFiles[video.id]?.thumbnail} src={signedFiles[video.id]?.video} />
          ) : (
            <div className="media-card__pending">Preparing private preview…</div>
          )}
          <div className="media-card__copy">
            <h2>{video.title}</h2>
            {video.description && <p>{video.description}</p>}
          </div>
        </article>
      ))}
    </div>
  );
}