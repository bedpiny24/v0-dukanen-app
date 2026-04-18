/**
 * Example test file
 * Shows how to write tests for components and utilities
 */

import { render, screen } from "@/lib/test-utils"
import { validators } from "@/lib/validation"
import { maskPhoneNumber, formatBytes } from "@/lib/helpers"

describe("Validators", () => {
  describe("title validator", () => {
    it("should accept valid titles", () => {
      const result = validators.title("Valid Product Title")
      expect(result.valid).toBe(true)
    })

    it("should reject empty titles", () => {
      const result = validators.title("")
      expect(result.valid).toBe(false)
    })

    it("should reject titles shorter than 3 characters", () => {
      const result = validators.title("ab")
      expect(result.valid).toBe(false)
    })

    it("should reject titles longer than 100 characters", () => {
      const result = validators.title("a".repeat(101))
      expect(result.valid).toBe(false)
    })
  })

  describe("price validator", () => {
    it("should accept valid prices", () => {
      const result = validators.price("50000")
      expect(result.valid).toBe(true)
    })

    it("should reject negative prices", () => {
      const result = validators.price("-1000")
      expect(result.valid).toBe(false)
    })

    it("should reject zero price", () => {
      const result = validators.price("0")
      expect(result.valid).toBe(false)
    })
  })

  describe("phone validator", () => {
    it("should accept valid South Sudan phone numbers", () => {
      const result = validators.phone("+211912345678")
      expect(result.valid).toBe(true)
    })

    it("should accept 0-prefixed phone numbers", () => {
      const result = validators.phone("0912345678")
      expect(result.valid).toBe(true)
    })

    it("should reject invalid phone numbers", () => {
      const result = validators.phone("123")
      expect(result.valid).toBe(false)
    })
  })
})

describe("Helper Functions", () => {
  describe("maskPhoneNumber", () => {
    it("should mask phone numbers correctly", () => {
      const masked = maskPhoneNumber("+211912345678")
      expect(masked).toBe("+211*****5678")
    })
  })

  describe("formatBytes", () => {
    it("should format bytes correctly", () => {
      expect(formatBytes(1024)).toBe("1 KB")
      expect(formatBytes(1024 * 1024)).toBe("1 MB")
    })
  })
})
