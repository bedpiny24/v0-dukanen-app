/**
 * Core marketplace flow tests
 * Covers product listing, selling, filtering, and basic validator functions
 */

import { validators } from "@/lib/validation"
import { maskPhoneNumber, formatBytes, formatTimeAgo } from "@/lib/helpers"

describe("Marketplace Validators", () => {
  describe("title validator", () => {
    it("should accept valid titles (3-100 chars)", () => {
      expect(validators.title("Valid Product").valid).toBe(true)
      expect(validators.title("Cool iPhone 15 Pro Max").valid).toBe(true)
      expect(validators.title("A".repeat(100)).valid).toBe(true)
    })

    it("should reject titles too short or too long", () => {
      expect(validators.title("ab").valid).toBe(false)
      expect(validators.title("").valid).toBe(false)
      expect(validators.title("A".repeat(101)).valid).toBe(false)
    })
  })

  describe("price validator", () => {
    it("should accept valid prices", () => {
      expect(validators.price("50000").valid).toBe(true)
      expect(validators.price("1").valid).toBe(true)
      expect(validators.price("1000000").valid).toBe(true)
    })

    it("should reject zero and negative prices", () => {
      expect(validators.price("0").valid).toBe(false)
      expect(validators.price("-100").valid).toBe(false)
    })

    it("should reject non-numeric prices", () => {
      expect(validators.price("abc").valid).toBe(false)
      expect(validators.price("").valid).toBe(false)
    })
  })

  describe("description validator", () => {
    it("should accept valid descriptions (10-2000 chars)", () => {
      expect(validators.description("This is a good product description").valid).toBe(true)
      expect(validators.description("A".repeat(2000)).valid).toBe(true)
    })

    it("should reject short descriptions", () => {
      expect(validators.description("Too short").valid).toBe(false)
      expect(validators.description("").valid).toBe(false)
    })

    it("should reject overly long descriptions", () => {
      expect(validators.description("A".repeat(2001)).valid).toBe(false)
    })
  })

  describe("phone validator", () => {
    it("should accept valid South Sudan phone numbers", () => {
      expect(validators.phone("+211912345678").valid).toBe(true)
      expect(validators.phone("+211901234567").valid).toBe(true)
    })

    it("should accept 0-prefixed numbers", () => {
      expect(validators.phone("0912345678").valid).toBe(true)
    })

    it("should reject invalid phone numbers", () => {
      expect(validators.phone("123").valid).toBe(false)
      expect(validators.phone("abc").valid).toBe(false)
      expect(validators.phone("").valid).toBe(false)
    })
  })

  describe("image file validator", () => {
    it("should validate file type and size", () => {
      const validFile = new File(["content"], "image.jpg", { type: "image/jpeg" })
      expect(validators.imageFile(validFile).valid).toBe(true)
    })

    it("should reject invalid file types", () => {
      const invalidFile = new File(["content"], "doc.txt", { type: "text/plain" })
      expect(validators.imageFile(invalidFile).valid).toBe(false)
    })
  })
})

describe("Marketplace Helper Functions", () => {
  describe("maskPhoneNumber", () => {
    it("should mask phone keeping last 4 digits visible", () => {
      const masked = maskPhoneNumber("+211912345678")
      expect(masked.endsWith("5678")).toBe(true)
      expect(masked).toMatch(/^\+211\*+5678$/)
    })

    it("should handle empty phone", () => {
      expect(maskPhoneNumber("")).toBe("")
    })
  })

  describe("formatBytes", () => {
    it("should format file sizes correctly", () => {
      expect(formatBytes(1024)).toBe("1 KB")
      expect(formatBytes(1024 * 1024)).toBe("1 MB")
      expect(formatBytes(1024 * 1024 * 1024)).toBe("1 GB")
    })

    it("should handle zero bytes", () => {
      expect(formatBytes(0)).toBe("0 Bytes")
    })
  })

  describe("formatTimeAgo", () => {
    it("should format to relative time", () => {
      const now = new Date()
      const oneHourAgo = new Date(now.getTime() - 3600000)
      const result = formatTimeAgo(oneHourAgo)
      expect(result).toContain("1h ago")
    })

    it("should support Arabic translations", () => {
      const now = new Date()
      const oneHourAgo = new Date(now.getTime() - 3600000)
      const result = formatTimeAgo(oneHourAgo, "ar")
      expect(result).toContain("س")
    })
  })
})

describe("Marketplace Business Rules", () => {
  it("product cannot be listed without title and price", () => {
    expect(validators.title("").valid).toBe(false)
    expect(validators.price("0").valid).toBe(false)
  })

  it("phone masking keeps last 4 digits visible", () => {
    expect(maskPhoneNumber("+211912345678").endsWith("5678")).toBe(true)
  })

  it("file formats are human-readable", () => {
    expect(formatBytes(1024)).toBe("1 KB")
  })
})
