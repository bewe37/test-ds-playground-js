"use client";

import {
  EditOutlined,
  ExportOutlined,
  ShareAltOutlined,
} from "@ant-design/icons";
import { Button, Flex, Tooltip } from "antd";

// antd's Tooltip as Prism themes it: the elevated surface with body text, the floating surfaces' outline
// and shadow, and no arrow. Hover a button to see it. The app itself uses Prism's Tooltip
// (@/components/Tooltip), which looks the same and is used the same way.
export default function Toolbar() {
  return (
    <Flex gap={4} align="center">
      <Tooltip title="Rename">
        <Button type="text" icon={<EditOutlined />} aria-label="Rename" />
      </Tooltip>
      <Tooltip title="Export playlist">
        <Button
          type="text"
          icon={<ExportOutlined />}
          aria-label="Export playlist"
        />
      </Tooltip>
      <Tooltip title="Share playlist">
        <Button
          type="text"
          icon={<ShareAltOutlined />}
          aria-label="Share playlist"
        />
      </Tooltip>
    </Flex>
  );
}
