"use client";

import { useState } from "react";
import { Button, message } from "antd";

// open() with content of its own: Undo for five seconds, keyed so Undo can put the message away.
export default function WithUndo() {
  const [toast, holder] = message.useMessage();
  const [deleted, setDeleted] = useState(false);

  const remove = () => {
    setDeleted(true);
    toast.open({
      key: "deleted",
      duration: 5,
      content: (
        <span>
          File deleted
          <Button
            type="link"
            size="small"
            onClick={() => {
              setDeleted(false);
              toast.destroy("deleted");
            }}
          >
            Undo
          </Button>
        </span>
      ),
    });
  };

  return (
    <>
      <Button onClick={remove} disabled={deleted}>
        {deleted ? "Deleted" : "Delete"}
      </Button>
      {holder}
    </>
  );
}
