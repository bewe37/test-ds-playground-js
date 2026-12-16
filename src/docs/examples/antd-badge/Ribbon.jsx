"use client";

import { Badge, Card } from "antd";

// A word across a card's corner. With no `color` it's the primary colour; in dark mode a dark grey,
// so its light word reads (see Prism adjustments).
export default function Ribbon() {
  return (
    <div style={{ width: "100%", maxWidth: 300 }}>
      <Badge.Ribbon text="New">
        <Card size="small">Title</Card>
      </Badge.Ribbon>
    </div>
  );
}
