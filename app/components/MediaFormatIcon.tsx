import { Headphones, Video } from "lucide-react";

export function MediaFormatIcon({ kind }: { kind: "audio" | "video" }) {
  const Icon = kind === "video" ? Video : Headphones;
  const label = kind === "video" ? "Video" : "Audio";
  return (
    <span className="media-format-icon" role="img" aria-label={label} title={label}>
      <Icon size={14} aria-hidden="true" />
    </span>
  );
}
