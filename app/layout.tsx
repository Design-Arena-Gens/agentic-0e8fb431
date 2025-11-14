import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Visit Santa at the North Pole! 🎅',
  description: 'Join us for a magical last-minute adventure to Santa\'s Workshop at the North Pole!',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
