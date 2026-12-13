import { useEffect, useState } from 'react'
import { WRAPPED_YEAR } from './config'
import { cleanTransactions, type CleanResult } from './lib/clean'
import { generateSampleYear } from './lib/sampleData'
import Landing from './screens/Landing'
import Review from './screens/Review'
import Upload from './screens/Upload'

// Simple screen switcher. No router needed for a handful of screens.
export type Screen = 'landing' | 'sample' | 'upload' | 'review'

// The demo year is the same every time, so build it once.
let sampleResult: CleanResult | null = null
const sample = () => (sampleResult ??= cleanTransactions(generateSampleYear(), WRAPPED_YEAR))

export default function App() {
  const [screen, setScreen] = useState<Screen>('landing')
  // The cleaned transactions live only here, in memory. Never saved anywhere.
  const [result, setResult] = useState<CleanResult | null>(null)
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [screen])

  if (screen === 'landing') return <Landing onNavigate={setScreen} />
  if (screen === 'sample') return <Review result={sample()} isSample onBack={() => setScreen('landing')} />
  return (
    <>
      {/* Upload stays mounted (just hidden) so going Back keeps your files. */}
      <div hidden={screen !== 'upload'}>
        <Upload onBack={() => setScreen('landing')} onDone={(r) => { setResult(r); setScreen('review') }} />
      </div>
      {screen === 'review' && result && <Review result={result} onBack={() => setScreen('upload')} />}
    </>
  )
}
