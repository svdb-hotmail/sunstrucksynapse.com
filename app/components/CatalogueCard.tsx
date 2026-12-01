import { Link } from "react-router";
import { trackDuration } from "~/services/listening";
import type { CatalogueItem } from "~/types/catalogue";
import { ListenerIcon } from "~/design-system/ListenerIcon";
import { trackLabel } from "~/design-system/track-label";
import { Artwork } from "~/design-system/Artwork";
import { CoverPlayButton } from "~/components/CoverPlayButton";
import { MediaFormatIcon } from "~/components/MediaFormatIcon";
import { ShareButton } from "~/components/ShareButton";
import { SITE_URL } from "~/config/brand";

interface CatalogueCardProps {
  item: CatalogueItem;
  isSelected: boolean;
  isPlaying?: boolean;
  isQueued?: boolean;
  onSelect?: (item: CatalogueItem) => void;
  onQueue: (item: CatalogueItem) => void;
  onPlay: (item: CatalogueItem) => void;
  position?: number;
  explore?: boolean;
  coverPlayback?: boolean;
  showFormat?: boolean;
  showShare?: boolean;
}
export function CatalogueCard({
  item,
  isSelected,
  isPlaying = false,
  isQueued = false,
  onQueue,
  onPlay,
  position,
  explore = false,
  coverPlayback = false,
  showFormat = true,
  showShare = false,
}: CatalogueCardProps) {
  const duration = trackDuration(item.durationMs);
  const label = trackLabel(item.description.title);
  const format = item.mediaKind === "audio" ? "Audio" : "Video";
  const destination = explore ? `${item.release.href}#track-${item.slug}` : item.href;
  const coverLink = (
    <Link
      className="media-card-select"
      to={destination}
      aria-label={
        explore
          ? `View ${item.description.title} on ${item.release.title}`
          : `View track: ${item.description.title}`
      }
    >
      <Artwork artwork={item.artwork} decorative />
    </Link>
  );
  const queueButton = (
    <button
      type="button"
      className={`track-queue ${coverPlayback ? "cover-queue" : "brand-button-secondary"}`}
      data-queued={isQueued || undefined}
      aria-label={
        isQueued
          ? `${item.description.title} is already in the queue`
          : item.media
            ? `Add ${item.description.title} to queue`
            : `Queue unavailable for ${item.description.title}; preview coming soon`
      }
      disabled={!item.media || isQueued}
      onClick={() => onQueue(item)}
    >
      <ListenerIcon name="plus" />
    </button>
  );
  return (
    <article
      className={`media-card listener-track track-row${explore ? " explore-card" : ""}`}
      data-selected={isSelected || undefined}
    >
      <span className="track-number" aria-hidden="true">
        {String(position ?? 1).padStart(2, "0")}
      </span>
      {coverPlayback ? (
        <div className="cover-with-play">
          {coverLink}
          {queueButton}
          <CoverPlayButton
            title={item.description.title}
            isPlaying={isPlaying}
            onClick={() => onPlay(item)}
            disabled={!item.media}
          />
        </div>
      ) : (
        coverLink
      )}
      <div className="media-card-body">
        <Link className="media-card-title" to={destination} aria-label={item.description.title}>
          <span>{label.title}</span>
        </Link>
        <span className="media-card-description">
          {explore ? (
            <>
              <Link className="media-card-artist" to={item.creator.href}>
                {item.creator.name}
              </Link>
              {coverPlayback ? (
                <span className="media-card-album">
                  {item.release.title}
                  {showFormat && (
                    <>
                      {" "}
                      <MediaFormatIcon kind={item.mediaKind} />
                    </>
                  )}
                  {duration ? ` · ${duration}` : ""}
                </span>
              ) : (
                ` · ${item.release.title}`
              )}
            </>
          ) : (
            <>
              {item.creator.name}
              {label.subtitle ? ` · ${label.subtitle}` : ""}
            </>
          )}
          {!(explore && coverPlayback) && duration ? ` · ${duration}` : ""}
        </span>
        {!coverPlayback || showShare ? (
          <div className="card-actions">
            {!coverPlayback && (
              <>
                {showFormat && (
                  <span className="track-format">
                    {explore ? <MediaFormatIcon kind={item.mediaKind} /> : format.toUpperCase()}
                  </span>
                )}
                <button
                  type="button"
                  className="listener-track__play"
                  aria-label={
                    item.media
                      ? `${isPlaying ? "Pause" : "Play"} ${item.description.title}`
                      : `${item.description.title} preview coming soon`
                  }
                  onClick={() => onPlay(item)}
                  disabled={!item.media}
                >
                  <ListenerIcon name={isPlaying ? "pause" : "play"} />
                </button>
                {queueButton}
              </>
            )}
            {showShare ? (
              <ShareButton
                title={item.description.title}
                url={new URL(item.href, SITE_URL).href}
                trackId={item.id}
                iconOnly
              />
            ) : null}
          </div>
        ) : null}
      </div>
    </article>
  );
}
