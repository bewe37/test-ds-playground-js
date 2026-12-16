"use client";

import { useState } from "react";
import { ColorPicker, presetColors } from "@/components/ColorPicker";

const blue = presetColors.find((c) => c.label === "Blue").value;

// `placement="bottom"`: the grid opens below the trigger instead of above.
export default function Bottom() {
  const [color, setColor] = useState(blue);
  return <ColorPicker value={color} onChange={setColor} placement="bottom" />;
}
