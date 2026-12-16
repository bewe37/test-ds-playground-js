"use client";

import { useEffect, useState } from "react";
import { Tag } from "@/components/Tag";

// The words change as the thing does. Its figures are tabular, so the count going up keeps the pill
// one width; at 100% it turns to Ready, then starts over.
export default function Updating() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setTimeout(
      () => setProgress((p) => (p > 100 ? 0 : p + 5)),
      progress > 100 ? 2000 : 300,
    );
    return () => clearTimeout(timer);
  }, [progress]);

  return progress > 100 ? (
    <Tag tone="success">Ready</Tag>
  ) : (
    <Tag tone="info">{`Exporting · ${progress}%`}</Tag>
  );
}
