export interface ProductRelease {
  version: string;
  date: string | null;
  title: string;
  summary: string;
  groups: readonly { heading: string; items: readonly string[] }[];
}

/** Newest first. Published entries remain here when a new version is added. */
export const PRODUCT_RELEASES = [
  {
    version: "0.1.4",
    date: null,
    title: "A clearer feature and snow that sticks",
    summary: "See the featured track and artist at a glance, and watch snowballs form on covers.",
    groups: [
      {
        heading: "Home",
        items: [
          "The featured album shows the artist with an accent colored person icon and the track title beneath it.",
          "Select the featured cover to open the release, or choose Next Feature to see another track.",
        ],
      },
      {
        heading: "Seasonal snow",
        items: [
          "Settled snow follows covers as you browse Home and Explore. Larger clumps form snowballs that burst into powder.",
        ],
      },
    ],
  },
  {
    version: "0.1.3",
    date: null,
    title: "More ways to play from the cover",
    summary: "Play and queue tracks from more covers, and watch snow settle while you browse.",
    groups: [
      {
        heading: "Listening and browsing",
        items: [
          "Play, pause, or add a track to the queue directly from large covers in Explore and on individual track pages.",
          "Drag a queued track onto the current track to play it immediately.",
          "Choose Next feature on Home to see a different cover transition in each style.",
        ],
      },
      {
        heading: "Seasonal details and styles",
        items: [
          "In December and January, snow settles on Home and Explore covers. Tap or click just above a cover to scatter it. Snow respects your Reduce Motion setting.",
          "Each style has its own browser tab icon, and the queue panel follows the selected colors.",
        ],
      },
    ],
  },
  {
    version: "0.1.2",
    date: null,
    title: "Play right from the cover",
    summary:
      "See what’s playing at a glance, enjoy lighter artwork, and find site policies more easily.",
    groups: [
      {
        heading: "Listening and artwork",
        items: [
          "Play or pause tracks directly from their covers on Home. A small equalizer marks the track that’s playing, including when your queue advances.",
          "Each style has its own placeholder for tracks, releases, and artists without cover art.",
          "Brand images are smaller, and the featured cover is given priority when the page loads.",
        ],
      },
      {
        heading: "About and policies",
        items: [
          "The About headline leaves more room for the record and has looser lettering in Underground.",
          "Switch between Privacy, Terms of Use, and Takedown using tabs. The takedown page has a shorter checklist and a direct email link.",
          "Find the Kobold Technologies umbrella site from About.",
        ],
      },
    ],
  },
  {
    version: "0.1.1",
    date: null,
    title: "A little more character",
    summary: "New artwork for every style, more responsive cover art, and a simpler About page.",
    groups: [
      {
        heading: "Artwork and browsing",
        items: [
          "Each style has its own record illustration on About and dragon icon in the header and browser tab.",
          "Drag the About record to spin it. It coasts to a stop, drifts back, and turns slowly while music plays.",
          "Move your mouse over the large cover on Home, artist, and release pages to give it a slight tilt and glow. The effect respects your reduced motion setting.",
          "Featured artwork in Explore fills its card frame, and the selection ring wraps around the outside.",
        ],
      },
      {
        heading: "About SunSyn",
        items: [
          "The About page has a shorter introduction, a simpler contact section, and an FAQ that explains how SunSyn scouts for artists.",
        ],
      },
    ],
  },
  {
    version: "0.1.0",
    date: null,
    title: "A clearer view of what’s new",
    summary:
      "This starts SunSyn’s numbered release history. See what’s changed while you listen, and share links to individual updates.",
    groups: [
      {
        heading: "New in this version",
        items: [
          "Select the version badge to see what has changed without leaving your music.",
          "Read the full release history and share a link to a specific version.",
        ],
      },
      {
        heading: "Recent listening improvements",
        items: [
          "On a phone, open About directly from the header.",
          "Shared links can show a playable cover-art preview on services that support video previews, when one is available for the track.",
        ],
      },
      {
        heading: "Already part of SunSyn",
        items: [
          "Discover music by genre and mood, explore artists and releases, and build a listening queue.",
          "Invited artists can send private listening copies and describe how their music was made.",
          "Curators can listen, assess submissions and choose what to publish in their workspace.",
        ],
      },
    ],
  },
] as const satisfies readonly ProductRelease[];

export const CURRENT_RELEASE = PRODUCT_RELEASES[0];
export const APP_VERSION = CURRENT_RELEASE.version;
