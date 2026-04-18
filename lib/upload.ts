import { createClient } from "@/lib/supabase/client"

/**
 * Uploads an image file to Supabase Storage under product-images/{userId}/{uuid}.{ext}
 * Returns the public URL of the uploaded image.
 */
export async function uploadProductImage(file: File, userId: string): Promise<string> {
  try {
    const supabase = createClient()

    // Verify user is authenticated
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()
    if (authError || !user) {
      throw new Error("You must be logged in to upload images")
    }

    const ext = file.name.split(".").pop() ?? "jpg"
    const filename = `${userId}/${crypto.randomUUID()}.${ext}`

    console.log("[Upload] Starting upload:", { filename, fileSize: file.size, fileType: file.type })

    const { error, data: uploadData } = await supabase.storage
      .from("product-images")
      .upload(filename, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type,
      })

    if (error) {
      console.error("[Upload] Error uploading file:", error)
      throw new Error(`Upload failed: ${error.message}`)
    }

    console.log("[Upload] File uploaded successfully:", uploadData)

    const { data } = supabase.storage.from("product-images").getPublicUrl(filename)

    console.log("[Upload] Public URL generated:", data.publicUrl)
    return data.publicUrl
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : "Unknown error during upload"
    console.error("[Upload] Fatal error:", errorMessage)
    throw new Error(errorMessage)
  }
}
