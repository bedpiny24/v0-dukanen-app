/**
 * Integration and UI tests for marketplace flows
 * Tests for the component rendering and basic UX patterns
 */

import { render, screen, fireEvent, waitFor } from "@/lib/test-utils"
import { ProductCard } from "@/components/product-card"
import { CategoryGrid } from "@/components/category-grid"

// Mock product data for testing
const mockProduct = {
  id: "test-1",
  title: "iPhone 15 Pro",
  price: 85000,
  image: "/test-phone.jpg",
  category: "electronics",
  location: { city: "juba", neighborhood: "" },
  isVerified: false,
  sellerId: "seller-1",
  sellerName: "Test Seller",
  sellerPhone: "+211912345678",
  condition: "used",
  createdAt: new Date(),
  description: "Excellent condition, used for 3 months",
}

describe("ProductCard Component", () => {
  it("renders product card with title and price", () => {
    render(<ProductCard product={mockProduct} />)
    
    expect(screen.getByText("iPhone 15 Pro")).toBeInTheDocument()
    expect(screen.getByText(/85,000/)).toBeInTheDocument()
  })

  it("displays product image with correct alt text", () => {
    render(<ProductCard product={mockProduct} />)
    
    const image = screen.getByAltText("iPhone 15 Pro")
    expect(image).toBeInTheDocument()
    expect(image).toHaveAttribute("src")
  })

  it("shows category and location info", () => {
    render(<ProductCard product={mockProduct} />)
    
    expect(screen.getByText(/electronics/i)).toBeInTheDocument()
    expect(screen.getByText(/juba/i)).toBeInTheDocument()
  })

  it("has clickable link to product detail page", () => {
    render(<ProductCard product={mockProduct} />)
    
    const link = screen.getByRole("link")
    expect(link).toHaveAttribute("href", `/product/${mockProduct.id}`)
  })

  it("displays inactive product with muted styling when is_active is false", () => {
    const inactiveProduct = { ...mockProduct, is_active: false }
    const { container } = render(<ProductCard product={inactiveProduct} />)
    
    const card = container.querySelector("[class*='opacity-60']")
    expect(card).toBeInTheDocument()
  })
})

describe("CategoryGrid Component", () => {
  it("renders all main categories", () => {
    render(<CategoryGrid />)
    
    const categories = ["Electronics", "Food", "Fashion", "Agriculture", "Services"]
    categories.forEach((cat) => {
      expect(screen.getByText(new RegExp(cat, "i"))).toBeInTheDocument()
    })
  })

  it("allows filtering products by category", () => {
    render(<CategoryGrid onSelectCategory={jest.fn()} />)
    
    const electronicsButton = screen.getByRole("button", { name: /electronics/i })
    expect(electronicsButton).toBeInTheDocument()
  })

  it("shows category icons", () => {
    const { container } = render(<CategoryGrid />)
    
    // Check for SVG icons (lucide-react)
    const svgs = container.querySelectorAll("svg")
    expect(svgs.length).toBeGreaterThan(0)
  })
})

describe("Marketplace User Flows", () => {
  it("user can view a product listing", () => {
    render(<ProductCard product={mockProduct} />)
    
    expect(screen.getByText("iPhone 15 Pro")).toBeInTheDocument()
    expect(screen.getByRole("link")).toHaveAttribute("href", `/product/${mockProduct.id}`)
  })

  it("user can navigate between category filters", async () => {
    const onSelectCategory = jest.fn()
    render(<CategoryGrid onSelectCategory={onSelectCategory} />)
    
    const electronicsButton = screen.getByRole("button", { name: /electronics/i })
    fireEvent.click(electronicsButton)
    
    expect(onSelectCategory).toHaveBeenCalledWith("electronics")
  })

  it("product card shows all essential information for decision making", () => {
    render(<ProductCard product={mockProduct} />)
    
    // Check all essential info is visible
    expect(screen.getByText("iPhone 15 Pro")).toBeInTheDocument() // Title
    expect(screen.getByText(/85,000/)).toBeInTheDocument() // Price
    expect(screen.getByText(/electronics/i)).toBeInTheDocument() // Category
    expect(screen.getByText(/juba/i)).toBeInTheDocument() // Location
  })

  it("inactive products are visually distinguished", () => {
    const inactiveProduct = { ...mockProduct, is_active: false }
    const { container: containerInactive } = render(
      <ProductCard product={inactiveProduct} />
    )
    const { container: containerActive } = render(
      <ProductCard product={mockProduct} />
    )
    
    const inactiveCard = containerInactive.querySelector("[class*='opacity']")
    const activeCard = containerActive.querySelector("[class*='opacity-100']")
    
    // Inactive should have reduced opacity
    expect(inactiveCard?.className).toContain("opacity")
    expect(activeCard?.className).toContain("opacity-100")
  })
})

describe("Marketplace Accessibility", () => {
  it("product cards have accessible images with alt text", () => {
    render(<ProductCard product={mockProduct} />)
    
    const image = screen.getByAltText("iPhone 15 Pro")
    expect(image).toBeInTheDocument()
  })

  it("category buttons are keyboard navigable", () => {
    render(<CategoryGrid />)
    
    const buttons = screen.getAllByRole("button")
    buttons.forEach((button) => {
      expect(button).toHaveAttribute("type", "button")
    })
  })

  it("product links are descriptive for screen readers", () => {
    render(<ProductCard product={mockProduct} />)
    
    const link = screen.getByRole("link")
    // Link should contain product title for context
    expect(link.textContent).toContain("iPhone 15 Pro")
  })
})
