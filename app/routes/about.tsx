import { Link, useOutletContext } from "react-router";
import { ArrowUpRight } from "lucide-react";

import { AboutDisc } from "~/components/AboutDisc";
import { ContactDialog } from "~/components/ContactDialog";
import { Offerings } from "~/components/Offerings";
import { PARENT_SITE_URL, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "~/config/brand";
import { offerings } from "~/data/site";
import type { PlayerOutletContext } from "~/types/catalogue";

import type { Route } from "./+types/about";

const ABOUT_URL = new URL("/about", SITE_URL).href;

export const meta: Route.MetaFunction = () => [
  { title: `About | ${SITE_NAME}` },
  {
    name: "description",
    content: SITE_DESCRIPTION,
  },
  { tagName: "link", rel: "canonical", href: ABOUT_URL },
  { property: "og:url", content: ABOUT_URL },
];

export default function AboutRoute() {
  const player = useOutletContext<PlayerOutletContext>();
  return (
    <article className="about-page">
      <header className="about-hero">
        <div className="about-hero__copy">
          <p className="eyebrow">About SUNSYN / The listening philosophy</p>
          <h1>
            <span>Music chosen</span>
            <span>by people,</span>
            <em>made with intent.</em>
          </h1>
          <p className="about-summary">
            SunSyn Radio features human-curated music and videos — using AI to amplify versus
            replace creativity.
          </p>
        </div>
        <div className="about-hero__visual" aria-hidden="true">
          <AboutDisc isPlaying={Boolean(player?.playingItemId)} />
        </div>
      </header>

      <Offerings offerings={offerings} />
      <section className="policy-faq" aria-labelledby="policy-faq-heading">
        <div className="section-title">
          <h2 id="policy-faq-heading">
            <span className="section-icon" aria-hidden="true">
              {"\u2600"}
            </span>
            FAQ
          </h2>
        </div>
        <div className="policy-accordion">
          <details>
            <summary>How is personal information handled?</summary>
            <div>
              <p>
                We limit collection to information needed to run the radio, review submissions, and
                respond to messages.
              </p>
              <Link to="/privacy">Read the privacy notice</Link>
            </div>
          </details>
          <details>
            <summary>How do you find new artists?</summary>
            <div>
              <p>
                We’re currently scouting selectively for artists and bands whose work fits the
                radio. Our curation is hands-on, and we’re not running an open submissions process.
              </p>
            </div>
          </details>
          <details>
            <summary>How do I report a rights concern?</summary>
            <div>
              <p>
                Send the work, the right involved, and a reliable way to reach you so the concern
                can be reviewed promptly.
              </p>
              <Link to="/takedown">Read the takedown process</Link>
            </div>
          </details>
        </div>
      </section>
      <ContactDialog />
      <footer className="about-parent">
        <a
          href={PARENT_SITE_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Kobold Technologies (opens in a new tab)"
        >
          <img
            src="/assets/brand/kobold/kobold-icon-64.png"
            alt=""
            width={36}
            height={36}
            loading="lazy"
          />
          <span>
            <span className="about-parent__caption">SunSyn Radio is part of</span>
            <strong>Kobold Technologies</strong>
          </span>
          <ArrowUpRight size={18} aria-hidden="true" />
        </a>
        <Link className="about-parent__terms" to="/terms">
          Terms of Use
        </Link>
      </footer>
    </article>
  );
}
