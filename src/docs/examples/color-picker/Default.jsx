"use client";

import { useState } from "react";
import { ColorPicker, presetColors } from "@/components/ColorPicker";

const blue = presetColors.find((c) => c.label === "Blue").value;

// The trigger shows the chosen colour. Open it and the grid opens above; arrow round it, Enter or Space
// picks and closes, Esc closes without picking. Focus is back on the trigger either way.
export default function Default() {
  const [color, setColor] = useState(blue);
  return <ColorPicker value={color} onChange={setColor} />;
}
