
import { ImageResponse } from "next/og";

export const runtime = "edge";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background:
            "linear-gradient(135deg, #080b14 0%, #211044 55%, #080b14 100%)",
          border: "6px solid #8b5cf6",
          borderRadius: "38px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 112,
            fontWeight: 900,
            color: "#ffffff",
          }}
        >
          N
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
