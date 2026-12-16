"use client";

import { ExclamationCircleFilled } from "@ant-design/icons";
import { Button, theme } from "antd";
import { useDialog } from "@/components/Dialog";

export default function WithAnIcon() {
  const { token } = theme.useToken();
  const [dialog, modalHolder] = useDialog();

  // `icon` goes before the title's words, in its line. Colour it for what it means.
  const open = () =>
    dialog({
      icon: <ExclamationCircleFilled style={{ color: token.colorWarning }} />,
      title: "Leave without saving?",
      content: "Your changes will be lost.",
      okText: "Leave",
    });

  return (
    <>
      <Button onClick={open}>Open</Button>
      {modalHolder}
    </>
  );
}
