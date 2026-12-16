"use client";

import { Flex, Slider } from "antd";

// `orientation="vertical"`: the track runs up the page, in a box with a height.
export default function Vertical() {
  return (
    <Flex style={{ height: 160 }}>
      <Slider
        orientation="vertical"
        defaultValue={30}
        ariaLabelForHandle="Volume"
      />
    </Flex>
  );
}
