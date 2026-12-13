import { useEffect, useMemo, useState } from 'react'
import { WRAPPED_YEAR } from './config'
import type { Vibe } from './data/copy'
import { cleanTransactions, type CleanResult } from './lib/clean'
import { generateSampleYear } from './lib/sampleData'
import { buildSlides } from './lib/slides'
import { computeStats } from './lib/stats'
import Landing from './screens/Landing'
import Review from './screens/Review'
import Story from './screens/Story'
import Upload from './screens/Upload'
import VibePicker from './screens/Vibe'

// Simple screen switcher. No router needed for a handful of screens.
export type Screen = 'landing' | 'sample' | 'upload' | 'vibe' | 'story' | 'details'

// The demo year is the same every time, so build it once.
let sampleResult: CleanResult | null = null
const sample = () => (sampleResult ??= cleanTransactions(generateSampleYear(), WRAPPED_YEAR))

export default function App() {
  const [screen, setScreen] = useState<Screen>('landing')
  // Everything below lives only in memory. Never saved anywhere: close the tab and it's gone.
  const [result, setResult] = useState<CleanResult | null>(null)
  const [isSample, setIsSample] = useState(false)
  const [vibe, setVibe] = useState<Vibe>('nice')

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [screen])

  const stats = useMemo(() => (result ? computeStats(result.txns, WRAPPED_YEAR) : null), [result])
  const slides = useMemo(() => (stats ? buildSlides(stats, vibe) : []), [stats, vibe])

  function navigate(s: Screen) {
    if (s === 'sample') {
      setResult(sample())
      setIsSample(true)
      setScreen('vibe')
    } else setScreen(s)
  }
  const home = () => setScreen(isSample ? 'landing' : 'upload')

  return (
    <>
      {screen === 'landing' && <Landing onNavigate={navigate} />}
      {/* Upload stays mounted (just hidden) so your files survive going back and forth. */}
      <div hidden={screen !== 'upload'}>
        <Upload onBack={() => setScreen('landing')} onDone={(r) => { setResult(r); setIsSample(false); setScreen('vibe') }} />
      </div>
      {screen === 'vibe' && <VibePicker onBack={home} onPick={(v) => { setVibe(v); setScreen('story') }} />}
      {screen === 'story' && slides.length > 0 && (
        <Story slides={slides} vibe={vibe} onClose={() => setScreen('vibe')} onSwitchVibe={setVibe} onDetails={() => setScreen('details')} />
      )}
      {screen === 'details' && result && <Review result={result} isSample={isSample} onBack={() => setScreen('story')} />}
    </>
  )
}
