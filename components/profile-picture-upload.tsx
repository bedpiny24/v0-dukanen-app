"use client"

import { useState, useRef } from "react"
import Image from "next/image"
import { Upload, Loader2, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"

interface ProfilePictureUploadProps {
  currentImage: string | null
  userName: string
  onUploadComplete: (url: string) => void
  isLoading?: boolean
}

export function ProfilePictureUpload({
  currentImage,
  userName,
  onUploadComplete,
  isLoading = false,
}: ProfilePictureUploadProps) {
  const [preview, setPreview] = useState<string | null>(currentImage)
  const [isDragging, setIsDragging] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFile = async (file: File) => {
    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file")
      return
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be smaller than 5MB")
      return
    }

    // Show preview
    const reader = new FileReader()
    reader.onload = (e) => {
      setPreview(e.target?.result as string)
    }
    reader.readAsDataURL(file)

    // Upload to API
    try {
      setUploadProgress(10)
      const formData = new FormData()
      formData.append("file", file)

      const response = await fetch("/api/upload-profile-picture", {
        method: "POST",
        body: formData,
      })

      setUploadProgress(50)

      if (!response.ok) {
        throw new Error(await response.text())
      }

      const { url } = await response.json()
      setUploadProgress(100)

      toast.success("Profile picture updated")
      onUploadComplete(url)

      // Reset after success
      setTimeout(() => {
        setUploadProgress(0)
      }, 1000)
    } catch (error) {
      setUploadProgress(0)
      toast.error(
        error instanceof Error ? error.message : "Failed to upload image"
      )
      // Reset preview on error
      setPreview(currentImage)
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)

    const files = e.dataTransfer.files
    if (files.length > 0) {
      handleFile(files[0])
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files
    if (files && files.length > 0) {
      handleFile(files[0])
    }
  }

  return (
    <div className="space-y-4">
      {/* Preview */}
      <div className="flex items-center gap-4">
        <div className="relative h-24 w-24 overflow-hidden rounded-full border-2 border-border bg-muted">
          {preview ? (
            <Image
              src={preview}
              alt={userName || "Profile"}
              fill
              className="object-cover"
              unoptimized
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <span className="text-xs text-muted-foreground">No image</span>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium text-foreground">Profile Picture</p>
          <p className="text-xs text-muted-foreground">
            JPG, PNG, or WebP (max 5MB)
          </p>
          {preview !== currentImage && preview && (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 w-fit gap-1 px-2 text-xs"
              onClick={() => {
                setPreview(currentImage)
                if (fileInputRef.current) fileInputRef.current.value = ""
              }}
            >
              <X className="h-3 w-3" />
              Clear
            </Button>
          )}
        </div>
      </div>

      {/* Upload area */}
      <div
        className={`rounded-lg border-2 border-dashed transition-colors ${
          isDragging
            ? "border-primary bg-primary/5"
            : "border-border hover:border-primary/50"
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isLoading}
          className="flex w-full flex-col items-center gap-2 p-6 text-center"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
              <span className="text-sm font-medium text-muted-foreground">
                Uploading...
              </span>
              {uploadProgress > 0 && (
                <div className="w-full max-w-xs bg-muted rounded-full h-1">
                  <div
                    className="bg-primary h-1 rounded-full transition-all"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              )}
            </>
          ) : (
            <>
              <Upload className="h-5 w-5 text-muted-foreground" />
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-medium text-foreground">
                  Drag and drop your image here
                </span>
                <span className="text-xs text-muted-foreground">
                  or click to browse
                </span>
              </div>
            </>
          )}
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
        disabled={isLoading}
      />
    </div>
  )
}
