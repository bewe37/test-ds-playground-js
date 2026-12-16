// antd's theme pieces by path. The "antd" entry is a client module, so in a route handler (a server
// module) its theme.getDesignToken and algorithms are client references, not functions; and
// getDesignToken's own module pulls in @ant-design/cssinjs, which creates a React context, which the
// server can't. These three are plain functions and data.
import darkAlgorithm from "antd/es/theme/themes/dark";
import defaultAlgorithm from "antd/es/theme/themes/default";
import seedToken from "antd/es/theme/themes/seed";
import formatToken from "antd/es/theme/util/alias";
import { themes } from "../../../theme";
import { GROUPS } from "./groups";

// The Tokens page's downloads, built from the themes the app runs on (src/theme.js): Figma's variables
// with Prism's fixes and adjustments applied, not the raw export in tokens/. Each is served by a route
// handler beside this file, generated at build time.

export const EXPORTS = {
  json: {
    file: "prism-theme.json",
    href: "/docs/tokens/prism-theme.json",
    type: "application/json; charset=utf-8",
  },
  css: {
    file: "prism-tokens.css",
    href: "/docs/tokens/prism-tokens.css",
    type: "text/css; charset=utf-8",
  },
};

// The selector the CSS file puts dark's values under. Light's are on :root, and on [data-theme="light"]
// too, so a light block inside a dark page works as a dark block inside a light one does.
export const DARK_SELECTOR = '[data-theme="dark"]';
const LIGHT_SELECTOR = ':root,\n[data-theme="light"]';

// The algorithm each mode needs, by the name the JSON gives it (a function can't be written to JSON).
const ALGORITHM_NAMES = { light: "default", dark: "dark" };
const ALGORITHMS = { light: defaultAlgorithm, dark: darkAlgorithm };

/** Both modes' antd theme, as JSON: `{ light: { algorithm, token, components }, dark: {...} }`. */
export function themeJson() {
  const out = {};
  for (const [mode, { token, components }] of Object.entries(themes)) {
    out[mode] = { algorithm: ALGORITHM_NAMES[mode], token, components };
  }
  return `${JSON.stringify(out, null, 2)}\n`;
}

// antd's own CSS-variable naming (@ant-design/cssinjs's token2CSSVar), so --prism-border-radius-lg
// reads as antd's --ant-border-radius-lg does.
function cssName(...parts) {
  return `--prism-${parts.join("-")}`
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z]+)([A-Z][a-z0-9]+)/g, "$1-$2")
    .replace(/([a-z])([A-Z0-9])/g, "$1-$2")
    .toLowerCase();
}

// Numbers antd writes without a unit (its own unitless list, and Figma's extra font weights); the
// rest of its numbers are pixels. motionUnit and motionBase only feed antd's derivations.
const UNITLESS = /^(lineHeight|fontWeight|opacity|zIndex)/;
const SKIP = new Set(["motionUnit", "motionBase"]);

function cssValue(name, value) {
  // antd writes its shadows over several lines; one line each here.
  if (typeof value === "string") return value.replace(/\s+/g, " ").trim();
  if (typeof value === "number" && Number.isFinite(value)) {
    return UNITLESS.test(name) ? String(value) : `${value}px`;
  }
  // Booleans, functions and objects aren't CSS values.
  return undefined;
}

// The component tokens the Tokens page lists (as Menu's darkItemBg): the ones docs and components name.
const COMPONENT_TOKENS = GROUPS.flatMap((g) => g.items).filter(
  (item) => item.kind === "component",
);

/**
 * antd's theme.getDesignToken, without its React-bound helpers: the seed with the theme's tokens on
 * top, through the algorithm, then the alias tokens, with the theme's own values winning throughout.
 * (antd 6.6's getDesignToken and cssinjs's getComputedToken, inlined.) The verification compares its
 * output with antd's for both modes.
 */
function designToken(mode) {
  const { token } = themes[mode];
  const derived = ALGORITHMS[mode]({ ...seedToken, ...token });
  return formatToken({ ...derived, override: token });
}

/** Each mode's variables, `[name, value]`, in antd's order. */
function variables(mode) {
  const token = designToken(mode);
  const vars = [];
  for (const [key, value] of Object.entries(token)) {
    // antd also keeps its old palette names ("green-1" beside "green1"), from its own default palette,
    // not Prism's: they'd overwrite --prism-green-1 with antd's green.
    if (SKIP.has(key) || key.includes("-")) continue;
    const css = cssValue(key, value);
    if (css !== undefined) vars.push([cssName(key), css]);
  }
  for (const { component, name } of COMPONENT_TOKENS) {
    const css = cssValue(name, themes[mode].components?.[component]?.[name]);
    if (css !== undefined) vars.push([cssName(component, name), css]);
  }
  return vars;
}

/** The resolved global tokens, and the Tokens page's component tokens, as CSS custom properties. */
export function tokensCss() {
  const light = variables("light");
  const dark = variables("dark");
  // A variable only one mode has would carry light's value into dark: keep those both have.
  const inDark = new Set(dark.map(([name]) => name));
  const inLight = new Set(light.map(([name]) => name));
  const block = (selector, vars, other) =>
    `${selector} {\n${vars
      .filter(([name]) => other.has(name))
      .map(([name, value]) => `  ${name}: ${value};`)
      .join("\n")}\n}\n`;
  return [
    "/* Prism's design tokens as CSS custom properties, resolved by antd from the theme the app runs on.",
    "   Light is on :root; dark applies under " +
      DARK_SELECTOR +
      " (put it on <html> for the whole page).",
    "   Pixel values carry px; line heights, font weights, opacities and z-indexes are unitless. */",
    "",
    block(LIGHT_SELECTOR, light, inDark),
    block(DARK_SELECTOR, dark, inLight),
  ].join("\n");
}
