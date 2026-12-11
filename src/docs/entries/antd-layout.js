import PageGround from "../examples/antd-layout/PageGround";

const entry = {
  slug: "antd-layout",
  name: "Layout",
  description:
    "Frames a page: the ground everything sits on, with the navigation beside the content.",
  import: "import { Layout } from 'antd';",
  source: "antd (themed in src/theme.js)",
  runtime: "client",
  storybook: "ant-design-layout-layout--playground",
  antd: { url: "https://ant.design/components/layout" },
  hide: ["usage"],

  examples: [
    {
      component: PageGround,
      file: "antd-layout/PageGround.jsx",
      title: "The page’s ground",
      caption:
        "A Layout with the navigation beside `Layout.Content`. The ground is a step off the menu beside it and the table on it: `#fafafa` between white and white in light, `#101012` between `#0c0c0e` and `#161617` in dark.",
      frame: { width: 960, height: 420 },
    },
  ],

  adjustments: [
    {
      what: "The page’s ground",
      change:
        "`bodyBg` is `neutral2` in light, `#fafafa` (Figma’s export gives `#f4f4f4`), and `colorBgLayout` in dark, `#101012`.",
      why: "Light takes Figma’s Code-V1 Application Shell colour. Dark is a step lighter than the sidebar (`#0c0c0e`, Menu’s `darkItemBg`) and a step under the cards, tables and blocks (`#161617`), so they stand off it.",
      source: "theme.js:251–254",
    },
  ],

  variants: {
    notApplicable:
      "The app uses one Layout, App Shell’s, with `hasSider` and `Layout.Content` (AppShell.jsx:83, 145). `Header`, `Footer` and `Sider` aren’t used; see the antd docs (linked above).",
  },

  states: {
    notApplicable:
      "A container with no states of its own; see the antd docs (linked above).",
  },

  props: {
    notApplicable:
      "antd’s own; see the antd docs (linked above). Prism sets no props by default for Layout.",
  },

  accessibility: [
    "`Layout` is a `section`; `Layout.Content` is a `main`, the page’s main landmark. App Shell gives it `tabIndex={-1}` so its skip link can move focus there.",
    "Name the navigation beside it: a `nav` with an `aria-label`, as the example and the Sidebar do.",
    "The ground carries no text of its own; what sits on it is checked on its own page.",
  ],

  tokens: [
    {
      group: "Colour",
      items: [
        {
          name: "bodyBg",
          kind: "component",
          component: "Layout",
          controls: "The ground behind the page.",
          from: "neutral2 light, colorBgLayout dark",
        },
        {
          name: "colorBgLayout",
          kind: "global",
          controls: "The layout colour, `#101012` in dark.",
        },
        {
          name: "darkItemBg",
          kind: "component",
          component: "Menu",
          controls: "The dark sidebar beside it, a step under it.",
        },
        {
          name: "colorBgContainer",
          kind: "global",
          controls: "Cards and tables on it, a step over it.",
        },
      ],
    },
  ],

  related: [
    {
      slug: "app-shell",
      when: "Every page of the app: it’s built on Layout and adds the sidebar, the page’s title and actions, a skip link and a phone layout. Use App Shell (through the app’s frame) for a page; use Layout itself only for a frame App Shell can’t give.",
    },
    {
      slug: "sidebar",
      when: "The navigation App Shell puts beside the content.",
    },
    {
      slug: "antd-splitter",
      when: "Two panes someone resizes by dragging the bar between them.",
    },
  ],

  sources: [
    "src/theme.js (applyAdjustments)",
    "tokens/light.json, tokens/dark.json (Figma’s Layout values)",
    "src/stories/Layout.stories.jsx",
    "src/components/AppShell/AppShell.jsx",
    "Call sites counted across src/app, src/components and src/data",
  ],
  conflicts: [
    "Only `bodyBg` is adjusted. Figma’s other Layout values pass through: `footerBg` `#f4f4f4` in light (a step darker than the body), `headerBg` and `siderBg` antd’s navy `#001529`, and dark’s `lightSiderBg` `#181819` (the old container colour). The app uses none of them: App Shell draws its own top bar and puts the Sidebar in a `div`.",
  ],
  guessed: [],
  defects: [],
};

export default entry;
