import { useState } from 'react'
import Landing from './screens/Landing'
import ComingSoon from './screens/ComingSoon'

// Simple screen switcher. No router needed for a handful of screens.
export type Screen = 'landing' | 'sample' | 'upload'

export default function App() {
  const [screen, setScreen] = useState<Screen>('landing')

  if (screen === 'landing') return <Landing onNavigate={setScreen} />
  return <ComingSoon onBack={() => setScreen('landing')} />
}
