import { useEffect, useState } from 'react'
import {
  Search,
  Download,
  ChevronDown,
  ChevronRight,
  RefreshCw,
  Database,
  AlertCircle,
} from 'lucide-react'

type RecordData = Record<string, unknown>

const modules: Record<string, {
  endpoint: string
  collection: string
  description: string
}> = {
  'Repository Explorer': {
    endpoint: '/api/repository',
    collection: 'files',
    description: 'Explore repository files, functions and classes.',
  },
  'Feature Discovery': {
    endpoint: '/api/features',
    collection: 'candidates',
    description: 'Explore potential software extension opportunities.',
  },
  'Task Planner': {
    endpoint: '/api/tasks',
    collection: 'plans',
    description: 'Inspect planned software engineering tasks.',
  },
  'AI Proposals': {
    endpoint: '/api/proposals',
    collection: 'proposals',
    description: 'Review AI-generated feature specifications.',
  },
  'Validation Lab': {
    endpoint: '/api/baseline',
    collection: '',
    description: 'Inspect baseline validation and test execution results.',
  },
  'API Explorer': {
    endpoint: '/api/public-apis',
    collection: 'components',
    description: 'Explore existing public APIs and documentation.',
  },
  'Reports': {
    endpoint: '/api/overview',
    collection: '',
    description: 'Inspect and export repository intelligence reports.',
  },
  'Proposal Reviews': {
  endpoint: '/api/reviews',
  collection: 'reviews',
  description: 'Inspect proposal quality scores and verification results.',
},
'Implementation Validation': {
  endpoint: '/api/implementation-validation',
  collection: '',
  description: 'Inspect feature and regression validation results.',
},
}

function formatKey(key: string) {
  return key
    .replaceAll('_', ' ')
    .replace(/\b\w/g, char => char.toUpperCase())
}

function ValueView({ value }: { value: unknown }) {
  if (value === null || value === undefined) {
    return <span className="text-zinc-500">Not available</span>
  }

  if (typeof value === 'boolean') {
    return (
      <span className={
        value ? 'text-green-400' : 'text-amber-400'
      }>
        {value ? 'Yes' : 'No'}
      </span>
    )
  }

  if (Array.isArray(value) || typeof value === 'object') {
    return (
      <pre className="max-h-96 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-black/40 p-4 font-mono text-xs leading-relaxed text-zinc-300">
        {JSON.stringify(value, null, 2)}
      </pre>
    )
  }

  return (
    <div className="whitespace-pre-wrap break-words text-sm leading-relaxed text-zinc-300">
      {String(value)}
    </div>
  )
}
function RecordCard({ item }: { item: RecordData }) {
  const [expanded, setExpanded] = useState(false)

  const proposal = item.proposal as RecordData | undefined

  const title = String(
    proposal?.title ||
    item.title ||
    item.name ||
    item.file ||
    item.function ||
    item.target_function ||
    item.id ||
    'Report details'
  )

  const subtitle = String(
    item.module ??
    item.target_module ??
    item.category ??
    item.task_id ??
    ''
  )




  return (
    <div className="overflow-hidden rounded-xl border border-zinc-800 bg-[#121214]">

      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center justify-between gap-4 p-5 text-left hover:bg-zinc-800/30"
      >
        <div className="min-w-0">
          <h3 className="break-words font-semibold text-zinc-100">
            {title}
          </h3>

          <p className="mt-1 break-words text-xs text-zinc-500">
            {subtitle}
          </p>
        </div>

        <div className="flex items-center gap-3">

          {typeof item.extension_score === 'number' && (
            <span className="rounded-lg bg-indigo-500/10 px-3 py-1 text-sm text-indigo-400">
              {item.extension_score}/100
            </span>
          )}

          {expanded
            ? <ChevronDown size={18} />
            : <ChevronRight size={18} />}
        </div>
      </button>

      {expanded && (
        <div className="space-y-5 border-t border-zinc-800 p-5">

          {Object.entries(item).map(([key, value]) => (
            <div key={key}>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                {formatKey(key)}
              </p>

              <ValueView value={value} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function ReportExplorer({
  page,
}: {
  page: string
}) {
  const config = modules[page]

  const [data, setData] = useState<RecordData | null>(null)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [limit, setLimit] = useState(30)
  const [revision, setRevision] = useState(0)

  const [endpoint, setEndpoint] = useState(config.endpoint)

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      setLoading(true)
      setError('')
      setData(null)

      try {
        const response = await fetch(endpoint, {
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error(`Request failed: ${response.status}`)
        }

        setData(await response.json())
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error ? err.message : 'Unknown error'
          )
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    void load()

    return () => controller.abort()
  }, [endpoint, revision])

  const records = data
    ? config.collection
      ? (data[config.collection] as RecordData[] ?? [])
      : [data]
    : []

  const filtered = records.filter(item =>
    JSON.stringify(item)
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  function download() {
    if (!data) return

    const blob = new Blob(
      [JSON.stringify(data, null, 2)],
      { type: 'application/json' }
    )

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = `${endpoint.split('/').pop()}.json`
    link.click()

    URL.revokeObjectURL(url)
  }

  return (
    <section>

      <div className="mb-8">
        <p className="mb-2 text-sm font-medium text-indigo-400">
          TASKFORGE INTELLIGENCE
        </p>

        <h2 className="text-3xl font-bold">{page}</h2>

        <p className="mt-2 text-zinc-400">
          {config.description}
        </p>
      </div>

      {page === 'Reports' && (
        <select
          value={endpoint}
          onChange={e => setEndpoint(e.target.value)}
          className="mb-5 w-full rounded-xl border border-zinc-800 bg-zinc-900 p-3"
        >
          <option value="/api/overview">Overview</option>
          <option value="/api/repository">Repository Analysis</option>
          <option value="/api/features">Feature Discovery</option>
          <option value="/api/tasks">Task Plans</option>
          <option value="/api/contexts">Source Contexts</option>
          <option value="/api/proposals">AI Proposals</option>
          <option value="/api/baseline">Baseline Validation</option>
          <option value="/api/public-apis">API Inventory</option>
        </select>
      )}

      <div className="mb-6 flex flex-wrap gap-3">

        <div className="flex min-w-48 flex-1 items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900 px-4">

          <Search size={18} className="text-zinc-500" />

          <input
            value={search}
            onChange={e => {
              setSearch(e.target.value)
              setLimit(30)
            }}
            placeholder={`Search ${page.toLowerCase()}...`}
            className="w-full bg-transparent py-3 text-sm outline-none"
          />
        </div>

        <button
          onClick={() => setRevision(value => value + 1)}
          disabled={loading}
          className="rounded-xl border border-zinc-700 px-4 py-3 hover:bg-zinc-800 disabled:opacity-50"
        >
          <RefreshCw size={18} />
        </button>

        <button
          onClick={download}
          disabled={!data}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-medium hover:bg-indigo-500 disabled:opacity-50"
        >
          <Download size={18} />
          Export JSON
        </button>
      </div>

      {loading && (
        <div className="py-16 text-center text-zinc-400">
          Loading report...
        </div>
      )}

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-5 text-red-400">
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      {!loading && !error && data && (
        <>
          <div className="mb-5 flex items-center gap-2 text-sm text-zinc-400">
            <Database size={16} />

            Showing {Math.min(limit, filtered.length)}
            {' of '}{filtered.length} records
          </div>

          <div className="space-y-3">
            {filtered.slice(0, limit).map((item, index) => (
              <RecordCard
                key={`${endpoint}-${search}-${index}`}
                item={item}
              />
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="rounded-xl border border-zinc-800 p-12 text-center text-zinc-500">
              No matching records found.
            </div>
          )}

          {filtered.length > limit && (
            <button
              onClick={() => setLimit(value => value + 30)}
              className="mt-6 w-full rounded-xl border border-zinc-700 p-3 text-sm hover:bg-zinc-800"
            >
              Load more records
            </button>
          )}
        </>
      )}
    </section>
  )
}