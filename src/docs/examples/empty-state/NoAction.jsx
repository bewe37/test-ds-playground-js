"use client";

import { theme } from "antd";
import { EmptyState } from "@/components/EmptyState";
import { usePlaylistTokens } from "@/components/playlistTokens";

// A playlist with no clips: its card tray, grooves bare. Clips are added under the video, not here, so
// there's no button; the description says where. The plates take the panel's colour (plate).
export default function NoAction() {
  const { token } = theme.useToken();
  const pl = usePlaylistTokens();

  return (
    <div
      style={{
        width: 360,
        marginInline: "auto",
        background: pl.panelBg,
        border: `1px solid ${pl.panelBorderColor}`,
        borderRadius: token.borderRadiusLG,
      }}
    >
      <EmptyState
        figure="slots"
        plate={pl.panelBg}
        title="No clips yet"
        description="Clip moments from the match: press Clip under the video, then mark where each one starts and ends."
      />
    </div>
  );
}
