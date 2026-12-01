export const POLICY_PAGES = [
  { path: "/privacy", label: "Privacy", publicTab: true },
  { path: "/terms", label: "Terms of Use", publicTab: true },
  { path: "/takedown", label: "Takedown", publicTab: true },
  { path: "/submission-terms", label: "Submission terms", publicTab: false },
] as const;

export function isPolicyPage(pathname: string): boolean {
  return POLICY_PAGES.some(({ path }) => path === pathname.replace(/\/+$/, ""));
}
