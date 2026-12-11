"use client";

import { useState } from "react";
import { DeleteOutlined } from "@ant-design/icons";
import { Button, Flex, message, Typography } from "antd";

const initial = [
  { id: "e1", code: "Lineout", time: "12:04" },
  { id: "e2", code: "Scrum", time: "14:31" },
  { id: "e3", code: "Turnover", time: "15:02" },
];

// As the coding page deletes an event: a toast with Undo for five seconds, keyed so Undo can put it away.
export default function Undo() {
  const [toast, holder] = message.useMessage();
  const [events, setEvents] = useState(initial);

  const remove = (event) => {
    const at = events.indexOf(event);
    setEvents((list) => list.filter((e) => e.id !== event.id));
    const key = `deleted-${event.id}`;
    toast.open({
      key,
      duration: 5,
      content: (
        <span>
          {event.code} at {event.time} deleted
          <Button
            type="link"
            size="small"
            onClick={() => {
              setEvents((list) => [
                ...list.slice(0, at),
                event,
                ...list.slice(at),
              ]);
              toast.destroy(key);
            }}
          >
            Undo
          </Button>
        </span>
      ),
    });
  };

  return (
    <Flex vertical gap={4} style={{ width: 280 }}>
      {events.length === 0 && (
        <Typography.Text type="secondary">No events</Typography.Text>
      )}
      {events.map((event) => (
        <Flex key={event.id} justify="space-between" align="center">
          <Typography.Text>
            {event.code} at {event.time}
          </Typography.Text>
          <Button
            size="small"
            type="text"
            icon={<DeleteOutlined />}
            aria-label={`Delete ${event.code} at ${event.time}`}
            onClick={() => remove(event)}
          />
        </Flex>
      ))}
      {holder}
    </Flex>
  );
}
