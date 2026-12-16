"use client";

import { useState } from "react";
import { Transfer } from "antd";

const fields = ["Name", "Email", "Phone", "Company", "Role"].map((f) => ({
  key: f,
  title: f,
}));

// `oneWay`: items only move right; each one on the right has its own remove button.
export default function OneWay() {
  const [shown, setShown] = useState(["Name"]);

  return (
    <Transfer
      oneWay
      dataSource={fields}
      targetKeys={shown}
      onChange={setShown}
      render={(field) => field.title}
      styles={{ section: { width: 140 } }}
    />
  );
}
