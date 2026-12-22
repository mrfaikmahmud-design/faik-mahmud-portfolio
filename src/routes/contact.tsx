import { ArrowUpRight, MapPin } from "lucide-react";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact Faik Mahmud — Web Developer" },
      { name: "description", content: "Contact Faik Mahmud about web development, product ideas, or a digital project." },
      { property: "og:title", content: "Contact Faik Mahmud" },
      { property: "og:description", content: "Start a conversation about a website, product, or practical digital problem." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  return (
    <main className="page shell">
      <section className="contact-layout">
        <div>
          <span className="eyebrow">LET’S TALK</span>
          <h1 className="contact-title">Have a good<br /><em>one in mind?</em></h1>
          <p className="contact-copy">Tell me what you’re working on, what you’re trying to solve, or simply say hello. I’m open to selected projects and collaborations.</p>
          <div className="contact-location"><MapPin aria-hidden="true" size={15} /> Bangladesh · working worldwide</div>
        </div>
        <div className="contact-card">
          <span className="contact-card__label">THE BEST WAY TO REACH ME</span>
          <a className="contact-card__email" href="mailto:mrfaikmahmud@gmail.com">mrfaikmahmud@gmail.com</a>
          <p className="contact-card__note">Email me directly. Share a little context and I’ll get back to you when I can.</p>
          <a className="text-link" href="mailto:mrfaikmahmud@gmail.com">Write an email <ArrowUpRight aria-hidden="true" size={14} /></a>
        </div>
      </section>
    </main>
  );
}