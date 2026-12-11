"use client";

import { useId, useState } from "react";
import { PlusOutlined } from "@ant-design/icons";
import { Button, Form, Input, Modal } from "antd";

// As the app's create dialogs are: centred, the page blurred behind, an action that says what it does,
// off until there's a name. Prism sets the title at the normal weight (500), drops the header's own
// grey, and outlines the dialog as every floating surface is.
export default function CreatePlaylist() {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");

  return (
    <>
      <Button
        type="primary"
        icon={<PlusOutlined />}
        onClick={() => setOpen(true)}
      >
        Create playlist
      </Button>
      <Modal
        open={open}
        title="Create a playlist"
        okText="Create playlist"
        okButtonProps={{ disabled: !name.trim() }}
        onOk={() => setOpen(false)}
        onCancel={() => setOpen(false)}
        afterOpenChange={(visible) => !visible && setName("")}
        centered
        width={520}
        mask={{ blur: true }}
        destroyOnHidden
      >
        <Form layout="vertical" requiredMark={false}>
          <Form.Item label="Name" htmlFor={id} style={{ marginBottom: 0 }}>
            <Input
              id={id}
              autoFocus
              placeholder="Defence review"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
