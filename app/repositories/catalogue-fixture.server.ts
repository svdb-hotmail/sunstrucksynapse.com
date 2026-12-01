import { createStaticCatalogueRepository } from "~/repositories/catalogue.server";
import type { CatalogueItem, MediaKind } from "~/types/catalogue";
import type { PublicTrackDisclosure } from "~/types/submissions";

const artist = {
  id: "10000000-0000-4000-8000-000000000101",
  slug: "sunstruck-synapse",
  name: "Sunstruck Synapse",
  role: "Artist",
  href: "/artists/sunstruck-synapse",
};

const release = {
  id: "20000000-0000-4000-8000-000000000101",
  slug: "phase-zero-transmissions",
  title: "Phase Zero Transmissions",
  href: "/releases/phase-zero-transmissions",
};

function item(
  index: number,
  slug: string,
  title: string,
  mediaKind: MediaKind,
  mediaSrc: string | null,
  mimeType: string | null,
  artworkSrc: string,
): CatalogueItem {
  const base = {
    id: `30000000-0000-4000-8000-${String(100 + index).padStart(12, "0")}`,
    slug,
    creator: artist,
    release,
    href: `/tracks/${release.slug}/${slug}`,
    artwork: {
      src: artworkSrc,
      alt: `${title} artwork.`,
    },
    description: {
      title,
      subtitle: `${release.title} · ${artist.name}`,
    },
  };

  return mediaKind === "audio"
    ? {
        ...base,
        mediaKind,
        media:
          mediaSrc && mimeType
            ? { src: mediaSrc, mimeType: mimeType as `audio/${string}` }
            : undefined,
      }
    : {
        ...base,
        mediaKind,
        media:
          mediaSrc && mimeType
            ? { src: mediaSrc, mimeType: mimeType as `video/${string}` }
            : undefined,
      };
}

const discovery = [
  {
    genre: "electronic",
    moods: ["provocative", "energetic"],
    year: 2026,
    creativeProcessTags: ["ai-generation", "human-editing"],
  },
  {
    genre: "electronic",
    moods: ["defiant", "energetic"],
    year: 2026,
    creativeProcessTags: ["ai-vocals", "human-production"],
  },
  {
    genre: "experimental",
    moods: ["surreal", "cinematic"],
    year: 2026,
    creativeProcessTags: ["ai-video", "human-direction"],
  },
  {
    genre: "folk",
    moods: ["playful", "earthy"],
    year: 2026,
    creativeProcessTags: ["ai-lyrics", "human-performance"],
  },
  {
    genre: "ambient",
    moods: ["calm", "reflective"],
    year: 2026,
    creativeProcessTags: ["ai-texture", "human-production"],
  },
  {
    genre: "ambient",
    moods: ["calm"],
    year: 2026,
    creativeProcessTags: ["human-production"],
  },
];

const items = [
  item(
    1,
    "ai-pop-slop-202607190035",
    "AI Pop-Slop 202607190035",
    "video",
    "/assets/video/AI_pop-slop_202607190035.mp4",
    "video/mp4",
    "/assets/albums/Psychedelic Sunset Over Mountain Waters-3.webp",
  ),
  item(
    2,
    "revolution-will-be-televised",
    "Sunstruck Synapse (Revolution will be televised)",
    "audio",
    "/assets/audio/Sunstruck Synapse (Revolution will be televised).mp3",
    "audio/mpeg",
    "/assets/albums/Golden River Beneath the Giant Sun-1.webp",
  ),
  item(
    3,
    "final-movie-00007",
    "Final Movie 00007",
    "video",
    "/assets/video/final-movie_00007_.mp4",
    "video/mp4",
    "/assets/albums/Sheep-Lizard Hero Among Waterfalls.webp",
  ),
  item(
    4,
    "the-mushroom-circle-gnome-revolution",
    "The Mushroom Circle (Gnome Revolution)",
    "audio",
    "/assets/audio/The Mushroom Circle (Gnome Revolution).mp3",
    "audio/mpeg",
    "/assets/albums/Neon Space Lounge with Ringed Planet.webp",
  ),
  item(
    5,
    "gone-fishing",
    "Gone Fishing",
    "video",
    "/assets/video/gone_fishing.mp4",
    "video/mp4",
    "/assets/albums/Snowy Twilight Onsen Retreat.webp",
  ),
  item(
    6,
    "quiet-machines",
    "Quiet Machines",
    "audio",
    "/assets/audio/The Mushroom Circle (Gnome Revolution).mp3",
    "audio/mpeg",
    "/assets/albums/Ethereal Underwater Geometric Halo-2.webp",
  ),
].map((catalogueItem, index) => ({ ...catalogueItem, discovery: discovery[index] }));

export function createE2eCatalogueRepository(scenario?: string | null) {
  if (scenario === "missing-media") {
    const unavailable = { ...items[5], media: undefined };
    return createStaticCatalogueRepository([unavailable], []);
  }
  const disclosures: Record<string, PublicTrackDisclosure> = {
    [items[1].id]: {
      trackTitle: items[1].description.title,
      releaseTitle: release.title,
      artistName: artist.name,
      reviewedAt: "2026-08-16T09:00:00.000Z",
      rights: {
        authorityBasis: "original_author",
        publicSummary: "Original-author submission accepted for curator preparation.",
        publicNotes: "Rights-cleared for Sunstruck Synapse Radio.",
        territories: ["Worldwide"],
        distributorName: "Independent",
        distributorReleaseId: "SSR-PHASE-0",
        isrc: "GBABC2600001",
      },
      process: {
        aiUsed: true,
        aiUseDescription: "AI-assisted ideation.",
        meaningfulHumanContribution: "Human composition, editing, and final production.",
        publicSummary: "AI supported ideation while humans directed the final work.",
        humanRoles: [
          {
            name: "Sunstruck Synapse",
            role: "artist",
            contribution: "Composition and production",
            isPublic: true,
          },
        ],
        aiTools: [
          {
            name: "Fictional Sketch Model",
            model: "v1",
            provider: "Example",
            purpose: "Ideation",
            isPublic: true,
          },
        ],
        lyricsUsed: false,
        lyricsDetails: null,
        voiceCloneUsed: false,
        voiceCloneDetails: null,
        samplesUsed: false,
        sampleDetails: null,
        sourceMaterialContext: null,
      },
      provenance: {
        summary: "Reviewed provenance summary.",
        publicNotes: "Public notes exclude evidence object references.",
        sources: [
          {
            sourceType: "generated_material",
            reference: "Seed sketch 001",
            rightsContext: "Internal development sketch.",
          },
        ],
        steps: [
          {
            position: 1,
            processType: "arrangement",
            description: "The artist rebuilt the arrangement from the sketch.",
            occurredAt: null,
          },
        ],
      },
    },
  };
  if (scenario === "sparse-r2") {
    const revolution = { ...items[1] };
    Reflect.deleteProperty(revolution, "discovery");
    const sparseRevolution = {
      ...revolution,
      mediaKind: "audio" as const,
      media: { src: "/media/audio/e2e-revolution", mimeType: "audio/mpeg" as const },
    };
    return createStaticCatalogueRepository(
      [sparseRevolution],
      [
        {
          id: "60000000-0000-4000-8000-000000000101",
          slug: "stillith",
          name: "Stillith",
          description: "A focused listening path for the continuity journey.",
          items: [sparseRevolution],
        },
      ],
      disclosures,
    );
  }

  if (scenario === "listener-boundaries") {
    const third: CatalogueItem = {
      ...items[1],
      id: "30000000-0000-4000-8000-000000000107",
      slug: "third-transmission",
      href: `/tracks/${release.slug}/third-transmission`,
      description: { title: "Third transmission", subtitle: release.title },
    };
    const outside: CatalogueItem = {
      ...items[1],
      id: "30000000-0000-4000-8000-000000000108",
      slug: "outside-transmission",
      release: {
        ...release,
        id: "20000000-0000-4000-8000-000000000102",
        slug: "outside-release",
        title: "Outside release",
        href: "/releases/outside-release",
      },
      href: "/tracks/outside-release/outside-transmission",
      description: { title: "Outside transmission", subtitle: "Outside release" },
    };
    return createStaticCatalogueRepository(
      [items[1], items[3], third, outside],
      [
        {
          id: "60000000-0000-4000-8000-000000000102",
          slug: "listen",
          name: "Listen",
          description: null,
          items: [items[1], items[3], third],
        },
        {
          id: "60000000-0000-4000-8000-000000000104",
          slug: "cross-release",
          name: "Cross release",
          description: null,
          items: [items[1], outside, third],
        },
      ],
    );
  }

  return createStaticCatalogueRepository(
    items,
    [
      {
        id: "60000000-0000-4000-8000-000000000101",
        slug: "latest-transmissions",
        name: "Latest transmissions",
        description: "The newest published transmissions selected for the radio.",
        items: items.slice(0, 4),
      },
      {
        id: "60000000-0000-4000-8000-000000000102",
        slug: "listen",
        name: "Listen",
        description: "Published audio transmissions.",
        items: items.filter((entry) => entry.mediaKind === "audio"),
      },
      {
        id: "60000000-0000-4000-8000-000000000103",
        slug: "watch",
        name: "Watch",
        description: "Published audiovisual transmissions.",
        items: items.filter((entry) => entry.mediaKind === "video"),
      },
    ],
    disclosures,
  );
}
