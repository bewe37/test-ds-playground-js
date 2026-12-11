import { TokenTable } from "../_components/TokenTable";
import { Toc } from "../_components/Toc";

export const metadata = {
  title: "Tokens",
  description:
    "The theme tokens Prism’s components read, with their values in light and dark.",
};

// The theme's tokens, grouped by what they're for, each with its value in both modes, read live from
// the themes the app runs on (src/theme.js, built from Figma's variables in tokens/). Components read
// these by name; a raw hex in a component is a token missing.

const GROUPS = [
  {
    id: "surfaces",
    title: "Surfaces",
    intro:
      "Three layers, darkest at the back in dark mode: the sidebar, then the page, then what sits on it (cards, tables, blocks, inputs). Never put a surface on one lighter than itself, and never make the page darker than the sidebar.",
    items: [
      {
        name: "darkItemBg",
        kind: "component",
        component: "Menu",
        controls: "The sidebar, in dark mode: the back layer.",
      },
      {
        name: "bodyBg",
        kind: "component",
        component: "Layout",
        controls: "The page behind everything.",
      },
      {
        name: "colorBgContainer",
        kind: "global",
        controls: "Cards, tables, blocks and inputs on the page.",
      },
      {
        name: "colorBgElevated",
        kind: "global",
        controls: "Menus, popovers and dialogs, outlined and shadowed.",
      },
    ],
  },
  {
    id: "text",
    title: "Text",
    intro:
      "Four steps. Body text is the first; the second for what describes it; the third and fourth only for hints and disabled text, never for anything someone has to read.",
    items: [
      {
        name: "colorText",
        kind: "global",
        controls: "Body text, titles, values.",
      },
      {
        name: "colorTextSecondary",
        kind: "global",
        controls: "Descriptions, metadata, labels beside values.",
      },
      {
        name: "colorTextTertiary",
        kind: "global",
        controls: "Placeholders and hints.",
      },
      {
        name: "colorTextQuaternary",
        kind: "global",
        controls: "Disabled text.",
      },
    ],
  },
  {
    id: "lines",
    title: "Lines",
    intro:
      "Borders show an edge you interact with; splits divide content. Use the quietest that still shows.",
    items: [
      {
        name: "colorBorder",
        kind: "global",
        controls: "The edges of inputs and default buttons.",
      },
      {
        name: "colorBorderSecondary",
        kind: "global",
        controls: "The edges of cards, and lines inside them.",
      },
      {
        name: "colorSplit",
        kind: "global",
        controls: "Dividers between rows and sections.",
      },
    ],
  },
  {
    id: "fills",
    title: "Fills",
    intro:
      "Translucent, so they work on any surface. Each step is a step of emphasis: tints for heads, then hover, then pressed.",
    items: [
      {
        name: "colorFillQuaternary",
        kind: "global",
        controls:
          "The quietest tint: Section Card heads, a coding block’s header.",
      },
      {
        name: "colorFillTertiary",
        kind: "global",
        controls: "Table headers, hovers, thumbnails, the player’s track.",
      },
      {
        name: "colorFillSecondary",
        kind: "global",
        controls: "A filled control’s hover; clips on the timeline.",
      },
      {
        name: "colorFill",
        kind: "global",
        controls: "Pressed, and scrollbar thumbs.",
      },
    ],
  },
  {
    id: "colour",
    title: "Brand and status",
    intro:
      "Primary is the product’s ink: near black in light, near white in dark. Green is the brand and success; the rest only say what they mean.",
    items: [
      {
        name: "colorPrimary",
        kind: "global",
        controls: "Primary buttons, selection, focus.",
      },
      { name: "colorPrimaryBorder", kind: "global", controls: "Focus rings." },
      {
        name: "colorSuccess",
        kind: "global",
        controls: "The brand green; done, coded, live.",
      },
      {
        name: "colorWarning",
        kind: "global",
        controls: "Needs attention soon.",
      },
      {
        name: "colorError",
        kind: "global",
        controls: "Errors, and actions that destroy.",
      },
      { name: "colorInfo", kind: "global", controls: "Neutral notices." },
    ],
  },
  {
    id: "type",
    title: "Type",
    intro:
      "One family. 14 for body, 16 for titles in cards and pages, the heading sizes for page titles. The normal weight is 500.",
    items: [
      { name: "fontFamily", kind: "global", controls: "Everything but code." },
      { name: "fontFamilyCode", kind: "global", controls: "Code." },
      {
        name: "fontSize",
        kind: "global",
        controls: "Body text, on a line of `lineHeight`.",
      },
      {
        name: "fontSizeLG",
        kind: "global",
        controls: "Card and block titles.",
      },
      {
        name: "fontSizeSM",
        kind: "global",
        controls: "Captions and metadata.",
      },
      {
        name: "fontSizeHeading4",
        kind: "global",
        controls: "Step titles in a flow.",
      },
      { name: "lineHeight", kind: "global", controls: "Body text’s line." },
      { name: "fontWeightLight", kind: "global", controls: "Quiet second lines (400)." },
      { name: "fontWeightNormal", kind: "global", controls: "Most text." },
      { name: "fontWeightStrong", kind: "global", controls: "Emphasis." },
    ],
  },
  {
    id: "shape",
    title: "Radius and space",
    intro:
      "Nested corners are concentric: an inner radius is the outer one less the padding between them.",
    items: [
      { name: "borderRadiusXS", kind: "global", controls: "Badges." },
      {
        name: "borderRadiusSM",
        kind: "global",
        controls: "Small controls, thumbnails.",
      },
      { name: "borderRadius", kind: "global", controls: "Inputs and buttons." },
      {
        name: "borderRadiusLG",
        kind: "global",
        controls: "Cards, menus, dialogs.",
      },
      {
        name: "paddingXS",
        kind: "global",
        controls: "Tight gaps inside controls.",
      },
      {
        name: "paddingSM",
        kind: "global",
        controls: "Inset on a phone; gaps between controls.",
      },
      {
        name: "padding",
        kind: "global",
        controls: "A card’s inset; gaps between fields.",
      },
      { name: "paddingLG", kind: "global", controls: "Page gutters." },
      {
        name: "controlHeight",
        kind: "global",
        controls: "Inputs and buttons.",
      },
    ],
  },
];

export default function TokensPage() {
  return (
    <div className="docs-page">
      <article className="docs-article">
        <header className="docs-header">
          <p className="docs-breadcrumb-text">Getting started</p>
          <h1 className="docs-h1">Tokens</h1>
          <p className="docs-lede">
            Every colour, size and radius a component uses has a name.
            Components read these names, never a raw value, so both modes and
            any change to the theme reach everything at once. Values here are
            read live from the theme the app runs on.
          </p>
        </header>
        {GROUPS.map((g) => (
          <section key={g.id} className="docs-section" aria-labelledby={g.id}>
            <h2 id={g.id} className="docs-h2">
              <a href={`#${g.id}`} className="docs-anchor">
                {g.title}
              </a>
            </h2>
            <p className="docs-body">{g.intro}</p>
            <TokenTable items={g.items} label={`${g.title} tokens`} />
          </section>
        ))}
      </article>
      <aside className="docs-aside">
        <Toc items={GROUPS.map((g) => ({ id: g.id, label: g.title }))} />
      </aside>
    </div>
  );
}
