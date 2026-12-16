"use client";

import { Button, theme } from "antd";
import { useDialog } from "@/components/Dialog";

// Longer than the screen: it scrolls between the title and the buttons, which stay put.
const SECTIONS = [
  [
    "Your account",
    "You’re responsible for what happens under your account. Keep your password to yourself, and tell us straight away if you think someone else has used it.",
  ],
  [
    "What you can do",
    "Use the service for your own work and your team’s. Don’t try to get into parts of it you haven’t been given, or slow it down for anyone else.",
  ],
  [
    "What you upload",
    "It stays yours. You let us store it, process it and show it to the people you share it with, and nothing more.",
  ],
  [
    "Sharing",
    "When you share something, the people you share it with can see it until you stop. Copies they make keep the same rules.",
  ],
  [
    "Privacy",
    "We collect what we need to run the service and to keep it secure. The privacy notice says what that is, how long we keep it and who we share it with.",
  ],
  [
    "Changes to these terms",
    "We’ll tell you at least 30 days before a change that affects you. Using the service after that means you accept the change.",
  ],
  [
    "Ending",
    "You can close your account at any time. We can suspend it if these terms are broken, and we’ll tell you why unless the law says we can’t.",
  ],
];

export default function LongContent() {
  const { token } = theme.useToken();
  const [dialog, modalHolder] = useDialog();

  const open = () =>
    dialog({
      title: "Terms of use",
      content: SECTIONS.map(([heading, text]) => (
        <section key={heading} style={{ marginBottom: 12 }}>
          <h3
            style={{
              margin: "0 0 2px",
              color: token.colorText,
              fontSize: "inherit",
              fontWeight: token.fontWeightStrong,
            }}
          >
            {heading}
          </h3>
          <p style={{ margin: 0 }}>{text}</p>
        </section>
      )),
      okText: "Accept",
    });

  return (
    <>
      <Button onClick={open}>Open</Button>
      {modalHolder}
    </>
  );
}
