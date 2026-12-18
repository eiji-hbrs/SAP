import { Arrow } from "../blockMain/Arrow";
import { LegalLinksModal } from "./LegalLinksModal";

export function Footer() {
  const contactEmail = import.meta.env.VITE_CONTACT_EMAIL;

  return (
    <footer className="border-t-[2rem] border-contact-surface bg-sand-deep px-6 py-10 md:px-12 lg:px-16">
      <div className="grid gap-10 border-t border-line pt-8 md:grid-cols-[1fr_2fr] md:gap-16">
        <div className="flex flex-col items-start justify-between gap-5">
          <a
            href="/"
            className="site-link text-3xl font-semibold tracking-[-2px]"
            aria-label="SAP — accueil"
          >
            SAP®
          </a>
          <p className="text-xs text-muted">
            © {new Date().getFullYear()} SAP Studio. Thoughtfully made.
          </p>
          <a
            href={contactEmail ? `mailto:${contactEmail}` : "/formulaire"}
            className="site-link text-sm"
          >
            {contactEmail || "Contact"} <Arrow diagonal />
          </a>
        </div>
        <LegalLinksModal />
      </div>
    </footer>
  );
}
