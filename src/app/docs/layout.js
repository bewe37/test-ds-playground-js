import { DocsShell } from "./_components/DocsShell";
import "./docs.css";

// Prism's docs: the design system's components, how they're used and how they aren't, beside the app
// that uses them (and the same theme). Storybook stays the workbench; these are the pages people read.

export const metadata = {
  title: { default: "Prism", template: "%s · Prism" },
  description:
    "Prism, the design system behind Code: its components, when to use each, and the tokens they read.",
};

export default function DocsLayout({ children }) {
  return <DocsShell>{children}</DocsShell>;
}
