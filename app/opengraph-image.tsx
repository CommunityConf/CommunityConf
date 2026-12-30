import { ImageResponse } from "next/og";
export const alt = "CommunityConf 2027";
export const size = { width: 1200, height: 630 };
export default function OG() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: 80,
        width: "100%",
        height: "100%",
        background: "#bca3ff",
        color: "#101221",
        fontSize: 46,
      }}
    >
      CommunityConf 2027
      <div
        style={{
          display: "flex",
          fontSize: 100,
          letterSpacing: -6,
          marginTop: 40,
        }}
      >
        Connecting the people who connect the world.
      </div>
      <div style={{ display: "flex", marginTop: 60 }}>
        Virtual · Free · Community, DevRel &amp; GTM
      </div>
    </div>,
    size,
  );
}
