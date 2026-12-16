"use client";

import { Button, notification } from "antd";

// Something finished away from what the person is doing.
export default function Success() {
  const [api, holder] = notification.useNotification();
  return (
    <>
      <Button
        onClick={() =>
          api.success({
            title: "Export finished",
            description: "It’s ready to download.",
          })
        }
      >
        Open
      </Button>
      {holder}
    </>
  );
}
