import { PolicyPage } from "~/components/PolicyPage";
import { SITE_NAME } from "~/config/brand";

export const meta = () => [{ title: `Submission terms | ${SITE_NAME}` }];

export default function SubmissionTermsRoute() {
  return (
    <PolicyPage
      title="Submission terms"
      updated={{ date: "2026-08-19", label: "19 August 2026" }}
      sections={[
        {
          id: "rights-and-disclosures",
          title: "Rights and disclosures",
          content: (
            <p>
              By submitting, you confirm that your declarations are accurate, that you control or
              have documented permission for every relevant right, and that you may authorize review
              and the proposed publication. Disclose samples, licensed material, generated material,
              voice cloning, collaborators, restrictions, and territorial limits.
            </p>
          ),
        },
        {
          id: "review-and-publication",
          title: "Review and publication",
          content: (
            <p>
              Submission does not guarantee acceptance or publication. Curators may request
              clarification, reject a submission, pause publication, or archive accepted material
              when a rights, safety, quality, or policy concern arises. Acceptance does not transfer
              ownership; any separate distribution or licensing agreement must be explicit.
            </p>
          ),
        },
        {
          id: "private-evidence",
          title: "Private evidence",
          content: (
            <p>
              Do not upload unnecessary identity documents, credentials, malicious files, unlawful
              material, or evidence unrelated to the rights review. Private evidence is
              access-controlled and handled under the privacy notice, but no internet service can
              promise absolute security.
            </p>
          ),
        },
        {
          id: "corrections-and-withdrawal",
          title: "Corrections and withdrawal",
          content: (
            <p>
              To correct or withdraw a submission, contact{" "}
              <a href="mailto:hello@sunstrucksynapse.com">hello@sunstrucksynapse.com</a> and include
              the stable submission reference.
            </p>
          ),
        },
      ]}
    />
  );
}
