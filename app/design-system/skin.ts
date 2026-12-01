export const SKINS = ["editorial", "underground", "synth", "pixel"] as const;
export type Skin = (typeof SKINS)[number];
const RANDOM_SKINS = SKINS.slice(0, 3);
export const SKIN_STORAGE_KEY = "sunsyn-site-skin-v1";
const SKIN_COOKIE = "sunsyn-skin";
export const SKIN_FAVICONS: Record<Skin, string> = {
  editorial: "/assets/brand/editorial/station-icon-128.png",
  underground: "/assets/brand/underground/station-icon-128.png",
  synth: "/assets/brand/synth/station-icon-128.png",
  pixel: "/assets/brand/pixel/station-icon-128.png",
};
export const DEFAULT_SKIN: Skin = "editorial";
export const showSkinPicker =
  import.meta.env.DEV || ["site-preview", "test"].includes(import.meta.env.MODE);

export function isSkin(value: unknown): value is Skin {
  return SKINS.some((skin) => skin === value);
}

export function chooseSkin(saved: unknown, random: number): Skin {
  if (isSkin(saved)) return saved;
  return RANDOM_SKINS[
    Math.min(RANDOM_SKINS.length - 1, Math.max(0, Math.floor(random * RANDOM_SKINS.length)))
  ];
}

export function skinForRequest(request: Request): Skin {
  const requested = new URL(request.url).searchParams.get("skin");
  if (isSkin(requested)) return requested;

  const saved = request.headers
    .get("Cookie")
    ?.split(";")
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith(`${SKIN_COOKIE}=`))
    ?.slice(SKIN_COOKIE.length + 1);
  return chooseSkin(saved, Math.random());
}

const SKIN_COOKIE_OPTIONS = "Path=/; Max-Age=31536000; SameSite=Lax";

export function setSkin(skin: Skin, document: Document) {
  document.documentElement.dataset.skin = skin;
  document.getElementById("site-favicon")?.setAttribute("href", SKIN_FAVICONS[skin]);
  try {
    document.cookie = `${SKIN_COOKIE}=${skin}; ${SKIN_COOKIE_OPTIONS}`;
    document.defaultView?.localStorage.setItem(SKIN_STORAGE_KEY, skin);
  } catch {
    // Browsers that block storage still get a skin for this page.
  }
}

/** Run in the head, before styles and React, so navigation never flashes the default skin. */
export const SKIN_INIT_SCRIPT = `(() => {
  const key = ${JSON.stringify(SKIN_STORAGE_KEY)};
  const skins = ${JSON.stringify(SKINS)};
  const randomSkins = ${JSON.stringify(RANDOM_SKINS)};
  let saved = null;
  try { saved = window.localStorage.getItem(key); } catch {}
  const requested = new URLSearchParams(window.location.search).get("skin");
  const initial = document.documentElement.dataset.skin;
  const skin = [requested, saved, initial].find((value) => skins.includes(value)) ?? randomSkins[Math.floor(Math.random() * randomSkins.length)];
  document.documentElement.dataset.skin = skin;
  const favicons = ${JSON.stringify(SKIN_FAVICONS)};
  document.getElementById("site-favicon")?.setAttribute("href", favicons[skin]);
  try {
    document.cookie = ${JSON.stringify(SKIN_COOKIE + "=")} + skin + ${JSON.stringify("; " + SKIN_COOKIE_OPTIONS)};
    window.localStorage.setItem(key, skin);
  } catch {}
})();`;
