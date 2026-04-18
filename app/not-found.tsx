"use client"

import Link from "next/link"
import { ChevronLeft, Home } from "lucide-react"
import { Button } from "@/components/ui/button"

export const dynamic = "force-static"

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <div className="mx-auto max-w-md space-y-6">
        <div>
          <h1 className="text-6xl font-bold text-primary">404</h1>
          <h2 className="mt-2 text-2xl font-semibold text-foreground">
            Page Not Found
          </h2>
          <p className="mt-2 text-muted-foreground">
            Sorry, the page you're looking for doesn't exist or has been moved.
          </p>
        </div>

        <div className="flex gap-3">
          <Link href="/" className="flex-1">
            <Button size="lg" className="w-full gap-2">
              <Home className="h-4 w-4" />
              Go Home
            </Button>
          </Link>
          <Button
            variant="outline"
            size="lg"
            onClick={() => window.history.back()}
            className="gap-2"
          >
            <ChevronLeft className="h-4 w-4" />
            Go Back
          </Button>
        </div>
      </div>
    </div>
  )
}
