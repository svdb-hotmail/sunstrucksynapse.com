import { Link } from "react-router";

import { PolicyPage } from "~/components/PolicyPage";
import { SITE_NAME } from "~/config/brand";

export const meta = () => [{ title: `Terms of Use | ${SITE_NAME}` }];

export default function TermsRoute() {
  return (
    <PolicyPage
      title="Terms of Use"
      intro="The ground rules for listening, watching, and sharing on SunSyn Radio."
      sections={[
        {
          id: "listen-and-share",
          title: "Listen and share",
          content: (
            <p>
              Stream music and videos through the SunSyn player. Found something you love? Share its
              public SunSyn page or use the Share button.
            </p>
          ),
        },
        {
          id: "downloads-and-copying",
          title: "Downloads and copying",
          content: (
            <>
              <p>
                Please don’t download, record, copy, or repost music, videos, or artwork from SunSyn
                unless the rights holder gives permission or the law allows it. Streaming a work
                doesn’t grant a license to reuse it.
              </p>
              <p>
                <em>The Chief Security Kobold’s rule of thumb: share the link, leave the files.</em>
              </p>
            </>
          ),
        },
        {
          id: "respect-the-site",
          title: "Respect the site",
          content: (
            <p>
              Don’t bypass access controls or interfere with the site or other listeners. To report
              a rights or content concern, see our{" "}
              <Link to="/takedown">content takedown process</Link>.
            </p>
          ),
        },
      ]}
    />
  );
}
