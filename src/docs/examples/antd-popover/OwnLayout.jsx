"use client";

import { useRef, useState } from "react";
import { Button, Flex, Popover, Switch } from "antd";

const options = ["Notifications", "Sounds", "Previews"];

// padding: 0 on the container, so the content sets its own. Opened by a click, since it holds
// controls; focus moves to the first switch on open, as Tab from the button wouldn't reach it.
export default function OwnLayout() {
  const [open, setOpen] = useState(false);
  const first = useRef(null);
  return (
    <Popover
      trigger="click"
      open={open}
      onOpenChange={setOpen}
      afterOpenChange={(visible) => visible && first.current?.focus()}
      styles={{ container: { padding: 0 } }}
      content={
        <Flex vertical style={{ width: 220, padding: 8 }}>
          {options.map((label, i) => (
            <Flex
              key={label}
              component="label"
              justify="space-between"
              align="center"
              style={{ padding: 8 }}
            >
              {label}
              <Switch
                ref={i === 0 ? first : undefined}
                size="small"
                defaultChecked
              />
            </Flex>
          ))}
        </Flex>
      }
    >
      <Button aria-haspopup="dialog" aria-expanded={open}>
        Settings
      </Button>
    </Popover>
  );
}
