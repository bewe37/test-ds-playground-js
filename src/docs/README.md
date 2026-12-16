# Prism docs: how an entry is written

The docs site lives at `/docs` (`src/app/docs/`). Each Prism component has one **entry**: a plain data
module in `src/docs/entries/<slug>.js`, and its live examples in `src/docs/examples/<slug>/`. The page
renders every entry the same way, so each reads the same: what it's for, what it looks like, how it's
used and how it isn't.

The format follows `.agents/skills/component-docs/references/doc-format.md` (Geist's page order): nine
sections, always in this order. A section with nothing sourced still appears, as `notApplicable: '<reason>'`.

1. **Description**: one sentence on the job it does, never how it looks.
2. **Examples**: the first is the hero, shown in the preview at the top. Each is a file.
3. **Variants**: one axis per prop that changes how it looks or behaves.
4. **States**: one line per state that exists, saying what the person can do in it.
5. **Props**: from the code only.
6. **Usage**: When to use, When not to use, Rules, Content, Limits.
7. **Accessibility**: what it rests on, its role, keys, focus, its accessible name.
8. **Tokens**: the tokens it reads, grouped by what they control, with their live value.
9. **Related**: components people mix up with this one, and when to pick each.

## The one rule

**Every fact comes from a source**: the component's code, its props JSDoc, its styles, its stories, or
a real call site in `src/app/`. Never invent a variant, prop, state, token or use. When you had to make
a judgement call, say so in `guessed`. When two sources disagree, write it in `conflicts`. Record what
you read in `sources`. Do not edit the component to make the docs tidier: a behaviour that looks like a
bug is documented as it is, with a `defects` line.

## Text

Strings are plain text with two inline forms: `` `code` `` and `[label](/docs/slug)` links. No HTML.

## The entry

```js
const entry = {
  slug: "section-card", // the URL: /docs/section-card. Must match the registry.
  name: "Section Card",
  description: "One sentence: the job it does.",
  import: "import { SectionCard } from '@/components/SectionCard';",
  source: "src/components/SectionCard/SectionCard.jsx",
  runtime: "client", // 'client' when the file says 'use client'
  storybook: "prism-layout-section-card--playground", // story id, or null when it has no story
  parts: [{ name, job }], // optional: a part also used on its own (a hook, a sub-component); shown under Props

  examples: [
    // component: the example, imported at the top of the entry (import Default from
    // '../examples/section-card/Default'). file: the same file, under src/docs/examples/: the page reads
    // its source for the Code tab, so write it as the code you'd want copied (real imports from
    // '@/components/…', no docs scaffolding). The first is the hero, "Default", shown under the title,
    // with no `shows`. See Examples below for what the rest are.
    {
      component: Default,
      file: "section-card/Default.jsx",
      title: "Default",
      caption: "One line: what this one shows.",
    },
    // shows: the one variant value ({ axis, value }) or state ({ state }) the example shows, spelled
    // exactly as in `variants` or `states`. That row links to the example.
    {
      component: Collapsible,
      file: "section-card/Collapsible.jsx",
      title: "Collapsible",
      caption: "One line: what this variant is for.",
      shows: { axis: "collapsible", value: "true" },
    },
    // frame: for a page-level example (one that renders an App Shell or a whole Sidebar). It runs in an
    // iframe of its own (app/docs-frame), at width × height, scaled down to fit the stage: its landmarks,
    // headings and skip link stay out of the docs page, and its media queries read the frame's width,
    // so width: 390 shows the phone layout. The example fills the frame (height: '100%').
    // { component: Default, file: 'app-shell/Default.jsx', title: 'Default', frame: { width: 960, height: 560 } },
  ],

  variants: [{ axis: "collapsible", values: [{ value: "true", job: "…" }] }], // or { notApplicable: '…' }
  states: [
    { name: "Unsaved", does: "What the person can do; the cue that shows it." },
  ],
  props: [
    {
      name: "title",
      type: "ReactNode",
      default: "—",
      required: true,
      description: "When to change it.",
    },
  ],

  usage: {
    whenToUse: [
      "A situation the designer is in, never a property of the component.",
    ],
    whenNotToUse: [{ text: "A situation…", instead: "slug-or-antd-Name" }], // names what to use instead
    rules: [
      {
        id: "rule/section-card-save-in-foot",
        rule: "When …, do … instead of …, because ….",
        evidence:
          "Two call sites (path:line), a measurement, a named principle, or the person’s words.",
        dont: "<SectionCard … />", // one line of real code that breaks it
        do: "<SectionCard … />", // the fix
      },
    ],
    content: ["Per copy slot: casing, template, length."],
    limits: [
      "A number below a measured break, or NEEDS REVIEW (not measured): what to measure.",
    ],
  },

  accessibility: [
    "The element it rests on, its role, keys, where focus goes, its accessible name.",
  ],

  tokens: [
    {
      group: "Colour",
      items: [
        // kind 'global': a theme token (token[name]). kind 'component': an antd component token
        // (themes[mode].components[component][name]) or a Prism one (resolved in src/docs/tokens.js).
        {
          name: "headerBg",
          kind: "component",
          component: "SectionCard",
          controls: "The head’s tint.",
          from: "colorFillQuaternary at 60%",
        },
        { name: "colorText", kind: "global", controls: "The title." },
      ],
    },
  ],

  related: [
    { slug: "input-field", when: "One labelled control inside the card." },
  ], // or { name: 'antd Card', when }

  // About the entry itself, shown folded at the foot of the page.
  sources: ["src/components/SectionCard/SectionCard.jsx", "…"],
  conflicts: [],
  guessed: [],
  defects: [],
};
export default entry;
```

Then add it to `src/docs/entries/index.js` (its loader) and `src/docs/registry.js` (the sidebar).

## antd components Prism adjusts

antd components that the theme changes (`src/theme.js`, and the global CSS it loads) have a page too,
under **Ant Design** in the sidebar, at `/docs/antd-<name>` (model: `entries/antd-button.js`). They use the
same entry, with three more fields:

```js
  antd: { url: "https://ant.design/components/button" }, // shown as “antd docs” beside Storybook
  hide: ["usage"], // hides Usage (when to use, when not to, rules, content, limits) on the page and in Copy page
  // "variants" hides the written Variants too, for a page whose Variants example shows them
  adjustments: [
    // Shown as “Prism adjustments”, after Examples: what the theme changes from antd’s default or
    // Figma’s export, and why. Everything not listed is antd’s own.
    {
      what: "Solid danger text",
      change: "`dangerColor` is `colorWhite` in both modes…",
      why: "Figma sets it to the on-primary colour…",
      source: "theme.js:96–98",
    },
  ],
```

Props are `notApplicable` (antd's own, see its docs) unless Prism sets a default for them.

## Examples

The model is `entries/dropdown.js`. In this order, and nothing else:

1. **Default**, the hero: `title: "Default"`, file `Default.jsx`, no `shows`. The component alone, with
   its default props and the least content that makes sense of it: one button that opens it, one field,
   one card. No scene around it (no list of rows, no toolbar, no page).
2. **One per variant value, then one per state worth seeing** (Disabled, Invalid, Loading, Empty…). Each
   shows exactly one, on one instance of the component. Title it by the value in sentence case, short:
   "With label", "Icons", "Small", "Destructive", "Disabled item". The file is the title in PascalCase
   (`WithLabel.jsx`).
   - An axis's default is the hero already; don't repeat it.
   - A variant that only means something as a set (a radio group's options, a menu's items) shows the set.
   - One example per size or tone (Small, Large), not one gallery. Only an axis of more than six colours
     (a palette) may show them in a row, titled by the axis ("Tones").
   - No "in context" scenes, no examples that combine variants, none only to show a measurement.
     Page-level components keep `frame`, still one variant per example.
   - A combination is allowed only when it's a named, real pattern the team asked for (Dropdown's
     "Checkboxes with icons"); give it its own value in `variants`.

Each example after the hero says what it shows: `shows: { axis, value }` or `shows: { state }`. It must
equal a `variants[].axis` and one of its `values[].value`, or a `states[].name`, exactly: the Variants
and States sections link that row to the example, and Copy page names it. One that matches nothing gets
no link, and a warning in development. A variant you need that isn't in `variants` is added there only if
the code or its props JSDoc has it, with its source.

**Content** is one shared, generic vocabulary, the same on every page so the docs read as one system.
Domain content (matches, playlists, tags) only where the component itself is domain-specific (Media
Card, Collection Card, Tree, Sidebar, App Shell), and then as little as it needs.

- Buttons that open things: "Open". Actions: Edit, Share, Duplicate, Delete. Account: Profile, Billing,
  Settings, Log out.
- A person: John McGinn, john@example.com. An email field: "Email", placeholder "name@example.com"; a
  name field: "Name", placeholder "Enter a name".
- "Title", "Description"; a confirm: "Delete this file?" / "This can’t be undone."
- Real-sounding generic words for options (Top, Bottom, Right; Small, Medium, Large); "Option 1, 2, 3"
  only when nothing fits. No lorem ipsum.

**Code**

- Real imports (`@/components/...`, `antd`, `@ant-design/icons`), as someone would copy them. No imports
  from `src/docs/`. `"use client"` at the top, as the other examples have it.
- Short: under about 40 lines. `useState` only when the variant has to respond (a toggle, a choice, a
  dialog that opens).
- Every control has an accessible name (a `label`, `aria-label`, or visible text it's tied to).
- Fits a ~720px stage and a 356px one (a 390 phone) without scrolling sideways:
  `width: "100%", maxWidth: N`, not fixed widths. The stage centres the example.
- Captions are one line. The page doesn't show them; Copy page does.
- Run Prettier (its defaults) on files under `src/docs/` and `src/app/docs/` only; app code keeps its
  single quotes and is never Prettier'd.
