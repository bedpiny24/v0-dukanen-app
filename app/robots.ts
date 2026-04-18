/**
 * Robots.txt content for SEO
 */

export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/auth", "/profile"],
      },
    ],
    sitemap: `${process.env.NEXT_PUBLIC_BASE_URL || "https://dukanen.com"}/sitemap.xml`,
  }
}
