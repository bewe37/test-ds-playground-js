"use client";

import { useId, useState } from "react";
import { Flex, Segmented, theme } from "antd";

// A setting with a few short choices (a block's camera angle, an export's resolution): block, so it
// fills its field, named by the label above it.
export default function Setting() {
  const { token } = theme.useToken();
  const id = useId();
  const [angle, setAngle] = useState("wide");
  const [resolution, setResolution] = useState("1080p");

  const label = { color: token.colorTextSecondary, fontSize: token.fontSizeSM };

  return (
    <Flex vertical gap={16} style={{ width: 320 }}>
      <Flex vertical gap={4}>
        <span id={`${id}-angle`} style={label}>
          Angle
        </span>
        <Segmented
          block
          aria-labelledby={`${id}-angle`}
          value={angle}
          onChange={setAngle}
          options={[
            { value: "wide", label: "Wide" },
            { value: "tight", label: "Tight" },
            { value: "end-zone", label: "End zone" },
          ]}
        />
      </Flex>
      <Flex vertical gap={4}>
        <span id={`${id}-resolution`} style={label}>
          Resolution
        </span>
        <Segmented
          block
          aria-labelledby={`${id}-resolution`}
          value={resolution}
          onChange={setResolution}
          options={["720p", "1080p", "4K"]}
        />
      </Flex>
    </Flex>
  );
}
