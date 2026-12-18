import { theme as antdTheme } from 'antd';
import enUS from 'antd/locale/en_US';
import darkTokens from '../tokens/dark.json';
import lightTokens from '../tokens/light.json';
import './floating.css';
import './segmented.css';
import './selection.css';
import './narrowActions.css';
import './table.css';

// Builds antd themes from the Figma variable exports in tokens/.
// Re-exporting from Figma only means replacing those JSON files.

// Figma exports references to other variables by ID. Map each ID to the token it points at.
// VariableID:26033:37175 is used for transparent fills (0% opacity) and the focus ring
// (controlOutline, 10% light / 15% dark); it is assumed to be the primary colour.
const aliases = {
  'VariableID:26033:37175': 'colorPrimary',
};

const fallbacks = {
  fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
  fontFamilyCode: "SFMono-Regular, Consolas, 'Liberation Mono', Menlo, monospace",
};

function hexToRgba(hex, alpha) {
  const value = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(value.slice(i, i + 2), 16));
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/** Two hex colours mixed, `amount` of the second (0 to 1), as a hex: for a ground between two tokens. */
function mixHex(from, to, amount) {
  const parse = (hex) => [0, 2, 4].map((i) => parseInt(hex.replace('#', '').slice(i, i + 2), 16));
  const [a, b] = [parse(from), parse(to)];
  return `#${a.map((v, i) => Math.round(v + (b[i] - v) * amount).toString(16).padStart(2, '0')).join('')}`;
}

function resolve(key, value, file) {
  // Unset variables export as null; leave them to antd's default.
  if (value === null) return undefined;
  if (typeof value === 'object') {
    const target = aliases[value.color.id];
    const color = target && file.token[target];
    if (typeof color !== 'string') {
      console.warn(`[theme] Unknown Figma variable ${value.color.id} for "${key}"; using the antd default.`);
      return undefined;
    }
    return hexToRgba(color, Math.round(value.opacity) / 100);
  }
  if (typeof value === 'string' && key in fallbacks) {
    return `'${value}', ${fallbacks[key]}`;
  }
  return value;
}

function normalize(tokens, file) {
  const result = {};
  for (const [rawKey, value] of Object.entries(tokens)) {
    // Figma groups palette colours as "blue.1"; antd names them "blue1".
    const key = rawKey.replace(/^([a-z]+)\.(\d+)$/, '$1$2');
    const resolved = resolve(key, value, file);
    if (resolved !== undefined) result[key] = resolved;
  }
  return result;
}

// Figma values known to be wrong, corrected here until they're fixed in Figma.
// Delete an entry once the variable is fixed there.
function applyFixes(token, components) {
  // Tooltip text is colorTextLightSolid, which Figma sets to white on a #f4f4f4 background (light)
  // and to near-black on #27272a (dark). Keep the backgrounds; use body text so it reads on both.
  components.Tooltip = { ...components.Tooltip, colorTextLightSolid: token.colorText };

  // The checkmark and radio dot are colorWhite, drawn on colorPrimary. In dark mode Figma sets both
  // to #eeeeee, so a checked box is a blank square. Use the on-primary colour, as buttons do.
  for (const name of ['Checkbox', 'Tree', 'TreeSelect', 'Cascader']) {
    components[name] = { ...components[name], colorWhite: token.colorTextLightSolid };
  }
  components.Radio = { ...components.Radio, radioColor: token.colorTextLightSolid };
  // Same for the switch handle on the checked track.
  components.Switch = { ...components.Switch, handleBg: token.colorTextLightSolid };
  // And for Tour's primary Next button: colorPrimary words on colorWhite, on a colorPrimary card, all
  // #eeeeee in dark mode. The button is an antd Button, which declares the global colours again on
  // itself, so a colorWhite set on Tour stops short of it: set it on Button, whose own styles never
  // read it. Its hover, fixed by Figma at #f0f0f0, follows the new fill as antd derives it
  // (colorBgTextHover laid over it), which in light is the same #f0f0f0.
  const textHover = token.colorBgTextHover.match(/[\d.]+/g).map(Number);
  const textHoverHex = `#${textHover.slice(0, 3).map((v) => v.toString(16).padStart(2, '0')).join('')}`;
  components.Button = { ...components.Button, colorWhite: token.colorTextLightSolid };
  components.Tour = {
    ...components.Tour,
    primaryNextBtnHoverBg: mixHex(token.colorTextLightSolid, textHoverHex, textHover[3]),
  };

  // Solid danger buttons use dangerColor, which Figma sets to the on-primary colour: dark text in
  // dark mode, where the primary is light. On red it needs light text in both modes.
  components.Button = { ...components.Button, dangerColor: token.colorWhite };
  // Figma measures button and input padding from the outer edge (the stroke sits inside); antd adds
  // it inside the 1px border. Subtract the border so 12 in Figma is 12px from the edge here too.
  for (const key of ['paddingInline', 'paddingInlineSM', 'paddingInlineLG']) {
    if (typeof components.Button[key] === 'number') components.Button[key] -= token.lineWidth ?? 1;
  }
  // Input's small size is still antd's 7, already measured inside the border, so only these two.
  components.Input = { ...components.Input };
  for (const key of ['paddingInline', 'paddingInlineLG']) {
    if (typeof components.Input[key] === 'number') components.Input[key] -= token.lineWidth ?? 1;
  }
  // Badge counts and ribbons sit on status colours (red, green, ...), so the same applies.
  components.Badge = { ...components.Badge, colorTextLightSolid: token.colorWhite };
  // A ribbon with no `color` is filled with Badge's colorPrimary, which nothing else in Badge reads.
  // Where the primary is as light as those words (dark mode: both #eeeeee), fill it with the primary's
  // background instead (#303036), a dark grey the words read on. Light keeps its #151515 ribbon.
  if (token.colorPrimary === token.colorWhite) components.Badge.colorPrimary = token.colorPrimaryBg;

  // antd pads the popover body with innerPadding, fixed at 12 on every side. Figma pads it with
  // paddingSM top and bottom and padding left and right.
  const popover = components.Popover;
  components.Popover = { ...popover, innerPadding: `${popover.paddingSM}px ${popover.padding}px` };

  // The Select's optionFontSize exported as the font name ("Inter"; fixed in Figma, not yet re-exported).
  // Its selected option keeps the other options' weight: the tick and fill already mark it.
  components.Select = { ...components.Select, optionFontSize: token.fontSize, optionSelectedFontWeight: 'normal' };

  // antd's default blue, left in Figma for hover and range states. Use the neutral equivalents.
  const selectedBg = token.controlItemBgActive;
  token.controlItemBgActiveHover = selectedBg;
  for (const name of ['Dropdown', 'Table', 'Transfer', 'Splitter']) {
    components[name] = { ...components[name], controlItemBgActiveHover: selectedBg };
  }
  // Menus sit their items' content 12px in from their edge (4px around the list, then 8px inside each
  // item), not antd's 16px, so a short menu is no wider than it needs to be.
  components.Dropdown = { ...components.Dropdown, controlPaddingHorizontal: token.paddingXS };
  // Figma's table header text is the normal weight (500), not antd's fontWeightStrong (600).
  components.Table = { ...components.Table, rowSelectedHoverBg: selectedBg, fontWeightStrong: token.fontWeightNormal ?? components.Table.fontWeightNormal };
  for (const name of ['DatePicker', 'TimePicker']) {
    components[name] = { ...components[name], cellHoverWithRangeBg: token.controlItemBgHover, cellRangeBorderColor: token.colorBorder };
  }
  // Prism's modal titles are the normal weight (500), as the page headings are, not antd's 600.
  // Its header has a background of its own in Figma (#fafafa on light), which shows as a grey strip on
  // the white dialog; it takes the dialog's instead.
  components.Modal = { ...components.Modal, fontWeightStrong: token.fontWeightNormal ?? 500, headerBg: 'transparent' };
  components.Steps = { ...components.Steps, finishIconBorderColor: token.colorPrimary };
  // The slider's hover and focus colours are antd's blue in Figma: the track and the handle's ring on
  // hover (colorPrimaryBorderHover), and the 6px halo round a focused or held handle. Neutral instead,
  // the halo the theme's hover fill (a soft step of the text colour, as antd's own is of colorPrimary).
  components.Slider = {
    ...components.Slider,
    trackHoverBg: token.colorTextQuaternary,
    colorPrimaryBorderHover: token.colorTextQuaternary,
    handleActiveOutlineColor: token.colorFillContentHover,
  };
}

// Floating surfaces (tooltips, popovers, dropdowns, menus, pickers, modals, notifications) get a
// 1px outline and a faint shadow instead of antd's heavy three-layer shadow. The outline is
// translucent rather than colorBorder, so it tints whatever is behind it and reads as an edge.
// The same outline frames the Segmented thumb, timeline clips and video thumbnails. Light's is set to
// match dark's for contrast, not alpha: 10% white on dark's surfaces steps about 10.6 L*; on white
// that's 12% black (8% stepped only about 7, so light read as unframed where dark was outlined).
const floating = {
  light: { outline: 'rgba(0, 0, 0, 0.12)', contact: 'rgba(0, 0, 0, 0.04)', shadow: 'rgba(0, 0, 0, 0.06)' },
  dark: { outline: 'rgba(255, 255, 255, 0.1)', contact: 'rgba(0, 0, 0, 0.24)', shadow: 'rgba(0, 0, 0, 0.32)' },
};

// The one outline + shadow every floating surface uses. A tight contact shadow grounds the edge;
// the wide one lifts the surface.
function floatingShadow(mode) {
  const { outline, contact, shadow } = floating[mode];
  return `0 0 0 1px ${outline}, 0 1px 2px ${contact}, 0 4px 12px -2px ${shadow}`;
}

function applyFloatingSurfaces(token, components, mode) {
  const boxShadow = floatingShadow(mode);

  token.boxShadowSecondary = boxShadow;
  // Tooltip and Popover shadow their whole root with filter: drop-shadow, which only approximates
  // box-shadow. Turn it off; floatingConfigs gives their body the same box-shadow as everything else.
  token.dropShadowPopover = 'none';
  // Arrows that antd shadows (Tour, Dropdown with `arrow`, range pickers) draw it on a square rotated
  // so its corner is the tip, with the inner half clipped. A 1px ring on it traces the arrow's two edges.
  token.boxShadowPopoverArrow = `0 0 0 1px ${floating[mode].outline}`;
  // These read the general shadow tokens, which non-floating components share, so override them per component.
  for (const name of ['Modal', 'Notification', 'Message']) components[name] = { ...components[name], boxShadow };
  components.Tour = { ...components.Tour, boxShadowTertiary: boxShadow };
  // Drawers (the phone sidebar, bottom sheets) too: antd's own are soft white glows in dark.
  for (const side of ['Left', 'Right', 'Up', 'Down']) components.Drawer = { ...components.Drawer, [`boxShadowDrawer${side}`]: boxShadow };

  // In light mode they sit on white, outlined, rather than on Figma's grey #fafafa / #f4f4f4.
  // Figma sets colorBgElevated per component too, so override it on each floating one.
  if (mode === 'light') {
    const surface = token.colorBgContainer;
    token.colorBgElevated = surface;
    for (const name of [
      'Dropdown',
      'Select',
      'AutoComplete',
      'TreeSelect',
      'Cascader',
      'DatePicker',
      'TimePicker',
      'Popover',
      'Menu',
      'Notification',
      'Tour',
    ]) {
      components[name] = { ...components[name], colorBgElevated: surface };
    }
    for (const name of ['Modal', 'Message']) components[name] = { ...components[name], contentBg: surface };
  }

  // Tooltips match the other surfaces: Figma gives them their own background (#27272a in dark)
  // and a smaller radius.
  components.Tooltip = { ...components.Tooltip, colorBgSpotlight: token.colorBgElevated, borderRadius: token.borderRadiusLG };
}

// Design decisions made here ahead of Figma. Move them into the Figma variables once settled.
function applyAdjustments(token, components, mode) {
  if (mode === 'light') {
    // Unselected menu items were #595959, which competed with the selected item. The neutral scale
    // jumps from there to #a8a8a8 (the disabled colour, too faint for labels), so this sits between:
    // the lightest grey that still passes WCAG AA for text on white (4.7:1).
    const itemColor = '#737373';
    components.Menu = { ...components.Menu, itemColor, subMenuItemSelectedColor: itemColor };
    // Default buttons' 2px lip, as dark's: antd gives dark 4% white, a visible edge under the button,
    // and light 2% black, which vanishes on white. 3% black steps about as far (~3 L*).
    components.Button = { ...components.Button, defaultShadow: '0 2px 0 rgba(0, 0, 0, 0.03)' };
    // The tertiary fill a step firmer, 4% black to 5% (#f5f5f5 to #f2f2f2): the tables' header and
    // everything else in that grey (playlist rows and thumbnails, the player's track and clips, hovers)
    // read on white rather than fading into it. Still a step under the secondary fill (6%), so the pairs
    // built from the two (a filled input and its hover) stay apart. The components the export gives their
    // own copy of the 4% take the new value too.
    const fillTertiary = 'rgba(0, 0, 0, 0.05)';
    for (const tokens of Object.values(components)) {
      if (tokens.colorFillTertiary === token.colorFillTertiary) tokens.colorFillTertiary = fillTertiary;
    }
    token.colorFillTertiary = fillTertiary;
  }

  // The sidebar's rows: 38px with 2px between (42px a row), not Figma's 40 with 4 (48), so the
  // navigation reads as a list rather than a stack of buttons.
  components.Menu = { ...components.Menu, itemHeight: 38, itemMarginBlock: 2 };

  // Dark: the sidebar a step under the page beside it, the layout colour a quarter of the way to black
  // (#101012 to #0c0c0e), as the page takes the layout colour itself (Layout's bodyBg, below). The bars that
  // sit on the sidebar's colour (Player's barBg) follow it.
  if (mode === 'dark') components.Menu = { ...components.Menu, darkItemBg: mixHex(token.colorBgLayout, '#000000', 0.25) };

  // Dark: the cards, tables, blocks and inputs a step darker, #181819 to #161617, closer to the page
  // (#101012) so they sit in it rather than on it. Their heads (a Section Card's, a table's) are tints
  // over this colour, so they darken with it and stay the same step above it. The components the
  // export gives their own copy of #181819 take the new value too.
  if (mode === 'dark') {
    const container = '#161617';
    for (const tokens of Object.values(components)) {
      if (tokens.colorBgContainer?.toLowerCase() === token.colorBgContainer.toLowerCase()) tokens.colorBgContainer = container;
    }
    token.colorBgContainer = container;
  }

  // Segmented: hovering only brightens the label; only the selected option gets a surface, and it's
  // clearly lighter than the track. Figma had a hover fill brighter than the selected thumb (dark
  // #151516 on a #101012 track) and idle labels nearly as bright as hovered ones (#dddddd vs #eeeeee).
  components.Segmented = {
    ...components.Segmented,
    itemHoverBg: 'transparent',
    itemActiveBg: 'transparent',
    // Light: white on the grey track. Dark: the selected-option fill dropdowns and selects use.
    itemSelectedBg: mode === 'light' ? token.colorBgContainer : token.controlItemBgActive,
    // Dark: secondary (#a3a3a3, 7.5:1 on the track) rather than tertiary (#848484), which is too faint there.
    itemColor: mode === 'light' ? token.colorTextTertiary : token.colorTextSecondary,
    // The selected thumb's shadow: the floating surfaces' outline, inset so it stays clear of the
    // track's 2px padding, over a faint contact shadow.
    boxShadowTertiary: `inset 0 0 0 1px ${floating[mode].outline}, 0 1px 2px ${floating[mode].contact}`,
  };

  // The app shell's base colour behind pages: #fafafa light (Code-V1 Application Shell's colorBgElevated).
  // Dark: the layout colour, #101012: a step lighter than the sidebar (Menu's darkItemBg, above), never
  // darker, and a step under the cards, tables and blocks (#161617) so they stand off it.
  components.Layout = { ...components.Layout, bodyBg: mode === 'light' ? token.neutral2 : token.colorBgLayout };

  // Tables in light mode, to read as dark's do. Dark's table is the cards' colour (#161617), its header
  // a 4% step up, its lines #27272a, clear of both. Light's header was 2% black on white, #fafafa: the
  // very colour of the page behind it, so it vanished into it; and its lines, #f4f4f4, barely showed.
  // Now the header takes the tertiary fill (5%, #f2f2f2: under the page's #fafafa, over the white rows),
  // and the lines #ebebeb: there, short of the inputs' #d9d9d9, which would grid the table.
  if (mode === 'light') {
    const line = '#ebebeb';
    components.Table = { ...components.Table, headerBg: token.colorFillTertiary, borderColor: line, headerSplitColor: line };
  }

  // Dark's expanded row: antd's 4% fill over the table read lighter than the card inside it (the export's
  // files, #161617), so the card sank. The page's colour (#101012) instead, a step under the table and the
  // card, so the card stands off it as tables stand off the page.
  if (mode === 'dark') components.Table = { ...components.Table, rowExpandedBg: token.colorBgLayout };
}

// Prism's own components (Figma's Components/Playlist group) aren't in the export yet. Like antd's,
// each derives its tokens from the global ones; these are the Figma values that don't alias a global
// token antd has. Exported values, once they're there, win.
function applyCustomComponents(token, components, mode) {
  components.Playlist = {
    // Figma's colorTextSegmentedItem: the Segmented label colour, which passes AA in both modes.
    itemIndexColor: components.Segmented.itemColor,
    // The thumbnail edge is the floating surfaces' translucent outline.
    thumbnailOutline: floating[mode].outline,
    // Its edge, as the sidebar's (Sidebar's --sidebar-edge): translucent, so the shell's dividing lines
    // are one weight either side of the panel, rather than a solid grey beside a soft one.
    panelBorderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.08)',
    ...components.Playlist,
  };
  components.Player = {
    // A timeline clip's edge, as the Segmented thumb's: the floating surfaces' 1px outline and their
    // faint contact shadow, so clips side by side read as two.
    clipEdgeColor: floating[mode].outline,
    clipContactShadow: `0 1px 2px ${floating[mode].contact}`,
    // Light: the bars on the sidebar's and the playlist's white rather than the layout grey (a dull slab
    // between two white columns), lined with the sidebar's soft edge rather than a solid grey; and on
    // white, the track and clips a step firmer so they read (track 4%, clips 6%, playing or picked 10%).
    // Dark's bars sit on the sidebar's own colour.
    ...(mode === 'dark' && { barBg: components.Menu.darkItemBg }),
    ...(mode === 'light' && {
      barBg: token.colorBgContainer,
      barBorderColor: 'rgba(0, 0, 0, 0.08)',
      trackBg: token.colorFillTertiary,
      clipBg: token.colorFillSecondary,
      clipActiveBg: 'rgba(0, 0, 0, 0.1)',
      clipSelectedBg: 'rgba(0, 0, 0, 0.1)',
    }),
    ...components.Player,
  };
}

// Dark's selected fill (a picked option, the Segmented thumb, a selected row or menu item): Prism's
// #303036 read too light, near a hover. A step darker, close to the sidebar's own selected #262626.
// Only the selection tokens: #303036 is also dark's border colour (colorBorder), which stays.
const DARK_SELECTED = '#29292e';
const selectedKeys = ['controlItemBgActive', 'optionSelectedBg', 'itemSelectedBg', 'itemActiveBg', 'rowSelectedBg', 'nodeSelectedBg', 'cellActiveWithRangeBg'];
function toneDownSelected(token, components) {
  for (const set of [token, ...Object.values(components)]) {
    for (const key of selectedKeys) if (typeof set[key] === 'string' && set[key].toLowerCase() === '#303036') set[key] = DARK_SELECTED;
  }
  // The Segmented track a step fainter too (8% white to 5%), so the darker thumb still stands off it.
  components.Segmented = { ...components.Segmented, trackBg: 'rgba(255, 255, 255, 0.05)', segmentedGroupBg: 'rgba(255, 255, 255, 0.05)' };
}

function buildTheme(file, algorithm, mode) {
  const token = normalize(file.token, file);
  const components = Object.fromEntries(Object.entries(file.components).map(([name, tokens]) => [name, normalize(tokens, file)]));
  if (mode === 'dark') toneDownSelected(token, components);
  applyFixes(token, components);
  // antd's dark algorithm treats colorSuccess as a seed and derives the dark green from it, so the
  // exported dark value (#20ab53) would be darkened again (to #1e944a). Seed it with the light value,
  // the brand green Figma's dark Green scale is generated from: antd then lands on it (#1faa52).
  // The other success tokens are exported as they are and pass through untouched.
  if (mode === 'dark') token.colorSuccess = lightTokens.token.colorSuccess;
  applyFloatingSurfaces(token, components, mode);
  applyAdjustments(token, components, mode);
  applyCustomComponents(token, components, mode);
  return { algorithm, token, components };
}

export const themes = {
  light: buildTheme(lightTokens, antdTheme.defaultAlgorithm, 'light'),
  dark: buildTheme(darkTokens, antdTheme.darkAlgorithm, 'dark'),
};

// Styles antd has no token for, passed to ConfigProvider's typography prop.
// -1% letter spacing is -0.01em, so it scales with each text size.
export const typography = { style: { letterSpacing: '-0.01em' } };

// antd's English text, but with no button labelled in capitals ("OK"): each says what it does
// instead, in sentence case. Passed to ConfigProvider's locale prop.
export const locale = {
  ...enUS,
  Table: { ...enUS.Table, filterConfirm: 'Apply' },
  Modal: { ...enUS.Modal, okText: 'Confirm', justOkText: 'Done' },
  Popconfirm: { ...enUS.Popconfirm, okText: 'Confirm' },
};

// Tooltip, Popover and Popconfirm outlines, also passed to ConfigProvider. A real 1px border on the
// body. Tooltips and popovers drop the arrow; Popconfirm keeps it, outlined by floating.css, since
// its arrow points at the action being confirmed.
function buildFloatingConfig(mode) {
  const { outline } = floating[mode];
  const container = { boxShadow: floatingShadow(mode) };
  // floating.css reads the outline colour from this variable.
  const root = { '--floating-outline': outline };
  // Danger dropdown items (e.g. Log out) are colorError text, and colorError behind dark text on
  // hover. Dark's #d32029 manages 3.5:1 and 3.6:1, short of AA's 4.5:1; its lighter red passes both
  // (6:1). A component-level colorError token doesn't reach it (antd's CSS-variable mode reads the
  // global variable), so floating.css redefines the variable on the menu, from --floating-danger.
  const dropdown =
    mode === 'dark'
      ? {
          classNames: { root: 'floating-danger' },
          styles: { root: { '--floating-danger': themes.dark.token?.colorErrorTextHover } },
        }
      : {};
  return {
    dropdown,
    tooltip: { arrow: false, styles: { container } },
    popover: { arrow: false, styles: { container } },
    popconfirm: { classNames: { root: 'floating-arrow' }, styles: { root, container } },
  };
}

export const floatingConfigs = {
  light: buildFloatingConfig('light'),
  dark: buildFloatingConfig('dark'),
};

export const antdDefaultThemes = {
  light: { algorithm: antdTheme.defaultAlgorithm },
  dark: { algorithm: antdTheme.darkAlgorithm },
};
