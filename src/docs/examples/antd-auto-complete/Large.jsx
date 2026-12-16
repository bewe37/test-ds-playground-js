"use client";

import { useState } from "react";
import { AutoComplete, Flex } from "antd";

const domains = ["example.com", "gmail.com", "outlook.com"];

// 40px tall.
export default function Large() {
  const [value, setValue] = useState("");
  const name = value.split("@")[0];
  const options = name
    ? domains.map((domain) => ({ value: `${name}@${domain}` }))
    : [];

  return (
    <Flex vertical gap={8} style={{ width: "100%", maxWidth: 320 }}>
      <label htmlFor="autocomplete-large">Email</label>
      <AutoComplete
        id="autocomplete-large"
        placeholder="name@example.com"
        options={options}
        value={value}
        onChange={setValue}
        size="large"
      />
    </Flex>
  );
}
