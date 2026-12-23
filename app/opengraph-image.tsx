import { ImageResponse } from "next/og";
import { kitchenConfig } from "@/config/kitchen";

export const runtime = "edge";
export const alt = `${kitchenConfig.brand.name} — ${kitchenConfig.brand.tagline}`;
export const size = { width: 1200, height: 630 };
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
          alignItems: "center",
          background: "#FAF6F0",
          color: "#1C1917",
          padding: "64px",
          border: "16px solid #881337",
        }}
      >
        <div
          style={{
            fontSize: 28,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            color: "#D97706",
            fontWeight: 700,
          }}
        >
          Home Cloud Kitchen • Bengaluru
        </div>
        <div
          style={{
            fontSize: 76,
            fontWeight: 700,
            marginTop: 20,
            color: "#1C1917",
            textAlign: "center",
          }}
        >
          {kitchenConfig.brand.name}
        </div>
        <div
          style={{
            fontSize: 32,
            marginTop: 18,
            color: "#881337",
            textAlign: "center",
          }}
        >
          {kitchenConfig.brand.tagline}
        </div>
        <div
          style={{
            marginTop: 40,
            display: "flex",
            gap: 24,
            fontSize: 24,
            color: "#166534",
            fontWeight: 600,
          }}
        >
          <span>₹0 Direct Delivery</span>
          <span>•</span>
          <span>Cash on Delivery</span>
          <span>•</span>
          <span>{kitchenConfig.payments.supportPhone}</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
