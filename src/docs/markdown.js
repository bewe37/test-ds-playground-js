// An entry as Markdown, for "Copy page": the same nine sections, to paste into a ticket, a PR or an
// agent's prompt. Built on the server from the entry's data, so it says exactly what the page says.

import { findComponent } from "./registry";

/** A slug as the page names it ("antd Tooltip" for antd's); anything else as written. */
const refName = (to) => {
  const c = findComponent(to);
  if (!c) return to;
  return c.group === "Ant Design" ? `antd ${c.name}` : c.name;
};

const list = (items) => items.map((item) => `- ${item}`).join("\n");
const na = (section) =>
  section && !Array.isArray(section) && section.notApplicable
    ? `Not applicable: ${section.notApplicable}`
    : null;

/**
 * @param {object} entry The entry (src/docs/entries/<slug>.js).
 * @param {{ file: string, code: string }[]} examples The examples with their source.
 */
export function entryToMarkdown(entry, examples) {
  const out = [
    `# ${entry.name}`,
    "",
    entry.description,
    "",
    `\`${entry.import}\``,
    "",
  ];

  out.push("## Examples", "");
  for (const ex of examples)
    out.push(
      `### ${ex.title}`,
      "",
      ex.caption ?? "",
      "",
      "```jsx",
      ex.code.trim(),
      "```",
      "",
    );

  out.push("## Variants", "");
  out.push(
    na(entry.variants) ??
      entry.variants
        .map((axis) =>
          [
            `### ${axis.axis}`,
            list(axis.values.map((v) => `\`${v.value}\`: ${v.job}`)),
          ].join("\n"),
        )
        .join("\n\n"),
    "",
  );

  out.push(
    "## States",
    "",
    na(entry.states) ??
      list(entry.states.map((s) => `**${s.name}**: ${s.does}`)),
    "",
  );

  out.push("## Props", "");
  out.push(
    na(entry.props) ??
      [
        "| Prop | Type | Default | Description |",
        "| --- | --- | --- | --- |",
        ...entry.props.map(
          (p) =>
            `| \`${p.name}\`${p.required ? " (required)" : ""} | \`${p.type}\` | ${p.default ?? "—"} | ${p.description} |`,
        ),
      ].join("\n"),
    "",
  );

  if (entry.adjustments?.length) {
    out.push("## Prism adjustments", "");
    for (const a of entry.adjustments)
      out.push(`- **${a.what}**: ${a.change} ${a.why} (\`${a.source}\`)`);
    out.push("");
  }

  const u = entry.usage ?? {};
  const showUsage = !(entry.hide ?? []).includes("usage");
  if (showUsage) out.push("## Usage", "");
  if (showUsage) {
    out.push("### When to use", "", list(u.whenToUse ?? []), "");
    out.push(
      "### When not to use",
      "",
      list(
        (u.whenNotToUse ?? []).map(
          (w) =>
            `${w.text}${w.instead ? ` Use ${refName(w.instead)} instead.` : ""}`,
        ),
      ),
      "",
    );
    if (u.rules?.length) {
      out.push("### Rules", "");
      for (const r of u.rules) {
        out.push(`- \`${r.id}\`: ${r.rule} Evidence: ${r.evidence}`);
        if (r.dont) out.push(`  - Don't: \`${r.dont}\``);
        if (r.do) out.push(`  - Do: \`${r.do}\``);
      }
      out.push("");
    }
    if (u.content?.length) out.push("### Content", "", list(u.content), "");
    if (u.limits?.length) out.push("### Limits", "", list(u.limits), "");
  }

  out.push(
    "## Accessibility",
    "",
    na(entry.accessibility) ?? list(entry.accessibility),
    "",
  );

  out.push("## Tokens", "");
  out.push(
    na(entry.tokens) ??
      entry.tokens
        .map((g) =>
          [
            `### ${g.group}`,
            list(
              g.items.map(
                (t) =>
                  `\`${t.name}\`${t.component ? ` (${t.component})` : ""}: ${t.controls}${t.from ? ` From ${t.from}.` : ""}`,
              ),
            ),
          ].join("\n"),
        )
        .join("\n\n"),
    "",
  );

  out.push(
    "## Related",
    "",
    na(entry.related) ??
      list(entry.related.map((r) => `${r.name ?? refName(r.slug)}: ${r.when}`)),
    "",
  );
  return out.join("\n");
}
