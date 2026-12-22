# Faik Mahmud — Portfolio

A personal portfolio for Faik Mahmud, web developer and vibe coder. It includes a six-project index, a dedicated page for each project, an embedded local F4F Arena website preview, an adaptive Light/Dark/System theme, and a private content studio at `/admin`.

## Run locally

The app uses Lovable's TanStack Start stack and the included Bun lockfile.

```bash
bun install
bun run dev
```

Build for deployment with `bun run build`. The TanStack Start/Vite configuration is included with the project.

## Lovable Cloud

This Lovable project already has Cloud connected. Cloud manages the app's public URL, publishable key, database, sign-in, and private storage. Its project `.env` is managed for the Lovable build. Never check in local `.env.local` values or private keys.

`.env.example` contains public placeholders for development outside this connected Lovable project. The browser only needs the public project URL and publishable key; never put a service-role key, secret key, or database password in `VITE_` variables or browser code.

Database migrations live in `drizzle/migrations/`; the readable schema and storage policies are also documented in `supabase/schema.sql`. The `portfolio-media` bucket is private. Published video and thumbnail files are displayed using short-lived signed links.

## Owner access

The portfolio has email-and-password sign-in enabled. The only email currently authorized to edit content is `mrfaikmahmud@gmail.com`, stored in the private owner allow-list. Sign-in alone does not grant editing access; database and storage rules verify the account as well.

Create or invite that owner account through this Lovable project's Users settings, then sign in at `/admin`. The login is intentionally sign-in only—visitors cannot create an authorized admin account from the page. No password is included in this repository.

## Content studio

- **Projects:** edit descriptions, technologies, status, visibility, ordering, and embedded or external preview links; add or remove a project.
- **Homepage & links:** edit the introduction and approach copy, plus optional HTTPS social links.
- **Video library:** upload MP4, WebM, or QuickTime video and optional JPG, PNG, or WebP cover art; uploaded pieces stay private drafts until explicitly published.

The public portfolio only embeds the F4F Arena site supplied with the uploaded archive. That site is a local bundled preview, not a separately hosted live domain. Other projects have detail pages but no live iframe until a verified URL is configured. The International Top Up Zone page states its separate PHP hosting requirement; ESDBD's client and API deployment requirements are described in the supplied portfolio material. The supplied README also reports that a separate Laravel archive contained secrets and unsafe utility endpoints; rotate any credentials from that copy and audit those endpoints before hosting.

## Checks

```bash
bunx vitest run --maxWorkers=2
bun run build
```

The browser check covers the homepage, each project and information route, `/admin` while signed out, Light/Dark/System themes, the F4F iframe, and mobile navigation.