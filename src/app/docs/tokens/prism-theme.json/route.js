import { EXPORTS, themeJson } from "../tokenExport";

// Prism's antd theme, light and dark, as JSON: built once, at build time.
export const dynamic = "force-static";

export function GET() {
  return new Response(themeJson(), {
    headers: { "Content-Type": EXPORTS.json.type },
  });
}
