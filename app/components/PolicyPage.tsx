import type { ReactNode } from "react";
import { NavLink, useLocation } from "react-router";
import { POLICY_PAGES } from "~/config/policy-pages";

interface PolicySection {
  id: string;
  title: string;
  content: ReactNode;
}

interface PolicyPageProps {
  title: string;
  intro?: ReactNode;
  updated?: { date: string; label: string };
  action?: ReactNode;
  sections: readonly PolicySection[];
}

export function PolicyPage({ title, intro, updated, action, sections }: PolicyPageProps) {
  const { pathname } = useLocation();

  return (
    <article className="entity-page policy-page" aria-labelledby="policy-title">
      <nav className="policy-page__tabs" aria-label="Policies">
        {POLICY_PAGES.filter(({ path, publicTab }) => publicTab || path === pathname).map(
          ({ path, label }) => (
            <NavLink key={path} to={path} end>
              {label}
            </NavLink>
          ),
        )}
      </nav>
      <header className="policy-page__header">
        <h1 id="policy-title">{title}</h1>
        {intro ? <p className="policy-page__intro">{intro}</p> : null}
        {updated ? (
          <p className="policy-page__updated">
            Last updated <time dateTime={updated.date}>{updated.label}</time>
          </p>
        ) : null}
        {action}
      </header>

      <div className="policy-page__body">
        <nav className="policy-page__index" aria-label="On this page">
          <p>On this page</p>
          <ul>
            {sections.map(({ id, title: sectionTitle }) => (
              <li key={id}>
                <a href={`#${id}`}>{sectionTitle}</a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="policy-page__sections">
          {sections.map(({ id, title: sectionTitle, content }) => (
            <section key={id} id={id} aria-labelledby={`${id}-title`}>
              <h2 id={`${id}-title`}>{sectionTitle}</h2>
              <div className="policy-page__copy">{content}</div>
            </section>
          ))}
        </div>
      </div>
    </article>
  );
}
