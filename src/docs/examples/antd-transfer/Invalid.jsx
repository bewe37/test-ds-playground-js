"use client";

import { useState } from "react";
import { Transfer } from "antd";

const fields = ["Name", "Email", "Phone", "Company", "Role"].map((f) => ({
  key: f,
  title: f,
}));

// `status="error"`: still usable; the lists' borders turn red.
export default function Invalid() {
  const [shown, setShown] = useState(["Name"]);

  return (
    <Transfer
      status="error"
      dataSource={fields}
      targetKeys={shown}
      onChange={setShown}
      render={(field) => field.title}
      styles={{ section: { width: 140 } }}
    />
  );
}
