import { useEffect, useMemo, useState, type FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import { ArrowDownToLine, ExternalLink, Eye, EyeOff, LoaderCircle, LogOut, Plus, Save, Trash2, UploadCloud, Video } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { useQueryClient } from "@tanstack/react-query";
import { defaultSettings, portfolioSettingsQuery, publishedVideosQuery, visibleProjectsQuery, type PortfolioSettings, type PortfolioVideo } from "@/lib/portfolio-data";

type ProjectRow = Tables<"portfolio_projects">;
type EditorTab = "projects" | "homepage" | "media";
type AdminMessage = { kind: "success" | "error"; text: string } | null;
type ProjectDraft = {
  slug: string;
  name: string;
  mark: string;
  category: string;
  year: string;
  summary: string;
  overview: string;
  stack: string;
  status: string;
  previewUrl: string;
  previewType: "bundled" | "external";
  previewNote: string;
  sortOrder: string;
  isVisible: boolean;
};

const emptyProject: ProjectDraft = {
  slug: "",
  name: "",
  mark: "",
  category: "",
  year: String(new Date().getFullYear()),
  summary: "",
  overview: "",
  stack: "",
  status: "In development",
  previewUrl: "",
  previewType: "external",
  previewNote: "",
  sortOrder: "7",
  isVisible: true,
};

function fromProject(project: ProjectRow): ProjectDraft {
  return {
    slug: project.slug,
    name: project.name,
    mark: project.mark,
    category: project.category,
    year: project.year,
    summary: project.summary,
    overview: project.overview,
    stack: project.stack.join(", "),
    status: project.status,
    previewUrl: project.preview_url ?? "",
    previewType: project.preview_type === "bundled" ? "bundled" : "external",
    previewNote: project.preview_note,
    sortOrder: String(project.sort_order),
    isVisible: project.is_visible,
  };
}

function slugify(value: string) {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function isSafePreviewUrl(value: string) {
  if (value.startsWith("/previews/")) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

function messageText(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong. Please try again.";
}

export function PortfolioAdmin() {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [accessLoading, setAccessLoading] = useState(false);
  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const [message, setMessage] = useState<AdminMessage>(null);
  const [busy, setBusy] = useState(false);
  const [activeTab, setActiveTab] = useState<EditorTab>("projects");
  const [projects, setProjects] = useState<ProjectRow[]>([]);
  const [videos, setVideos] = useState<PortfolioVideo[]>([]);
  const [fileUrls, setFileUrls] = useState<Record<string, { video?: string; thumbnail?: string }>>({});
  const [draft, setDraft] = useState<ProjectDraft>(emptyProject);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [settings, setSettings] = useState<PortfolioSettings>(defaultSettings);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [videoTitle, setVideoTitle] = useState("");
  const [videoDescription, setVideoDescription] = useState("");
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);

  useEffect(() => {
    let active = true;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      setAuthorized(null);
      setAuthLoading(false);
      setMessage(null);
    });

    void supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      setSession(data.session);
      setAuthLoading(false);
      if (error) setMessage({ kind: "error", text: error.message });
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    let active = true;
    const email = session?.user.email?.trim().toLowerCase();
    if (!session || !email) {
      setAuthorized(false);
      setAccessLoading(false);
      return () => { active = false; };
    }

    setAuthorized(null);
    setAccessLoading(true);
    const verifyOwner = async () => {
      const { data, error } = await supabase.from("portfolio_admins").select("email").eq("email", email).maybeSingle();
      if (!active) return;
      setAuthorized(!error && Boolean(data));
      setAccessLoading(false);
      if (error) setMessage({ kind: "error", text: "Admin access could not be verified. Please try again." });
    };

    void verifyOwner();
    return () => { active = false; };
  }, [session]);

  useEffect(() => {
    if (authorized !== true) {
      setProjects([]);
      setVideos([]);
      return;
    }

    let active = true;
    const loadAdminContent = async () => {
      const [projectResult, mediaResult, settingsResult] = await Promise.all([
        supabase.from("portfolio_projects").select("*").order("sort_order").order("slug"),
        supabase.from("portfolio_media").select("*").order("created_at", { ascending: false }).order("id", { ascending: false }),
        supabase.from("portfolio_settings").select("hero_kicker, hero_headline, hero_emphasis, hero_intro, approach_heading, approach_copy, social_links").eq("id", "main").maybeSingle(),
      ]);

      if (!active) return;
      if (projectResult.error || mediaResult.error || settingsResult.error) {
        setMessage({ kind: "error", text: "Some portfolio content could not be loaded. Please refresh and try again." });
        return;
      }

      setProjects(projectResult.data ?? []);
      setVideos(mediaResult.data ?? []);
      if (settingsResult.data) {
        const linksValue = settingsResult.data.social_links;
        const links = linksValue && typeof linksValue === "object" && !Array.isArray(linksValue)
          ? Object.fromEntries(Object.entries(linksValue).filter((entry): entry is [string, string] => typeof entry[1] === "string"))
          : {};
        setSettings({
          heroKicker: settingsResult.data.hero_kicker,
          heroHeadline: settingsResult.data.hero_headline,
          heroEmphasis: settingsResult.data.hero_emphasis,
          heroIntro: settingsResult.data.hero_intro,
          approachHeading: settingsResult.data.approach_heading,
          approachCopy: settingsResult.data.approach_copy,
          socialLinks: links,
        });
      }
    };

    void loadAdminContent();
    return () => { active = false; };
  }, [authorized]);

  useEffect(() => {
    if (authorized !== true || videos.length === 0) {
      setFileUrls({});
      return;
    }

    let active = true;
    const loadSignedFiles = async () => {
      const results = await Promise.all(videos.map(async (video) => {
        const [videoResult, thumbnailResult] = await Promise.all([
          supabase.storage.from("portfolio-media").createSignedUrl(video.video_path, 3600),
          video.thumbnail_path
            ? supabase.storage.from("portfolio-media").createSignedUrl(video.thumbnail_path, 3600)
            : Promise.resolve({ data: null, error: null }),
        ]);
        return [video.id, {
          ...(videoResult.data?.signedUrl ? { video: videoResult.data.signedUrl } : {}),
          ...(thumbnailResult.data?.signedUrl ? { thumbnail: thumbnailResult.data.signedUrl } : {}),
        }] as const;
      }));
      if (active) setFileUrls(Object.fromEntries(results));
    };

    void loadSignedFiles();
    return () => { active = false; };
  }, [authorized, videos]);

  const visibleProjectCount = useMemo(() => projects.filter((project) => project.is_visible).length, [projects]);

  const signIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setMessage(null);
    const { error } = await supabase.auth.signInWithPassword({ email: loginEmail.trim(), password: loginPassword });
    setBusy(false);
    if (error) setMessage({ kind: "error", text: error.message });
    else setLoginPassword("");
  };

  const signOut = async () => {
    setBusy(true);
    const { error } = await supabase.auth.signOut();
    setBusy(false);
    if (error) setMessage({ kind: "error", text: error.message });
  };

  const startNewProject = () => {
    setEditingSlug(null);
    setDraft(emptyProject);
    setActiveTab("projects");
    setMessage(null);
  };

  const editProject = (project: ProjectRow) => {
    setEditingSlug(project.slug);
    setDraft(fromProject(project));
    setMessage(null);
    document.getElementById("project-editor")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const saveProject = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const slug = slugify(draft.slug || draft.name);
    if (!slug || !draft.name.trim()) {
      setMessage({ kind: "error", text: "Add a project name and URL-friendly project key." });
      return;
    }
    if (draft.previewUrl.trim() && !isSafePreviewUrl(draft.previewUrl.trim())) {
      setMessage({ kind: "error", text: "Preview links must use http, https, or a bundled /previews/ path." });
      return;
    }

    const payload = {
      slug,
      name: draft.name.trim(),
      mark: draft.mark.trim() || draft.name.trim().slice(0, 3).toUpperCase(),
      category: draft.category.trim(),
      year: draft.year.trim(),
      summary: draft.summary.trim(),
      overview: draft.overview.trim(),
      stack: draft.stack.split(",").map((item) => item.trim()).filter(Boolean),
      status: draft.status.trim() || "In development",
      preview_url: draft.previewUrl.trim() || null,
      preview_type: draft.previewUrl.trim() ? draft.previewType : null,
      preview_note: draft.previewNote.trim(),
      sort_order: Number.parseInt(draft.sortOrder, 10) || projects.length + 1,
      is_visible: draft.isVisible,
    };

    setBusy(true);
    setMessage(null);
    const result = editingSlug
      ? await supabase.from("portfolio_projects").update(payload).eq("slug", editingSlug)
      : await supabase.from("portfolio_projects").insert(payload);
    setBusy(false);

    if (result.error) {
      setMessage({ kind: "error", text: result.error.message });
      return;
    }

    setMessage({ kind: "success", text: `${payload.name} saved.` });
    setEditingSlug(payload.slug);
    setDraft({ ...draft, slug: payload.slug });
    await refreshPortfolioData();
  };

  const refreshPortfolioData = async () => {
    const [projectResult, videoResult] = await Promise.all([
      supabase.from("portfolio_projects").select("*").order("sort_order").order("slug"),
      supabase.from("portfolio_media").select("*").order("created_at", { ascending: false }).order("id", { ascending: false }),
    ]);
    if (!projectResult.error) setProjects(projectResult.data ?? []);
    if (!videoResult.error) setVideos(videoResult.data ?? []);
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: visibleProjectsQuery.queryKey }),
      queryClient.invalidateQueries({ queryKey: ["portfolio", "project"] }),
      queryClient.invalidateQueries({ queryKey: portfolioSettingsQuery.queryKey }),
      queryClient.invalidateQueries({ queryKey: publishedVideosQuery.queryKey }),
    ]);
  };

  const toggleProjectVisibility = async (project: ProjectRow) => {
    setBusy(true);
    setMessage(null);
    const { error } = await supabase.from("portfolio_projects").update({ is_visible: !project.is_visible }).eq("slug", project.slug);
    setBusy(false);
    if (error) setMessage({ kind: "error", text: error.message });
    else {
      setMessage({ kind: "success", text: `${project.name} is now ${project.is_visible ? "hidden" : "visible"}.` });
      await refreshPortfolioData();
    }
  };

  const deleteProject = async (project: ProjectRow) => {
    if (!window.confirm(`Permanently remove ${project.name} from the portfolio?`)) return;
    setBusy(true);
    setMessage(null);
    const { error } = await supabase.from("portfolio_projects").delete().eq("slug", project.slug);
    setBusy(false);
    if (error) setMessage({ kind: "error", text: error.message });
    else {
      if (editingSlug === project.slug) startNewProject();
      setMessage({ kind: "success", text: `${project.name} removed.` });
      await refreshPortfolioData();
    }
  };

  const saveHomepage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const links: Record<string, string> = {};
    for (const [label, raw] of Object.entries(settings.socialLinks)) {
      const value = raw.trim();
      if (!value) continue;
      try {
        const url = new URL(value);
        if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error("unsupported protocol");
        links[label] = url.href;
      } catch {
        setMessage({ kind: "error", text: `${label} needs a complete http or https link.` });
        return;
      }
    }

    setBusy(true);
    setMessage(null);
    const { error } = await supabase.from("portfolio_settings").update({
      hero_kicker: settings.heroKicker.trim(),
      hero_headline: settings.heroHeadline.trim(),
      hero_emphasis: settings.heroEmphasis.trim(),
      hero_intro: settings.heroIntro.trim(),
      approach_heading: settings.approachHeading.trim(),
      approach_copy: settings.approachCopy.trim(),
      social_links: links,
    }).eq("id", "main");
    setBusy(false);

    if (error) setMessage({ kind: "error", text: error.message });
    else {
      setSettings((current) => ({ ...current, socialLinks: links }));
      setMessage({ kind: "success", text: "Homepage content and social links saved." });
      await queryClient.invalidateQueries({ queryKey: portfolioSettingsQuery.queryKey });
    }
  };

  const uploadVideo = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!session?.user.id || !videoFile) {
      setMessage({ kind: "error", text: "Choose a video file first." });
      return;
    }
    if (!videoFile.type.startsWith("video/")) {
      setMessage({ kind: "error", text: "Choose a supported video file." });
      return;
    }
    if (thumbnailFile && !["image/jpeg", "image/png", "image/webp"].includes(thumbnailFile.type)) {
      setMessage({ kind: "error", text: "Thumbnails must be JPG, PNG, or WebP images." });
      return;
    }

    setBusy(true);
    setMessage(null);
    const nonce = crypto.randomUUID();
    const safeName = videoFile.name.replace(/[^a-zA-Z0-9._-]/g, "-");
    const videoPath = `${session.user.id}/videos/${nonce}-${safeName}`;
    const videoUpload = await supabase.storage.from("portfolio-media").upload(videoPath, videoFile, { contentType: videoFile.type, upsert: false });
    if (videoUpload.error) {
      setBusy(false);
      setMessage({ kind: "error", text: videoUpload.error.message });
      return;
    }

    let thumbnailPath: string | null = null;
    if (thumbnailFile) {
      const thumbnailName = thumbnailFile.name.replace(/[^a-zA-Z0-9._-]/g, "-");
      thumbnailPath = `${session.user.id}/thumbnails/${nonce}-${thumbnailName}`;
      const thumbnailUpload = await supabase.storage.from("portfolio-media").upload(thumbnailPath, thumbnailFile, { contentType: thumbnailFile.type, upsert: false });
      if (thumbnailUpload.error) {
        await supabase.storage.from("portfolio-media").remove([videoPath]);
        setBusy(false);
        setMessage({ kind: "error", text: thumbnailUpload.error.message });
        return;
      }
    }

    const { error } = await supabase.from("portfolio_media").insert({
      title: videoTitle.trim(),
      description: videoDescription.trim(),
      video_path: videoPath,
      thumbnail_path: thumbnailPath,
      published: false,
    });
    setBusy(false);
    if (error) {
      await supabase.storage.from("portfolio-media").remove([videoPath, ...(thumbnailPath ? [thumbnailPath] : [])]);
      setMessage({ kind: "error", text: error.message });
      return;
    }

    setVideoTitle("");
    setVideoDescription("");
    setVideoFile(null);
    setThumbnailFile(null);
    form.reset();
    setMessage({ kind: "success", text: "Video uploaded as a draft. Publish it when it’s ready." });
    await refreshPortfolioData();
  };

  const updateVideo = async (video: PortfolioVideo, update: { published?: boolean; title?: string; description?: string }) => {
    setBusy(true);
    setMessage(null);
    const { error } = await supabase.from("portfolio_media").update(update).eq("id", video.id);
    setBusy(false);
    if (error) setMessage({ kind: "error", text: error.message });
    else {
      setMessage({ kind: "success", text: update.published === undefined ? "Video details saved." : update.published ? "Video published." : "Video moved to drafts." });
      await refreshPortfolioData();
    }
  };

  const deleteVideo = async (video: PortfolioVideo) => {
    if (!window.confirm(`Delete “${video.title}” and its uploaded files? This cannot be undone.`)) return;
    setBusy(true);
    setMessage(null);
    const { error: rowError } = await supabase.from("portfolio_media").delete().eq("id", video.id);
    if (rowError) {
      setBusy(false);
      setMessage({ kind: "error", text: rowError.message });
      return;
    }
    const { error: fileError } = await supabase.storage.from("portfolio-media").remove([video.video_path, ...(video.thumbnail_path ? [video.thumbnail_path] : [])]);
    setBusy(false);
    setMessage(fileError
      ? { kind: "error", text: "The video entry was removed, but one file could not be deleted." }
      : { kind: "success", text: "Video and uploaded files removed." });
    await refreshPortfolioData();
  };

  if (authLoading) {
    return <main className="page shell admin-page"><p className="admin-loading"><LoaderCircle className="spin" size={17} /> Checking sign-in…</p></main>;
  }

  if (!session) {
    return (
      <main className="page shell admin-page">
        <form className="admin-card admin-login" onSubmit={(event) => void signIn(event)}>
          <span className="admin-kicker">PRIVATE AREA / OWNER</span>
          <h1>Content <em>studio.</em></h1>
          <p>Sign in with the email address authorized for this portfolio. New accounts cannot grant themselves editing access.</p>
          <label className="admin-field">Email address<input autoComplete="username" onChange={(event) => setLoginEmail(event.target.value)} required type="email" value={loginEmail} /></label>
          <label className="admin-field">Password<input autoComplete="current-password" onChange={(event) => setLoginPassword(event.target.value)} required type="password" value={loginPassword} /></label>
          <button className="button-primary" disabled={busy} type="submit">{busy ? <LoaderCircle className="spin" size={15} /> : null} Sign in</button>
          {message && <p className={`admin-message admin-message--${message.kind}`} role="status">{message.text}</p>}
          <p className="admin-footnote">This area never stores your password in the portfolio.</p>
        </form>
      </main>
    );
  }

  if (accessLoading || authorized === null) {
    return <main className="page shell admin-page"><p className="admin-loading"><LoaderCircle className="spin" size={17} /> Verifying portfolio access…</p></main>;
  }

  if (!authorized) {
    return (
      <main className="page shell admin-page">
        <section className="admin-card">
          <span className="admin-kicker">PRIVATE AREA / ACCESS CHECK</span>
          <h1>This account can’t<br /><em>edit the portfolio.</em></h1>
          <p>The sign-in worked, but this email address is not on the portfolio’s private owner list.</p>
          <button className="button-secondary admin-signout" disabled={busy} onClick={() => void signOut()} type="button"><LogOut size={15} /> Sign out</button>
          {message && <p className={`admin-message admin-message--${message.kind}`} role="status">{message.text}</p>}
        </section>
      </main>
    );
  }

  return (
    <main className="page shell admin-dashboard">
      <header className="admin-dashboard__header">
        <div>
          <span className="admin-kicker">PRIVATE AREA / PORTFOLIO OWNER</span>
          <h1>Content <em>studio.</em></h1>
          <p>{session.user.email} · {visibleProjectCount} public projects · {videos.filter((video) => video.published).length} published videos</p>
        </div>
        <button className="admin-signout" disabled={busy} onClick={() => void signOut()} type="button"><LogOut size={15} /> Sign out</button>
      </header>

      <nav aria-label="Content studio sections" className="admin-tabs">
        {(["projects", "homepage", "media"] as const).map((tab) => (
          <button aria-pressed={activeTab === tab} className={activeTab === tab ? "admin-tab is-active" : "admin-tab"} key={tab} onClick={() => { setActiveTab(tab); setMessage(null); }} type="button">
            {tab === "projects" ? "Projects" : tab === "homepage" ? "Homepage & links" : "Video library"}
          </button>
        ))}
      </nav>

      {message && <p className={`admin-message admin-message--${message.kind}`} role="status">{message.text}</p>}

      {activeTab === "projects" && (
        <section className="admin-workspace">
          <div className="admin-panel">
            <div className="admin-panel__heading"><div><span className="admin-kicker">PORTFOLIO INDEX</span><h2>Your projects</h2></div><button className="admin-outline" onClick={startNewProject} type="button"><Plus size={15} /> Add project</button></div>
            <div className="admin-project-list">
              {projects.map((project) => (
                <article className={editingSlug === project.slug ? "admin-project is-selected" : "admin-project"} key={project.slug}>
                  <button className="admin-project__edit" onClick={() => editProject(project)} type="button">
                    <span className="admin-project__mark">{project.mark || project.name.slice(0, 2)}</span>
                    <span className="admin-project__copy"><strong>{project.name}</strong><small>{project.status}</small></span>
                  </button>
                  <button aria-label={`${project.is_visible ? "Hide" : "Show"} ${project.name}`} className="icon-button" disabled={busy} onClick={() => void toggleProjectVisibility(project)} type="button">{project.is_visible ? <Eye size={16} /> : <EyeOff size={16} />}</button>
                </article>
              ))}
            </div>
          </div>

          <form className="admin-panel" id="project-editor" onSubmit={(event) => void saveProject(event)}>
            <div className="admin-panel__heading"><div><span className="admin-kicker">{editingSlug ? "EDIT PROJECT" : "NEW PROJECT"}</span><h2>{editingSlug ? draft.name : "Add a project"}</h2></div>{editingSlug && <button className="icon-button icon-button--danger" aria-label={`Delete ${draft.name}`} onClick={() => { const project = projects.find((item) => item.slug === editingSlug); if (project) void deleteProject(project); }} type="button"><Trash2 size={16} /></button>}</div>
            <div className="admin-form-grid">
              <label className="admin-field">Project name<input onChange={(event) => setDraft({ ...draft, name: event.target.value })} required value={draft.name} /></label>
              <label className="admin-field">Page address<input onChange={(event) => setDraft({ ...draft, slug: event.target.value })} placeholder={slugify(draft.name) || "project-name"} required value={draft.slug} /></label>
              <label className="admin-field">Short mark<input maxLength={8} onChange={(event) => setDraft({ ...draft, mark: event.target.value })} value={draft.mark} /></label>
              <label className="admin-field">Category<input onChange={(event) => setDraft({ ...draft, category: event.target.value })} value={draft.category} /></label>
              <label className="admin-field">Year<input onChange={(event) => setDraft({ ...draft, year: event.target.value })} value={draft.year} /></label>
              <label className="admin-field">Display order<input min="1" onChange={(event) => setDraft({ ...draft, sortOrder: event.target.value })} type="number" value={draft.sortOrder} /></label>
              <label className="admin-field admin-field--wide">One-line description<input onChange={(event) => setDraft({ ...draft, summary: event.target.value })} value={draft.summary} /></label>
              <label className="admin-field admin-field--wide">Project details<textarea onChange={(event) => setDraft({ ...draft, overview: event.target.value })} rows={4} value={draft.overview} /></label>
              <label className="admin-field admin-field--wide">Technologies, separated by commas<input onChange={(event) => setDraft({ ...draft, stack: event.target.value })} value={draft.stack} /></label>
              <label className="admin-field">Project status<input onChange={(event) => setDraft({ ...draft, status: event.target.value })} value={draft.status} /></label>
              <label className="admin-field">Preview type<select onChange={(event) => setDraft({ ...draft, previewType: event.target.value === "bundled" ? "bundled" : "external" })} value={draft.previewType}><option value="bundled">Bundled with portfolio</option><option value="external">External website</option></select></label>
              <label className="admin-field admin-field--wide">Preview address<input onChange={(event) => setDraft({ ...draft, previewUrl: event.target.value })} placeholder="https://… or /previews/…" value={draft.previewUrl} /></label>
              <label className="admin-field admin-field--wide">Preview explanation<textarea onChange={(event) => setDraft({ ...draft, previewNote: event.target.value })} rows={3} value={draft.previewNote} /></label>
              <label className="admin-check admin-field--wide"><input checked={draft.isVisible} onChange={(event) => setDraft({ ...draft, isVisible: event.target.checked })} type="checkbox" /> Show this project publicly</label>
            </div>
            <button className="button-primary admin-save" disabled={busy} type="submit"><Save size={15} /> Save project</button>
          </form>
        </section>
      )}

      {activeTab === "homepage" && (
        <form className="admin-panel admin-home-editor" onSubmit={(event) => void saveHomepage(event)}>
          <div className="admin-panel__heading"><div><span className="admin-kicker">HOMEPAGE & LINKS</span><h2>Set the introduction</h2></div></div>
          <div className="admin-form-grid">
            <label className="admin-field admin-field--wide">Small heading above the main title<input onChange={(event) => setSettings({ ...settings, heroKicker: event.target.value })} value={settings.heroKicker} /></label>
            <label className="admin-field">Main title line<input onChange={(event) => setSettings({ ...settings, heroHeadline: event.target.value })} value={settings.heroHeadline} /></label>
            <label className="admin-field">Italic title line<input onChange={(event) => setSettings({ ...settings, heroEmphasis: event.target.value })} value={settings.heroEmphasis} /></label>
            <label className="admin-field admin-field--wide">Introduction<textarea onChange={(event) => setSettings({ ...settings, heroIntro: event.target.value })} rows={4} value={settings.heroIntro} /></label>
            <label className="admin-field admin-field--wide">Approach heading<input onChange={(event) => setSettings({ ...settings, approachHeading: event.target.value })} value={settings.approachHeading} /></label>
            <label className="admin-field admin-field--wide">Approach description<textarea onChange={(event) => setSettings({ ...settings, approachCopy: event.target.value })} rows={4} value={settings.approachCopy} /></label>
            <p className="admin-subheading admin-field--wide">Social links · leave a field blank to hide its link</p>
            {(["GitHub", "LinkedIn", "Instagram", "YouTube"] as const).map((label) => (
              <label className="admin-field" key={label}>{label}<input onChange={(event) => setSettings({ ...settings, socialLinks: { ...settings.socialLinks, [label]: event.target.value } })} placeholder="https://…" type="url" value={settings.socialLinks[label] ?? ""} /></label>
            ))}
          </div>
          <button className="button-primary admin-save" disabled={busy} type="submit"><Save size={15} /> Save homepage</button>
        </form>
      )}

      {activeTab === "media" && (
        <section className="admin-workspace admin-workspace--media">
          <form className="admin-panel" onSubmit={(event) => void uploadVideo(event)}>
            <div className="admin-panel__heading"><div><span className="admin-kicker">PRIVATE MEDIA LIBRARY</span><h2>Add a video</h2></div><Video size={20} /></div>
            <label className="admin-field">Title<input onChange={(event) => setVideoTitle(event.target.value)} required value={videoTitle} /></label>
            <label className="admin-field">Description<textarea onChange={(event) => setVideoDescription(event.target.value)} rows={3} value={videoDescription} /></label>
            <label className="admin-upload"><UploadCloud size={18} /><strong>{videoFile?.name ?? "Choose a video"}</strong><span>MP4, WebM, or QuickTime · up to 500 MB</span><input accept="video/mp4,video/webm,video/quicktime" onChange={(event) => setVideoFile(event.target.files?.[0] ?? null)} required type="file" /></label>
            <label className="admin-upload admin-upload--compact"><span>Optional cover image</span><input accept="image/jpeg,image/png,image/webp" onChange={(event) => setThumbnailFile(event.target.files?.[0] ?? null)} type="file" /><small>{thumbnailFile?.name ?? "JPG, PNG, or WebP"}</small></label>
            <button className="button-primary admin-save" disabled={busy || !videoFile} type="submit">{busy ? <LoaderCircle className="spin" size={15} /> : <UploadCloud size={15} />} Upload draft</button>
          </form>

          <section className="admin-panel">
            <div className="admin-panel__heading"><div><span className="admin-kicker">YOUR UPLOADS</span><h2>Media shelf</h2></div><span className="admin-count">{videos.length} {videos.length === 1 ? "item" : "items"}</span></div>
            {videos.length === 0 ? <p className="admin-empty">Your private library is empty. Uploaded videos stay unpublished until you choose to show them.</p> : (
              <div className="admin-media-list">
                {videos.map((video) => (
                  <article className="admin-media" key={video.id}>
                    {fileUrls[video.id]?.video ? (
                      <video controls preload="none" poster={fileUrls[video.id]?.thumbnail} src={fileUrls[video.id]?.video} />
                    ) : <div className="admin-media__poster"><Video size={22} /></div>}
                    <div className="admin-media__details"><strong>{video.title}</strong><p>{video.description || "No description"}</p><span className={video.published ? "admin-media__status is-published" : "admin-media__status"}>{video.published ? "Published" : "Draft"}</span></div>
                    <div className="admin-media__actions">
                      <button aria-label={video.published ? `Unpublish ${video.title}` : `Publish ${video.title}`} className="icon-button" disabled={busy} onClick={() => void updateVideo(video, { published: !video.published })} title={video.published ? "Unpublish" : "Publish"} type="button">{video.published ? <EyeOff size={16} /> : <Eye size={16} />}</button>
                      {fileUrls[video.id]?.video && <a aria-label={`Open ${video.title} video`} className="icon-button" href={fileUrls[video.id]?.video} rel="noopener noreferrer" target="_blank"><ExternalLink size={16} /></a>}
                      <button aria-label={`Delete ${video.title}`} className="icon-button icon-button--danger" disabled={busy} onClick={() => void deleteVideo(video)} type="button"><Trash2 size={16} /></button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </section>
      )}
    </main>
  );
}