import { data, Link, useOutletContext } from "react-router";
import { coverTiltHandlers } from "~/design-system/cover-tilt";
import { useEffect, useRef, useState } from "react";

import { AlbumSnow, SnowClearButton, useWinterSnowSeason } from "~/components/AlbumSnow";
import { CoverPlayButton } from "~/components/CoverPlayButton";
import { MediaFormatIcon } from "~/components/MediaFormatIcon";
import { ListenerIcon } from "~/design-system/ListenerIcon";
import { trackLabel } from "~/design-system/track-label";
import { Artwork } from "~/design-system/Artwork";
import { UserRound } from "lucide-react";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "~/config/brand";
import { catalogueStateCopy } from "~/services/catalogue";
import { listeningSelection } from "~/services/listening";
import { identityStyle } from "~/design-system/visual-identity";
import { featuredSession } from "~/services/featured-session.server";
import { selectFeaturedTracks } from "~/services/featured-selection";
import type {
  Artwork as ArtworkValue,
  CatalogueLoadResult,
  PlayerOutletContext,
} from "~/types/catalogue";

import { useArtworkSource } from "~/design-system/site-skin-context";

import type { Route } from "./+types/home";

export const meta: Route.MetaFunction = () => [
  { title: SITE_NAME },
  {
    name: "description",
    content: SITE_DESCRIPTION,
  },
  { tagName: "link", rel: "canonical", href: SITE_URL },
  { property: "og:url", content: SITE_URL },
];

export function loader({ request }: Route.LoaderArgs) {
  const session = featuredSession(request);
  return data({ featuredSeed: session.seed }, { headers: session.headers });
}

async function prepareFeatureArtwork(source: string) {
  const image = new Image();
  image.src = source;
  let timeout: number | undefined;
  const ready = await Promise.race([
    image.decode().then(
      () => true,
      () => false,
    ),
    new Promise<false>((resolve) => {
      timeout = window.setTimeout(() => resolve(false), 450);
    }),
  ]);
  window.clearTimeout(timeout);
  return ready;
}

function chooseNextFeatureIndex(current: number, count: number) {
  return (current + 1 + Math.floor(Math.random() * (count - 1))) % count;
}

export default function Home({ loaderData }: Partial<Route.ComponentProps>) {
  const artworkSource = useArtworkSource();
  const winterSnow = useWinterSnowSeason();
  const player = useOutletContext<PlayerOutletContext>();
  const { catalogue } = player;
  const { collection } = listeningSelection(catalogue.items, catalogue.collections);
  const featuredTracks = selectFeaturedTracks(
    catalogue.items,
    loaderData?.featuredSeed ?? "preview",
  );
  const [featuredIndex, setFeaturedIndex] = useState(0);
  const [featureSwap, setFeatureSwap] = useState<{ incomingId: string; outgoing: ArtworkValue }>();
  const nextFeatureRequest = useRef(0);
  const featureTitleRef = useRef<HTMLHeadingElement>(null);
  const featured = featuredTracks.length
    ? featuredTracks[featuredIndex % featuredTracks.length]
    : undefined;
  const featuredPalette = featured?.artwork.palette;
  const outgoingArtwork =
    featureSwap && featureSwap.incomingId === featured?.id ? featureSwap.outgoing : undefined;
  useEffect(() => {
    const title = featureTitleRef.current;
    if (!title) return;
    const fitTitle = () => {
      title.style.removeProperty("font-size");
      const computed = getComputedStyle(title);
      const baseSize = Number.parseFloat(computed.fontSize);
      const available = title.clientWidth;
      if (!available || !baseSize) return;
      const longestWord = Math.max(
        ...(title.textContent ?? "").split(/\s+/).map((word) => word.length),
      );
      let fits = false;
      for (let size = baseSize; size >= 16; size -= 1) {
        title.style.setProperty("font-size", `${size}px`, "important");
        const style = getComputedStyle(title);
        const lineHeight = Number.parseFloat(style.lineHeight) || size;
        const lineCount = Math.round(title.scrollHeight / lineHeight);
        if (lineCount <= 2 && title.scrollWidth <= available + 1) {
          fits = true;
          break;
        }
      }
      if (!fits) {
        title.style.removeProperty("font-size");
        title.style.setProperty(
          "font-size",
          `${Math.max(16, Math.min(baseSize, available / Math.max(longestWord, 1)))}px`,
          "important",
        );
      }
      title.dataset.fit = fits ? "two-lines" : "natural-wrap";
    };
    const observer = new ResizeObserver(fitTitle);
    observer.observe(title);
    document.fonts?.ready.then(fitTitle);
    fitTitle();
    return () => observer.disconnect();
  }, [featured?.release.title]);
  useEffect(() => {
    if (!featureSwap) return;
    const timeout = window.setTimeout(() => {
      setFeatureSwap((current) => (current === featureSwap ? undefined : current));
    }, 450);
    return () => window.clearTimeout(timeout);
  }, [featureSwap]);

  const showNextFeatured = async () => {
    if (!featured || featuredTracks.length < 2) return;
    const request = ++nextFeatureRequest.current;
    const nextIndex = chooseNextFeatureIndex(featuredIndex, featuredTracks.length);
    const next = featuredTracks[nextIndex];
    const nextSource = artworkSource(next.artwork.src);
    const animate =
      nextSource !== artworkSource(featured.artwork.src) &&
      window.matchMedia("(prefers-reduced-motion: no-preference)").matches &&
      (await prepareFeatureArtwork(nextSource));
    if (request !== nextFeatureRequest.current) return;

    setFeatureSwap(animate ? { incomingId: next.id, outgoing: featured.artwork } : undefined);
    setFeaturedIndex(nextIndex);
  };
  const playable = catalogue.items.filter((item) => item.media && item.id !== featured?.id);
  const distinctReleases = playable.filter(
    (item, index) =>
      playable.findIndex((candidate) => candidate.release.id === item.release.id) === index,
  );
  const moreTracks = [
    ...distinctReleases,
    ...playable.filter((item) => !distinctReleases.some((release) => release.id === item.id)),
  ].slice(0, 3);
  return (
    <div className="radio-home" data-winter-snow={winterSnow || undefined}>
      {winterSnow && <AlbumSnow />}
      {featured ? (
        <section
          className="label-feature"
          aria-labelledby="feature-title"
          data-identity
          data-treatment="palette"
          data-playing={Boolean(player.playingItemId) || undefined}
          style={identityStyle(featured.release.slug, featuredPalette)}
        >
          <div
            className="label-feature__art-slot"
            data-snow-surface={`featured-${featured.release.id}`}
          >
            <Link
              className="label-feature__art cover-tilt"
              to={featured.release.href}
              aria-label={`View ${featured.release.title}`}
              {...coverTiltHandlers}
              style={
                {
                  "--pixel-art-url": `url(${JSON.stringify(artworkSource(featured.artwork.src))})`,
                } as React.CSSProperties
              }
            >
              <div
                className="label-feature__covers"
                data-swapping={Boolean(outgoingArtwork) || undefined}
              >
                <Artwork key={featured.id} artwork={featured.artwork} size={620} priority />
                {outgoingArtwork && (
                  <div
                    key={`outgoing-${featured.id}`}
                    className="label-feature__outgoing"
                    aria-hidden="true"
                  >
                    <Artwork artwork={outgoingArtwork} size={620} priority decorative />
                  </div>
                )}
              </div>
            </Link>
            {winterSnow && (
              <SnowClearButton
                surface={`featured-${featured.release.id}`}
                title={featured.release.title}
              />
            )}
          </div>
          <div className="label-feature__copy" data-snow-shield>
            <span className="label-feature__eyebrow">
              SUNSYN / Featured {featured.mediaKind === "video" ? "video" : "track"}
            </span>
            <h1 id="feature-title" ref={featureTitleRef}>
              {featured.release.title}
            </h1>
            <Link className="label-feature__artist" to={featured.creator.href}>
              <UserRound aria-hidden="true" />
              {featured.creator.name}
            </Link>
            <p className="label-feature__track-title">{featured.description.title}</p>
            <div className="label-feature__actions">
              <button
                type="button"
                disabled={!featured.media}
                onClick={() => player.playItem(featured, collection?.id)}
              >
                <ListenerIcon name="play" /> Play
              </button>
              {featuredTracks.length > 1 ? (
                <button className="label-feature__another" type="button" onClick={showNextFeatured}>
                  Next Feature <ListenerIcon name="arrow" size={16} />
                </button>
              ) : null}
            </div>
          </div>
        </section>
      ) : (
        <CatalogueState state={catalogue} />
      )}
      <div className="content-layout">
        <section id="catalogue" className="track-section" aria-labelledby="radio-tracks-title">
          <div className="section-heading" data-snow-shield>
            <div>
              <span className="section-label">From the catalogue</span>
              <h2 id="radio-tracks-title" className="brand-display">
                Find your next listen
              </h2>
            </div>
            <Link className="text-action" to="/search">
              Explore all <ListenerIcon name="arrow" size={16} />
            </Link>
          </div>
          {catalogue.status === "ready" && moreTracks.length ? (
            <div className="label-discovery">
              {moreTracks.map((track) => {
                const isPlaying = player.playingItemId === track.id;
                return (
                  <div
                    className="label-discovery__slot"
                    key={track.id}
                    data-snow-surface={track.id}
                  >
                    {winterSnow && (
                      <SnowClearButton surface={track.id} title={track.release.title} />
                    )}
                    <article className="label-discovery__card">
                      <div className="cover-with-play">
                        <Link
                          className="label-discovery__art"
                          to={`${track.release.href}#track-${track.slug}`}
                          aria-label={`View ${track.description.title} on ${track.release.title}`}
                        >
                          <Artwork artwork={track.artwork} size={360} decorative />
                        </Link>
                        <CoverPlayButton
                          title={track.description.title}
                          isPlaying={isPlaying}
                          onClick={() => player.playItem(track, collection?.id)}
                        />
                      </div>
                      <div className="label-discovery__details">
                        <span className="label-discovery__kind">
                          <span>{track.release.title}</span>
                          <MediaFormatIcon kind={track.mediaKind} />
                        </span>
                        <h3>
                          <Link to={`${track.release.href}#track-${track.slug}`}>
                            {trackLabel(track.description.title).title}
                          </Link>
                        </h3>
                        <Link className="label-discovery__artist" to={track.creator.href}>
                          <UserRound aria-hidden="true" />
                          {track.creator.name}
                        </Link>
                      </div>
                    </article>
                  </div>
                );
              })}
            </div>
          ) : catalogue.status !== "ready" ? (
            <CatalogueState state={catalogue} />
          ) : null}
          {!collection && catalogue.collections.length ? (
            <div className="radio-collections" data-snow-shield>
              {catalogue.collections.map((entry) => (
                <Link
                  key={entry.id}
                  to={`/collections/${entry.slug}`}
                  aria-label={`View ${entry.name} collection`}
                >
                  {entry.name}
                  <span>{entry.items.length} tracks</span>
                </Link>
              ))}
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}

export function CatalogueState({ state }: { state: CatalogueLoadResult }) {
  if (state.status === "ready") {
    return null;
  }
  const copy = catalogueStateCopy(state);

  return (
    <section className="catalogue-state" data-snow-shield aria-live="polite">
      <p className="eyebrow">Catalogue</p>
      <h2>{copy.heading}</h2>
      <p>{copy.message}</p>
    </section>
  );
}
