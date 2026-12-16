"use client";

import { AppRouterContext } from "next/dist/shared/lib/app-router-context.shared-runtime";

// The examples are the app's real components, so a row opens its match and a Sidebar item goes to its
// page. In the docs they stay put: the router they get (useRouter) does nothing, and a click on a link
// is cancelled before Next's Link or the browser follows it (Link skips a click that's been cancelled).
// Clicks in an example's portals (menus, sheets) count too, as React passes them up through here. A link
// that opens a new tab (Help) still does: it doesn't take the reader off the page. Used by Preview and
// by the framed examples (app/docs-frame), whose links would otherwise move the frame.
const NOWHERE = {
  back() {},
  forward() {},
  refresh() {},
  hmrRefresh() {},
  push() {},
  replace() {},
  prefetch() {},
};

export function stayOnPage(e) {
  const link = e.target instanceof Element ? e.target.closest("a[href]") : null;
  if (link && link.target !== "_blank") e.preventDefault();
}

export function StayHere({ children }) {
  return (
    <AppRouterContext.Provider value={NOWHERE}>
      {children}
    </AppRouterContext.Provider>
  );
}
