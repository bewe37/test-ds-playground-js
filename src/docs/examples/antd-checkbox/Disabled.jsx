"use client";

import { Checkbox } from "antd";

// Can't be ticked or focused; greyed.
export default function Disabled() {
  return <Checkbox disabled>Remember me</Checkbox>;
}
