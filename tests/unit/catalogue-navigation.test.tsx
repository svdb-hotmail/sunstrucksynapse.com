import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter, Outlet, Route, Routes } from "react-router";
import { describe, expect, it } from "vitest";
import { Header } from "../../app/components/Header";
import { MobileNav } from "../../app/components/MobileNav";
import Home from "../../app/routes/home";
import {
  defaultCatalogueNavigation,
  isCatalogueNavigationEntryActive,
} from "../../app/services/catalogue";
import type { CatalogueLoadResult, PlayerOutletContext } from "../../app/types/catalogue";
import { makeCatalogueItem } from "../fixtures/catalogue";
const item = makeCatalogueItem("stillith-track");
function renderHome(catalogue: CatalogueLoadResult) {
  const context: PlayerOutletContext = {
    catalogue,
    selectedItemId: null,
    selectItem: () => undefined,
    queueItem: () => undefined,
    playItem: () => undefined,
    playSelection: () => undefined,
  };
  return renderToStaticMarkup(
    <MemoryRouter>
      <Routes>
        <Route element={<Outlet context={context} />}>
          <Route path="/" element={<Home />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}
describe("radio listener navigation", () => {
  it("has stable Home and Explore destinations for any catalogue size", () => {
    expect(defaultCatalogueNavigation).toEqual([
      { label: "Home", to: "/" },
      { label: "Explore", to: "/search" },
    ]);
    expect(isCatalogueNavigationEntryActive(defaultCatalogueNavigation[0], "/")).toBe(true);
    expect(isCatalogueNavigationEntryActive(defaultCatalogueNavigation[0], "/search")).toBe(false);
    expect(isCatalogueNavigationEntryActive(defaultCatalogueNavigation[1], "/search")).toBe(true);
    expect(isCatalogueNavigationEntryActive(defaultCatalogueNavigation[1], "/about")).toBe(false);
  });
  it("shares destinations while keeping the queue control in mobile navigation", () => {
    for (const [surface, navigation] of [
      ["desktop", <Header />],
      ["mobile", <MobileNav queueCount={2} />],
    ] as const) {
      const markup = renderToStaticMarkup(
        <MemoryRouter initialEntries={["/search"]}>{navigation}</MemoryRouter>,
      );
      expect(markup).toContain('href="/"');
      expect(markup).toContain('href="/search"');
      expect(markup).toMatch(/<a\b(?=[^>]*href="\/search")(?=[^>]*aria-current="page")[^>]*>/);
      if (surface === "mobile") {
        expect(markup).toContain('aria-label="Queue, 2 tracks"');
      } else {
        expect(markup).not.toContain('aria-label="Queue,');
      }
      expect(markup).not.toContain("/#audio");
      expect(markup).not.toContain("/#video");
    }
  });
  it("keeps About in the header and out of primary mobile tabs", () => {
    const header = renderToStaticMarkup(
      <MemoryRouter>
        <Header />
      </MemoryRouter>,
    );
    const mobile = renderToStaticMarkup(
      <MemoryRouter>
        <MobileNav />
      </MemoryRouter>,
    );
    expect(header).toContain("SunSyn Radio");
    expect(header).toContain('href="/about"');
    expect(mobile).not.toContain('href="/about"');
    expect(mobile).toContain('aria-label="Queue, 0 tracks"');
  });
  it("uses published collection data without fabricating standard collections", () => {
    const markup = renderHome({
      status: "ready",
      items: [item],
      collections: [
        { id: "stillith", slug: "stillith", name: "Stillith", description: null, items: [item] },
      ],
    });
    expect(markup).toContain("SUNSYN / Featured track");
    expect(markup).toContain(" Play</button>");
    expect(markup).not.toContain('id="audio"');
    expect(markup).not.toContain('id="video"');
    expect(markup).toContain(item.description.title);
  });
  it("still offers the published catalogue without collections", () => {
    const markup = renderHome({ status: "ready", items: [item], collections: [] });
    expect(markup).toContain(item.description.title);
    expect(markup).toContain(" Play</button>");
  });
  it("bounds homepage tracks while retaining an Explore destination", () => {
    const markup = renderHome({
      status: "ready",
      items: Array.from({ length: 12 }, (_, i) => makeCatalogueItem(`track-${i}`)),
      collections: [],
    });
    expect(markup.match(/class="label-discovery__card"/g)).toHaveLength(3);
    expect(markup).toContain('href="/search"');
    expect(markup).toContain('href="/releases/test-release#track-track-');
  });
  for (const state of [
    { status: "empty", items: [], collections: [] },
    { status: "error", items: [], collections: [], message: "Try again later." },
  ] satisfies CatalogueLoadResult[]) {
    it(`keeps ${state.status} state actionable and cannot start missing media`, () => {
      const markup = renderHome(state);
      expect(markup).not.toContain('class="label-feature__actions"');
      expect(markup).not.toContain('class="media-card listener-track track-row"');
      expect(markup).toContain(
        state.status === "empty" ? "No transmissions are published yet." : "Try again later.",
      );
    });
  }
});
