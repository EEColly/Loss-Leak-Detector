import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Loss Leak Detector — AI Trading Journal',
  description: 'Upload your trades and find exactly what\'s causing your losses.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="noise-overlay">{children}</body>
    </html>
  )
}
