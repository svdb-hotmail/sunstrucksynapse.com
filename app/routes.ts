import { index, route, type RouteConfig } from "@react-router/dev/routes";

const routes = [
  index("routes/home.tsx"),
  route("robots.txt", "routes/robots.ts"),
  route("sitemap.xml", "routes/sitemap.ts"),
  route("artists/:artistSlug", "routes/artist.tsx"),
  route("releases/:releaseSlug", "routes/release.tsx"),
  route("tracks/:releaseSlug/:trackSlug", "routes/track.tsx"),
  route("tracks/:releaseSlug/:trackSlug/share/:previewFile", "routes/track-share-preview.ts"),
  route("tracks/:releaseSlug/:trackSlug/disclosure", "routes/track-disclosure.tsx"),
  route("collections/:collectionSlug", "routes/collection.tsx"),
  route("search", "routes/search.tsx"),
  route("about", "routes/about.tsx"),
  route("updates", "routes/updates.tsx"),
  route("api/events", "routes/api-events.ts"),
  route("privacy", "routes/privacy.tsx"),
  route("terms", "routes/terms.tsx"),
  route("submission-terms", "routes/submission-terms.tsx"),
  route("takedown", "routes/takedown.tsx"),
  route("submit/:invitationToken", "routes/submission.tsx"),
  route("submit/:invitationToken/review-audio/:sessionId?", "routes/submission-review-audio.ts"),
  route("submit/:invitationToken/cover/:coverId?", "routes/submission-cover.ts"),
  route("curator/submission-covers/:coverId", "routes/submission-cover.ts", {
    id: "curator-submission-cover",
  }),
  route("submission-evidence/:token", "routes/submission-evidence.ts"),
  route("curator", "routes/curator.tsx"),
  route("curator/tools", "routes/curator-tools.tsx"),
  route("curator/albums", "routes/curator-albums.tsx"),
  route("curator/submissions", "routes/curator-submissions.tsx"),
  route("curator/submissions/:submissionId/artwork", "routes/curator-submission-artwork.ts"),
  route("curator/submissions/:submissionId/edit", "routes/curator-submission-edit.tsx"),
  route("curator/review-audio/:audioId", "routes/curator-review-audio.ts"),
  route("curator/prepared-audio/:trackId", "routes/curator-prepared-audio.ts"),
  route("curator/analytics", "routes/curator-analytics.tsx"),
  route("media/:kind/:assetId", "routes/media.ts"),
  route("curator/api/uploads/:sessionId?", "routes/curator-uploads.ts"),
  route("curator/api/entities/:entityType/:entityId?", "routes/curator-entities.ts"),
] satisfies RouteConfig;

// The public design preview has its own sample-data curator composition.
// Production keeps exactly the authenticated routes above.
export default process.env.SUNSYN_SITE_PREVIEW_BUILD === "1"
  ? [
      ...routes.filter((entry) => !("path" in entry && entry.path?.startsWith("curator"))),
      route("curator/*", "routes/curator-site-preview.tsx"),
    ]
  : routes;
