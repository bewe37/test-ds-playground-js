"use client";

import { LoadingOutlined } from "@ant-design/icons";
import { Tag } from "@/components/Tag";

// An icon before the words, in their colour. The words still say the state.
export default function WithIcon() {
  return (
    <Tag tone="info" icon={<LoadingOutlined />}>
      Exporting
    </Tag>
  );
}
