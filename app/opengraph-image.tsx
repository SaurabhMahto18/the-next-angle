import { ImageResponse } from "next/og";

export const runtime = "edge";

export const alt = "the next angle.";
export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "#F7F5F0",
          color: "#0A0A0A",
          fontFamily: "Arial",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 76,
            fontWeight: 400,
            letterSpacing: "-4px",
          }}
        >
          the next
        </div>

        <div
          style={{
            display: "flex",
            fontSize: 112,
            fontWeight: 800,
            letterSpacing: "-6px",
            color: "#0A0A0A",
          }}
        >
          angle
          <span style={{ color: "#F22B2B" }}>.</span>
        </div>

        <div
          style={{
            display: "flex",
            marginTop: 35,
            fontSize: 25,
            letterSpacing: "7px",
            color: "#666666",
          }}
        >
          SEE THE STORY DIFFERENTLY
        </div>

        <div
          style={{
            display: "flex",
            position: "absolute",
            right: 80,
            bottom: 65,
            fontSize: 22,
            color: "#F22B2B",
          }}
        >
          thenextangle.vercel.app
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}