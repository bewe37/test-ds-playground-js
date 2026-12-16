import Default from "../examples/antd-message/Default";
import ErrorMessage from "../examples/antd-message/Error";
import Info from "../examples/antd-message/Info";
import WithUndo from "../examples/antd-message/WithUndo";

const entry = {
  slug: "antd-message",
  name: "Message",
  description:
    "Confirms that what the person just did worked, or didn’t, in a short line at the top of the screen that goes by itself.",
  import: "import { message } from 'antd';",
  source: "antd (themed in src/theme.js)",
  runtime: "client",
  storybook: "ant-design-feedback-message--playground",
  antd: { url: "https://ant.design/components/message" },
  hide: ["usage"],

  examples: [
    {
      component: Default,
      file: "antd-message/Default.jsx",
      title: "Default",
      caption:
        "Press Save: `toast.success()` shows at the top of the screen and goes after 3 seconds. As the app: `message.useMessage()`, with its holder rendered once.",
    },
    {
      component: ErrorMessage,
      file: "antd-message/Error.jsx",
      title: "Error",
      caption: "`error`: something didn’t happen.",
      shows: { axis: "type", value: "error" },
    },
    {
      component: Info,
      file: "antd-message/Info.jsx",
      title: "Info",
      caption: "`info`: what isn’t there, or is under way.",
      shows: { axis: "type", value: "info" },
    },
    {
      component: WithUndo,
      file: "antd-message/WithUndo.jsx",
      title: "With Undo",
      caption:
        "`open` with content of its own: Undo for five seconds, keyed so Undo can put the message away, as the coding page deletes an event.",
      shows: { axis: "type", value: "open" },
    },
  ],

  adjustments: [
    {
      what: "Outline and shadow",
      change:
        "`boxShadow` is a 1px outline (12% black light, 10% white dark), a tight contact shadow and a soft 12px one.",
      why: "Every floating surface shares one outline and shadow, lighter than antd’s three layers. Message reads a shadow token that non-floating components share, so it’s set on Message itself.",
      source: "theme.js:155–171, 183–184",
    },
    {
      what: "Surface (light)",
      change:
        "`contentBg` is `#ffffff`, not Figma’s `#fafafa`. Dark keeps `#151516`.",
      why: "In light mode floating surfaces sit on white, outlined, rather than on Figma’s grey.",
      source: "theme.js:189–191, 209",
    },
  ],

  variants: [
    {
      axis: "type",
      values: [
        {
          value: "success",
          job: "Something was saved, created, deleted or copied: “Lions vs Sharks saved”. 22 calls, the most used: the Default example.",
        },
        {
          value: "error",
          job: "Something didn’t happen: “Couldn’t copy the link”. 3 calls.",
        },
        {
          value: "info",
          job: "What isn’t there or is under way: “Stream layouts aren’t built yet”. 3 calls.",
        },
        {
          value: "open",
          job: "Content of its own, with an Undo button: a deleted event (CodingPage.jsx:394). 1 call.",
        },
      ],
    },
  ],

  states: [
    {
      name: "Showing",
      does: "Can be read; goes by itself after 3 seconds (antd’s default).",
    },
    {
      name: "With Undo",
      does: "Undo can be pressed for 5 seconds (`duration: 5`); it puts the event back and closes the message by its `key`.",
    },
  ],

  props: {
    notApplicable:
      "antd’s own; see the antd docs (linked above). Prism sets no defaults for Message. The app calls it through `message.useMessage()` in 14 files, each rendering its holder once, and never through the static `message.success()`, which renders outside the ConfigProvider and so misses Prism’s theme.",
  },

  accessibility: [
    'Each message is `role="alert"`, so a screen reader reads it as it appears, without moving focus.',
    "Measured: the messages render at the end of the page, so Tab from the button that made one doesn’t reach an Undo inside it, and it goes after 5 seconds. From the keyboard, Undo may be gone before it’s reached.",
    "Text passes AA in both modes: `#151515` on `#ffffff` (18.3:1), `#eeeeee` on `#151516` (15.7:1).",
    "axe, open, light and dark: no failures.",
  ],

  tokens: [
    {
      group: "Colour",
      items: [
        {
          name: "contentBg",
          kind: "component",
          component: "Message",
          controls: "The message’s background.",
          from: "colorBgContainer in light",
        },
        {
          name: "boxShadow",
          kind: "component",
          component: "Message",
          controls: "The message’s outline and shadow.",
          from: "the floating surfaces’ shadow",
        },
        {
          name: "colorSuccess",
          kind: "global",
          controls: "The success icon. Not adjusted here.",
        },
        {
          name: "colorError",
          kind: "global",
          controls: "The error icon. Not adjusted.",
        },
      ],
    },
  ],

  related: [
    {
      slug: "dialog",
      when: "Asking before a delete. The app says it’s done with a Message once it is.",
    },
    {
      slug: "antd-notification",
      when: "Longer news, with a title and description, in the corner. The app uses none.",
    },
  ],

  sources: [
    "src/theme.js (applyFloatingSurfaces)",
    "tokens/light.json, tokens/dark.json (Figma’s Message values)",
    "src/stories/Message.stories.jsx",
    "src/app/(code)/coding/[matchId]/CodingPage.jsx:385–410 (Undo)",
    "Calls counted across src/app, src/components and src/data",
  ],
  conflicts: [],
  guessed: [
    "That the static `message.success()` misses Prism’s theme follows antd’s docs (static methods can’t read React context) and the app never calling `ConfigProvider.config()`; it wasn’t measured here.",
    "The Default example fires `success`: Message has no default type, and `success` is the app’s most-used (22 of 29 calls).",
  ],
  defects: [],
};

export default entry;
