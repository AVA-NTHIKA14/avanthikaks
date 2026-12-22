"use client";

import { ICON } from "./icon-sizes";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowDownToLine,
  ArrowLeft,
  ArrowRight,
  Award,
  BatteryFull,
  BookOpen,
  ChevronRight,
  FileText,
  Folder,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
  Minus,
  Palette,
  Power,
  Smile,
  Square,
  Terminal as TerminalIcon,
  UserRound,
  Volume2,
  Wifi,
  X,
  Sun,
  Moon,
  Cloud,
  CloudSun,
  CloudMoon,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudSnow,
  CloudLightning,
  Grid3x3,
} from "lucide-react";
import { CONTENT } from "../../content/content";
import { fetchCurrentWeather, WEATHER_LABELS, WEATHER_PLACE, weatherKind, type CurrentWeather, type WeatherKind } from "../lib/weather";
import type { CaseStudy, DesignWork, ProjectDomain, ProjectStatus } from "../types";
import ContactApp from "./ContactApp";
import AccessibilityPanel from "./AccessibilityPanel";
import DesignGrid from "./DesignGrid";
import { readPrefs, writePrefs, type AccessibilityPrefs } from "../lib/accessibility-prefs";
import "./desktop.css";

type AppId =
  | "welcome"
  | "work"
  | "project"
  | "about"
  | "process"
  | "sketchbook"
  | "resume"
  | "education"
  | "certifications"
  | "contact"
  | "terminal";

const APP_LABELS: Record<AppId, string> = {
  welcome: "Welcome",
  work: "Work",
  project: "Project",
  about: "About me",
  process: "How I Work",
  sketchbook: "Sketchbook",
  resume: "Resume",
  education: "Education",
  certifications: "Certifications",
  contact: "Contact",
  terminal: "Terminal",
};

const LAUNCHERS: { id: AppId; label: string; icon: typeof UserRound }[] = [
  { id: "about", label: "About me", icon: UserRound },
  { id: "work", label: "Work", icon: Folder },
  { id: "resume", label: "Resume", icon: FileText },
  { id: "terminal", label: "Terminal", icon: TerminalIcon },
  { id: "contact", label: "Contact", icon: Mail },
  { id: "sketchbook", label: "Sketchbook", icon: Palette },
];

type DockEntry =
  | { kind: "app"; id: AppId; label: string; icon: typeof UserRound }
  | { kind: "link"; href: string; label: string; icon: typeof Github };

const DOCK_ITEMS: DockEntry[] = [
  { kind: "app", id: "about", label: "About me", icon: Smile },
  { kind: "app", id: "work", label: "Work", icon: Folder },
  { kind: "app", id: "terminal", label: "Terminal", icon: TerminalIcon },
  { kind: "app", id: "resume", label: "Resume", icon: FileText },
  { kind: "app", id: "education", label: "Education", icon: GraduationCap },
  { kind: "app", id: "certifications", label: "Certifications", icon: Award },
  { kind: "link", href: CONTENT.contact.github, label: "GitHub", icon: Github },
  { kind: "link", href: CONTENT.contact.linkedin, label: "LinkedIn", icon: Linkedin },
  { kind: "app", id: "contact", label: "Contact", icon: Mail },
];

const DESKTOP_MESSAGES: Record<AppId, string> = {
  welcome: "Welcome! Thanks for stopping by.",
  work: "Pick a folder!",
  project: "Take a closer look.",
  about: "A little about me.",
  process: "How I work.",
  sketchbook: "Take a peek.",
  resume: "Open or download.",
  education: "Always learning!",
  certifications: "A little more learning!",
  contact: "Say hello!",
  terminal: "Try typing help!",
};

// Facts about this desktop only. Each one points at something the visitor can actually use.
const MASCOT_TIPS = [
  "Esc closes a window and returns focus.",
  "Hover a folder to peek at its screenshot.",
  "Show grid reveals sizes and spacing.",
  "The accessibility button saves your choices.",
  "Type help in the terminal to see commands.",
];

const STATUS_LABELS: Record<ProjectStatus, string> = {
  completed: "Completed",
  prototype: "Prototype",
  "in-progress": "In progress",
  research: "Research",
  archived: "Archived",
};

function isAppId(value: string): value is AppId {
  return Object.prototype.hasOwnProperty.call(APP_LABELS, value);
}

function hashFor(app: AppId | null, slug: string | null) {
  if (!app) return "#desktop";
  if (app === "project" && slug) return `#desktop=project:${slug}`;
  return `#desktop=${app}`;
}

function readHash(): { app: AppId | null; slug: string | null } {
  const value = window.location.hash.replace(/^#desktop=?/, "");
  if (!value) return { app: "welcome", slug: null };
  if (value.startsWith("project:")) {
    const slug = value.slice("project:".length);
    return CONTENT.projects.some((project) => project.slug === slug)
      ? { app: "project", slug }
      : { app: "welcome", slug: null };
  }
  return isAppId(value) ? { app: value, slug: null } : { app: "welcome", slug: null };
}

function AppWindow({
  title,
  onClose,
  onMinimize,
  maximized,
  onToggleMaximize,
  welcome,
  dark = false,
  children,
}: {
  title: string;
  onClose: () => void;
  onMinimize: () => void;
  maximized: boolean;
  onToggleMaximize: () => void;
  welcome: boolean;
  dark?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section
      className={`desktop-window${maximized ? " desktop-window--maximized" : ""}${welcome ? " desktop-window--welcome" : ""}${dark ? " desktop-window--dark" : ""}`}
      aria-label={`${title} application`}
    >
      <header className={`desktop-window__bar${welcome ? " desktop-window__bar--welcome" : ""}${dark ? " desktop-window__bar--dark" : ""}`}>
        <span className="desktop-window__title">{title}</span>
        {welcome && <span className="desktop-window__online"><span />Online</span>}
        {!welcome && (
          <div className="desktop-window__icons" role="group" aria-label={`${title} window controls`}>
            <button type="button" onClick={onMinimize} aria-label={`Minimize ${title}`}>
              <Minus size={ICON.sm} aria-hidden="true" />
            </button>
            <button type="button" onClick={onToggleMaximize} aria-label={maximized ? `Restore ${title}` : `Maximize ${title}`}>
              <Square size={ICON.sm} aria-hidden="true" />
            </button>
            <button type="button" onClick={onClose} aria-label={`Close ${title}`}>
              <X size={ICON.sm} aria-hidden="true" />
            </button>
          </div>
        )}
      </header>
      {/* Scrollable windows need a keyboard stop so their content can be scrolled without a mouse. */}
      <div
        className="desktop-window__content"
        role={welcome ? undefined : "region"}
        aria-label={welcome ? undefined : `${title} content`}
        tabIndex={welcome ? undefined : 0}
      >
        {children}
      </div>
    </section>
  );
}

function WelcomeApp({ open }: { open: (app: AppId) => void }) {
  return (
    <div className="welcome-app">
      <div className="welcome-app__copy">
        <p className="desktop-eyebrow">Welcome to my desktop</p>
        <h1>{CONTENT.person.name}</h1>
        <p className="welcome-app__role">Product Design &amp; Frontend Development</p>
        <p className="welcome-app__intro">
          Final Year B.Tech student at GEC Palakkad · {CONTENT.contact.location}
        </p>
        <div className="welcome-app__divider" />
        <p className="welcome-app__guidance">Use the desktop shortcuts to explore.</p>
        <div className="welcome-app__actions">
          <button type="button" className="desktop-button desktop-button--primary" onClick={() => open("work")}>
            See my work <ArrowRight size={ICON.sm} aria-hidden="true" />
          </button>
          <button type="button" className="desktop-button desktop-button--plain" onClick={() => open("process")}>
            How I Work <ChevronRight size={ICON.sm} aria-hidden="true" />
          </button>
        </div>
      </div>
      <div className="welcome-app__portrait">
        <Image
          src={CONTENT.person.avatarSrc}
          alt={CONTENT.person.avatarAlt}
          width={360}
          height={420}
          priority
          sizes="(max-width: 700px) 40vw, 260px"
        />
      </div>
    </div>
  );
}

const WEATHER_ICONS: Record<WeatherKind, typeof Sun> = {
  clear: Sun,
  partly: CloudSun,
  cloudy: Cloud,
  fog: CloudFog,
  drizzle: CloudDrizzle,
  rain: CloudRain,
  snow: CloudSnow,
  storm: CloudLightning,
};

type WeatherState =
  | { status: "loading" }
  | { status: "ready"; weather: CurrentWeather }
  | { status: "error" };

function WeatherWidget() {
  const [state, setState] = useState<WeatherState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState({ status: "loading" });
    fetchCurrentWeather(controller.signal)
      .then((weather) => setState({ status: "ready", weather }))
      .catch(() => {
        if (!controller.signal.aborted) setState({ status: "error" });
      });
    return () => controller.abort();
  }, [attempt]);

  return (
    <section className="desktop-widget desktop-weather" aria-label={`Weather in ${WEATHER_PLACE.label}`}>
      {state.status === "loading" && <p className="desktop-weather__text" role="status">Checking the weather…</p>}
      {state.status === "error" && (
        <div className="desktop-weather__text">
          <p role="status">Weather is unavailable right now.</p>
          <button type="button" className="desktop-weather__retry" onClick={() => setAttempt((value) => value + 1)}>
            Try again
          </button>
        </div>
      )}
      {state.status === "ready" && (() => {
        const kind = weatherKind(state.weather.code);
        const Icon = kind === "partly" && !state.weather.isDay ? CloudMoon : kind === "clear" && !state.weather.isDay ? Moon : WEATHER_ICONS[kind];
        return (
          <div className="desktop-weather__content" role="status">
            <span className="desktop-weather__icon" aria-hidden="true"><Icon size={ICON.lg} strokeWidth={1.7} /></span>
            <span className="desktop-weather__text">
              <strong>{state.weather.temperature}°C</strong>
              <span>{WEATHER_LABELS[kind]}</span>
            </span>
          </div>
        );
      })()}
    </section>
  );
}

function DesktopWidgets({ date }: { date: Date | null }) {
  if (!date) return null;

  const year = date.getFullYear();
  const month = date.getMonth();
  const monthName = date.toLocaleDateString(undefined, { month: "long" });
  const offset = (new Date(year, month, 1).getDay() + 6) % 7;
  const dayCount = new Date(year, month + 1, 0).getDate();
  const cells = Array.from({ length: offset + dayCount }, (_, index) =>
    index < offset ? null : index - offset + 1
  );

  return (
    <aside className="desktop-widgets" aria-label="Desktop calendar and clock">
      <section className="desktop-widget desktop-calendar" aria-label={`${monthName} ${year} calendar`}>
        <div className="desktop-calendar__heading">
          <strong>{monthName}</strong>
          <span>{year}</span>
        </div>
        <div className="desktop-calendar__grid" aria-hidden="true">
          {["M", "T", "W", "T", "F", "S", "S"].map((day, index) => (
            <span className="desktop-calendar__weekday" key={`${day}-${index}`}>{day}</span>
          ))}
          {cells.map((day, index) => (
            <span
              className={`desktop-calendar__day${day === date.getDate() ? " is-today" : ""}`}
              key={index}
            >
              {day}
            </span>
          ))}
        </div>
      </section>
      <section className="desktop-widget desktop-clock" aria-label="Local time">
        <time>{date.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" })}</time>
        <span>{CONTENT.contact.location}</span>
      </section>
      <WeatherWidget />
    </aside>
  );
}

function FolderArt() {
  return (
    <svg className="project-folder__art" viewBox="0 0 120 96" aria-hidden="true" focusable="false">
      <path d="M4 12a6 6 0 0 1 6-6h30l8 8h62a6 6 0 0 1 6 6v68a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6z" fill="#7d5312" />
      <rect x="4" y="24" width="112" height="68" rx="6" fill="#d9a83c" />
      <rect x="4" y="24" width="112" height="9" rx="4" fill="#efc65c" />
      <rect x="4" y="86" width="112" height="6" rx="3" fill="#b5851f" />
    </svg>
  );
}

// Filter labels follow the Figma Work screen; each maps to a real project domain.
const WORK_FILTERS: { label: string; domain: ProjectDomain | null }[] = [
  { label: "All", domain: null },
  { label: "Product Design", domain: "design" },
  { label: "Frontend", domain: "software" },
  { label: "Hardware", domain: "electronics" },
];

function WorkFilterNav({ filter, onSelect }: { filter: string; onSelect: (label: string) => void }) {
  return (
    <nav className="work-filters" aria-label="Filter projects">
      <div className="work-filters__card">
        {WORK_FILTERS.map((item) => (
          <button type="button" key={item.label} aria-pressed={filter === item.label} onClick={() => onSelect(item.label)}>
            {item.label}
          </button>
        ))}
      </div>
    </nav>
  );
}

function WorkApp({
  openProject,
  filter,
  onSelectFilter,
}: {
  openProject: (project: CaseStudy) => void;
  filter: string;
  onSelectFilter: (label: string) => void;
}) {
  const projects = CONTENT.projects.filter((project) => project.visibility === "public");
  const selectedDomain = WORK_FILTERS.find((item) => item.label === filter)?.domain;
  const visibleProjects = selectedDomain
    ? projects.filter((project) => project.domains.includes(selectedDomain))
    : projects;
  return (
    <div className="work-app">
      <h2 className="sr-only">Projects</h2>
      <div className="work-browser">
        <WorkFilterNav filter={filter} onSelect={onSelectFilter} />
        {visibleProjects.length ? (
          <div className="project-grid">
            {visibleProjects.map((project) => (
              <button
                type="button"
                className="project-folder"
                key={project.slug}
                onClick={() => openProject(project)}
              >
                {project.screenshots?.[0] && (
                  <span className="project-folder__peek" aria-hidden="true">
                    <Image src={project.screenshots[0].src} alt="" fill sizes="132px" />
                  </span>
                )}
                <FolderArt />
                <span className="project-folder__title">{project.title}</span>
                <span className={`project-status project-status--${project.status}`}>{STATUS_LABELS[project.status]}</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="empty-app"><Folder size={ICON.xl} aria-hidden="true" /><p>No projects in this category yet.</p></div>
        )}
      </div>
    </div>
  );
}

const PROBLEM_PLACEHOLDER =
  "Describe what was difficult to track, who ran into the problem, and what a better experience needed to make easier.";

// Stand-in illustration until the real cover image is supplied.
function CoverMockupPlaceholder() {
  return (
    <svg className="project-detail__cover-art" viewBox="0 0 324 150" aria-hidden="true" focusable="false">
      <rect x="0" y="0" width="324" height="150" fill="none" />
      <rect x="0.5" y="0.5" width="323" height="25" rx="4" fill="#1f4a3e" />
      <rect x="0.5" y="12" width="323" height="13" fill="#1f4a3e" />
      <rect x="0.5" y="24" width="323" height="125" rx="4" fill="#fbf7e9" stroke="#d7cfb8" />
      <rect x="10" y="34" width="64" height="104" rx="4" fill="#efe6cd" />
      <rect x="20" y="46" width="42" height="4" rx="2" fill="#c8bd9b" />
      <rect x="20" y="60" width="30" height="4" rx="2" fill="#c8bd9b" />
      <rect x="20" y="74" width="34" height="4" rx="2" fill="#c8bd9b" />
      <rect x="86" y="40" width="130" height="5" rx="2.5" fill="#c8bd9b" />
      <rect x="86" y="50" width="180" height="3" rx="1.5" fill="#ddd3b5" />
      <rect x="86" y="66" width="52" height="28" rx="4" fill="#efe6cd" />
      <rect x="144" y="66" width="52" height="28" rx="4" fill="#efe6cd" />
      <rect x="202" y="66" width="52" height="28" rx="4" fill="#efe6cd" />
      <rect x="86" y="108" width="168" height="4" rx="2" fill="#ddd3b5" />
      <rect x="86" y="118" width="168" height="4" rx="2" fill="#ddd3b5" />
    </svg>
  );
}

function ProjectApp({
  project,
  goBack,
}: {
  project: CaseStudy | undefined;
  goBack: () => void;
}) {
  if (!project) {
    return (
      <div className="empty-app">
        <Folder size={ICON.xl} aria-hidden="true" />
        <p>This project is no longer available.</p>
        <button type="button" className="desktop-button desktop-button--plain" onClick={goBack}>Back to Work</button>
      </div>
    );
  }
  const process = project.process && !project.process.toLowerCase().includes("not supplied")
    ? project.process
    : undefined;
  const built = project.whatIBuilt && !project.whatIBuilt.toLowerCase().includes("not supplied")
    ? project.whatIBuilt
    : undefined;
  const outcome = project.outcome && !project.outcome.toLowerCase().includes("not supplied")
    ? project.outcome
    : undefined;

  return (
    <article className="project-detail">
      <button type="button" className="desktop-button desktop-button--primary project-detail__back" onClick={goBack}>
        <ArrowLeft size={ICON.sm} aria-hidden="true" /> Back
      </button>
      <div className="project-detail__heading">
        <h2>{project.title}</h2>
        <span className={`project-status project-status--${project.status}`}>{STATUS_LABELS[project.status]}</span>
      </div>
      <figure className="project-detail__cover">
        <CoverMockupPlaceholder />
        <figcaption>Cover mockup placeholder</figcaption>
      </figure>
      <section className="project-detail__section">
        <h3>Problem</h3>
        <p>{project.problem ?? PROBLEM_PLACEHOLDER}</p>
      </section>
      <section className="project-detail__section">
        <h3>My role</h3>
        <p>{project.contribution}</p>
      </section>
      {project.screenshots?.length ? (
        <div className="project-detail__screenshots">
          {project.screenshots.map((screenshot) => (
            <figure key={screenshot.src}>
              <Image
                src={screenshot.src}
                alt={screenshot.alt}
                width={screenshot.viewport === "desktop" ? 1440 : 390}
                height={screenshot.viewport === "desktop" ? 900 : 844}
                sizes="(max-width: 720px) 100vw, 50vw"
              />
              {screenshot.caption && <figcaption>{screenshot.caption}</figcaption>}
            </figure>
          ))}
        </div>
      ) : null}
      {(process || built) && (
        <section>
          <h3>Process &amp; contribution</h3>
          {process && <p>{process}</p>}
          {built && <p>{built}</p>}
        </section>
      )}
      {project.technologyStack.length > 0 && (
        <section>
          <h3>Tools &amp; stack</h3>
          <ul className="skill-pills">{project.technologyStack.map((item) => <li key={item}>{item}</li>)}</ul>
        </section>
      )}
      {outcome && <section><h3>Outcome</h3><p>{outcome}</p></section>}
      {project.objectives?.length ? (
        <section><h3>Objectives</h3><ul className="plain-list">{project.objectives.map((item) => <li key={item}>{item}</li>)}</ul></section>
      ) : null}
      {project.futureImprovements?.length ? (
        <section><h3>Next considerations</h3><ul className="plain-list">{project.futureImprovements.map((item) => <li key={item}>{item}</li>)}</ul></section>
      ) : null}
      {(project.githubUrl || project.liveUrl || project.figmaUrl) && (
        <section>
          <h3>Project links</h3>
          <div className="project-detail__links">
            {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noreferrer">Repository <ArrowRight size={ICON.sm} aria-hidden="true" /></a>}
            {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noreferrer">Live project <ArrowRight size={ICON.sm} aria-hidden="true" /></a>}
            {project.figmaUrl && <a href={project.figmaUrl} target="_blank" rel="noreferrer">Figma <ArrowRight size={ICON.sm} aria-hidden="true" /></a>}
            <Link href={`/work/${project.slug}`}>Full case study <ArrowRight size={ICON.sm} aria-hidden="true" /></Link>
          </div>
        </section>
      )}
    </article>
  );
}

// About copy and values as set in the Figma "About me" screen.
const ABOUT_TOOLS = ["Figma", "React", "Communities", "ESP32", "Leaflet"];
const ABOUT_PARAGRAPHS = [
  "I'm a product design practitioner studying Electronics & Communication Engineering at GEC Palakkad. My work sits at the intersection of engineering logic and human empathy.",
  "I believe the best interfaces are invisible they solve problems so intuitively that users never notice the design. I'm obsessed with the moment when complexity becomes clarity.",
];
const ABOUT_CLOSING =
  "Currently building my craft through real problems, design communities, and a healthy obsession with how things work.";

function AboutApp({ open }: { open: (app: AppId) => void }) {
  return (
    <div className="about-app">
      <aside className="about-app__sidebar">
        <div className="about-app__card">
          <div className="about-app__portrait">
            <Image
              src={CONTENT.person.avatarSrc}
              alt={CONTENT.person.avatarAlt}
              width={112}
              height={112}
              sizes="112px"
            />
          </div>
          <p className="about-app__status">
            <span aria-hidden="true" />
            Available for opportunities
          </p>
          <p className="about-app__tagline">Between systems thinking and human-centered design</p>
          <dl className="about-app__facts">
            <div>
              <dt>Location</dt>
              <dd>{CONTENT.contact.location}</dd>
            </div>
            <div>
              <dt>Education</dt>
              <dd>B.Tech ECE · 2027</dd>
            </div>
            <div>
              <dt>Focus</dt>
              <dd>AI systems + backend</dd>
            </div>
          </dl>
        </div>
        <p className="about-app__sidebar-title">Tools &amp; interests</p>
        <ul className="skill-pills">
          {ABOUT_TOOLS.map((tool) => (
            <li key={tool}>{tool}</li>
          ))}
        </ul>
      </aside>
      <div className="about-app__main">
        <div className="about-app__panel">
          <div className="about-app__top">
            <p className="about-app__eyebrow">Hello, I&apos;m {CONTENT.person.name}</p>
            <button type="button" className="about-app__pill" onClick={() => open("process")}>
              How I Work <ArrowDown size={ICON.sm} aria-hidden="true" />
            </button>
          </div>
          <h2>
            I design experiences that make <em>complex things</em> feel <em>obvious.</em>
          </h2>
          <div className="about-app__copy">
            {ABOUT_PARAGRAPHS.map((paragraph) => (
              <p key={paragraph.slice(0, 24)}>{paragraph}</p>
            ))}
            <p>{ABOUT_CLOSING}</p>
          </div>
          <div className="about-app__buttons">
            <button type="button" className="desktop-button desktop-button--primary" onClick={() => open("work")}>
              See my work <ArrowRight size={ICON.sm} aria-hidden="true" />
            </button>
            <button type="button" className="about-app__chip" onClick={() => open("resume")}>
              <FileText size={ICON.sm} aria-hidden="true" /> Resume
            </button>
            <button type="button" className="about-app__chip" onClick={() => open("contact")}>
              <Mail size={ICON.sm} aria-hidden="true" /> Say hello
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProcessApp() {
  const steps = ["Listen", "Research", "Frame", "Map", "Sketch", "Prototype", "Test", "Iterate"];
  const principles = [
    {
      number: "01",
      title: "Design is a clarity problem",
      description: "Every interface has one job: make the next step obvious. If a user needs to think, something in the design is doing extra work it shouldn't.",
    },
    {
      number: "02",
      title: "Context shapes every decision",
      description: "A solution that works on a desktop in a quiet office fails on a phone at a bus stop. Good design anticipates the environment it will live in.",
    },
    {
      number: "03",
      title: "Ship to learn, not to finish",
      description: "Perfection in isolation is a trap. Putting work in front of real people early and often is the only way to build something that actually works.",
    },
  ];
  const entries = CONTENT.projects.filter(
    (project) => project.process && !project.process.toLowerCase().includes("not supplied")
  );
  return (
    <div className="process-app">
      <div className="app-intro">
        <p className="desktop-eyebrow">Process</p>
        <h2>How I Work</h2>
        <p>From understanding the problem to testing a useful solution.</p>
      </div>
      <ol className="process-steps">
        {steps.map((step, index) => (
          <li key={step}>
            <span>0{index + 1}</span>
            <strong>{step}</strong>
          </li>
        ))}
      </ol>
      <section className="process-principles">
        <h3>Three design principles I don&apos;t compromise on.</h3>
        <div>
          {principles.map((principle) => (
            <article key={principle.number}>
              <span>{principle.number}</span>
              <div><h4>{principle.title}</h4><p>{principle.description}</p></div>
            </article>
          ))}
        </div>
      </section>
      {entries.length > 0 && (
        <section className="process-project-notes">
          <h3>Project notes</h3>
          <div className="process-list">
            {entries.map((project, index) => (
              <article key={project.slug}>
                <span className="process-list__index">0{index + 1}</span>
                <div><h4>{project.title}</h4><p>{project.process}</p></div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

type SketchItem = {
  id: string;
  title: string;
  category: string;
  description: string;
  image?: string;
  alt: string;
  kind: "Design work" | "Experiment" | "Photography";
};

function SketchbookApp({
  selected,
  onSelect,
}: {
  selected: SketchItem | null;
  onSelect: (item: SketchItem | null) => void;
}) {
  const [filter, setFilter] = useState("All");
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const triggerButtonRef = useRef<HTMLButtonElement | null>(null);
  const items: SketchItem[] = [
    ...CONTENT.designWorks.map((item: DesignWork) => ({
      id: item.id,
      title: item.title,
      category: item.category,
      description: item.description,
      image: item.previewImage,
      alt: item.title,
      kind: "Design work" as const,
    })),
    ...CONTENT.experiments.map((item) => ({
      id: item.slug,
      title: item.title,
      category: item.tags.join(" · "),
      description: item.summary,
      image: item.coverImage,
      alt: item.coverAlt ?? item.title,
      kind: "Experiment" as const,
    })),
    ...CONTENT.photography.map((item) => ({
      id: item.id,
      title: item.caption ?? item.alt,
      category: "Photography",
      description: item.caption ?? item.alt,
      image: item.src,
      alt: item.alt,
      kind: "Photography" as const,
    })),
  ];
  const filters = ["All", "Design work", "Experiments", "Photography"];
  const filtered = filter === "All" ? items : items.filter((item) => item.kind === filter);

  useEffect(() => {
    if (selected) {
      closeButtonRef.current?.focus();
    } else {
      triggerButtonRef.current?.focus();
    }
  }, [selected]);

  useEffect(() => {
    if (!selected) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onSelect(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onSelect, selected]);

  return (
    <>
      <div className="sketchbook-app">
        <div className="app-intro">
          <p className="desktop-eyebrow">An evolving collection</p>
          <h2>Sketchbook</h2>
        </div>
        <div className="sketch-filters" role="group" aria-label="Filter sketchbook items">
          {filters.map((item) => (
            <button type="button" key={item} aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}</button>
          ))}
        </div>
        {filtered.length ? (
          <div className="sketch-grid">
            {filtered.map((item) => (
              <button
                type="button"
                className="sketch-item"
                key={`${item.kind}-${item.id}`}
                onClick={(event) => {
                  triggerButtonRef.current = event.currentTarget;
                  onSelect(item);
                }}
              >
                <span className="sketch-item__image">
                  {item.image ? <Image src={item.image} alt="" fill sizes="(max-width: 700px) 90vw, 33vw" /> : <Palette size={ICON.xl} aria-hidden="true" />}
                </span>
                <span className="sketch-item__type">{item.kind} · {item.category}</span>
                <strong>{item.title}</strong>
                <span>{item.description}</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="empty-app">
            <Palette size={ICON.xl} aria-hidden="true" />
            <p>{filter === "All" ? "Sketchbook items will appear here when work is added." : `No ${filter.toLowerCase()} items have been added yet.`}</p>
            {CONTENT.designPortfolioUrl && (
              <a className="desktop-text-link" href={CONTENT.designPortfolioUrl} target="_blank" rel="noreferrer">
                Open design portfolio <ArrowRight size={ICON.sm} aria-hidden="true" />
              </a>
            )}
          </div>
        )}
      </div>
      {selected && (
        <div className="sketch-lightbox" role="dialog" aria-modal="true" aria-labelledby="sketch-lightbox-title" onClick={() => onSelect(null)}>
          <div
            className="sketch-lightbox__panel"
            onClick={(event) => event.stopPropagation()}
            onKeyDown={(event) => {
              if (event.key === "Tab") {
                event.preventDefault();
                closeButtonRef.current?.focus();
              }
            }}
          >
            <button ref={closeButtonRef} type="button" className="sketch-lightbox__close" onClick={() => onSelect(null)} aria-label="Close preview"><X size={ICON.md} /></button>
            {selected.image && <Image src={selected.image} alt={selected.alt} width={1200} height={850} className="sketch-lightbox__image" />}
            <p className="desktop-eyebrow">{selected.kind} · {selected.category}</p>
            <h2 id="sketch-lightbox-title">{selected.title}</h2>
            <p>{selected.description}</p>
          </div>
        </div>
      )}
    </>
  );
}

function ResumeApp() {
  const resume = CONTENT.resumes.find((item) => item.format === "pdf") ?? CONTENT.resumes[0];
  return (
    <div className="resume-app">
      {resume ? (
        <div className="resume-app__file">
          <div><FileText size={ICON.md} aria-hidden="true" /><strong>{resume.url.split("/").pop()}</strong></div>
          <div className="resume-app__file-actions">
            <a className="desktop-button desktop-button--primary" href={resume.url} download>
              <ArrowDownToLine size={ICON.sm} aria-hidden="true" /> Download PDF
            </a>
            <a className="desktop-button desktop-button--plain" href={resume.url} target="_blank" rel="noreferrer">
              Open in new tab <ArrowRight size={ICON.sm} aria-hidden="true" />
            </a>
          </div>
        </div>
      ) : null}
      {resume ? (
        <iframe
          className="resume-app__viewer"
          src={resume.url}
          title={`${CONTENT.person.name} resume PDF`}
        />
      ) : (
        <div className="empty-app"><BookOpen size={ICON.xl} aria-hidden="true" /><p>No resume file is available yet.</p></div>
      )}
    </div>
  );
}

// Education and focus copy as set in the Figma Education screen.
const EDUCATION_TAGS = ["Engineering", "Product design"];

function EducationApp({ open }: { open: (app: AppId) => void }) {
  return (
    <div className="education-app">
      <header className="education-head">
        <span className="education-head__icon"><GraduationCap size={ICON.lg} aria-hidden="true" /></span>
        <div>
          <p className="desktop-eyebrow">Academic background</p>
          <h2>Education</h2>
        </div>
      </header>
      <div className="education-grid">
        {CONTENT.education.map((item) => (
          <article className="education-card education-card--program" key={`${item.institution}-${item.degree}`}>
            <p className="desktop-eyebrow">Current program</p>
            <h3>{item.degree}</h3>
            <p className="education-card__institution">{item.institution}</p>
            <p className="education-card__meta">
              {[item.status, item.period, item.cgpa ? `CGPA ${item.cgpa}` : null].filter(Boolean).join(" · ")}
            </p>
            <ul className="skill-pills">
              {EDUCATION_TAGS.map((tag) => <li key={tag}>{tag}</li>)}
            </ul>
            <button type="button" className="desktop-button desktop-button--primary" onClick={() => open("resume")}>
              View résumé <ArrowRight size={ICON.sm} aria-hidden="true" />
            </button>
          </article>
        ))}
        <article className="education-card education-card--focus">
          <p className="desktop-eyebrow">Areas of interest</p>
          <h3>At the intersection of design and engineering</h3>
          <p>Human-centered design, frontend development, and systems thinking.</p>
        </article>
      </div>
    </div>
  );
}

function CertificationsApp({ open }: { open: (app: AppId) => void }) {
  return (
    <div className="certifications-app">
      <header className="education-head">
        <span className="education-head__icon"><Award size={ICON.lg} aria-hidden="true" /></span>
        <div>
          <p className="desktop-eyebrow">Professional development</p>
          <h2>Certifications</h2>
        </div>
      </header>
      {CONTENT.certifications.length ? (
        <div className="certifications-list">
          {CONTENT.certifications.map((item) => (
            <article key={item.title}>
              <span className="education-head__icon education-head__icon--small"><Award size={ICON.md} aria-hidden="true" /></span>
              <div><strong>{item.title}</strong><span>{item.issuer}{item.date ? ` · ${item.date}` : ""}</span></div>
              {item.credentialUrl && <a href={item.credentialUrl} target="_blank" rel="noreferrer">View credential <ArrowRight size={ICON.sm} aria-hidden="true" /></a>}
            </article>
          ))}
        </div>
      ) : (
        <div className="certifications-empty">
          <span className="education-head__icon"><Award size={ICON.lg} aria-hidden="true" /></span>
          <h3>No certifications listed yet</h3>
          <p>When credentials are available, this is where the issuer, date, and verification link will appear.</p>
          <button type="button" className="desktop-button desktop-button--primary" onClick={() => open("education")}>
            View education <ArrowRight size={ICON.sm} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

type TerminalLine =
  | { kind: "prompt"; command: string }
  | { kind: "text"; text: string }
  | { kind: "help"; rows: [string, string][] };

const TERMINAL_PROMPT = "avanthika's@portfolio:~$";

// Whitelisted commands only; nothing here runs on the server.
const TERMINAL_HELP: [string, string][] = [
  ["about", "Open About me"],
  ["work", "Browse projects"],
  ["resume", "View the resume"],
  ["contact", "Open Contact"],
  ["clear", "Clear the terminal"],
];

function TerminalApp({ open }: { open: (app: AppId) => void }) {
  const [command, setCommand] = useState("");
  const [lines, setLines] = useState<TerminalLine[]>([
    { kind: "text", text: "Type 'help' to see what you can do." },
  ]);
  const inputRef = useRef<HTMLInputElement>(null);
  const outputRef = useRef<HTMLDivElement>(null);
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const input = command.trim().toLowerCase();
    if (!input) return;
    setCommand("");
    if (input === "clear") {
      setLines([]);
      return;
    }
    const responses: Record<string, TerminalLine> = {
      help: { kind: "help", rows: TERMINAL_HELP },
      whoami: { kind: "text", text: "I design experiences that make complex things feel obvious." },
      about: { kind: "text", text: "Opening About me…" },
      work: { kind: "text", text: "Opening Work…" },
      resume: { kind: "text", text: "Opening Resume…" },
      contact: { kind: "text", text: "Opening Contact…" },
    };
    const response: TerminalLine = Object.prototype.hasOwnProperty.call(responses, input)
      ? responses[input]
      : { kind: "text", text: `Command not found: ${input}. Type 'help' for available commands.` };
    setLines((current) => [...current, { kind: "prompt", command: input }, response]);
    if (isAppId(input) && ["about", "work", "resume", "contact"].includes(input)) open(input);
  };

  useEffect(() => {
    if (outputRef.current) outputRef.current.scrollTop = outputRef.current.scrollHeight;
  }, [lines]);

  return (
    <div className="terminal-app">
      <div className="terminal-app__output" ref={outputRef} aria-live="polite">
        {lines.map((line, index) => {
          if (line.kind === "prompt") {
            return (
              <p key={index} className="terminal-app__line">
                <span className="terminal-app__ps1">{TERMINAL_PROMPT}</span> {line.command}
              </p>
            );
          }
          if (line.kind === "help") {
            return (
              <dl key={index} className="terminal-app__help">
                {line.rows.map(([name, description]) => (
                  <div key={name}>
                    <dt>{name}</dt>
                    <dd>—</dd>
                    <dd>{description}</dd>
                  </div>
                ))}
              </dl>
            );
          }
          return <p key={index} className="terminal-app__text">{line.text}</p>;
        })}
      </div>
      <form className="terminal-app__prompt" onSubmit={submit}>
        <label htmlFor="desktop-terminal-input">{TERMINAL_PROMPT}</label>
        <input ref={inputRef} id="desktop-terminal-input" value={command} onChange={(event) => setCommand(event.target.value)} autoComplete="off" spellCheck={false} aria-label="Enter a portfolio terminal command" />
      </form>
    </div>
  );
}

export default function DesktopExperience() {
  const [activeApp, setActiveApp] = useState<AppId | null>("welcome");
  const [projectSlug, setProjectSlug] = useState<string | null>(null);
  const [maximized, setMaximized] = useState(false);
  const [selectedSketch, setSelectedSketch] = useState<SketchItem | null>(null);
  const [workFilter, setWorkFilter] = useState("All");
  const [clock, setClock] = useState("");
  const [currentDate, setCurrentDate] = useState<Date | null>(null);
  // The element that opened the current window, so focus can return to it when the window closes.
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const [prefs, setPrefs] = useState<AccessibilityPrefs>({ highContrast: false, largeText: false, reducedMotion: false });
  useEffect(() => {
    setPrefs(readPrefs());
  }, []);
  // Measurement overlay for designers. Not saved: it is a review tool, not a setting.
  const [showGrid, setShowGrid] = useState(false);
  // Mascot tips: one per click, cycling, shown in the speech bubble for a few seconds.
  const [tip, setTip] = useState<string | null>(null);
  const tipIndexRef = useRef(0);
  const tipTimerRef = useRef<number | null>(null);
  const showTip = () => {
    const text = MASCOT_TIPS[tipIndexRef.current % MASCOT_TIPS.length];
    tipIndexRef.current += 1;
    setTip(text);
    if (tipTimerRef.current !== null) window.clearTimeout(tipTimerRef.current);
    tipTimerRef.current = window.setTimeout(() => setTip(null), 7000);
  };
  useEffect(() => () => {
    if (tipTimerRef.current !== null) window.clearTimeout(tipTimerRef.current);
  }, []);
  const changePrefs = (next: AccessibilityPrefs) => {
    setPrefs(next);
    writePrefs(next);
  };

  const updateApp = useCallback((app: AppId | null, slug: string | null = null, push = true) => {
    setActiveApp(app);
    setProjectSlug(slug);
    setMaximized(false);
    if (push) window.history.pushState({ desktop: true }, "", hashFor(app, slug));
  }, []);

  useEffect(() => {
    const current = readHash();
    if (window.location.hash.startsWith("#desktop")) {
      setActiveApp(current.app);
      setProjectSlug(current.slug);
    }
    const onPopState = () => {
      const next = readHash();
      setActiveApp(next.app);
      setProjectSlug(next.slug);
      setMaximized(false);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setCurrentDate(now);
      setClock(`${now.toLocaleDateString(undefined, { day: "2-digit", month: "short" })} ${now.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" })}`);
    };
    updateClock();
    const timer = window.setInterval(updateClock, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && activeApp && !selectedSketch) {
        setSelectedSketch(null);
        updateApp("welcome");
        const target = returnFocusRef.current;
        returnFocusRef.current = null;
        if (target && target.isConnected) requestAnimationFrame(() => target.focus());
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeApp, selectedSketch, updateApp]);

  const rememberTrigger = () => {
    const active = document.activeElement;
    returnFocusRef.current = active instanceof HTMLElement && active !== document.body ? active : null;
  };
  const restoreFocus = () => {
    const target = returnFocusRef.current;
    returnFocusRef.current = null;
    if (target && target.isConnected) requestAnimationFrame(() => target.focus());
  };
  const openApp = useCallback((app: AppId) => {
    rememberTrigger();
    updateApp(app);
  }, [updateApp]);
  const closeApp = () => {
    updateApp("welcome");
    restoreFocus();
  };
  const minimizeApp = () => {
    updateApp(null);
    restoreFocus();
  };
  const openProject = (project: CaseStudy) => {
    rememberTrigger();
    updateApp("project", project.slug);
  };
  const currentProject = CONTENT.projects.find((project) => project.slug === projectSlug);
  const title = activeApp === "welcome"
    ? "Portfolio"
    : activeApp === "project"
      ? APP_LABELS.work
      : activeApp
        ? APP_LABELS[activeApp]
        : "";

  return (
    <main
      className={[
        "desktop-environment",
        prefs.highContrast && "a11y-high-contrast",
        prefs.largeText && "a11y-large-text",
        prefs.reducedMotion && "a11y-reduced-motion",
      ].filter(Boolean).join(" ")}
      aria-label="Avanthika's portfolio desktop"
    >
      <header className="system-panel">
        <a href="#desktop=welcome" className="system-panel__brand" onClick={(event) => { event.preventDefault(); openApp("welcome"); }}>
          <span className="system-panel__workspace-switcher" aria-hidden="true"><i /><i /><i /><i /></span>
          <span>Avanthika.K.S</span>
        </a>
        <span className="system-panel__time" aria-live="off"><span>{clock || "\u00a0"}</span><i aria-hidden="true" /></span>
        <span className="system-panel__status" role="group" aria-label="System indicators">
          <button
            type="button"
            className="grid-toggle"
            aria-pressed={showGrid}
            aria-label="Show grid"
            title="Show grid"
            onClick={() => setShowGrid((value) => !value)}
          >
            <Grid3x3 size={ICON.sm} aria-hidden="true" />
          </button>
          <AccessibilityPanel prefs={prefs} onChange={changePrefs} />
          <Wifi size={ICON.sm} aria-hidden="true" />
          <Volume2 size={ICON.sm} aria-hidden="true" />
          <BatteryFull size={ICON.sm} aria-hidden="true" />
          <span>100%</span>
          <Power size={ICON.sm} aria-hidden="true" />
        </span>
      </header>

      <aside className="desktop-launcher" aria-label="Applications">
        {LAUNCHERS.map(({ id, label, icon: Icon }) => (
          <button type="button" key={id} onClick={() => openApp(id)} aria-current={activeApp === id ? "page" : undefined} aria-label={`Open ${label}`} className={`launcher-item${activeApp === id || (id === "work" && activeApp === "project") ? " is-active" : ""}`}>
            <span className={`launcher-item__icon launcher-item__icon--${id}`}><Icon size={ICON.xl} strokeWidth={1.7} aria-hidden="true" /></span>
            <span>{label}</span>
          </button>
        ))}
      </aside>

      {activeApp === "welcome" && <DesktopWidgets date={currentDate} />}

      <div className="desktop-assistant">
        <span className="desktop-assistant__bubble" aria-live={tip ? "polite" : "off"}>
          {tip ?? (activeApp ? DESKTOP_MESSAGES[activeApp] : "Choose an app to explore.")}
        </span>
        <button type="button" className="desktop-assistant__figure" aria-label="Mascot: show a tip" onClick={showTip}>
          <span aria-hidden="true" />
        </button>
      </div>

      <div className="desktop-stage">
        {activeApp ? (
          <AppWindow
            title={title}
            onClose={closeApp}
            onMinimize={minimizeApp}
            maximized={maximized}
            onToggleMaximize={() => setMaximized((value) => !value)}
            welcome={activeApp === "welcome"}
            dark={["about", "work", "project", "terminal", "contact", "education", "certifications"].includes(activeApp ?? "")}
          >
            {activeApp === "welcome" && <WelcomeApp open={openApp} />}
            {activeApp === "work" && (
              <WorkApp openProject={openProject} filter={workFilter} onSelectFilter={setWorkFilter} />
            )}
            {activeApp === "project" && (
              <div className="work-app">
                <div className="work-browser">
                  <WorkFilterNav
                    filter={workFilter}
                    onSelect={(label) => {
                      setWorkFilter(label);
                      openApp("work");
                    }}
                  />
                  <div className="work-detail">
                    <ProjectApp project={currentProject} goBack={() => openApp("work")} />
                  </div>
                </div>
              </div>
            )}
            {activeApp === "about" && <AboutApp open={openApp} />}
            {activeApp === "process" && <ProcessApp />}
            {activeApp === "sketchbook" && <SketchbookApp selected={selectedSketch} onSelect={setSelectedSketch} />}
            {activeApp === "resume" && <ResumeApp />}
            {activeApp === "education" && <EducationApp open={openApp} />}
            {activeApp === "certifications" && <CertificationsApp open={openApp} />}
            {activeApp === "contact" && <ContactApp />}
            {activeApp === "terminal" && <TerminalApp open={openApp} />}
          </AppWindow>
        ) : (
          <div className="desktop-idle">
            <p>Desktop</p>
            <span>Choose an app from the launcher or dock.</span>
          </div>
        )}
      </div>

      <nav className="desktop-dock" aria-label="Application dock">
        {DOCK_ITEMS.map((item) => {
          const Icon = item.icon;
          if (item.kind === "link") {
            return (
              <a
                href={item.href}
                key={item.label}
                target="_blank"
                rel="noreferrer"
                aria-label={`Open ${item.label}`}
                aria-describedby={`dock-tooltip-${item.label}`}
                title={item.label}
                className="dock-item"
              >
                <Icon size={ICON.xl} strokeWidth={1.7} aria-hidden="true" />
                <span id={`dock-tooltip-${item.label}`} className="dock-item__tooltip" role="tooltip">{item.label}</span>
              </a>
            );
          }
          const isActive = activeApp === item.id || (item.id === "work" && activeApp === "project");
          return (
            <button
              type="button"
              key={item.id}
              onClick={() => openApp(item.id)}
              aria-label={`Open ${item.label}`}
              aria-describedby={`dock-tooltip-${item.label}`}
              aria-current={isActive ? "page" : undefined}
              title={item.label}
              className={`dock-item dock-item--${item.id}${isActive ? " is-active" : ""}`}
            >
              <Icon size={ICON.xl} strokeWidth={1.7} aria-hidden="true" />
              <span id={`dock-tooltip-${item.label}`} className="dock-item__tooltip" role="tooltip">{item.label}</span>
            </button>
          );
        })}
      </nav>
      <DesignGrid
        enabled={showGrid}
        refreshKey={`${activeApp}|${maximized}|${projectSlug}|${workFilter}|${JSON.stringify(prefs)}`}
      />
    </main>
  );
}
