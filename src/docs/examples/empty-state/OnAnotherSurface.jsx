"use client";

import { PlusOutlined } from "@ant-design/icons";
import { Button, theme } from "antd";
import { EmptyState } from "@/components/EmptyState";

// Straight on the page's ground, not a colorBgContainer surface: `plate` is that ground's colour, so
// the figure's solids are filled with it rather than showing as patches.
export default function OnAnotherSurface() {
  const { token } = theme.useToken();

  return (
    <EmptyState
      figure="drawer"
      plate={token.colorBgLayout}
      title="No files yet"
      description="Files are what you upload and share, like a video or a PDF."
      action={<Button icon={<PlusOutlined />}>Add file</Button>}
    />
  );
}
