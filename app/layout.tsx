import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google'
import { Toaster } from 'sonner'
import { AppStoreProvider } from '@/components/providers/app-store'
import { Navbar } from '@/components/site/navbar'
import { Footer } from '@/components/site/footer'
import './globals.css'

const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-jakarta' })
const jetbrains = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains' })

export const metadata: Metadata = {
  title: 'EventOrbit AI — Experiences that match your mood, budget and people',
  description:
    'EventOrbit AI plans personalised outings: discover activities by budget, interests, mood, city, time and group, then build and save an itinerary in seconds.',
  generator: 'v0.app',
  icons: {
    icon: [{ url: '/icon.svg', type: 'image/svg+xml' }],
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#f6f6f2',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" data-theme="default" className={`${jakarta.variable} ${jetbrains.variable} bg-background`}>
      <body className="min-h-dvh font-sans antialiased">
        <AppStoreProvider>
          <div className="flex min-h-dvh flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
          <Toaster position="bottom-center" toastOptions={{ className: 'font-sans' }} />
        </AppStoreProvider>
        {process.env.VERCEL === '1' && <Analytics />}
      </body>
    </html>
  )
}
