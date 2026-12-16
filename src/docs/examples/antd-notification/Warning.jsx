"use client";

import { Button, notification } from "antd";

// Something may go wrong unless the person acts.
export default function Warning() {
  const [api, holder] = notification.useNotification();
  return (
    <>
      <Button
        onClick={() =>
          api.warning({
            title: "Storage almost full",
            description: "You’ve used 90% of your space.",
          })
        }
      >
        Open
      </Button>
      {holder}
    </>
  );
}
