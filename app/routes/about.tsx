import { Link, useOutletContext } from "react-router";

import { AboutDisc } from "~/components/AboutDisc";
import { ContactDialog } from "~/components/ContactDialog";
import { Offerings } from "~/components/Offerings";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "~/config/brand";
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
    </article>
  );
}
