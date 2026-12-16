"use client";

import { Button, notification } from "antd";

// Press Open: a card top right, gone after 4.5 seconds. Through the hook, its holder rendered once, so it takes Prism's theme.
export default function Default() {
  const [api, holder] = notification.useNotification();
  return (
    <>
      <Button
        onClick={() =>
          api.open({
            title: "Title",
            description: "Description",
          })
        }
      >
        Open
      </Button>
      {holder}
    </>
  );
}
