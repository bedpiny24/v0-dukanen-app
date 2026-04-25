import { ImageResponse } from "@vercel/og"
import { createClient } from "@/lib/supabase/server"

export const runtime = "nodejs"

export async function generateImageMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  try {
    const supabase = await createClient()
    const { data: product } = await supabase
      .from("products")
      .select("id, title, price, image_url, location")
      .eq("id", id)
      .single()

    return [
      {
        id: product?.id || id,
        size: { width: 1200, height: 630 },
        type: "image/png",
      },
    ]
  } catch {
    return [
      {
        id,
        size: { width: 1200, height: 630 },
        type: "image/png",
      },
    ]
  }
}

export default async function OGImage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  try {
    const supabase = await createClient()
    const { data: product } = await supabase
      .from("products")
      .select("title, price, image_url, location, createdAt")
      .eq("id", id)
      .single()

    if (!product) {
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
            }}
          >
            Dukanen - Marketplace
          </div>
        ),
        { width: 1200, height: 630 },
      )
    }

    const formattedPrice = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
    }).format(product.price)

    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "row",
            background: "#ffffff",
            fontSize: 48,
            fontFamily: "system-ui, -apple-system, sans-serif",
          }}
        >
          {/* Product image */}
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={product.title}
              style={{
                width: "50%",
                height: "100%",
                objectFit: "cover",
                backgroundColor: "#f0f0f0",
              }}
            />
          ) : (
            <div
              style={{
                width: "50%",
                height: "100%",
                background: "#f0f0f0",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#999",
                fontSize: 32,
              }}
            >
              No Image
            </div>
          )}

          {/* Content */}
          <div
            style={{
              width: "50%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              padding: "60px 50px",
              backgroundColor: "#ffffff",
            }}
          >
            {/* Title */}
            <div
              style={{
                fontSize: 56,
                fontWeight: "bold",
                color: "#1a1a1a",
                lineHeight: 1.2,
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
                marginBottom: 30,
              }}
            >
              {product.title}
            </div>

            {/* Price */}
            <div
              style={{
                fontSize: 72,
                fontWeight: "900",
                color: "#22a355",
                marginBottom: 30,
              }}
            >
              {formattedPrice}
            </div>

            {/* Location & Branding */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-end",
              }}
            >
              <div
                style={{
                  fontSize: 28,
                  color: "#666",
                  display: "flex",
                  gap: 10,
                }}
              >
                <span>📍</span>
                <span>{product.location?.city || "Juba"}</span>
              </div>
              <div
                style={{
                  fontSize: 24,
                  fontWeight: "bold",
                  color: "#22a355",
                  letterSpacing: 1,
                }}
              >
                DUKANEN
              </div>
            </div>
          </div>
        </div>
      ),
      { width: 1200, height: 630 },
    )
  } catch (error) {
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
          }}
        >
          Dukanen Marketplace
        </div>
      ),
      { width: 1200, height: 630 },
    )
  }
}
