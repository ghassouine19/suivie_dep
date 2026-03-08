import { NextResponse } from 'next/server'

/**
 * Sert dynamiquement le fichier /ads.txt requis par Google AdSense.
 *
 * Pour activer, définissez NEXT_PUBLIC_ADSENSE_PUBLISHER_ID dans vos
 * variables d'environnement (ex: ca-pub-9037133086283064).
 *
 * Format standard ads.txt (le préfixe "ca-" est retiré automatiquement) :
 *   google.com, pub-XXXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0
 */
export function GET() {
  const publisherId = process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID

  if (!publisherId) {
    return new NextResponse('# ads.txt non configuré — définissez NEXT_PUBLIC_ADSENSE_PUBLISHER_ID\n', {
      status: 200,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    })
  }

  // ads.txt uses "pub-XXXX" format — strip the "ca-" prefix if present
  // (e.g. "ca-pub-9037133086283064" → "pub-9037133086283064")
  const adsTxtId = publisherId.startsWith('ca-') ? publisherId.slice(3) : publisherId

  const content = `google.com, ${adsTxtId}, DIRECT, f08c47fec0942fa0\n`

  return new NextResponse(content, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=86400',
    },
  })
}
