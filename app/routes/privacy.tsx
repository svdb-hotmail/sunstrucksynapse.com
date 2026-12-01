import { PolicyPage } from "~/components/PolicyPage";
import { SITE_NAME } from "~/config/brand";

export const meta = () => [{ title: `Privacy | ${SITE_NAME}` }];

export default function PrivacyRoute() {
  return (
    <PolicyPage
      title="Privacy notice"
      intro="A clear account of the information used to run the radio and review submissions."
      updated={{ date: "2026-08-19", label: "19 August 2026" }}
      sections={[
        {
          id: "public-listening",
          title: "Public listening",
          content: (
            <p>
              We collect first-party catalogue and playback events to understand reliability and
              editorial use. Events contain a random browser-tab session identifier stored only as a
              SHA-256 hash, event time, event type, and relevant catalogue identifiers. We do not
              store listener names, email addresses, advertising identifiers, or IP addresses with
              these events. Raw events are deleted after 90 days.
            </p>
          ),
        },
        {
          id: "artist-submissions",
          title: "Artist submissions",
          content: (
            <p>
              Invite-only submissions contain the contact, rights, provenance, creative-process, and
              private evidence information that the submitter provides. Curators use it only to
              review the proposed work, communicate about the review, maintain an audit trail, and
              respond to rights disputes. Private evidence is never published. It is retained until
              review and any related rights or audit obligations permit a curator to schedule
              deletion.
            </p>
          ),
        },
        {
          id: "curator-access-and-contact",
          title: "Curator access and contact",
          content: (
            <p>
              Cloudflare Access authenticates curator accounts. The application records curator
              email addresses in publication and evidence-access audits. The public contact form
              opens the visitor&apos;s email client; the site does not receive the message unless it
              is sent.
            </p>
          ),
        },
        {
          id: "requests",
          title: "Requests",
          content: (
            <p>
              Ask for access, correction, deletion, or a retention explanation at{" "}
              <a href="mailto:hello@sunstrucksynapse.com">hello@sunstrucksynapse.com</a>. Some
              records may need to be preserved for rights, security, or audit obligations.
            </p>
          ),
        },
      ]}
    />
  );
}
