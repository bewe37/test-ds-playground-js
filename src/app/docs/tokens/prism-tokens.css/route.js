import { EXPORTS, tokensCss } from "../tokenExport";

// Prism's resolved tokens as CSS custom properties: built once, at build time.
export const dynamic = "force-static";

export function GET() {
  return new Response(tokensCss(), {
    headers: { "Content-Type": EXPORTS.css.type },
  });
}
