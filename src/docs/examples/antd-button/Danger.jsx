"use client";

import { Button } from "antd";

// The action destroys something. The app pairs danger with the primary type.
export default function Danger() {
  return (
    <Button type="primary" danger>
      Delete
    </Button>
  );
}
