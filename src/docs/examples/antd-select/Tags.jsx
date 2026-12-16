"use client";

import { Select } from "antd";

// `mode="tags"`: values typed and kept as chips. With no list to pick from, as the app's option
// editors do: `open={false}` and no arrow.
export default function Tags() {
  return (
    <Select
      mode="tags"
      open={false}
      suffixIcon={null}
      aria-label="Tags"
      placeholder="Type a tag and press Enter"
      defaultValue={["Design", "Research"]}
      style={{ width: "100%", maxWidth: 320 }}
    />
  );
}
