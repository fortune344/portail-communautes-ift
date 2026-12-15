import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Portail des communautés – Institut français du Togo";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#F6F4EF",
          padding: 64,
        }}
      >
        <div style={{ display: "flex", fontSize: 28, color: "#123A8C" }}>Institut français du Togo</div>
        <div style={{ display: "flex", fontSize: 68, color: "#0E1A3A", lineHeight: 1.05, maxWidth: 900 }}>
          Les communautés tech de Lomé, au même endroit.
        </div>
        <div style={{ display: "flex", fontSize: 28, color: "#5C6578" }}>Prototype — données fictives</div>
      </div>
    ),
    size,
  );
}
