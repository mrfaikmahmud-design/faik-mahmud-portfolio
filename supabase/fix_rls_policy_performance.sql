-- Keep the existing access rules while evaluating verified token claims once.
DROP POLICY IF EXISTS "owners can read their allowlist entry" ON public.portfolio_admins;
CREATE POLICY "owners can read their allowlist entry"
  ON public.portfolio_admins FOR SELECT TO authenticated
  USING (email = lower((SELECT auth.jwt()) ->> 'email'));

DROP POLICY IF EXISTS "signed in owners can read project drafts" ON public.portfolio_projects;
CREATE POLICY "signed in owners can read project drafts"
  ON public.portfolio_projects FOR SELECT TO authenticated
  USING (
    is_visible OR EXISTS (
      SELECT 1 FROM public.portfolio_admins AS admin
      WHERE admin.email = lower((SELECT auth.jwt()) ->> 'email')
    )
  );
DROP POLICY IF EXISTS "owners can create projects" ON public.portfolio_projects;
CREATE POLICY "owners can create projects"
  ON public.portfolio_projects FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.portfolio_admins AS admin WHERE admin.email = lower((SELECT auth.jwt()) ->> 'email'))
  );
DROP POLICY IF EXISTS "owners can update projects" ON public.portfolio_projects;
CREATE POLICY "owners can update projects"
  ON public.portfolio_projects FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.portfolio_admins AS admin WHERE admin.email = lower((SELECT auth.jwt()) ->> 'email')))
  WITH CHECK (EXISTS (SELECT 1 FROM public.portfolio_admins AS admin WHERE admin.email = lower((SELECT auth.jwt()) ->> 'email')));
DROP POLICY IF EXISTS "owners can delete projects" ON public.portfolio_projects;
CREATE POLICY "owners can delete projects"
  ON public.portfolio_projects FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.portfolio_admins AS admin WHERE admin.email = lower((SELECT auth.jwt()) ->> 'email')));

DROP POLICY IF EXISTS "owners can update portfolio settings" ON public.portfolio_settings;
CREATE POLICY "owners can update portfolio settings"
  ON public.portfolio_settings FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.portfolio_admins AS admin WHERE admin.email = lower((SELECT auth.jwt()) ->> 'email')))
  WITH CHECK (EXISTS (SELECT 1 FROM public.portfolio_admins AS admin WHERE admin.email = lower((SELECT auth.jwt()) ->> 'email')));

DROP POLICY IF EXISTS "signed in owners can read unpublished media" ON public.portfolio_media;
CREATE POLICY "signed in owners can read unpublished media"
  ON public.portfolio_media FOR SELECT TO authenticated
  USING (
    published OR EXISTS (
      SELECT 1 FROM public.portfolio_admins AS admin
      WHERE admin.email = lower((SELECT auth.jwt()) ->> 'email')
    )
  );
DROP POLICY IF EXISTS "owners can add media" ON public.portfolio_media;
CREATE POLICY "owners can add media"
  ON public.portfolio_media FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.portfolio_admins AS admin WHERE admin.email = lower((SELECT auth.jwt()) ->> 'email')));
DROP POLICY IF EXISTS "owners can edit media" ON public.portfolio_media;
CREATE POLICY "owners can edit media"
  ON public.portfolio_media FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.portfolio_admins AS admin WHERE admin.email = lower((SELECT auth.jwt()) ->> 'email')))
  WITH CHECK (EXISTS (SELECT 1 FROM public.portfolio_admins AS admin WHERE admin.email = lower((SELECT auth.jwt()) ->> 'email')));
DROP POLICY IF EXISTS "owners can delete media" ON public.portfolio_media;
CREATE POLICY "owners can delete media"
  ON public.portfolio_media FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.portfolio_admins AS admin WHERE admin.email = lower((SELECT auth.jwt()) ->> 'email')));

DROP POLICY IF EXISTS "signed in owners can read portfolio media files" ON storage.objects;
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
          WHERE admin.email = lower((SELECT auth.jwt()) ->> 'email')
        )
      )
    )
  );
DROP POLICY IF EXISTS "owners can upload portfolio media files" ON storage.objects;
CREATE POLICY "owners can upload portfolio media files"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'portfolio-media'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
    AND EXISTS (
      SELECT 1 FROM public.portfolio_admins AS admin
      WHERE admin.email = lower((SELECT auth.jwt()) ->> 'email')
    )
  );
DROP POLICY IF EXISTS "owners can delete portfolio media files" ON storage.objects;
CREATE POLICY "owners can delete portfolio media files"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'portfolio-media'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
    AND EXISTS (
      SELECT 1 FROM public.portfolio_admins AS admin
      WHERE admin.email = lower((SELECT auth.jwt()) ->> 'email')
    )
  );