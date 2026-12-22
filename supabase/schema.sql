-- Faik Mahmud portfolio content and owner-only administration.
-- Apply through Lovable Cloud's database migration workflow. Do not insert this
-- bucket into storage.buckets here; create `portfolio-media` with the Storage tool.

CREATE TABLE public.portfolio_admins (
  email text PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.portfolio_admins TO authenticated;
GRANT ALL ON public.portfolio_admins TO service_role;
ALTER TABLE public.portfolio_admins ENABLE ROW LEVEL SECURITY;
CREATE POLICY "owners can read their allowlist entry"
  ON public.portfolio_admins FOR SELECT TO authenticated
  USING (email = lower(((SELECT auth.jwt()) ->> 'email')));

INSERT INTO public.portfolio_admins (email)
VALUES ('mrfaikmahmud@gmail.com')
ON CONFLICT (email) DO NOTHING;

CREATE TABLE public.portfolio_projects (
  slug text PRIMARY KEY,
  name text NOT NULL,
  mark text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT '',
  year text NOT NULL DEFAULT '',
  summary text NOT NULL DEFAULT '',
  overview text NOT NULL DEFAULT '',
  stack text[] NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'In development',
  preview_url text,
  preview_type text CHECK (preview_type IS NULL OR preview_type IN ('bundled', 'external')),
  preview_note text NOT NULL DEFAULT '',
  is_visible boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT portfolio_projects_preview_consistency CHECK (
    (preview_url IS NULL AND preview_type IS NULL)
    OR (preview_url IS NOT NULL AND preview_type IS NOT NULL)
  )
);
CREATE INDEX portfolio_projects_visibility_order_idx ON public.portfolio_projects (is_visible, sort_order, slug);
GRANT SELECT ON public.portfolio_projects TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.portfolio_projects TO authenticated;
GRANT ALL ON public.portfolio_projects TO service_role;
ALTER TABLE public.portfolio_projects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "visitors can read visible projects"
  ON public.portfolio_projects FOR SELECT TO anon
  USING (is_visible);
CREATE POLICY "signed in owners can read project drafts"
  ON public.portfolio_projects FOR SELECT TO authenticated
  USING (
    is_visible OR EXISTS (
      SELECT 1 FROM public.portfolio_admins AS admin
      WHERE admin.email = lower(((SELECT auth.jwt()) ->> 'email'))
    )
  );
CREATE POLICY "owners can create projects"
  ON public.portfolio_projects FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.portfolio_admins AS admin WHERE admin.email = lower(((SELECT auth.jwt()) ->> 'email')))
  );
CREATE POLICY "owners can update projects"
  ON public.portfolio_projects FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.portfolio_admins AS admin WHERE admin.email = lower(((SELECT auth.jwt()) ->> 'email'))))
  WITH CHECK (EXISTS (SELECT 1 FROM public.portfolio_admins AS admin WHERE admin.email = lower(((SELECT auth.jwt()) ->> 'email'))));
CREATE POLICY "owners can delete projects"
  ON public.portfolio_projects FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.portfolio_admins AS admin WHERE admin.email = lower(((SELECT auth.jwt()) ->> 'email'))));

INSERT INTO public.portfolio_projects (
  slug, name, mark, category, year, summary, overview, stack, status,
  preview_url, preview_type, preview_note, is_visible, sort_order
) VALUES
  ('esdbd', 'ESDBD', 'E', 'eFootball community platform', '2026',
   'A competitive eFootball community platform built around tournaments, clubs, rankings, and match operations.',
   'The supplied portfolio describes a sports community product with tournament operations, club management, player profiles, rankings, and match workflows. Its client and API need separate deployment.',
   ARRAY['React', 'TypeScript', 'TanStack', 'Supabase', 'Cloudflare'], 'Separate deployment required',
   NULL, NULL,
   'No ESDBD source archive or hosted URL was included. The portfolio notes that its client and API deploy separately, so this page does not pretend an embedded preview is live.',
   true, 1),
  ('f4f-arena', 'F4F Arena', 'F4F', 'Esports community', '2026',
   'An esports identity and community site for Fearless For The Fight.',
   'A static esports website with a dedicated contact page and supplied F4F Arena brand artwork. The original HTML is bundled here as a local preview.',
   ARRAY['HTML', 'CSS', 'Tailwind CSS', 'GSAP'], 'Local preview included',
   '/previews/f4f/index.html', 'bundled',
   'This is the website bundled with the portfolio, not a separately hosted production domain. Its Tailwind CSS is bundled locally; its original Font Awesome and font resources load from their public CDNs.',
   true, 2),
  ('international-top-up-zone', 'International Top Up Zone', 'ITZ', 'Digital commerce', '2026',
   'A digital top-up storefront and order-management product.',
   'The supplied portfolio describes a Laravel and PHP commerce app with account and order workflows. The app’s own source archive was not part of the uploaded ZIP, so its implementation cannot be inspected here.',
   ARRAY['Laravel', 'PHP', 'MySQL', 'Filament'], 'PHP hosting required',
   NULL, NULL,
   'No runnable International Top Up Zone source or hosted URL was included. A Laravel application needs its own PHP server and database; this static portfolio does not fake an embedded preview. The supplied portfolio README reports that a separate Laravel archive contained secrets and unsafe utility endpoints. Rotate any credentials from that copy and audit its endpoints before hosting.',
   true, 3),
  ('faiks-ai', 'FAIKS AI', 'AI', 'AI product', '2026',
   'A focused assistant concept for useful everyday and business workflows.',
   'The supplied portfolio describes an AI assistant direction focused on practical workflows, a clear interface, and future integrations.',
   ARRAY['React', 'Supabase', 'AI workflows'], 'In development',
   NULL, NULL,
   'No project source archive or live website URL was included. This case-study page uses only the description in the supplied portfolio source.',
   true, 4),
  ('faiks-agency', 'FAIKS AGENCY', 'FA', 'Digital studio', '2026',
   'A developing studio direction for websites, digital production, and business automation.',
   'The supplied portfolio describes a service-studio concept exploring AI-assisted production and organized business workflows.',
   ARRAY['AI workflows', 'Web apps', 'Automation'], 'In development',
   NULL, NULL,
   'No project source archive or live website URL was included. This page sticks to the description in the supplied portfolio source.',
   true, 5),
  ('faipay', 'FAIPAY', 'FP', 'Fintech concept', '2026',
   'A Bangladesh-first concept for checking payment notifications against orders.',
   'The supplied portfolio describes an Android-first payment-verification direction for sellers. It is a concept, not a claim that payment processing is active.',
   ARRAY['Android', 'API', 'Payment verification'], 'Concept',
   NULL, NULL,
   'No FAIPAY source archive or live URL was included. No payment processing is represented as active.',
   true, 6)
ON CONFLICT (slug) DO NOTHING;

CREATE TABLE public.portfolio_settings (
  id text PRIMARY KEY DEFAULT 'main' CHECK (id = 'main'),
  hero_kicker text NOT NULL DEFAULT 'Independent developer · Bangladesh',
  hero_headline text NOT NULL DEFAULT 'Ideas get real',
  hero_emphasis text NOT NULL DEFAULT 'on the web.',
  hero_intro text NOT NULL DEFAULT 'I’m Faik Mahmud — a web developer and vibe coder turning early ideas into clear, useful digital products.',
  approach_heading text NOT NULL DEFAULT 'Start with the problem. Make the useful thing.',
  approach_copy text NOT NULL DEFAULT 'Good digital work needs more than a clever interface. I care about what it helps someone do, how clearly it works, and the details that make it feel considered.',
  social_links jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.portfolio_settings TO anon, authenticated;
GRANT UPDATE ON public.portfolio_settings TO authenticated;
GRANT ALL ON public.portfolio_settings TO service_role;
ALTER TABLE public.portfolio_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "anyone can read portfolio settings"
  ON public.portfolio_settings FOR SELECT TO anon, authenticated
  USING (true);
CREATE POLICY "owners can update portfolio settings"
  ON public.portfolio_settings FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.portfolio_admins AS admin WHERE admin.email = lower(((SELECT auth.jwt()) ->> 'email'))))
  WITH CHECK (EXISTS (SELECT 1 FROM public.portfolio_admins AS admin WHERE admin.email = lower(((SELECT auth.jwt()) ->> 'email'))));

INSERT INTO public.portfolio_settings (id) VALUES ('main') ON CONFLICT (id) DO NOTHING;

CREATE TABLE public.portfolio_media (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  video_path text NOT NULL,
  thumbnail_path text,
  published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX portfolio_media_published_created_idx ON public.portfolio_media (published, created_at DESC, id);
GRANT SELECT ON public.portfolio_media TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.portfolio_media TO authenticated;
GRANT ALL ON public.portfolio_media TO service_role;
ALTER TABLE public.portfolio_media ENABLE ROW LEVEL SECURITY;
CREATE POLICY "visitors can read published media"
  ON public.portfolio_media FOR SELECT TO anon
  USING (published);
CREATE POLICY "signed in owners can read unpublished media"
  ON public.portfolio_media FOR SELECT TO authenticated
  USING (
    published OR EXISTS (
      SELECT 1 FROM public.portfolio_admins AS admin
      WHERE admin.email = lower(((SELECT auth.jwt()) ->> 'email'))
    )
  );
CREATE POLICY "owners can add media"
  ON public.portfolio_media FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.portfolio_admins AS admin WHERE admin.email = lower(((SELECT auth.jwt()) ->> 'email'))));
CREATE POLICY "owners can edit media"
  ON public.portfolio_media FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.portfolio_admins AS admin WHERE admin.email = lower(((SELECT auth.jwt()) ->> 'email'))))
  WITH CHECK (EXISTS (SELECT 1 FROM public.portfolio_admins AS admin WHERE admin.email = lower(((SELECT auth.jwt()) ->> 'email'))));
CREATE POLICY "owners can delete media"
  ON public.portfolio_media FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.portfolio_admins AS admin WHERE admin.email = lower(((SELECT auth.jwt()) ->> 'email'))));

-- The private media bucket only serves files referenced by published rows or to the owner.
CREATE POLICY "visitors can access published portfolio media files"
  ON storage.objects FOR SELECT TO anon
  USING (
    bucket_id = 'portfolio-media'
    AND EXISTS (
      SELECT 1 FROM public.portfolio_media AS media
      WHERE media.published
        AND (media.video_path = name OR media.thumbnail_path = name)
    )
  );
CREATE POLICY "signed in owners can read portfolio media files"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'portfolio-media'
    AND (
      EXISTS (
        SELECT 1 FROM public.portfolio_media AS media
        WHERE media.published
          AND (media.video_path = name OR media.thumbnail_path = name)
      )
      OR (
        (storage.foldername(name))[1] = (SELECT auth.uid())::text
        AND EXISTS (
          SELECT 1 FROM public.portfolio_admins AS admin
          WHERE admin.email = lower(((SELECT auth.jwt()) ->> 'email'))
        )
      )
    )
  );
CREATE POLICY "owners can upload portfolio media files"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'portfolio-media'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
    AND EXISTS (
      SELECT 1 FROM public.portfolio_admins AS admin
      WHERE admin.email = lower(((SELECT auth.jwt()) ->> 'email'))
    )
  );
CREATE POLICY "owners can delete portfolio media files"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'portfolio-media'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
    AND EXISTS (
      SELECT 1 FROM public.portfolio_admins AS admin
      WHERE admin.email = lower(((SELECT auth.jwt()) ->> 'email'))
    )
  );