"use client";

import { Transfer } from "antd";

const fields = ["Name", "Email", "Phone", "Company", "Role"].map((f) => ({
  key: f,
  title: f,
}));

// `disabled`: the lists show, greyed, but nothing can be ticked or moved.
export default function Disabled() {
  return (
    <Transfer
      disabled
      dataSource={fields}
      targetKeys={["Name"]}
      render={(field) => field.title}
      styles={{ section: { width: 140 } }}
    />
  );
}
