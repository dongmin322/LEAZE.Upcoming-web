import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";

// Brand name for every page. Page titles get " · LEAZE" from the template in app/layout.tsx.
export const brand = "LEAZE";

export const routes = {
  recipe: "/recipe-page",
  herb: "/herb-page",
  community: "/community-page",
  library: "/library-page",
  member: "/member-page",
  help: "/help-page",
  about: "/about-page",
  brand: "/brand-page",
  terms: "/terms-page",
  privacy: "/privacy-page",
  communityWrite: "/community-page/write",
  communityRules: "/community-page/rules",
  communityMine: "/community-page/my", // ?id=<post id>: a post stored on the server
  login: "/login-page", // ME-01-001, ?next=<route>; Google login also returns here with #token=...
  signup: "/signup-page", // ME-01-002, ?next=<route>
  admin: "/admin-page", // reports and inquiries; the Worker lets only admins read them
};

// Help center sections. Reached only from the footer (not the GNB): the footer opens each
// section on the help page, and its title opens the full screen at ${routes.help}/<slug>.
export const helpItems = [
  ["공지사항", "notice"],
  ["자주 묻는 질문", "faq"],
  ["이용 가이드", "guide"],
  ["문의하기", "contact"],
] as const;

export const navItems = [
  ["레시피", routes.recipe],
  ["식물 도감", routes.herb],
  ["커뮤니티", routes.community],
  ["서재", routes.library],
] as const;

const iconPaths = {
  arrow: "M3.5 12h16m-6-6 6 6-6 6",
  search: "M21 21l-4.4-4.4M18.3 10.5a7.8 7.8 0 1 1-15.6 0 7.8 7.8 0 0 1 15.6 0Z",
  profile:
    "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm3 8a6 6 0 0 0-12 0",
  menu: "M4 6h16M4 12h16M4 18h16",
  close: "m6 6 12 12M18 6 6 18",
  plus: "M5 12h14M12 5v14",
  chevron: "m9 5 7 7-7 7",
  image:
    "M4 4h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm-1 12 5-5 4 4 3-3 6 6M16 9a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z",
  heart:
    "M20.3 5.7a5 5 0 0 0-7.1 0L12 6.9l-1.2-1.2a5 5 0 0 0-7.1 7.1l1.2 1.2L12 21l7.1-7 1.2-1.2a5 5 0 0 0 0-7.1Z",
  message: "M20.5 11.5a8.5 8.5 0 0 1-8.5 8.5 9 9 0 0 1-3.8-.8L4 20l.8-4.2A8.5 8.5 0 1 1 20.5 11.5Z",
  pen: "M4 20h4L19 9l-4-4L4 16v4Zm9-13 4 4",
  more: "M5 12h.01M12 12h.01M19 12h.01",
  leaf: "M4.8 20C9.6 14.4 13.6 10.4 19.2 4M9.6 14.4C3.2 14.4 3.2 8 4 4.8c5.6.8 8.8 4 7.2 8.8m2.4-2.4c.8-5.6 4-8 8.8-8.8 0 5.6-2.4 9.6-8 10.4",
  back: "M21 12H4m6-6-6 6 6 6",
  shuffle:
    "M3 6h3c5.5 0 6.5 12 12 12h3m-3-3 3 3-3 3M3 18h3c2 0 3.4-1.6 4.5-3.5m3-5C14.6 7.5 16 6 18 6h3m-3-3 3 3-3 3",
  check: "m5 12 4 4L19 6",
  bookmark: "M6 3h12v18l-6-4-6 4V3Z",
  camera: "M3 7h4l2-3h6l2 3h4v13H3V7Zm13 6a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
  drop: "M12 2.5s-6.7 8.1-6.7 12.3a6.7 6.7 0 1 0 13.4 0c0-4.2-6.7-12.3-6.7-12.3Z",
};

export type IconName = keyof typeof iconPaths;

export function Icon({
  name,
  size = 18,
  className,
}: {
  name: IconName;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={iconPaths[name]} />
    </svg>
  );
}

export function Wordmark() {
  return (
    <Link className="wordmark" href="/" aria-label={`${brand} 홈`}>
      {brand}
    </Link>
  );
}

export function ImagePlaceholder({ label, className = "" }: { label: string; className?: string }) {
  return (
    <div className={`image-placeholder ${className}`}>
      <span>
        <Icon name="image" size={19} />
        {label}
      </span>
    </div>
  );
}

// Path to a file in public/, with the GitHub Pages base path in front.
export const asset = (path: string) => `${process.env.NEXT_PUBLIC_BASE_PATH}${path}`;

// Inline style for a .hero-photo hero: public/hero/<name>.jpg.
export const heroPhoto = (name: string) =>
  ({ "--hero-photo": `url(${asset(`/hero/${name}.jpg`)})` }) as CSSProperties;

// variant "card": the recipe picker's wider art (public/botanicals/card); default: encyclopedia art.
export function PlantImage({
  id,
  name,
  className = "",
  variant,
}: {
  id: string;
  name: string;
  className?: string;
  variant?: "card";
}) {
  return (
    // Static export: next/image would not optimise these anyway (images.unoptimized).
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={`plant-photo ${className}`}
      src={asset(`/botanicals/${variant ? `${variant}/` : ""}${id}.jpg`)}
      alt={`${name} 세밀화`}
      width={480}
      height={variant ? 444 : 566}
      loading="lazy"
      decoding="async"
    />
  );
}

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="text-link">
      {children}
      <Icon name="arrow" size={15} />
    </Link>
  );
}

export function SectionIntro({
  id,
  number,
  title,
  children,
  href,
  action,
}: {
  id: string;
  number: string;
  title: ReactNode;
  children: ReactNode;
  href: string;
  action: string;
}) {
  return (
    <div className="section-intro">
      <p className="eyebrow" lang="en">
        {number}
      </p>
      <h2 id={id}>{title}</h2>
      <p className="section-description">{children}</p>
      <Link className="primary-link" href={href}>
        {action}
        <Icon name="arrow" size={17} />
      </Link>
    </div>
  );
}

// Hero for the GNB pages, matching the home page hero (.hero in globals.css) at a shorter height.
// `tone` picks the page's background color (.hero-sub[data-tone] in globals.css).
// `photo` (public/hero/<photo>.jpg) fills the hero instead of the image box (.hero-photo).
export function PageHero({
  id,
  tone,
  photo,
  eyebrow,
  script,
  title,
  children,
}: {
  id: string;
  tone: "recipe" | "herb" | "community" | "library";
  photo?: string;
  eyebrow: string;
  script: string;
  title: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      className={`hero hero-sub${photo ? " hero-photo" : ""}`}
      data-tone={tone}
      style={photo ? heroPhoto(photo) : undefined}
      aria-labelledby={id}
    >
      <div className="shell hero-inner">
        <div className="hero-copy">
          <p className="eyebrow" lang="en">
            {eyebrow}
          </p>
          <p className="hero-script" lang="en">
            {script}
          </p>
          <h1 id={id}>{title}</h1>
          <p className="hero-description">{children}</p>
        </div>
        {!photo && <ImagePlaceholder label="히어로 이미지" className="hero-image" />}
      </div>
    </section>
  );
}
