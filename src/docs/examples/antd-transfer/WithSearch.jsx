"use client";

import { useState } from "react";
import { Transfer } from "antd";

const fields = ["Name", "Email", "Phone", "Company", "Role"].map((f) => ({
  key: f,
  title: f,
}));

// `showSearch`: a box above each list filters it.
export default function WithSearch() {
  const [shown, setShown] = useState(["Name"]);

  return (
    <Transfer
      showSearch
      locale={{ searchPlaceholder: "Search" }}
      dataSource={fields}
      targetKeys={shown}
      onChange={setShown}
      render={(field) => field.title}
      styles={{ section: { width: 140 } }}
    />
  );
}
