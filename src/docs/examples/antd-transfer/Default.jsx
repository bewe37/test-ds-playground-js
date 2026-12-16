"use client";

import { useState } from "react";
import { Transfer } from "antd";

const fields = ["Name", "Email", "Phone", "Company", "Role"].map((f) => ({
  key: f,
  title: f,
}));

export default function Default() {
  const [shown, setShown] = useState(["Name"]);

  return (
    <Transfer
      dataSource={fields}
      targetKeys={shown}
      onChange={setShown}
      render={(field) => field.title}
      styles={{ section: { width: 140 } }}
    />
  );
}
