import { AuthBannerToast } from './components/AuthBannerToast'
import { AuthGate } from './components/AuthGate'
import { AuthModal } from './components/AuthModal'
import { WorkspaceApp } from './components/WorkspaceApp'
import { AuthProvider, useAuth } from './context/AuthContext'

function AppContent() {
  const { user, isEmailVerified, isDisabled, loading } = useAuth()

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[70] focus:rounded-full focus:bg-brand focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-brand-ink"
      >
        Skip to main content
      </a>

      {loading ? (
        <div className="min-h-screen bg-canvas text-ink flex items-center justify-center text-sm text-ink-muted">
          Loading ATeamNest…
        </div>
      ) : user && isEmailVerified && !isDisabled ? (
        <WorkspaceApp />
      ) : (
        <AuthGate />
      )}

      <AuthModal />
      <AuthBannerToast />
    </>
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
