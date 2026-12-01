import { PolicyPage } from "~/components/PolicyPage";
import { SITE_NAME } from "~/config/brand";

export const meta = () => [{ title: `Content takedown | ${SITE_NAME}` }];

export default function TakedownRoute() {
  return (
    <PolicyPage
      title="Content takedown process"
      intro="Report a concern about rights, privacy, consent, impersonation, or other content on SunSyn."
      action={
        <a className="policy-page__action" href="mailto:hello@sunstrucksynapse.com">
          Email a content concern
        </a>
      }
      sections={[
        {
          id: "what-to-include",
          title: "What to include",
          content: (
            <>
              <ul>
                <li>Your name, role, and contact address.</li>
                <li>The exact track, release, artist, collection, or URL.</li>
                <li>The right or policy at issue and how it relates to you.</li>
                <li>Relevant evidence only. Leave out unrelated sensitive information.</li>
              </ul>
              <p>
                <strong>Urgent safety or privacy concern?</strong> Say so in the email subject.
              </p>
            </>
          ),
        },
        {
          id: "what-happens-next",
          title: "What happens next",
          content: (
            <>
              <p>
                A curator confirms receipt, checks the rights and provenance records, and may take
                the content offline during review. Reports stay separate from public analytics, and
                publication changes are logged. Only authorized curators can access private
                evidence, which may be kept during a dispute.
              </p>
              <p>
                We may ask for details or notify the submitter where lawful and appropriate. We may
                restore, correct, restrict, or keep the content offline.
              </p>
            </>
          ),
        },
      ]}
    />
  );
}
