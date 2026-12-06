
import PipelineControl from './components/PipelineControl'
import ReportExplorer from './components/ReportExplorer'
import { useEffect, useState } from 'react'
import {
  LayoutDashboard,
  GitBranch,
  Code2,
  BrainCircuit,
  ShieldCheck,
  Layers,
  FileJson,
  Activity,
  Cpu,
  Terminal,
  CheckCircle2,
  RefreshCw,
  Box,
  Workflow,
} from 'lucide-react'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

import { motion } from 'framer-motion'

interface Overview {
  repository: string
  base_commit: string
  python_files: number
  functions: number
  classes: number
  lines_of_code: number
  feature_candidates: number
  planned_tasks: number
  public_apis: number
  ai_proposals: number
  baseline_status: string
  validation_duration: number
  model: string
}

const navigation = [
  { name: 'Overview', icon: LayoutDashboard },
  { name: 'Repository Explorer', icon: GitBranch },
  { name: 'Feature Discovery', icon: Code2 },
  { name: 'Task Planner', icon: Workflow },
  { name: 'AI Proposals', icon: BrainCircuit },
  { name: 'Validation Lab', icon: ShieldCheck },
  { name: 'API Explorer', icon: Layers },
  { name: 'Reports', icon: FileJson },
  { name: 'Pipeline Control', icon: Terminal },
  { name: 'Proposal Reviews', icon: CheckCircle2 },
  { name: 'Implementation Validation', icon: Cpu },
]

function App() {
  const [data, setData] = useState<Overview | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [active, setActive] = useState('Overview')

  async function loadData() {
    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/overview')

      if (!response.ok) {
        throw new Error('Unable to connect to backend')
      }

      setData(await response.json())
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unknown error'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadData()
  }, [])

  const metrics = data
    ? [
        {
          label: 'Python Files',
          value: data.python_files,
          icon: FileJson,
          color: 'text-blue-400',
        },
        {
          label: 'Functions',
          value: data.functions,
          icon: Code2,
          color: 'text-violet-400',
        },
        {
          label: 'Classes',
          value: data.classes,
          icon: Box,
          color: 'text-cyan-400',
        },
        {
          label: 'Lines of Code',
          value: data.lines_of_code,
          icon: Terminal,
          color: 'text-emerald-400',
        },
        {
          label: 'Feature Candidates',
          value: data.feature_candidates,
          icon: Layers,
          color: 'text-amber-400',
        },
        {
          label: 'Planned Tasks',
          value: data.planned_tasks,
          icon: Workflow,
          color: 'text-pink-400',
        },
        {
          label: 'Public APIs',
          value: data.public_apis,
          icon: GitBranch,
          color: 'text-indigo-400',
        },
        {
          label: 'AI Proposals',
          value: data.ai_proposals,
          icon: BrainCircuit,
          color: 'text-purple-400',
        },
      ]
    : []

  const chartData = data
    ? [
        { name: 'Functions', count: data.functions },
        { name: 'Classes', count: data.classes },
        { name: 'Candidates', count: data.feature_candidates },
        { name: 'Public APIs', count: data.public_apis },
        { name: 'Files', count: data.python_files },
      ]
    : []

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100">

      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-zinc-800 bg-[#101012] lg:flex">

        <div className="flex items-center gap-3 border-b border-zinc-800 p-6">
          <div className="rounded-xl bg-indigo-600 p-3">
            <BrainCircuit size={25} />
          </div>

          <div>
            <h1 className="text-lg font-bold">TaskForge AI</h1>
            <p className="text-xs text-zinc-500">
              Developer Intelligence
            </p>
          </div>
        </div>

        <div className="px-5 pb-2 pt-7 text-xs font-semibold tracking-widest text-zinc-500">
          WORKSPACE
        </div>

        <nav className="space-y-1 px-3">
          {navigation.map(({ name, icon: Icon }) => (
            <button
              key={name}
              onClick={() => setActive(name)}
              className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm transition ${
                active === name
                  ? 'bg-indigo-500/15 text-indigo-400'
                  : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'
              }`}
            >
              <Icon size={18} />
              {name}
            </button>
          ))}
        </nav>

        <div className="mt-auto border-t border-zinc-800 p-5">
          <div className="flex items-center gap-2 text-sm">
            <span className={`h-2 w-2 rounded-full ${
              data && !error ? 'bg-green-500' : 'bg-zinc-500'
            }`} />
            {data && !error ? 'Backend connected' : 'Backend unavailable'}
          </div>

          <p className="mt-2 text-xs text-zinc-500">
            TaskForge AI · v1.0.0
          </p>
        </div>
      </aside>

      {/* Main workspace */}
      <main className="lg:ml-64">

        <header className="flex items-center justify-between border-b border-zinc-800 px-6 py-4">
          <div className="flex items-center gap-2 text-sm text-zinc-400">
            Workspace / <span className="text-white">{active}</span>
          </div>

          <button
            onClick={loadData}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-zinc-700 px-4 py-2 text-sm hover:bg-zinc-800 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? 'animate-spin' : ''}
            />
            Refresh
          </button>
        </header>

        <div className="p-6 lg:p-8">

          <select
            value={active}
            onChange={(e) => setActive(e.target.value)}
            className="mb-6 w-full rounded-lg border border-zinc-700 bg-zinc-900 p-3 lg:hidden"
          >
            {navigation.map(({ name }) => (
              <option key={name}>{name}</option>
            ))}
          </select>

          {error && (
            <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-400">
              {error}
            </div>
          )}

          {loading && !data && (
            <div className="p-12 text-center text-zinc-400">
              Loading repository intelligence...
            </div>
          )}

          {active === 'Overview' && data && (
            <>
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8"
              >
                <p className="mb-2 text-sm font-medium text-indigo-400">
                  REPOSITORY INTELLIGENCE PLATFORM
                </p>

                <h2 className="text-3xl font-bold">
                  Engineering Overview
                </h2>

                <p className="mt-2 text-zinc-400">
                  Analyze repositories, discover features and
                  evaluate software engineering tasks.
                </p>
              </motion.div>

              {/* Repository information */}
              <div className="mb-6 rounded-xl border border-zinc-800 bg-zinc-900/60 p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="rounded-xl bg-zinc-800 p-4">
                      <GitBranch size={28} />
                    </div>

                    <div>
                      <p className="text-sm text-zinc-500">
                        Active repository
                      </p>

                      <h3 className="text-xl font-bold">
                        {data.repository}
                      </h3>

                      <p className="mt-1 break-all font-mono text-xs text-zinc-500">
                        {data.base_commit}
                      </p>
                    </div>
                  </div>

                  <div className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm ${
                    data.baseline_status === 'PASSED'
                      ? 'bg-green-500/10 text-green-400'
                      : 'bg-red-500/10 text-red-400'
                  }`}>
                    <ShieldCheck size={16} />
                    Baseline {data.baseline_status}
                  </div>
                </div>
              </div>

              {/* Metrics */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {metrics.map(({ label, value, icon: Icon, color }, i) => (
                  <motion.div
                    key={label}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="rounded-xl border border-zinc-800 bg-[#121214] p-5 transition hover:border-indigo-500/50"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-zinc-400">
                        {label}
                      </span>

                      <Icon size={20} className={color} />
                    </div>

                    <div className="mt-4 text-3xl font-bold">
                      {value.toLocaleString()}
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Charts and AI status */}
              <div className="mt-6 grid gap-6 xl:grid-cols-3">

                <div className="rounded-xl border border-zinc-800 bg-[#121214] p-6 xl:col-span-2">
                  <h3 className="text-lg font-semibold">
                    Repository Composition
                  </h3>

                  <p className="mb-6 mt-1 text-sm text-zinc-500">
                    Analysis from repository reports
                  </p>

                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={chartData}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#27272a"
                        vertical={false}
                      />

                      <XAxis
                        dataKey="name"
                        stroke="#71717a"
                        fontSize={12}
                      />

                      <YAxis stroke="#71717a" fontSize={12} />

                      <Tooltip
                        contentStyle={{
                          background: '#18181b',
                          border: '1px solid #3f3f46',
                          borderRadius: 10,
                        }}
                      />

                      <Bar
                        dataKey="count"
                        fill="#818cf8"
                        radius={[6, 6, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="rounded-xl border border-zinc-800 bg-[#121214] p-6">
                  <div className="flex items-center gap-3">
                    <Cpu className="text-indigo-400" />

                    <h3 className="text-lg font-semibold">
                      AI Engine
                    </h3>
                  </div>

                  <div className="mt-6 space-y-5">
                    <div>
                      <p className="text-xs text-zinc-500">MODEL</p>
                      <p className="mt-1 font-mono text-sm">
                        {data.model}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-zinc-500">PROVIDER</p>
                      <p className="mt-1">Ollama · Local inference</p>
                    </div>

                    <div>
                      <p className="text-xs text-zinc-500">GENERATED PROPOSALS</p>
                      <p className="mt-1 text-2xl font-bold">
                        {data.ai_proposals}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-zinc-500">BASELINE VALIDATION TIME</p>
                      <p className="mt-1 text-2xl font-bold">
                        {data.validation_duration.toFixed(2)}s
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* System status */}
              <div className="mt-6 rounded-xl border border-zinc-800 bg-[#121214] p-6">
                <div className="mb-5 flex items-center gap-3">
                  <Activity className="text-green-400" />

                  <h3 className="text-lg font-semibold">
                    Pipeline Status
                  </h3>
                </div>

                {[
                  'Repository Analysis Report',
                  'Feature Discovery Report',
                  'Task Planning Report',
                  'Public API Inventory',
                  'AI Proposal Reports',
                ].map((item) => (
                  <div
                    key={item}
                    className="flex items-center justify-between border-b border-zinc-800 py-3 last:border-0"
                  >
                    <span className="text-sm text-zinc-300">
                      {item}
                    </span>

                    <span className="flex items-center gap-2 text-sm text-green-400">
                      <CheckCircle2 size={15} />
                      Available
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
          {active === 'Pipeline Control' && (
  <PipelineControl />
)}

{active !== 'Overview' && active !== 'Pipeline Control' && (
  <ReportExplorer
    key={active}
    page={active}
  />
)}

          
        </div>
      </main>
    </div>
  )
}

export default App