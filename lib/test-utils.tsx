/**
 * Testing utilities and setup
 */

import { render, RenderOptions } from "@testing-library/react"
import { ReactElement } from "react"
import { LanguageProvider } from "@/lib/i18n"
import { AppProvider } from "@/lib/store"

const AllTheProviders = ({ children }: { children: React.ReactNode }) => {
  return (
    <LanguageProvider>
      <AppProvider>{children}</AppProvider>
    </LanguageProvider>
  )
}

const customRender = (ui: ReactElement, options?: Omit<RenderOptions, "wrapper">) =>
  render(ui, { wrapper: AllTheProviders, ...options })

export * from "@testing-library/react"
export { customRender as render }

/**
 * Mock data for testing
 */
export const mockProduct = {
  id: "test-1",
  title: "Test Product",
  titleAr: "منتج اختبار",
  price: 50000,
  image: "/test.jpg",
  category: "electronics",
  location: { city: "juba", neighborhood: "munuki" },
  description: "Test description",
  descriptionAr: "وصف الاختبار",
  sellerId: "seller-1",
  sellerName: "Test Seller",
  sellerPhone: "+211912345678",
  isVerified: true,
  condition: "new",
  createdAt: new Date(),
}

export const mockUser = {
  id: "user-1",
  email: "test@example.com",
  phone: "+211912345678",
  name: "Test User",
}
