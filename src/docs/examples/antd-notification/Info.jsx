"use client";

import { Button, notification } from "antd";

// Something is under way.
export default function Info() {
  const [api, holder] = notification.useNotification();
  return (
    <>
      <Button
        onClick={() =>
          api.info({
            title: "Export started",
            description: "We’ll tell you when it’s ready.",
          })
        }
      >
        Open
      </Button>
      {holder}
    </>
  );
}
