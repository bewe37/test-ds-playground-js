"use client";

import { useState } from "react";
import { Flex, Select } from "antd";

const datasets = [
  { value: "super-rugby", label: "Super Rugby 2026" },
  { value: "six-nations", label: "Six Nations 2026" },
  { value: "nrl", label: "NRL Premiership" },
  { value: "academy", label: "Academy fixtures" },
];

const bitrates = [
  { value: "auto", label: "Auto · 12 Mbps" },
  { value: "8", label: "8 Mbps" },
  { value: "16", label: "16 Mbps" },
  { value: "24", label: "24 Mbps" },
];

const sortOptions = [
  { value: "custom", label: "Custom order" },
  { value: "time", label: "Match time" },
  { value: "title", label: "Title" },
];

// Open one: the list sits on white in light mode, its options at the body size, the picked one at
// the same weight as the rest (the tick and the fill mark it), with 4px between options.
export default function Single() {
  const [dataset, setDataset] = useState();
  const [bitrate, setBitrate] = useState("auto");
  const [sort, setSort] = useState("time");

  return (
    <Flex vertical gap={16} style={{ width: 320 }}>
      <Flex vertical gap={8}>
        <label htmlFor="match-dataset">Dataset</label>
        <Select
          id="match-dataset"
          showSearch={{ optionFilterProp: "label" }}
          placeholder="Choose the dataset it’s coded in"
          options={datasets}
          value={dataset}
          onChange={setDataset}
        />
      </Flex>
      <Flex vertical gap={8}>
        <label htmlFor="export-bitrate">Bitrate</label>
        <Select
          id="export-bitrate"
          options={bitrates}
          value={bitrate}
          onChange={setBitrate}
        />
      </Flex>
      <Select
        aria-label="Sort clips"
        prefix="Sort:"
        options={sortOptions}
        value={sort}
        onChange={setSort}
      />
    </Flex>
  );
}
