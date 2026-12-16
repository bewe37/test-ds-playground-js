"use client";

import { useState } from "react";
import { AutoComplete, Flex } from "antd";

const domains = ["example.com", "gmail.com", "outlook.com"];

// status="error": a red border, for a value that won't do. Say why in words beside it.
export default function Invalid() {
  const [value, setValue] = useState("john@");
  const name = value.split("@")[0];
  const options = name
    ? domains.map((domain) => ({ value: `${name}@${domain}` }))
    : [];

  return (
    <Flex vertical gap={8} style={{ width: "100%", maxWidth: 320 }}>
      <label htmlFor="autocomplete-invalid">Email</label>
      <AutoComplete
        id="autocomplete-invalid"
        placeholder="name@example.com"
        options={options}
        value={value}
        onChange={setValue}
        status="error"
      />
    </Flex>
  );
}
