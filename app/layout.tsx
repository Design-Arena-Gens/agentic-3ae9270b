import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Agente Lettore - Content Reader Agent',
  description: 'Un agente intelligente che legge e analizza contenuti',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="it">
      <body>{children}</body>
    </html>
  )
}
