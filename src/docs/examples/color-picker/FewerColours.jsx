"use client";

import { useState } from "react";
import { ColorPicker, presetColors } from "@/components/ColorPicker";

const blue = presetColors.find((c) => c.label === "Blue").value;

// Your own `colors`, `columns` to a row: ten of the strong colours, five to a row. Down moves five on.
const strong = presetColors.slice(0, 10);

export default function FewerColours() {
  const [color, setColor] = useState(blue);
  return (
    <ColorPicker
      value={color}
      onChange={setColor}
      colors={strong}
      columns={5}
    />
  );
}
