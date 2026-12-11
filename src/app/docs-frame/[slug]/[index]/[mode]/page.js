import { notFound } from "next/navigation";
import { entries, loadEntry } from "../../../../../docs/entries";
import { FrameStage } from "./FrameStage";

// One example on its own page, for the docs to show in an iframe: a page-level component (App Shell,
// Sidebar) brings its own landmarks, headings and skip link, and switches layout on the window's width,
// none of which work nested inside a docs page. In its own document they're the example's, and the
// window is the frame, so a phone layout shows at a phone's width.

export const dynamicParams = false;

export async function generateStaticParams() {
  const all = await Promise.all(
    Object.keys(entries).map(async (slug) => ({
      slug,
      entry: await loadEntry(slug),
    })),
  );
  return all.flatMap(({ slug, entry }) =>
    (entry?.examples ?? []).flatMap((example, index) =>
      example.frame
        ? ["light", "dark"].map((mode) => ({
            slug,
            index: String(index),
            mode,
          }))
        : [],
    ),
  );
}

export const metadata = { robots: { index: false } };

export default async function FramePage({ params }) {
  const { slug, index, mode } = await params;
  const entry = await loadEntry(slug);
  const example = entry?.examples?.[Number(index)];
  if (!example?.frame || (mode !== "light" && mode !== "dark")) notFound();
  const Example = example.component;
  return (
    <FrameStage mode={mode}>
      <Example />
    </FrameStage>
  );
}
