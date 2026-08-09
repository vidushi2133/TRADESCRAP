
import { browseWaste, createWaste, getDashboardStats, getMatchHistory, transcribeAudio, getPendingWaste, getMessages, sendMessage } from "./lib/api";
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Fix a known issue where Leaflet's default marker icons don't load correctly with bundlers
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})
import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import {
  ArrowRight,
  BarChart3,
  Bell,
  CheckCircle2,
  CircleDollarSign,
  Factory,
  FileText,
  Leaf,
  MapPin,
  Menu,
  Mic,
  Package,
  Recycle,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  ChevronDown,
  Users,
} from 'lucide-react'

type Page =
  | 'dashboard'
  | 'find-buyer'
  | 'list-waste'
  | 'browse-waste'
  | 'impact'
  | 'history'
  | 'safety'
  | 'about'

const stats = [
  {
    label: 'Waste Diverted',
    value: '12,480',
    unit: 'kg',
    change: '+18.4%',
    icon: Recycle,
  },
  {
    label: 'CO₂ Avoided',
    value: '8,742',
    unit: 'kg CO₂e',
    change: '+22.1%',
    icon: Leaf,
  },
  {
    label: 'Economic Value',
    value: '₹2.84L',
    unit: '',
    change: '+15.7%',
    icon: CircleDollarSign,
  },
  {
    label: 'Successful Matches',
    value: '126',
    unit: '',
    change: '+12.8%',
    icon: CheckCircle2,
  },
]

const recentMatches = [
  {
    material: 'Cotton Textile Scraps',
    buyer: 'EcoTex Recycling',
    score: 92,
    distance: '18 km',
    benefit: '₹4,800',
    co2: '124 kg',
  },
  {
    material: 'Aluminium Shavings',
    buyer: 'MetalLoop Industries',
    score: 89,
    distance: '27 km',
    benefit: '₹3,250',
    co2: '96 kg',
  },
  {
    material: 'Plastic Packaging',
    buyer: 'CircularPack',
    score: 86,
    distance: '31 km',
    benefit: '₹2,100',
    co2: '72 kg',
  },
]

const navigation = [
  { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
  { id: 'list-waste', label: 'List Waste', icon: Package },
  { id: 'browse-waste', label: 'Browse Waste', icon: ShoppingBag },
  { id: 'history', label: 'Match History', icon: FileText },
  { id: 'safety', label: 'Safety & Review', icon: ShieldCheck },
  { id: 'about', label: 'About', icon: Users },
]

function App() {
  const [activePage, setActivePage] = useState<Page>('dashboard')
  const [buyerMode, setBuyerMode] = useState(false)
  const [mobileMenu, setMobileMenu] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const moreMenuRef = useRef<HTMLDivElement>(null)

useEffect(() => {
  const handleClickOutside = (event: MouseEvent) => {
    if (
      moreMenuRef.current &&
      !moreMenuRef.current.contains(event.target as Node)
    ) {
      setMoreOpen(false)
    }
  }

  if (moreOpen) {
    document.addEventListener('mousedown', handleClickOutside)
  }

  return () => {
    document.removeEventListener('mousedown', handleClickOutside)
  }
}, [moreOpen])

  const goTo = (page: Page) => {
    setActivePage(page)
    setMobileMenu(false)
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#070b18] text-[#f5f7ff]">
    {/* Futuristic background graphics */}
      <div className="background-particles" />
      <div className="background-orb one" />
      <div className="background-orb two" />
      <div className="background-orb three" />
      <div className="background-orbit" />
      <div className="relative z-10"></div>

      {/* Mobile overlay */}
      {mobileMenu && (
        <div
          className="fixed inset-0 z-40 bg-black/30 lg:hidden"
          onClick={() => setMobileMenu(false)}
        />
      )}

      {/* Modern Top Navigation */}
<header className="sticky top-0 z-40 border-b border-slate-800/60 bg-[#07111f]/95 backdrop-blur-xl">
  <div className="mx-auto flex h-[76px] max-w-[1600px] items-center justify-between px-6 lg:px-10">

    {/* Logo */}
    <button
      onClick={() => goTo('dashboard')}
      className="group flex items-center gap-3"
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400 shadow-lg shadow-indigo-500/20 transition-transform duration-300 group-hover:scale-105">
        <Recycle className="h-5 w-5 text-white" />
      </div>

      <div className="text-left">
        <div className="text-[17px] font-bold tracking-tight text-white">
          TRADESCRAP
        </div>
        <div className="text-[9px] font-semibold uppercase tracking-[0.2em] text-slate-400">
          Industrial Reuse
        </div>
      </div>
    </button>

    {/* Desktop Navigation */}
<nav className="hidden items-center gap-1 lg:flex">

  {/* Main navigation */}
  {navigation.slice(0, 4).map((item) => {
    const Icon = item.icon
    const active = activePage === item.id

    return (
      <button
        key={item.id}
        onClick={() => goTo(item.id as Page)}
        className={`
          group relative flex items-center gap-2 rounded-xl px-4 py-2.5
          text-sm font-medium transition-all duration-300
          ${
            active
              ? 'bg-indigo-500/15 text-white shadow-lg shadow-indigo-500/10'
              : 'text-slate-400 hover:bg-white/5 hover:text-white'
          }
        `}
      >
        <Icon
          className={`
            h-4 w-4 transition-transform duration-300
            group-hover:scale-110
            ${active ? 'text-cyan-400' : 'text-slate-500'}
          `}
        />

        <span>{item.label}</span>

        {active && (
          <span className="absolute -bottom-1 left-1/2 h-0.5 w-6 -translate-x-1/2 rounded-full bg-gradient-to-r from-cyan-400 to-indigo-500" />
        )}
      </button>
    )
  })}

  {/* More menu */}
  <div ref={moreMenuRef} className="relative">
    <button
      onClick={() => setMoreOpen(!moreOpen)}
      className="
        group flex items-center gap-2 rounded-xl px-4 py-2.5
        text-sm font-medium text-slate-400
        transition-all duration-300
        hover:bg-white/5 hover:text-white
      "
    >
      <Menu className="h-4 w-4 text-slate-500 transition-transform duration-300 group-hover:rotate-90" />

      <span>More</span>

      <ChevronDown
        className={`
          h-3.5 w-3.5 transition-transform duration-300
          ${moreOpen ? 'rotate-180' : ''}
        `}
      />
    </button>

    {moreOpen && (
      <div
        className="
          absolute left-0 top-full z-50 mt-3 w-56
          overflow-hidden rounded-2xl
          border border-white/10
          bg-[#0f172a]/95
          p-2
          shadow-2xl shadow-black/40
          backdrop-blur-xl
        "
      >
        {navigation.slice(4).map((item) => {
          const Icon = item.icon
          const active = activePage === item.id

          return (
            <button
              key={item.id}
              onClick={() => {
                goTo(item.id as Page)
                setMoreOpen(false)
              }}
              className={`
                flex w-full items-center gap-3 rounded-xl px-3 py-3
                text-sm transition-all duration-200
                ${
                  active
                    ? 'bg-indigo-500/15 text-white'
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }
              `}
            >
              <Icon
                className={`h-4 w-4 ${
                  active ? 'text-cyan-400' : 'text-slate-500'
                }`}
              />

              <span>{item.label}</span>
            </button>
          )
        })}
      </div>
    )}
  </div>

</nav>

    {/* Right Side */}
    <div className="flex items-center gap-3">

      {/* Producer / Buyer */}
      <div className="hidden items-center rounded-xl border border-indigo-400/15 bg-[#0d1428]/90 p-1 shadow-lg shadow-indigo-950/30 backdrop-blur-md sm:flex">
        <button
          onClick={() => setBuyerMode(false)}
          className={`rounded-lg px-3 py-2 text-xs font-semibold transition-all ${
            !buyerMode
              ? 'bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow-lg shadow-indigo-500/20'
              : 'text-slate-400 hover:text-indigo-300'
          }`}
        >
          I'm a Producer
        </button>

        <button
          onClick={() => setBuyerMode(true)}
          className={`rounded-lg px-3 py-2 text-xs font-semibold transition-all ${
            buyerMode
              ? 'bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow-lg shadow-indigo-500/20'
              : 'text-slate-400 hover:text-indigo-300'
          }`}
        >
          I'm a Buyer
        </button>
      </div>

      {/* Notifications */}
      <button className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700/60 bg-[#0d1428] text-slate-400 transition-all duration-300 hover:border-indigo-400/40 hover:bg-indigo-500/10 hover:text-white">
        <Bell className="h-4 w-4" />
        <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
      </button>

      {/* Profile */}
      <button className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-bold text-white shadow-lg shadow-indigo-500/20 transition-transform duration-300 hover:scale-105">
        AJ
      </button>

      {/* Mobile menu */}
      <button
        onClick={() => setMobileMenu(!mobileMenu)}
        className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700/60 text-slate-300 lg:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>
    </div>
  </div>

  {/* Mobile Navigation */}
  {mobileMenu && (
    <div className="border-t border-slate-800/60 bg-[#07111f] px-5 py-4 lg:hidden">
      <div className="grid grid-cols-2 gap-2">
        {navigation.map((item) => {
          const Icon = item.icon

          return (
            <button
              key={item.id}
              onClick={() => goTo(item.id as Page)}
              className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium transition-all ${
                activePage === item.id
                  ? 'bg-indigo-500/15 text-white'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </button>
          )
        })}
      </div>
    </div>
  )}
</header>

      {/* Main */}
      <div className="min-h-screen">

        {/* Page content */}
        <main className="mx-auto max-w-[1440px] px-5 py-8 md:px-8 lg:px-10">
          {activePage === 'dashboard' && (
            <Dashboard onFindBuyer={() => goTo('find-buyer')} />
          )}

          {activePage === 'find-buyer' && <FindBuyer />}
          {activePage === 'list-waste' && <ListWaste />}
          {activePage === 'browse-waste' && <BrowseWaste />}
          {activePage === 'impact' && <Impact />}
          {activePage === 'history' && <History buyerMode={buyerMode} />}
          {activePage === 'safety' && <Safety />}
          {activePage === 'about' && <About />}
        </main>
      </div>
    </div>
  )
}

/* ---------------- Dashboard ---------------- */
function Dashboard({
  onFindBuyer,
}: {
  onFindBuyer: () => void
}) {
  const [stats, setStats] = useState<any>(null)
  const [recentMatches, setRecentMatches] = useState<any[]>([])

  useEffect(() => {
    getDashboardStats()
      .then(setStats)
      .catch((err) => console.error('Failed to load stats:', err))
    getMatchHistory()
      .then(setRecentMatches)
      .catch((err) => console.error('Failed to load matches:', err))
  }, [])

  const displayStats = stats
    ? [
        { label: 'Waste Diverted', value: stats.waste_diverted_kg.toLocaleString(), unit: 'kg', icon: Recycle },
        { label: 'CO₂ Avoided', value: stats.co2_avoided_kg.toLocaleString(), unit: 'kg CO₂e', icon: Leaf },
        { label: 'Economic Value', value: `₹${stats.economic_value_inr.toLocaleString()}`, unit: '', icon: CircleDollarSign },
        { label: 'Successful Matches', value: stats.successful_matches.toString(), unit: '', icon: CheckCircle2 },
      ]
    : []

  return (
    <div className="space-y-8">
      {/* Hero */}
      <section
        className="
          hero-3d
          relative
          overflow-hidden
          rounded-[28px]
          border border-white/10
          bg-gradient-to-br
          from-[#15112d]
          via-[#0d1024]
          to-[#071522]
          px-6 py-10
          text-white
          shadow-[0_0_80px_rgba(139,92,246,0.18)]
          md:px-10
          md:py-14
        "
      >
        <div className="relative z-10 grid items-center gap-12 lg:grid-cols-2">
          <div>
            

            <h1 className="max-w-2xl text-4xl font-bold tracking-[-0.04em] text-white md:text-6xl md:leading-[1.02]">
              Turn industrial
              <br />
              waste into{" "}
              <span className="bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">
                value.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-7 text-slate-400 md:text-lg">
              TradeScrap connects industrial waste with businesses that can reuse it — turning unused material into economic and environmental value.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                onClick={onFindBuyer}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 px-6 py-3 text-sm font-bold text-white shadow-[0_0_30px_rgba(139,92,246,0.35)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_45px_rgba(34,211,238,0.35)]"
              >
                Analyze My Waste
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-500">
              <span>✓ Natural language input</span>
              <span>✓ Semantic matching</span>
              <span>✓ Environmental impact</span>
            </div>
          </div>

          <div className="relative flex min-h-[460px] items-center justify-center lg:min-h-[520px]">
            <div className="ts-3d-stage" aria-hidden="true">
              <div className="ts-atmosphere" />
              <div className="ts-globe">
                <div className="ts-globe-surface" />
                <div className="ts-meridian ts-meridian-1" />
                <div className="ts-meridian ts-meridian-2" />
                <div className="ts-meridian ts-meridian-3" />
                <div className="ts-meridian ts-meridian-4" />
                <div className="ts-meridian ts-meridian-5" />
                <div className="ts-meridian ts-meridian-6" />
                <div className="ts-latitude ts-latitude-1" />
                <div className="ts-latitude ts-latitude-2" />
                <div className="ts-latitude ts-latitude-3" />
                <div className="ts-latitude ts-latitude-4" />
                <div className="ts-latitude ts-latitude-5" />
                <span className="ts-node ts-node-1" />
                <span className="ts-node ts-node-2" />
                <span className="ts-node ts-node-3" />
                <span className="ts-node ts-node-4" />
                <span className="ts-node ts-node-5" />
                <span className="ts-node ts-node-6" />
                <div className="ts-core"></div>
              </div>
              <div className="ts-orbit ts-orbit-a"><span /></div>
              <div className="ts-orbit ts-orbit-b"><span /></div>
              <div className="ts-orbit ts-orbit-c"><span /></div>
              <span className="ts-particle ts-particle-1" />
              <span className="ts-particle ts-particle-2" />
              <span className="ts-particle ts-particle-3" />
              <span className="ts-particle ts-particle-4" />
              <div className="ts-info-card ts-info-card-top">
                <p className="ts-card-label">AI MATCHING ENGINE</p>
                <p className="ts-card-title">Waste → Reuse → Buyer</p>
                <p className="ts-card-copy">Semantic compatibility analysis</p>
              </div>
              <div className="ts-info-card ts-info-card-bottom">
                <div>
                  <p className="ts-card-label">EXAMPLE MATCH</p>
                  <p className="ts-card-title">Cotton Textile Waste</p>
                  <p className="ts-card-copy">Top buyer • 18 km away</p>
                </div>
                <strong className="ts-match-score">92%</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {displayStats.length === 0 && (
          <p className="text-sm text-gray-400">Loading stats...</p>
        )}
        {displayStats.map((stat) => {
          const Icon = stat.icon
          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-[#2a3150] bg-[#11182d] p-5 shadow-[0_12px_30px_rgba(0,0,0,0.35)] transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_20px_45px_rgba(99,102,241,0.22)]"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf6ef]">
                <Icon className="h-5 w-5 text-[#23834d]" />
              </div>
              <p className="mt-5 text-xs font-medium text-gray-400">{stat.label}</p>
              <div className="mt-1 flex items-baseline gap-1">
                <span className="text-2xl font-bold tracking-tight">{stat.value}</span>
                <span className="text-xs text-gray-400">{stat.unit}</span>
              </div>
            </div>
          )
        })}
      </section>

      {/* How it works */}
      <section>
        <div className="mb-4">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#318455]">Simple workflow</p>
          <h2 className="mt-1 text-xl font-bold">How TradeScrap works</h2>
        </div>
        <div className="grid gap-3 md:grid-cols-5">
          {[
            ['01', 'Describe', 'Tell us about your waste'],
            ['02', 'Understand', 'AI identifies the material'],
            ['03', 'Match', 'Find suitable reuse opportunities'],
            ['04', 'Impact', 'Estimate money and CO₂ benefit'],
            ['05', 'Connect', 'Take the next step with a buyer'],
          ].map(([number, title, description], index) => (
            <div key={number} className="rounded-2xl border border-[#e2eae4] bg-white p-5">
              <span className="text-xs font-bold text-[#9ab6a1]">{number}</span>
              <h3 className="mt-5 text-sm font-bold">{title}</h3>
              <p className="mt-1 text-xs leading-5 text-gray-400">{description}</p>
              {index < 4 && <ArrowRight className="mt-5 hidden h-4 w-4 text-[#bdd0c1] md:block" />}
            </div>
          ))}
        </div>
      </section>

      {/* Recent matches */}
      <section>
        <div className="mb-4 flex items-end justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#318455]">Recent activity</p>
            <h2 className="mt-1 text-xl font-bold">Latest matches</h2>
          </div>
          <button onClick={onFindBuyer} className="hidden items-center gap-1 text-xs font-bold text-[#23834d] sm:flex">
            Find another buyer
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>
        <div className="overflow-hidden rounded-2xl border border-[#e2eae4] bg-white">
          <div className="hidden grid-cols-[1.4fr_1.2fr_0.6fr_0.8fr_0.8fr] border-b border-[#edf1ee] bg-[#fafcfb] px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-gray-400 md:grid">
            <span>Material</span>
            <span>Buyer</span>
            <span>Match</span>
            <span>Benefit</span>
            <span>CO₂ avoided</span>
          </div>

          {recentMatches.length === 0 && (
            <p className="px-5 py-4 text-sm text-gray-400">No matches yet.</p>
          )}

          {recentMatches.map((match) => (
            <div
              key={match.id}
              className="grid gap-3 border-b border-[#edf1ee] px-5 py-4 last:border-0 md:grid-cols-[1.4fr_1.2fr_0.6fr_0.8fr_0.8fr] md:items-center"
            >
              <p className="text-sm font-semibold">{match.material}</p>
              <p className="flex items-center gap-1.5 text-xs font-medium text-gray-600">
                {match.buyer}
                {match.buyer_verified && <VerifiedBadge />}
              </p>
              <span className="w-fit rounded-full bg-[#edf7ef] px-2.5 py-1 text-xs font-bold text-[#237947]">
                {match.match_score}%
              </span>
              <p className="text-sm font-bold">₹{match.benefit_inr}</p>
              <p className="text-xs font-medium text-gray-500">{match.co2_avoided_kg} kg CO₂e</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

/* ---------------- Find Buyer ---------------- */

function FindBuyer() {
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [transcribing, setTranscribing] = useState(false)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mediaRecorder = new MediaRecorder(stream)
      audioChunksRef.current = []

      mediaRecorder.ondataavailable = (e) => {
        audioChunksRef.current.push(e.data)
      }

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' })
        stream.getTracks().forEach((track) => track.stop())
        setTranscribing(true)
        try {
          const result = await transcribeAudio(audioBlob)
          setDescription(result.text)
        } catch (err) {
          console.error('Transcription failed:', err)
          alert('Could not transcribe audio. Please try again.')
        } finally {
          setTranscribing(false)
        }
      }

      mediaRecorderRef.current = mediaRecorder
      mediaRecorder.start()
      setIsRecording(true)
    } catch (err) {
      console.error('Microphone access denied:', err)
      alert('Microphone access is required for voice input.')
    }
  }

  const stopRecording = () => {
    mediaRecorderRef.current?.stop()
    setIsRecording(false)
  }

  const search = () => {
    if (!description.trim()) return

    setLoading(true)

    setTimeout(() => {
      setLoading(false)
      setSearched(true)
    }, 1200)
  }

  return (
    <div className="mx-auto max-w-5xl space-y-7">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#318455]">
          AI matching
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">
          Find a buyer for your waste
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Describe your waste naturally. No waste codes or technical knowledge
          required.
        </p>
      </div>

      <div className="rounded-[24px] border border-[#dfe9e1] bg-white p-5 shadow-sm md:p-7">
        <div className="mb-4 flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#edf6ef]">
            <Sparkles className="h-4 w-4 text-[#23834d]" />
          </div>
          <div>
            <p className="text-sm font-bold">Describe your waste</p>
            <p className="text-[11px] text-gray-400">
              TradeScrap will analyze it automatically.
            </p>
          </div>
        </div>

        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={5}
          placeholder="Example: We generate around 200 kg of cotton scraps every week..."
          className="w-full resize-none rounded-2xl border border-[#dfe7e1] bg-[#fafcfb] p-4 text-sm outline-none transition placeholder:text-gray-400 focus:border-[#6aa27b] focus:ring-4 focus:ring-[#e8f3ea]"
        />

        <div className="mt-3 flex flex-wrap gap-2">
          {['Cotton scraps', 'Plastic packaging', 'Aluminium shavings', 'Spent grain'].map(
            (example) => (
              <button
                key={example}
                onClick={() => setDescription(example)}
                className="rounded-full border border-[#dce6df] px-3 py-1.5 text-[11px] font-medium text-gray-500 hover:border-[#9abb9f] hover:text-[#237947]"
              >
                {example}
              </button>
            ),
          )}
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <input
            placeholder="Quantity"
            className="rounded-xl border border-[#dfe7e1] bg-[#fafcfb] px-4 py-3 text-sm outline-none focus:border-[#6aa27b]"
          />
          <input
            placeholder="Frequency e.g. weekly"
            className="rounded-xl border border-[#dfe7e1] bg-[#fafcfb] px-4 py-3 text-sm outline-none focus:border-[#6aa27b]"
          />
          <input
            placeholder="Location"
            className="rounded-xl border border-[#dfe7e1] bg-[#fafcfb] px-4 py-3 text-sm outline-none focus:border-[#6aa27b]"
          />
        </div>

        <button
          onClick={search}
          disabled={loading}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#173d2b] py-3.5 text-sm font-bold text-white transition hover:bg-[#205039] disabled:opacity-60"
        >
          {loading ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              Analyzing your waste...
            </>
          ) : (
            <>
              Find Matches
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </div>

      {searched && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#dce9df] bg-[#f1f8f2] p-5">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-5 w-5 text-[#27824b]" />
              <div>
                <p className="text-sm font-bold">Analysis complete</p>
                <p className="text-xs text-gray-500">
                  3 potential buyers found for your waste.
                </p>
              </div>
            </div>
          </div>

          {recentMatches.map((match) => (
            <div
              key={match.buyer}
              className="rounded-2xl border border-[#e1e9e3] bg-white p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="rounded-full bg-[#eaf6ed] px-2.5 py-1 text-[10px] font-bold text-[#247747]">
                    {match.score}% MATCH
                  </span>
                  <h3 className="mt-3 text-lg font-bold">{match.buyer}</h3>
                  <p className="mt-1 text-xs text-gray-400">
                    Textile Recycling · {match.distance}
                  </p>
                </div>

                <button className="rounded-xl border border-[#dbe5dd] px-4 py-2 text-xs font-bold text-[#237947] hover:bg-[#f5faf6]">
                  Why this match?
                </button>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
                <MiniMetric label="Match score" value={`${match.score}%`} />
                <MiniMetric label="Distance" value={match.distance} />
                <MiniMetric label="Benefit" value={match.benefit} />
                <MiniMetric label="CO₂ avoided" value={match.co2} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function MiniMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-[#f7faf8] p-3">
      <p className="text-[10px] text-gray-400">{label}</p>
      <p className="mt-1 text-sm font-bold">{value}</p>
    </div>
  )
}

/* ---------------- Other Pages ---------------- */

function ListWaste() {
  const [description, setDescription] = useState('')
  const [quantity, setQuantity] = useState('')
  const [frequency, setFrequency] = useState('')
  const [location, setLocation] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [clarificationQuestion, setClarificationQuestion] = useState<string | null>(null)
  const [clarificationAnswer, setClarificationAnswer] = useState('')

  const [isRecording, setIsRecording] = useState(false)
  const [transcribing, setTranscribing] = useState(false)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mediaRecorder = new MediaRecorder(stream)
      audioChunksRef.current = []

      mediaRecorder.ondataavailable = (e) => {
        audioChunksRef.current.push(e.data)
      }

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' })
        stream.getTracks().forEach((track) => track.stop())
        setTranscribing(true)
        try {
          const result = await transcribeAudio(audioBlob)
          setDescription(result.text)
        } catch (err) {
          console.error('Transcription failed:', err)
          alert('Could not transcribe audio. Please try again.')
        } finally {
          setTranscribing(false)
        }
      }

      mediaRecorderRef.current = mediaRecorder
      mediaRecorder.start()
      setIsRecording(true)
    } catch (err) {
      console.error('Microphone access denied:', err)
      alert('Microphone access is required for voice input.')
    }
  }

  const stopRecording = () => {
    mediaRecorderRef.current?.stop()
    setIsRecording(false)
  }

  const submitListing = async (finalDescription: string) => {
    setSubmitting(true)
    try {
      const res = await createWaste({
        producer_id: 1,
        description: finalDescription,
        quantity_kg: parseFloat(quantity),
        frequency,
        location,
      })

      if (res.needs_clarification) {
        setClarificationQuestion(res.question)
        return
      }

      setSuccess(true)
      setClarificationQuestion(null)
      setClarificationAnswer('')
      setDescription('')
      setQuantity('')
      setFrequency('')
      setLocation('')
    } catch (err) {
      console.error('Failed to publish listing:', err)
    } finally {
      setSubmitting(false)
    }
  }

  const handlePublish = () => {
    if (!description || !quantity || !location) return
    submitListing(description)
  }

  const handleClarificationSubmit = () => {
    if (!clarificationAnswer.trim()) return
    const combined = `${description} (${clarificationAnswer.trim()})`
    setDescription(combined)
    submitListing(combined)
  }

  return (
    <SimplePage
      eyebrow="Producer"
      title="List your waste"
      description="Create a waste listing that potential buyers can discover."
      icon={<Package className="h-6 w-6" />}
    >
      <div className="grid gap-4 md:grid-cols-2">
        <label className="block">
          <span className="mb-2 block text-xs font-semibold text-gray-500">Waste description</span>
          <div className="flex gap-2">
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. 200 kg cotton scraps"
              className="w-full rounded-xl border border-[#dfe7e1] bg-[#fafcfb] px-4 py-3 text-sm outline-none focus:border-[#6aa27b]"
            />
            <button
              type="button"
              onClick={isRecording ? stopRecording : startRecording}
              disabled={transcribing}
              className={`flex shrink-0 items-center justify-center rounded-xl border px-3 transition disabled:opacity-60 ${
                isRecording
                  ? 'animate-pulse border-red-300 bg-red-50 text-red-600'
                  : 'border-[#dfe7e1] bg-[#fafcfb] text-[#237947] hover:bg-[#edf6ef]'
              }`}
              title={isRecording ? 'Stop recording' : 'Speak your waste description — any language'}
            >
              {transcribing ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#237947]/30 border-t-[#237947]" />
              ) : (
                <Mic className="h-4 w-4" />
              )}
            </button>
          </div>
        </label>
        <label className="block">
          <span className="mb-2 block text-xs font-semibold text-gray-500">Quantity (kg)</span>
          <input
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder="200"
            className="w-full rounded-xl border border-[#dfe7e1] bg-[#fafcfb] px-4 py-3 text-sm outline-none focus:border-[#6aa27b]"
          />
        </label>
        <label className="block">
          <span className="mb-2 block text-xs font-semibold text-gray-500">Frequency</span>
          <input
            value={frequency}
            onChange={(e) => setFrequency(e.target.value)}
            placeholder="Every week"
            className="w-full rounded-xl border border-[#dfe7e1] bg-[#fafcfb] px-4 py-3 text-sm outline-none focus:border-[#6aa27b]"
          />
        </label>
        <label className="block">
          <span className="mb-2 block text-xs font-semibold text-gray-500">Location</span>
          <input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Bengaluru"
            className="w-full rounded-xl border border-[#dfe7e1] bg-[#fafcfb] px-4 py-3 text-sm outline-none focus:border-[#6aa27b]"
          />
        </label>
      </div>

      <button
        onClick={handlePublish}
        disabled={submitting}
        className="mt-5 rounded-xl bg-[#173d2b] px-5 py-3 text-sm font-bold text-white disabled:opacity-60"
      >
        {submitting ? 'Publishing...' : 'Publish Waste Listing'}
      </button>

      {clarificationQuestion && (
        <div className="mt-4 rounded-2xl border border-[#f1d59f] bg-[#fffaf0] p-4">
          <p className="text-sm font-semibold text-[#76551c]">
            Quick question before we publish this:
          </p>
          <p className="mt-1 text-sm text-[#8d7549]">{clarificationQuestion}</p>
          <div className="mt-3 flex gap-2">
            <input
              value={clarificationAnswer}
              onChange={(e) => setClarificationAnswer(e.target.value)}
              placeholder="Your answer..."
              className="w-full rounded-xl border border-[#f1d59f] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#b27b21]"
            />
            <button
              onClick={handleClarificationSubmit}
              disabled={submitting}
              className="shrink-0 rounded-xl bg-[#b27b21] px-4 py-2.5 text-xs font-bold text-white disabled:opacity-60"
            >
              Continue
            </button>
          </div>
        </div>
      )}

      {success && (
        <p className="mt-3 text-sm font-semibold text-[#237947]">
          Listing published! Check the Browse Waste page.
        </p>
      )}
    </SimplePage>
  )
}

function BrowseWaste() {
  const [listings, setListings] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [expandedId, setExpandedId] = useState<number | null>(null)

  useEffect(() => {
    browseWaste()
      .then(setListings)
      .catch((err) => console.error('Failed to load waste:', err))
      .finally(() => setLoading(false))
  }, [])

  return (
    <SimplePage
      eyebrow="Buyer marketplace"
      title="Browse available waste"
      description="Find industrial materials that could be reused in your operations."
      icon={<ShoppingBag className="h-6 w-6" />}
    >
      <div className="space-y-3">
        {loading && (
          <p className="text-sm text-gray-400">Loading listings...</p>
        )}

        {!loading && listings.length === 0 && (
          <p className="text-sm text-gray-400">
            No waste listings yet. Add one from the List Waste page.
          </p>
        )}

        {listings.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl border border-[#e2eae4] p-5"
          >
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="font-bold">{item.description}</p>
                <p className="mt-1 text-xs text-gray-400">
                  {item.quantity_kg} kg · {item.location}
                </p>
              </div>

              <button
                onClick={() =>
                  setExpandedId(expandedId === item.id ? null : item.id)
                }
                className="w-fit rounded-xl bg-[#edf6ef] px-4 py-2 text-xs font-bold text-[#237947]"
              >
                {expandedId === item.id ? 'Hide Details' : 'View Details'}
              </button>
            </div>

            {expandedId === item.id && (
              <div className="mt-4 grid gap-3 border-t border-[#edf1ee] pt-4 sm:grid-cols-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                    Category
                  </p>
                  <p className="mt-1 text-sm font-semibold capitalize">
                    {item.category || 'Unclassified'}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                    Status
                  </p>
                  <p className="mt-1 text-sm font-semibold capitalize">
                    {item.review_status}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                    Hazardous
                  </p>
                  <p className="mt-1 text-sm font-semibold">
                    {item.is_hazardous ? 'Yes — flagged for review' : 'No'}
                  </p>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </SimplePage>
  )
}

function Impact() {
  return (
    <SimplePage
      eyebrow="ESG & sustainability"
      title="Your Impact"
      description="Track estimated environmental and economic value generated through reuse."
      icon={<Leaf className="h-6 w-6" />}
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <ImpactCard title="Waste diverted" value="12,480 kg" />
        <ImpactCard title="CO₂ avoided" value="8,742 kg" />
        <ImpactCard title="Economic value" value="₹2.84L" />
      </div>

      <div className="mt-5 flex min-h-[240px] items-center justify-center rounded-2xl border border-dashed border-[#cbdacf] bg-[#fafcfb]">
        <div className="text-center">
          <BarChart3 className="mx-auto h-8 w-8 text-[#83a48d]" />
          <p className="mt-3 text-sm font-semibold">Impact analytics</p>
          <p className="mt-1 text-xs text-gray-400">
            Recharts visualizations will be added here.
          </p>
        </div>
      </div>
    </SimplePage>
  )
}
function VerifiedBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[#eaf6ed] px-2 py-0.5 text-[10px] font-bold text-[#237947]">
      <CheckCircle2 className="h-3 w-3" />
      Verified
    </span>
  )
}
function MatchMap({ matches }: { matches: any[] }) {
  const validMatches = matches.filter((m) => m.buyer_lat && m.buyer_lng)

  if (validMatches.length === 0) {
    return (
      <div className="mb-5 flex h-64 items-center justify-center rounded-2xl border border-dashed border-[#cbdacf] bg-[#fafcfb] text-sm text-gray-400">
        No location data available for these matches yet.
      </div>
    )
  }

  const center: [number, number] = [validMatches[0].buyer_lat, validMatches[0].buyer_lng]

  return (
    <div className="mb-5 overflow-hidden rounded-2xl border border-[#e2eae4]" style={{ height: 320 }}>
      <MapContainer center={center} zoom={9} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {validMatches.map((m) => (
          <Marker key={m.id} position={[m.buyer_lat, m.buyer_lng]}>
            <Popup>
              <strong>{m.buyer}</strong> {m.buyer_verified && '✅'}
              <br />
              {m.material}
              <br />
              {m.match_score}% match
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}

function History({ buyerMode }: { buyerMode: boolean }) {
  const [matches, setMatches] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [chatOpenId, setChatOpenId] = useState<number | null>(null)

  useEffect(() => {
    getMatchHistory()
      .then(setMatches)
      .catch((err) => console.error('Failed to load match history:', err))
      .finally(() => setLoading(false))
  }, [])

  return (
    <SimplePage
      eyebrow="Activity"
      title="Match History"
      description="Review previous waste searches and their estimated impact."
      icon={<FileText className="h-6 w-6" />}
    >
      {loading && <p className="text-sm text-gray-400">Loading...</p>}

      {!loading && matches.length === 0 && (
        <p className="text-sm text-gray-400">No matches yet.</p>
      )}
      {!loading && matches.length > 0 && <MatchMap matches={matches} />}

      {matches.map((match) => (
        <div
          key={match.id}
          className="border-b border-[#edf1ee] py-5 first:pt-0 last:border-0"
        >
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="font-semibold">{match.material}</p>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-gray-400">
                Matched with {match.buyer} · {match.created_at}
                {match.buyer_verified && <VerifiedBadge />}
              </p>
              {match.reasoning && (
                <p className="mt-2 max-w-xl text-xs leading-5 text-gray-300">
                  {match.reasoning}
                </p>
              )}
            </div>

            <div className="flex items-center gap-4 text-xs">
              <span className="font-bold text-[#247747]">
                {match.match_score}% match
              </span>
              <span className="font-semibold">₹{match.benefit_inr}</span>
              <button
                onClick={() =>
                  setChatOpenId(chatOpenId === match.id ? null : match.id)
                }
                className="rounded-lg border border-[#dbe5dd] px-3 py-1.5 text-[10px] font-bold text-[#237947]"
              >
                {chatOpenId === match.id ? 'Close Chat' : 'Chat'}
              </button>
            </div>
          </div>

          {chatOpenId === match.id && <MatchChat matchId={match.id} buyerMode={buyerMode} />}
        </div>
      ))}
    </SimplePage>
  )
}

function MatchChat({ matchId, buyerMode }: { matchId: number; buyerMode: boolean }) {
  const [messages, setMessages] = useState<any[]>([])
  const [text, setText] = useState('')
  const role: 'producer' | 'buyer' = buyerMode ? 'buyer' : 'producer'
  const [sending, setSending] = useState(false)

  const loadMessages = () => {
    getMessages(matchId)
      .then(setMessages)
      .catch((err) => console.error('Failed to load messages:', err))
  }

  useEffect(() => {
    loadMessages()
    const interval = setInterval(loadMessages, 3000)
    return () => clearInterval(interval)
  }, [matchId])

  const handleSend = async () => {
    if (!text.trim()) return
    setSending(true)
    try {
      await sendMessage(matchId, role, text.trim())
      setText('')
      loadMessages()
    } catch (err) {
      console.error('Failed to send message:', err)
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="mt-4 rounded-2xl border border-[#e2eae4] bg-[#fafcfb] p-4">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Chat</p>
        <span className="rounded-lg bg-[#173d2b] px-2 py-1 text-[10px] font-bold text-white capitalize">
          {role}
        </span>
      </div>

      <div className="max-h-56 space-y-2 overflow-y-auto">
        {messages.length === 0 && (
          <p className="text-xs text-gray-400">No messages yet. Say hello.</p>
        )}
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex ${m.sender_role === 'producer' ? 'justify-start' : 'justify-end'}`}
          >
            <div
              className={`max-w-[75%] rounded-xl px-3 py-2 text-xs shadow-sm ${
                m.sender_role === 'producer'
                  ? 'border border-gray-200 bg-gray-100 text-gray-800'
                  : 'bg-[#173d2b] text-white'
              }`}
            >
              <p>{m.content}</p>
              <p className={`mt-1 text-[9px] ${m.sender_role === 'producer' ? 'text-gray-500' : 'text-white/60'}`}>
                {m.sender_role} · {m.created_at}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3 flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Type a message..."
          className="w-full rounded-xl border border-[#dfe7e1] px-3 py-2 text-xs outline-none focus:border-[#6aa27b]"
          style={{ backgroundColor: '#ffffff', color: '#1f2937' }}
        />
        <button
          onClick={handleSend}
          disabled={sending}
          className="shrink-0 rounded-xl bg-[#173d2b] px-4 py-2 text-xs font-bold text-white disabled:opacity-60"
        >
          Send
        </button>
      </div>
    </div>
  )
}

function Safety() {
  const [pending, setPending] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getPendingWaste()
      .then(setPending)
      .catch((err) => console.error('Failed to load pending waste:', err))
      .finally(() => setLoading(false))
  }, [])

  return (
    <SimplePage
      eyebrow="Safety & compliance"
      title="Safety & Human Review"
      description="Potentially hazardous materials are paused for human review."
      icon={<ShieldCheck className="h-6 w-6" />}
    >
      <div className="rounded-2xl border border-[#f1d59f] bg-[#fffaf0] p-5">
        <div className="flex gap-4">
          <ShieldCheck className="h-6 w-6 shrink-0 text-[#b27b21]" />
          <div>
            <p className="font-bold text-[#76551c]">
              Human review is part of the workflow
            </p>
            <p className="mt-1 text-xs leading-5 text-[#8d7549]">
              Potentially hazardous descriptions are not automatically
              matched. They're paused here for manual review.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5 overflow-hidden rounded-2xl border border-[#e2eae4]">
        {loading && (
          <p className="p-4 text-sm text-gray-400">Loading...</p>
        )}

        {!loading && pending.length === 0 && (
          <p className="p-4 text-sm text-gray-400">
            Nothing pending review right now.
          </p>
        )}

        {pending.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between border-b border-[#edf1ee] p-4 last:border-0"
          >
            <div>
              <p className="text-sm font-semibold">{item.description}</p>
              <p className="mt-1 text-[11px] text-gray-400 capitalize">
                {item.category || 'Unclassified'} · {item.quantity_kg} kg
              </p>
            </div>

            <span className="rounded-full bg-[#fff0dc] px-3 py-1 text-[10px] font-bold text-[#9b671a]">
              PENDING REVIEW
            </span>
          </div>
        ))}
      </div>
    </SimplePage>
  )
}
function About() {
  return (
    <SimplePage
      eyebrow="About TradeScrap"
      title="Industrial waste. Smarter reuse."
      description="TradeScrap is a frontend prototype demonstrating an AI-powered industrial waste marketplace."
      icon={<Factory className="h-6 w-6" />}
    >
      <div className="grid gap-4 md:grid-cols-3">
        <ImpactCard title="Semantic matching" value="AI-ready" />
        <ImpactCard title="Explainable results" value="Transparent" />
        <ImpactCard title="Human safety review" value="Built in" />
      </div>
    </SimplePage>
  )
}

function SimplePage({
  eyebrow,
  title,
  description,
  icon,
  children,
}: {
  eyebrow: string
  title: string
  description: string
  icon: ReactNode
  children: ReactNode
}) {
  return (
    <div className="mx-auto max-w-5xl space-y-7">
      <div>
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#edf6ef] text-[#23834d]">
          {icon}
        </div>
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#318455]">
          {eyebrow}
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">{title}</h1>
        <p className="mt-2 max-w-2xl text-sm text-gray-500">{description}</p>
      </div>

      <div className="rounded-[24px] border border-[#e2eae4] bg-white p-5 md:p-7">
        {children}
      </div>
    </div>
  )
}



function ImpactCard({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-2xl bg-[#f7faf8] p-5">
      <p className="text-xs text-gray-400">{title}</p>
      <p className="mt-2 text-2xl font-bold">{value}</p>
    </div>
  )
}

export default App