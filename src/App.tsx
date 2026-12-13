import { useEffect, useMemo, useState } from 'react'
import ErrorBoundary from './components/ErrorBoundary'
import { WRAPPED_YEAR } from './config'
import type { Vibe } from './data/copy'
import { cleanTransactions, type CleanResult } from './lib/clean'
import { generateSampleYear } from './lib/sampleData'
import { buildSlides } from './lib/slides'
import { computeStats } from './lib/stats'
import Guide from './screens/Guide'
import Landing from './screens/Landing'
import Privacy from './screens/Privacy'
import Review from './screens/Review'
import Story from './screens/Story'
import Upload from './screens/Upload'
import VibePicker from './screens/Vibe'

// Simple screen switcher. No router needed for a handful of screens.
export type Screen = 'landing' | 'sample' | 'upload' | 'guide' | 'privacy' | 'vibe' | 'story' | 'details'

// These pages get their own link (moneywrapped.app/#privacy) so they can be shared.
const HASH: Partial<Record<Screen, string>> = { guide: '#how-to', privacy: '#privacy' }
const NEEDS_DATA: Screen[] = ['vibe', 'story', 'details']

function screenFromHash(): Screen {
  const h = location.hash
  return h === '#privacy' ? 'privacy' : h === '#how-to' ? 'guide' : 'landing'
}

// The demo year is the same every time, so build it once.
let sampleResult: CleanResult | null = null
const sample = () => (sampleResult ??= cleanTransactions(generateSampleYear(), WRAPPED_YEAR))

export default function App() {
  const [screen, setScreen] = useState<Screen>(screenFromHash)
  // Everything below lives only in memory. Never saved anywhere: close the tab and it's gone.
  const [result, setResult] = useState<CleanResult | null>(null)
  const [isSample, setIsSample] = useState(false)
  const [vibe, setVibe] = useState<Vibe>('nice')

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [screen])

  // Make the phone's Back button / back swipe move between our screens instead of leaving the site.
  useEffect(() => {
    history.replaceState({ screen: screenFromHash(), depth: 0 }, '')
    const onPop = (e: PopStateEvent) => setScreen((e.state?.screen as Screen) ?? screenFromHash())
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  function go(s: Screen) {
    const depth = ((history.state?.depth as number) ?? 0) + 1
    history.pushState({ screen: s, depth }, '', HASH[s] ?? location.pathname + location.search)
    setScreen(s)
  }
  /** On-screen Back buttons: same as the phone's Back, unless this was the first page opened. */
  function back(fallback: Screen) {
    if ((history.state?.depth ?? 0) > 0) history.back()
    else {
      history.replaceState({ screen: fallback, depth: 0 }, '', HASH[fallback] ?? location.pathname + location.search)
      setScreen(fallback)
    }
  }

  const stats = useMemo(() => (result ? computeStats(result.txns, WRAPPED_YEAR) : null), [result])
  const slides = useMemo(() => (stats ? buildSlides(stats, vibe) : []), [stats, vibe])

  function navigate(s: Screen) {
    if (s === 'sample') {
      setResult(sample())
      setIsSample(true)
      go('vibe')
    } else go(s)
  }

  // Going "back" or "forward" into the slides after the data is gone: start from the top.
  const shown: Screen = NEEDS_DATA.includes(screen) && slides.length === 0 ? 'landing' : screen

  return (
    <ErrorBoundary>
      {shown === 'landing' && <Landing onNavigate={navigate} />}
      {/* Upload stays mounted (just hidden) so your files survive going back and forth. */}
      <div hidden={shown !== 'upload'}>
        <Upload onBack={() => back('landing')} onGuide={() => go('guide')} onDone={(r) => { setResult(r); setIsSample(false); go('vibe') }} />
      </div>
      {shown === 'guide' && <Guide onBack={() => back('landing')} onUpload={() => go('upload')} />}
      {shown === 'privacy' && <Privacy onBack={() => back('landing')} />}
      {shown === 'vibe' && <VibePicker onBack={() => back(isSample ? 'landing' : 'upload')} onPick={(v) => { setVibe(v); go('story') }} />}
      {shown === 'story' && (
        <Story slides={slides} vibe={vibe} onClose={() => back('vibe')} onSwitchVibe={setVibe} onDetails={() => go('details')} />
      )}
      {shown === 'details' && result && <Review result={result} isSample={isSample} onBack={() => back('story')} />}
    </ErrorBoundary>
  )
}
