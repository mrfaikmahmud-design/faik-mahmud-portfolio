import { useState, type ReactNode } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { navigateDocument } from "./document-navigation";
import { ThemeControl } from "./ThemeControl";
import type { PortfolioSettings } from "@/lib/portfolio-data";

const navigation = [
  { label: "Work", to: "/projects" as const },
  { label: "About", to: "/about" as const },
  { label: "Journal", to: "/journal" as const },
  { label: "Contact", to: "/contact" as const },
];

export function SiteShell({ children, settings }: { children: ReactNode; settings: PortfolioSettings }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <header className="site-header">
        <div className="site-header__inner shell">
          <Link className="wordmark" onClick={navigateDocument} to="/" aria-label="Faik Mahmud home">
            <span className="wordmark__stamp">FM</span>
            <span className="wordmark__type">
              <strong>FAiK MAHMUD</strong>
              <small>WEB DEVELOPER · VIBE CODER</small>
            </span>
          </Link>

          <nav aria-label="Main navigation" className="desktop-nav">
            {navigation.map((item) => (
              <Link
                activeProps={{ className: "nav-link is-active" }}
                className="nav-link"
                key={item.to}
                onClick={navigateDocument}
                to={item.to}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="header-actions">
            <ThemeControl />
            <Link className="header-contact" onClick={navigateDocument} to="/contact">
              Let’s talk <ArrowUpRight aria-hidden="true" size={14} />
            </Link>
            <button
              aria-expanded={menuOpen}
              aria-label={menuOpen ? "Close navigation" : "Open navigation"}
              className="menu-toggle"
              onClick={() => setMenuOpen((open) => !open)}
              type="button"
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav aria-label="Mobile navigation" className="mobile-nav shell">
            {navigation.map((item) => (
              <Link
                activeProps={{ className: "nav-link is-active" }}
                className="nav-link"
                key={item.to}
                onClick={(event) => {
                  setMenuOpen(false);
                  navigateDocument(event);
                }}
                to={item.to}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        )}
      </header>

      {children}

      <footer className="site-footer shell">
        <div>
          <Link className="footer-wordmark" onClick={navigateDocument} to="/">FAiK MAHMUD<span>© {new Date().getFullYear()}</span></Link>
          <p>Thoughtful websites. Useful digital products.</p>
        </div>
        <div className="footer-links">
          <a href="mailto:mrfaikmahmud@gmail.com">EMAIL <ArrowUpRight aria-hidden="true" size={13} /></a>
          {Object.entries(settings.socialLinks).map(([label, url]) => (
            <a href={url} key={label} rel="noopener noreferrer" target="_blank">{label.toUpperCase()} <ArrowUpRight aria-hidden="true" size={13} /></a>
          ))}
          <Link onClick={navigateDocument} to="/projects">SELECTED WORK <ArrowUpRight aria-hidden="true" size={13} /></Link>
        </div>
      </footer>
    </>
  );
}