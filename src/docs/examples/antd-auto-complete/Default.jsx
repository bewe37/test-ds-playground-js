"use client";

import { useState } from "react";
import { AutoComplete, Flex } from "antd";

const domains = ["example.com", "gmail.com", "outlook.com"];

// Type a name: it suggests the address at each domain. Any other address can be typed too.
export default function Default() {
  const [value, setValue] = useState("");
  const name = value.split("@")[0];
  const options = name
    ? domains.map((domain) => ({ value: `${name}@${domain}` }))
    : [];

  return (
    <Flex vertical gap={8} style={{ width: "100%", maxWidth: 320 }}>
      <label htmlFor="autocomplete-default">Email</label>
      <AutoComplete
        id="autocomplete-default"
        placeholder="name@example.com"
        options={options}
        value={value}
        onChange={setValue}
      />
    </Flex>
  );
}
