"use client";

import { Button, Flex, notification } from "antd";

// Through the hook, as the app calls Message: its holder renders inside the theme, so the notification
// is Prism's (white and outlined in light, the floating surfaces' shadow in both). The static
// notification.success() renders outside it, with antd's own look.
export default function ExportDone() {
  const [api, holder] = notification.useNotification();

  return (
    <Flex gap={8} wrap>
      <Button
        onClick={() =>
          api.success({
            title: "Defence review exported",
            description: "12 clips, 4:32. It’s in Files.",
          })
        }
      >
        Export playlist
      </Button>
      <Button
        onClick={() =>
          api.error({
            title: "Kick chase couldn’t be exported",
            description: "Try again from Files.",
          })
        }
      >
        Export failed
      </Button>
      {holder}
    </Flex>
  );
}
