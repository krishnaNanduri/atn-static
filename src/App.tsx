import { Navbar } from './components/Navbar'
import { HeroSection } from './components/HeroSection'
import { ManifestoSection } from './components/ManifestoSection'
import { StudioParallaxBanner } from './components/StudioParallaxBanner'
import { ProcessSection } from './components/ProcessSection'
import { GuildsSection } from './components/GuildsSection'
import { FieldManualSection } from './components/FieldManualSection'
import { BlueprintBuilder } from './components/BlueprintBuilder'
import { JoinSection } from './components/JoinSection'
import { Footer } from './components/Footer'
import { AuthModal } from './components/AuthModal'
import { AuthBannerToast } from './components/AuthBannerToast'
import { AuthProvider } from './context/AuthContext'
import { useScrollFallbacks } from './hooks/useScrollFallbacks'

function AppContent() {
  useScrollFallbacks()

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Skip link for keyboard accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[70] focus:rounded-full focus:bg-brand focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-brand-ink"
      >
        Skip to main content
      </a>

      {/* Decorative top scroll progress indicator driven by scroll-timeline */}
      <div className="scroll-progress-bar" aria-hidden="true" />

      <Navbar />

      <main id="main-content">
        <HeroSection />
        <ManifestoSection />
        <StudioParallaxBanner />
        <ProcessSection />
        <GuildsSection />
        <FieldManualSection />
        <BlueprintBuilder />
        <JoinSection />
      </main>

      <Footer />

      <AuthModal />
      <AuthBannerToast />
    </div>
  )
}

export function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}

export default App
