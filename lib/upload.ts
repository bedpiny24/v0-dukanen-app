import { createClient } from "@/lib/supabase/client"

/**
 * Uploads an image file to Supabase Storage under product-images/{userId}/{uuid}.{ext}
 * Returns the public URL of the uploaded image.
 */
export async function uploadProductImage(file: File, userId: string): Promise<string> {
  const supabase = createClient()

  const ext = file.name.split(".").pop() ?? "jpg"
  const filename = `${userId}/${crypto.randomUUID()}.${ext}`

  const { error } = await supabase.storage
    .from("product-images")
    .upload(filename, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type,
    })

  if (error) throw new Error(error.message)

  const { data } = supabase.storage
    .from("product-images")
    .getPublicUrl(filename)

  return data.publicUrl
}
