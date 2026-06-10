/**
 * Uploads an image file via the /api/upload endpoint (uses Vercel Blob)
 * Returns the public URL of the uploaded image.
 */
export async function uploadProductImage(file: File, userId: string): Promise<string> {
  try {
    console.log("[v0] Starting upload:", { fileName: file.name, fileSize: file.size, fileType: file.type, userId })

    const formData = new FormData()
    formData.append("file", file)
    formData.append("folder", "product-images")

    const response = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: "Upload failed" }))
      console.error("[v0] Upload API error:", errorData)
      throw new Error(errorData.error || `Upload failed with status ${response.status}`)
    }

    const data = await response.json()
    console.log("[v0] Upload successful:", data.url)
    return data.url
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : "Unknown error during upload"
    console.error("[v0] Fatal upload error:", errorMessage)
    throw new Error(errorMessage)
  }
}
