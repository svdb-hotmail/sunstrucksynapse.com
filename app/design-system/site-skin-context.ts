import { createContext, useContext, useSyncExternalStore } from "react";
import { artworkSourceForSkin } from "./artwork-placeholder";
import { DEFAULT_SKIN, isSkin, type Skin } from "./skin";

export const SiteSkinContext = createContext<Skin>(DEFAULT_SKIN);

function subscribeToSkin(changed: () => void) {
  const observer = new MutationObserver(changed);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-skin"] });
  return () => observer.disconnect();
}

export function useDocumentSkin(initialSkin: Skin = DEFAULT_SKIN): Skin {
  return useSyncExternalStore(
    subscribeToSkin,
    () => {
      const skin = document.documentElement.dataset.skin;
      return isSkin(skin) ? skin : initialSkin;
    },
    () => initialSkin,
  );
}

export function useArtworkSource() {
  const skin = useContext(SiteSkinContext);
  return (source: string) => artworkSourceForSkin(source, skin);
}
