import { useState } from 'react'
import type { CleanResult } from './lib/clean'
import ComingSoon from './screens/ComingSoon'
import Landing from './screens/Landing'
import Review from './screens/Review'
import Upload from './screens/Upload'

// Simple screen switcher. No router needed for a handful of screens.
export type Screen = 'landing' | 'sample' | 'upload' | 'review'

export default function App() {
  const [screen, setScreen] = useState<Screen>('landing')
  // The cleaned transactions live only here, in memory. Never saved anywhere.
  const [result, setResult] = useState<CleanResult | null>(null)

  if (screen === 'landing') return <Landing onNavigate={setScreen} />
  if (screen === 'sample') return <ComingSoon onBack={() => setScreen('landing')} />
  return (
    <>
      {/* Upload stays mounted (just hidden) so going Back keeps your files. */}
      <div hidden={screen !== 'upload'}>
        <Upload onBack={() => setScreen('landing')} onDone={(r) => { setResult(r); setScreen('review'); window.scrollTo(0, 0) }} />
      </div>
      {screen === 'review' && result && <Review result={result} onBack={() => setScreen('upload')} />}
    </>
  )
}
