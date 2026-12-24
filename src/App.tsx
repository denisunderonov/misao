import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  Link,
  NavLink,
  Route,
  Routes,
  useLocation,
  useParams,
  type Location,
} from "react-router-dom";
import { ChevronDown, Github, Mail } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import { assetUrl, content, homeworkPath, topicPath } from "./lib/content";
import type { Subject, Topic } from "./types";
import { FlightDatabase } from "./FlightDatabase";

const { site, subjects, topics, assignments = [], assessments = [] } = content;
type Theme = "dark" | "light";

function initialTheme(): Theme {
  const initialized = document.documentElement.dataset.theme;
  if (initialized === "light" || initialized === "dark") return initialized;
  try {
    const saved = localStorage.getItem("misao-theme");
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // The site remains usable when the browser blocks storage.
  }
  return typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: light)").matches
    ? "light"
    : "dark";
}

function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const label =
    theme === "dark" ? "Включить светлую тему" : "Включить тёмную тему";

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "dark" ? "#01001c" : "#fafaff");
  }, [theme]);

  function toggleTheme() {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    try {
      localStorage.setItem("misao-theme", nextTheme);
    } catch {
      // Changing the theme does not depend on persistent storage.
    }
  }

  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label={label}
      title={label}
      onClick={toggleTheme}
    >
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        {theme === "dark" ? (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
          </>
        ) : (
          <path d="M20.9 13.1A9 9 0 0 1 10.9 3.1 9 9 0 1 0 20.9 13.1Z" />
        )}
      </svg>
    </button>
  );
}

function SiteHeader() {
  const { pathname } = useLocation();
  const [isMobile, setIsMobile] = useState(() => window.innerWidth <= 760);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const lastFocusedControl = useRef<HTMLElement | null>(null);
  const focusAfterResize = useRef<{
    target: "menu-button" | "navigation";
    previous: HTMLElement;
  } | null>(null);

  function closeMenu(restoreFocus = false) {
    if (
      restoreFocus &&
      isMobile &&
      menuRef.current?.contains(document.activeElement)
    ) {
      menuButtonRef.current?.focus();
    }
    setMenuOpen(false);
  }

  useEffect(() => {
    let wasMobile = window.innerWidth <= 760;
    let resizeTimer: ReturnType<typeof setTimeout> | undefined;

    function trackFocus(event: FocusEvent) {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      if (
        menuRef.current?.contains(target) ||
        target === menuButtonRef.current
      ) {
        lastFocusedControl.current = target;
      } else if (
        target !== document.body &&
        target !== document.documentElement
      ) {
        lastFocusedControl.current = null;
      }
    }

    function trackPointer(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !menuRef.current?.contains(event.target) &&
        !menuButtonRef.current?.contains(event.target)
      ) {
        lastFocusedControl.current = null;
      }
    }

    function handleResize() {
      document.documentElement.classList.add("resizing-navigation");
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => document.documentElement.classList.remove("resizing-navigation"), 250);
      const mobile = window.innerWidth <= 760;
      const previous = lastFocusedControl.current;
      const active = document.activeElement;
      const focusWasReset =
        active === document.body ||
        active === document.documentElement ||
        active === previous;

      // CSS can blur a hidden control before the resize event reaches React.
      if (mobile !== wasMobile && previous && focusWasReset) {
        if (mobile && menuRef.current?.contains(previous)) {
          focusAfterResize.current = { target: "menu-button", previous };
        } else if (!mobile && previous === menuButtonRef.current) {
          focusAfterResize.current = { target: "navigation", previous };
        }
      }
      wasMobile = mobile;
      setIsMobile(mobile);
      if (!mobile) setMenuOpen(false);
    }

    document.addEventListener("focusin", trackFocus);
    document.addEventListener("pointerdown", trackPointer);
    window.addEventListener("resize", handleResize);
    return () => {
      document.removeEventListener("focusin", trackFocus);
      document.removeEventListener("pointerdown", trackPointer);
      window.removeEventListener("resize", handleResize);
      clearTimeout(resizeTimer);
      document.documentElement.classList.remove("resizing-navigation");
    };
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const pending = focusAfterResize.current;
    focusAfterResize.current = null;
    if (!pending) return;
    const active = document.activeElement;
    if (
      active !== document.body &&
      active !== document.documentElement &&
      active !== pending.previous
    )
      return;
    if (isMobile && pending.target === "menu-button") {
      menuButtonRef.current?.focus();
    } else if (!isMobile && pending.target === "navigation") {
      menuRef.current?.querySelector<HTMLAnchorElement>("a")?.focus();
    }
  }, [isMobile]);

  useEffect(() => {
    if (!menuOpen || !isMobile) return;
    menuRef.current?.querySelector<HTMLAnchorElement>("a")?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setMenuOpen(false);
      menuButtonRef.current?.focus();
    }
    function handleOutsideClick(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !menuRef.current?.contains(event.target) &&
        !menuButtonRef.current?.contains(event.target)
      ) {
        closeMenu(true);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handleOutsideClick);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handleOutsideClick);
    };
  }, [menuOpen, isMobile]);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link
          to="/"
          className="brand brand-logo"
          aria-label={`${site.shortTitle} — главная`}
          onClick={() => setMenuOpen(false)}
        >
          <img src={assetUrl("/owl-logo.svg")} alt="" width="72" height="72" />
        </Link>
        <button
          type="button"
          className="menu-toggle"
          ref={menuButtonRef}
          aria-label={menuOpen ? "Закрыть меню" : "Открыть меню"}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => (menuOpen ? closeMenu(true) : setMenuOpen(true))}
        >
          <svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            aria-hidden="true"
            focusable="false"
          >
            {menuOpen ? (
              <path d="m6 6 12 12M6 18 18 6" />
            ) : (
              <path d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
        <nav
          id="primary-navigation"
          className={`header-nav${menuOpen ? " is-open" : ""}`}
          aria-label="Основная навигация"
          aria-hidden={isMobile && !menuOpen ? true : undefined}
          inert={isMobile && !menuOpen ? true : undefined}
          ref={menuRef}
        >
          <div className="header-links">
            <NavLink to="/" end className="header-nav-link" onClick={() => closeMenu(true)}>Дисциплины</NavLink>
            <NavLink to="/knowledge" className="header-nav-link" onClick={() => closeMenu(true)}>База знаний</NavLink>
          </div>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}

function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-contacts">
          <a href="mailto:denisunderonov2@gmail.com" aria-label="Написать на почту" title="Написать на почту">
            <Mail size={27} strokeWidth={1.8} aria-hidden="true" />
          </a>
          <a href="https://t.me/denisunderonov" aria-label="Открыть Telegram" title="Открыть Telegram">
            <svg width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21.5 3.5 2.8 10.7c-.7.3-.7 1.2.1 1.4l5.4 1.7 2.1 5.7c.2.6.9.7 1.3.3l2.6-2.5 3.8 2.8c.6.4 1.4.1 1.5-.6l2.8-14.6c.2-1-.3-1.6-.9-1.4Z" />
              <path d="m8.3 13.8 9-6.1-6.2 7.5-.6 4.1" />
            </svg>
          </a>
          <a href={site.githubUrl} aria-label="Github" title="Открыть GitHub">
            <Github size={27} strokeWidth={1.8} aria-hidden="true" />
          </a>
        </div>
        <p className="copyright">© 2026</p>
      </div>
    </footer>
  );
}

function NewBadge() {
  return <span className="new-badge" aria-label="Новый материал"><span aria-hidden="true">new</span></span>;
}

function UpdateBadge() {
  return <span className="new-badge update-badge" aria-label="Обновлённый материал"><span aria-hidden="true">update</span></span>;
}

// Keep the order of materials while choosing complete rows of two or three.
function mosaicWidths(items: { title: string }[]): number[] {
  const widths: number[] = [];
  for (let i = 0; i < items.length;) {
    const remaining = items.length - i;
    const threeFit = remaining >= 3 && remaining !== 4 && items.slice(i, i + 3).every((item) => item.title.length <= 27 && item.title.split(/\s+/).every((word) => word.length <= 18));
    const rowSize = threeFit ? 3 : Math.min(2, remaining);
    for (let j = 0; j < rowSize; j++) widths.push(rowSize === 3 ? 2 : 3);
    i += rowSize;
  }
  return widths;
}

function HomePage() {
  return (
    <div className="container library-page">
      <h1 className="page-title" id="disciplines">
        Дисциплины
      </h1>
      <div className="course-list">
        {subjects.map((subject, index) => (
          <Link
            key={subject.id}
            to={`/subjects/${encodeURIComponent(subject.id)}`}
            className={`course-card accent-${subject.color} mosaic-span-${mosaicWidths(subjects)[index]}`}
          >
            {subject.isUpdated ? <UpdateBadge /> : subject.isNew && <NewBadge />}
            <h2>{subject.title}</h2>
            <span className="course-arrow" aria-hidden="true">
              ↗
            </span>
          </Link>
        ))}
      </div>
      {!subjects.length && (
        <div className="empty-state">
          <p>Дисциплины пока не добавлены</p>
        </div>
      )}
    </div>
  );
}

function sortedMaterials(subject: Subject, materials: Topic[]) {
  const sectionOrder = new Map(
    subject.sections.map((section) => [section.id, section.order]),
  );
  return materials
    .filter((material) => material.subject === subject.id)
    .sort(
      (a, b) =>
        (sectionOrder.get(a.section) ?? 0) -
          (sectionOrder.get(b.section) ?? 0) ||
        a.order - b.order ||
        a.title.localeCompare(b.title, "ru"),
    );
}

function MaterialList({
  materials,
  kind,
}: {
  materials: Topic[];
  kind: "knowledge" | "homework" | "assessment";
}) {
  if (!materials.length)
    return <p className="section-empty">Материалы скоро появятся</p>;

  return (
    <div className="material-list">
      {materials.map((material, index) => (
        <Link
          key={material.slug}
          className={`material-card ${kind === "knowledge" ? "knowledge-card" : kind === "assessment" ? "assessment-card" : "assignment-card"} mosaic-span-${mosaicWidths(materials)[index]}`}
          to={
            kind === "knowledge"
              ? topicPath(material.subject, material.slug)
              : kind === "homework" ? homeworkPath(material.subject, material.slug) : `/subjects/${encodeURIComponent(material.subject)}/assessments/${encodeURIComponent(material.slug)}`
          }
        >
          {material.isUpdated ? <UpdateBadge /> : material.isNew && <NewBadge />}
          <h3>{material.title}</h3>
          {material.createdAt && <time className="card-credit" dateTime={material.createdAt}>{material.createdAt.split("-").reverse().join(".")}</time>}
          <span className="row-arrow" aria-hidden="true">
            ↗
          </span>
          {kind === "assessment" && <img className="assessment-skull" src={assetUrl("/images/skull-and-crossbones.svg")} alt="" aria-hidden="true" />}
        </Link>
      ))}
    </div>
  );
}

function KnowledgePage() {
  const [query, setQuery] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!filterOpen) return;
    function outside(event: PointerEvent) { if (event.target instanceof Node && !filterRef.current?.contains(event.target)) setFilterOpen(false); }
    function escape(event: KeyboardEvent) { if (event.key === "Escape") { setFilterOpen(false); filterRef.current?.querySelector<HTMLButtonElement>(".discipline-trigger")?.focus(); } }
    document.addEventListener("pointerdown", outside); document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", escape); };
  }, [filterOpen]);
  const search = query.trim().toLocaleLowerCase("ru");
  const groups = subjects
    .filter((subject) => !subjectId || subject.id === subjectId)
    .map((subject) => ({ subject, items: sortedMaterials(subject, topics).filter((topic) => topic.title.toLocaleLowerCase("ru").includes(search)) }))
    .filter(({ items }) => items.length > 0);
  return <div className="container library-page knowledge-page">
    <h1 className="page-title">База знаний</h1>
    <div className="knowledge-filters" role="search">
      <label>Поиск по названию<input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Название темы" /></label>
      <div className="discipline-filter" ref={filterRef}>
        <span id="discipline-filter-label">Дисциплина</span>
        <button type="button" className="discipline-trigger" aria-labelledby="discipline-filter-label discipline-filter-value" aria-expanded={filterOpen} aria-controls="discipline-options" onClick={() => setFilterOpen(!filterOpen)}>
          <span id="discipline-filter-value">{subjects.find((subject) => subject.id === subjectId)?.title ?? "Выберите дисциплину"}</span><ChevronDown className="discipline-chevron" aria-hidden="true" />
        </button>
        {filterOpen && <div className="discipline-options" id="discipline-options" aria-label="Выбор дисциплины">
          {[{ id: "", title: "Все дисциплины" }, ...subjects].map((subject) => <button type="button" key={subject.id} className={subjectId === subject.id && subjectId ? "is-selected" : ""} onClick={() => { setSubjectId(subject.id); setFilterOpen(false); filterRef.current?.querySelector<HTMLButtonElement>(".discipline-trigger")?.focus(); }}>{subject.title}</button>)}
        </div>}
      </div>
    </div>
    <div className="course-sections" aria-live="polite">{!search && !subjectId ? <div className="knowledge-empty"><p>Введите название темы или выберите дисциплину</p><img src={assetUrl("/images/owl-search.png")} alt="" /></div> : groups.length ? groups.map(({ subject, items }) => <section className="course-section" key={subject.id}><h2 className="section-title">{subject.title}</h2><MaterialList materials={items} kind="knowledge" /></section>) : <div className="knowledge-empty"><p>Тема не найдена</p><img src={assetUrl("/images/owl-not-found.png")} alt="" /></div>}</div>
  </div>;
}

function SubjectPage() {
  const { subjectId } = useParams();
  const subject = subjects.find((item) => item.id === subjectId);
  if (!subject) return <NotFoundPage />;

  if (subject.id === "algorithms" && ![...topics, ...assignments, ...assessments].some((item) => item.subject === subject.id)) {
    return <div className="container library-page"><Link to="/" className="back-link">← Все дисциплины</Link><h1 className="page-title subject-title">{subject.title}</h1><div className="knowledge-empty"><p>Материалы находятся в разработке</p><img src={assetUrl("/images/owl-in-development.png")} alt="" /></div></div>;
  }

  return (
    <div className="container library-page">
      <Link to="/" className="back-link">
        ← Все дисциплины
      </Link>
      <h1 className="page-title subject-title">{subject.title}</h1>
      <div className="course-sections">
        <section className="course-section" aria-labelledby="knowledge-heading">
          <h2 className="section-title" id="knowledge-heading">
            База знаний
          </h2>
          <MaterialList
            materials={sortedMaterials(subject, topics)}
            kind="knowledge"
          />
        </section>
        <section
          className="course-section"
          aria-labelledby="assignments-heading"
        >
          <h2 className="section-title" id="assignments-heading">
            Домашние задания
          </h2>
          <MaterialList
            materials={sortedMaterials(subject, assignments)}
            kind="homework"
          />
        </section>
        {sortedMaterials(subject, assessments).length > 0 && (
          <section className="course-section" aria-labelledby="assessments-heading">
            <h2 className="section-title" id="assessments-heading">Рубежные контроли</h2>
            <MaterialList materials={sortedMaterials(subject, assessments)} kind="assessment" />
          </section>
        )}
      </div>
    </div>
  );
}

function MarkdownBody({ body }: { body: string }) {
  // Table data stays in the lesson Markdown, so edits in Pages CMS remain visible.
  const dataSection = /^## Данные для примеров\s*\n([\s\S]*?)(?=^## |(?![\s\S]))/m.exec(body);
  if (dataSection && dataSection.index !== undefined) {
    const tablePattern = /\*\*(Company|Passenger|Trip|Pass_in_trip)[^\n]*\*\*\s*\n\s*(\|[^\n]*\|(?:\n\|[^\n]*\|)+)/g;
    const matches = [...dataSection[1].matchAll(tablePattern)];
    const names = ["Company", "Trip", "Passenger", "Pass_in_trip"] as const;
    if (names.every((name) => matches.some((match) => match[1] === name))) {
      const tables = Object.fromEntries(matches.map((match) => [match[1], match[2]])) as Record<(typeof names)[number], string>;
      const intro = dataSection[1].slice(0, matches[0].index).trim();
      const notes = dataSection[1].slice(matches[0].index).replace(tablePattern, "").trim();
      return <>
        {dataSection.index > 0 && <MarkdownBody body={body.slice(0, dataSection.index)} />}
        <div className="prose"><h2>Данные для примеров</h2>{intro && <ReactMarkdown remarkPlugins={[remarkGfm]}>{intro}</ReactMarkdown>}</div>
        <FlightDatabase tables={tables} />
        {notes && <MarkdownBody body={notes} />}
        <MarkdownBody body={body.slice(dataSection.index + dataSection[0].length)} />
      </>;
    }
  }
  const hint = /^### (Подсказка [0-9]+|Показать ответ)\s*$/m.exec(body);
  if (hint && hint.index !== undefined) {
    const start = hint.index + hint[0].length;
    const tail = body.slice(start);
    const next = /^#{1,3} /m.exec(tail);
    const end = next?.index ?? tail.length;
    return <>
      {hint.index > 0 && <MarkdownBody body={body.slice(0, hint.index)} />}
      <details className="prose hint"><summary>{hint[1]}</summary>
        <MarkdownBody body={tail.slice(0, end).trim()} />
      </details>
      {next && <MarkdownBody body={tail.slice(end)} />}
    </>;
  }
  const marker = "\n## Ответы для самопроверки\n";
  const position = body.indexOf(marker);
  if (position !== -1) {
    return (<>
      <MarkdownBody body={body.slice(0, position)} />
      <details className="prose"><summary>Ответы для самопроверки</summary>
        <MarkdownBody body={body.slice(position + marker.length)} />
      </details>
    </>);
  }
  return (
    <div className="prose">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[[rehypeKatex, { trust: false, strict: "warn" }]]}
        components={{
          p: ({ children }) => {
            const notice = typeof children === "string" && /^Отправлять преподавателю не нужно[.!]?$/.test(children.trim());
            return notice ? <p className="submission-notice"><strong>{children}</strong></p> : <p>{children}</p>;
          },
          a: ({ href, children, ...props }) => (
            <a
              href={href}
              {...(href?.startsWith("https://") || href?.startsWith("http://")
                ? { target: "_blank", rel: "noreferrer" }
                : {})}
              {...props}
            >
              {children}
            </a>
          ),
          img: ({ src, alt, ...props }) => (
            <img
              src={src?.startsWith("/") ? assetUrl(src) : src}
              alt={alt ?? ""}
              loading="lazy"
              {...props}
            />
          ),
        }}
      >
        {body}
      </ReactMarkdown>
    </div>
  );
}

function Attachments({ files }: { files?: string[] }) {
  if (!files?.length) return null;
  return (
    <section className="prose attachments" aria-labelledby="attachments-heading">
      <h2 id="attachments-heading">Прикреплённые файлы</h2>
      <ul>
        {files.map((file) => (
          <li key={file}><a href={assetUrl(file)} download>{file.split("/").at(-1)}</a></li>
        ))}
      </ul>
    </section>
  );
}

function MaterialCredit({ material }: { material: Topic }) {
  if (!material.createdAt && !material.authorGithub) return null;
  const date = material.createdAt?.split("-").reverse().join(".");
  const profile = material.authorGithub ? `https://github.com/${material.authorGithub}` : undefined;
  return <div className="material-credit">
    {profile && <a className="material-avatar-link" href={profile} target="_blank" rel="noreferrer" aria-label={`Профиль GitHub: ${material.authorName || material.authorGithub}`}><img className="material-avatar" src={`${profile}.png?size=96`} alt="" loading="lazy" onError={(event) => { event.currentTarget.hidden = true; }} /></a>}
    <div className="material-credit-info">
      {profile && <a className="material-credit-author" href={profile} target="_blank" rel="noreferrer">{material.authorName || material.authorGithub}</a>}
      {date && <p>Добавлено: <time dateTime={material.createdAt}>{date}</time></p>}
    </div>
  </div>;
}

function TopicPage() {
  const { subjectId, slug } = useParams();
  const subject = subjects.find((item) => item.id === subjectId);
  const topic = topics.find(
    (item) => item.subject === subjectId && item.slug === slug,
  );
  if (!subject || !topic) return <NotFoundPage />;

  return (
    <div className="container library-page reading-page">
      <Link
        to={`/subjects/${encodeURIComponent(subject.id)}`}
        className="back-link"
      >
        ← {subject.title}
      </Link>
      <article className="topic-article">
        <h1 className="page-title topic-title">{topic.title}</h1>
        {topic.subject === "programming-algorithms" && topic.slug === "git-github-basics" && (
          <div className="lesson-video">
            <iframe src="https://www.youtube-nocookie.com/embed/8u6xaEYGLa0" title="Видео о Git и GitHub" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
            <p><a href="https://www.youtube.com/watch?v=8u6xaEYGLa0" target="_blank" rel="noreferrer">Открыть видео на YouTube</a></p>
          </div>
        )}
        {topic.attachmentsFirst && <Attachments files={topic.attachments} />}
        <MarkdownBody body={topic.body} />
        {!topic.attachmentsFirst && <Attachments files={topic.attachments} />}
        <MaterialCredit material={topic} />
      </article>
    </div>
  );
}

function HomeworkPage({ assessment = false }: { assessment?: boolean }) {
  const { subjectId, slug } = useParams();
  const subject = subjects.find((item) => item.id === subjectId);
  const assignment = (assessment ? assessments : assignments).find(
    (item) => item.subject === subjectId && item.slug === slug,
  );
  if (!subject || !assignment) return <NotFoundPage />;

  return (
    <div className="container library-page reading-page homework-page">
      <Link
        to={`/subjects/${encodeURIComponent(subject.id)}`}
        className="back-link"
      >
        ← {subject.title}
      </Link>
      <article className="topic-article">
        <h1 className="page-title topic-title">{assignment.title}</h1>
        {assignment.attachmentsFirst && <Attachments files={assignment.attachments} />}
        <MarkdownBody body={assignment.body} />
        {!assignment.attachmentsFirst && <Attachments files={assignment.attachments} />}
        <MaterialCredit material={assignment} />
      </article>
    </div>
  );
}

function NotFoundPage() {
  return (
    <div className="container library-page not-found">
      <h1 className="page-title">Такой страницы нет</h1>
      <p>Возможно, адрес изменился или материал ещё не опубликован.</p>
      <Link to="/" className="back-link">
        ← Все дисциплины
      </Link>
    </div>
  );
}

function RouteEffects({ pathname }: { pathname: string }) {
  const initial = useRef(true);

  useEffect(() => {
    document.title = "МИСАО. Учебные материалы";
    if (!initial.current) {
      window.scrollTo({ top: 0 });
      document.getElementById("main-content")?.focus({ preventScroll: true });
    }
    initial.current = false;
  }, [pathname]);

  return null;
}

function PageContent({ location, visible, onReady }: { location: Location; visible: boolean; onReady: (location: Location) => void }) {
  const { pathname } = location;
  const pageRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const page = pageRef.current;
    if (!page) return;
    let cancelled = false;
    const cleanups: Array<() => void> = [];
    const images = [...page.querySelectorAll<HTMLImageElement>("img")];
    if (!document.fonts?.ready && images.every((image) => image.complete && !image.naturalWidth)) {
      onReady(location);
      return;
    }
    const loading = images.map((image) => {
      image.loading = "eager";
      const decode = () => image.naturalWidth && typeof image.decode === "function"
        ? image.decode().catch(() => undefined)
        : Promise.resolve();
      if (image.complete) return decode();
      return new Promise<void>((resolve) => {
        const finish = () => { void decode().then(resolve); };
        image.addEventListener("load", finish, { once: true });
        image.addEventListener("error", finish, { once: true });
        cleanups.push(() => {
          image.removeEventListener("load", finish);
          image.removeEventListener("error", finish);
        });
        if (image.complete) finish();
      });
    });
    if (document.fonts?.ready) loading.push(document.fonts.ready.then(() => undefined, () => undefined));
    Promise.all(loading).then(() => { if (!cancelled) onReady(location); });
    return () => { cancelled = true; cleanups.forEach((cleanup) => cleanup()); };
  }, [pathname]);

  return <>
    <div ref={pageRef} className={visible ? undefined : "page-content-pending"} aria-hidden={!visible || undefined} inert={!visible || undefined}>
      <img src={assetUrl("/owl-logo.svg")} alt="" hidden />
      <img src={assetUrl("/library-wave.svg")} alt="" hidden />
      {pathname === "/knowledge" && <img src={assetUrl("/images/owl-not-found.png")} alt="" hidden />}
      <Routes location={location}>
        <Route path="/" element={<HomePage />} />
        <Route path="/knowledge" element={<KnowledgePage />} />
        <Route path="/subjects/:subjectId" element={<SubjectPage />} />
        <Route path="/subjects/:subjectId/topics/:slug" element={<TopicPage />} />
        <Route path="/subjects/:subjectId/homework/:slug" element={<HomeworkPage />} />
        <Route path="/subjects/:subjectId/assessments/:slug" element={<HomeworkPage assessment />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </div>
  </>;
}

export function App() {
  const location = useLocation();
  const [displayed, setDisplayed] = useState<Location | null>(null);
  const currentPath = useRef(location.pathname);
  currentPath.current = location.pathname;
  function showReadyPage(readyLocation: Location) {
    if (readyLocation.pathname === currentPath.current) setDisplayed(readyLocation);
  }
  const pending = displayed?.pathname !== location.pathname;
  const pages = displayed && pending ? [displayed, location] : [location];
  return (
    <div style={displayed ? undefined : { visibility: "hidden" }}>
      <a
        className="skip-link"
        href="#main-content"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById("main-content")?.focus();
        }}
      >
        Перейти к содержимому
      </a>
      {displayed && <RouteEffects pathname={displayed.pathname} />}
      <SiteHeader />
      <main id="main-content" tabIndex={-1}>
        {pages.map((page) => <PageContent key={page.pathname} location={page} visible={displayed?.pathname === page.pathname} onReady={showReadyPage} />)}
      </main>
      <SiteFooter />
    </div>
  );
}
