import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://suivie-dep.vercel.app'

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/dashboard',
        '/transactions',
        '/categories',
        '/budgets',
        '/exports',
        '/sms-import',
        '/login',
        '/register',
      ],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  }
}
