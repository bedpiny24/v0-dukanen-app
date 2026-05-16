/**
 * Input validation utilities for form fields
 */

export const validators = {
  // Validate product title
  title: (value: string): { valid: boolean; error?: string } => {
    const trimmed = (value ?? "").trim()
    if (!trimmed) {
      return { valid: false, error: "Title is required" }
    }
    if (trimmed.length < 5) {
      return { valid: false, error: "Title must be at least 5 characters" }
    }
    if (trimmed.length > 100) {
      return { valid: false, error: "Title cannot exceed 100 characters" }
    }
    // Block vague titles that hurt listing quality and buyer trust
    const lower = trimmed.toLowerCase()
    const vaguePatterns = [
      /\bi\s*(don[''‘]?t|do\s*not)\s*know\b/,
      /^idk\b/,
      /\bno\s*idea\b/,
      /\bnot\s*sure\b/,
      /^unknown$/,
      /^stuff$/,
      /^thing[s]?$/,
      /^something$/,
      /^test\d*$/,
    ]
    if (vaguePatterns.some((re) => re.test(lower))) {
      return {
        valid: false,
        error: "Please describe your item — vague titles like 'unknown' or 'idk' aren't allowed",
      }
    }
    return { valid: true }
  },

  // Validate price
  price: (value: string | number): { valid: boolean; error?: string } => {
    const num = typeof value === "string" ? parseInt(value) : value
    if (!value || value === "" || isNaN(num)) {
      return { valid: false, error: "Price is required" }
    }
    if (num <= 0) {
      return { valid: false, error: "Price must be greater than 0" }
    }
    if (num > 1000000000) {
      return { valid: false, error: "Price is too high" }
    }
    return { valid: true }
  },

  // Validate description
  description: (value: string): { valid: boolean; error?: string } => {
    if (!value || value.trim().length === 0) {
      return { valid: false, error: "Description is required" }
    }
    if (value.length < 10) {
      return { valid: false, error: "Description must be at least 10 characters" }
    }
    if (value.length > 2000) {
      return { valid: false, error: "Description cannot exceed 2000 characters" }
    }
    return { valid: true }
  },

  // Validate phone number (South Sudan format)
  phone: (value: string): { valid: boolean; error?: string } => {
    if (!value) {
      return { valid: false, error: "Phone number is required" }
    }
    // South Sudan numbers: +211 XXXXXXXXX or 0XXXXXXXXX
    const phoneRegex = /^(\+211|0)[0-9]{9}$/
    if (!phoneRegex.test(value.replace(/\s/g, ""))) {
      return { valid: false, error: "Invalid phone number format" }
    }
    return { valid: true }
  },

  // Validate email
  email: (value: string): { valid: boolean; error?: string } => {
    if (!value) {
      return { valid: false, error: "Email is required" }
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(value)) {
      return { valid: false, error: "Invalid email format" }
    }
    return { valid: true }
  },

  // Validate image file
  imageFile: (file: File | null): { valid: boolean; error?: string } => {
    if (!file) {
      return { valid: false, error: "Image is required" }
    }
    const maxSize = 5 * 1024 * 1024 // 5MB
    if (file.size > maxSize) {
      return {
        valid: false,
        error: `Image size must be less than 5MB (current: ${(file.size / 1024 / 1024).toFixed(2)}MB)`,
      }
    }
    const validTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"]
    if (!validTypes.includes(file.type)) {
      return { valid: false, error: "Only JPEG, PNG, WebP, and GIF images are allowed" }
    }
    return { valid: true }
  },
}
