"use client";

import { Button, notification } from "antd";

// Something failed.
export default function ErrorNotification() {
  const [api, holder] = notification.useNotification();
  return (
    <>
      <Button
        onClick={() =>
          api.error({
            title: "Export failed",
            description: "Try again in a few minutes.",
          })
        }
      >
        Open
      </Button>
      {holder}
    </>
  );
}
