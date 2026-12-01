import { ListenerIcon } from "~/design-system/ListenerIcon";

export function CoverPlayButton({
  title,
  isPlaying,
  onClick,
  disabled = false,
}: {
  title: string;
  isPlaying: boolean;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      className="cover-play"
      aria-label={
        disabled ? `${title} preview coming soon` : `${isPlaying ? "Pause" : "Play"} ${title}`
      }
      data-playing={isPlaying || undefined}
      onClick={onClick}
      disabled={disabled}
    >
      {isPlaying ? (
        <>
          <span className="cover-play__signal" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span className="cover-play__pause" aria-hidden="true">
            <ListenerIcon name="pause" size={20} />
          </span>
        </>
      ) : (
        <ListenerIcon name="play" size={20} />
      )}
    </button>
  );
}
