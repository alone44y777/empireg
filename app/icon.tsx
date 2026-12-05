
import { ImageResponse } from "next/og";

export const runtime = "edge";

export const size = {
  width: 512,
  height: 512,
};

export const contentType = "image/png";

export default function Icon() {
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
          border: "12px solid #8b5cf6",
          borderRadius: "110px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 280,
            fontWeight: 900,
            color: "#ffffff",
            textShadow: "0 0 35px #a78bfa",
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
