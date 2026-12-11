"use client";

import { useContext } from "react";
import { ConfigProvider, theme as antdTheme } from "antd";
import { useSectionCardTokens } from "../../../components/SectionCard/sectionCardTokens";
import { usePlayerTokens } from "../../../components/playerTokens";
import { usePlaylistTokens } from "../../../components/playlistTokens";
import { themes } from "../../../theme";
import { Text } from "./Text";

// A group of tokens with their values in both modes, read live from the themes the app runs on: a
// theme token from antd's token, an antd component token from the theme's components, a Prism one from
// its own hook (its derivation, with the theme's overrides on top). So the values here are never stale.

/** Every value an item can have in the theme around it. */
function useValues(items) {
  const { token } = antdTheme.useToken();
  // Prism's component tokens: each hook is cheap, and calling all of them keeps the hooks' order fixed.
  const prism = {
    SectionCard: useSectionCardTokens().tokens,
    Player: usePlayerTokens().tokens,
    Playlist: usePlaylistTokens(),
  };
  // antd's own component tokens (Menu, Table, Segmented…), as the theme sets them.
  const { theme } = useContext(ConfigProvider.ConfigContext);
  return items.map((item) => {
    if (item.kind === "component")
      return (
        prism[item.component]?.[item.name] ??
        theme?.components?.[item.component]?.[item.name]
      );
    return token[item.name];
  });
}

function Resolve({ items, children }) {
  return children(useValues(items));
}

/** @param {{ items: object[], label: string }} props label names the table for screen readers (its group). */
// Each mode on its own (inherit: false): nested, antd would carry the outer theme's component overrides
// into the inner one, and a token light sets but dark leaves to its derivation would show light's value.
const LIGHT = { ...themes.light, inherit: false };
const DARK = { ...themes.dark, inherit: false };

export function TokenTable({ items, label }) {
  return (
    <ConfigProvider theme={LIGHT}>
      <Resolve items={items}>
        {(light) => (
          <ConfigProvider theme={DARK}>
            <Resolve items={items}>
              {(dark) => (
                <Table items={items} label={label} light={light} dark={dark} />
              )}
            </Resolve>
          </ConfigProvider>
        )}
      </Resolve>
    </ConfigProvider>
  );
}

function Table({ items, label, light, dark }) {
  return (
    <div
      className="docs-table-wrap"
      tabIndex={0}
      role="region"
      aria-label={label}
    >
      <table className="docs-table docs-token-table">
        <thead>
          <tr>
            <th scope="col">Token</th>
            <th scope="col">Value</th>
            <th scope="col">Controls</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, i) => (
            <tr key={`${item.component ?? ""}.${item.name}`}>
              <th scope="row">
                <code className="docs-code-inline">{item.name}</code>
                {item.component && (
                  <span className="docs-token-owner">{item.component}</span>
                )}
              </th>
              <td className="docs-token-values">
                <span className="docs-token-mode">
                  <span className="docs-token-mode-label">Light</span>
                  <Value
                    name={item.name}
                    value={light[i]}
                    surface={themes.light.token.colorBgContainer}
                  />
                </span>
                <span className="docs-token-mode">
                  <span className="docs-token-mode-label">Dark</span>
                  <Value
                    name={item.name}
                    value={dark[i]}
                    surface={themes.dark.token.colorBgContainer}
                  />
                </span>
              </td>
              <td className="docs-token-controls">
                <Text>{item.controls}</Text>
                {item.from && (
                  <span className="docs-token-from">
                    {" "}
                    From <Text>{item.from}</Text>.
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const isColour = (v) =>
  typeof v === "string" && /^(#|rgb|hsl|oklch|color-mix)/i.test(v.trim());
const UNITLESS = /lineHeight|fontWeight|opacity|zIndex|motionUnit/i;

function Value({ name, value, surface }) {
  if (value === undefined || value === null || value === "")
    return <span className="docs-token-none">—</span>;
  if (isColour(value)) {
    return (
      <span className="docs-token-value">
        {/* A translucent colour shown over the container colour, as it's used. */}
        <span
          className="docs-swatch"
          style={{
            background: `linear-gradient(${value}, ${value}), ${surface}`,
          }}
          aria-hidden="true"
        />
        <code className="docs-code-inline">{value}</code>
      </span>
    );
  }
  const shown =
    typeof value === "number" && !UNITLESS.test(name)
      ? `${value}px`
      : String(value);
  return <code className="docs-code-inline">{shown}</code>;
}
