import type { Skin } from "./skin";

export const DEFAULT_ARTWORK_PLACEHOLDER = "/assets/brand/editorial/missing-album.webp";

export function isArtworkPlaceholder(source: string): boolean {
  return source === DEFAULT_ARTWORK_PLACEHOLDER || source === "/assets/favicon.svg";
}

export function artworkSourceForSkin(source: string, skin: Skin): string {
  if (isArtworkPlaceholder(source)) {
    return `/assets/brand/${skin}/missing-album.webp`;
  }
  return source;
}
