import { ImageResponse } from "@vercel/og"

export const runtime = "nodejs"

export default async function OGImage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  return new ImageResponse(
    (
      <div
        style={{
          fontSize: 60,
          background: "linear-gradient(135deg, #22a355 0%, #ffc107 100%)",
          width: "100%",
          height: "100%",
          display: "flex",
          textAlign: "center",
          alignItems: "center",
          justifyContent: "center",
          color: "white",
          fontWeight: "bold",
          flexDirection: "column",
          gap: 20,
        }}
      >
        <div style={{ fontSize: 80, fontWeight: "900" }}>DUKANEN</div>
        <div style={{ fontSize: 40 }}>Marketplace</div>
        <div style={{ fontSize: 24, opacity: 0.8 }}>Product: {id}</div>
      </div>
    ),
    { width: 1200, height: 630 }
  )
}
