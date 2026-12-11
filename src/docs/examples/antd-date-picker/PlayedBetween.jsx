"use client";

import { useState } from "react";
import { DatePicker, theme } from "antd";
import dayjs from "dayjs";

// The Matches table's Date filter (src/data/matches.jsx): a range field with its calendar under it,
// in the filter dropdown's one surface. The class lays the calendar out in the flow (table.css); the
// surface here stands in for the dropdown the table opens.
export default function PlayedBetween() {
  const { token } = theme.useToken();
  const [range, setRange] = useState([
    dayjs("2025-03-03"),
    dayjs("2025-03-14"),
  ]);
  return (
    <div
      className="table-date-range-filter"
      style={{
        width: 590,
        background: token.colorBgElevated,
        borderRadius: token.borderRadiusLG,
        boxShadow: token.boxShadowSecondary,
      }}
    >
      <DatePicker.RangePicker
        aria-label="Played between"
        placeholder={["Start date", "End date"]}
        format="MMM D, YYYY"
        value={range}
        onChange={setRange}
        open
        getPopupContainer={(field) => field.parentElement}
      />
    </div>
  );
}
