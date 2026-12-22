-- Sync the verified public ESDBD site into existing portfolio installations.
UPDATE public.portfolio_projects
SET overview = 'The supplied source documents a static client and separately deployed Cloudflare Worker API. Its public website is hosted at esdbd.xyz.',
    status = 'Live website linked',
    preview_url = 'https://esdbd.xyz',
    preview_type = 'external',
    preview_note = 'The supplied domain responded successfully when checked. This is an external live-site preview; embedded interactions may be limited by browser or site settings. Open it in a new tab if needed.',
    updated_at = now()
WHERE slug = 'esdbd';