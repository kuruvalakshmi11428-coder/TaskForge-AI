import { useEffect, useState } from 'react'
import {
  Play,
  Terminal,
  Activity,
  CheckCircle2,
  XCircle,
  LoaderCircle,
  Clock,
} from 'lucide-react'

interface JobLog {
  stage: string
  exit_code: number
  output: string
  errors: string
}

interface Job {
  id: string
  engine: string
  status: string
  current_stage: string | null
  duration_seconds: number
  logs: JobLog[]
  error: string | null
}

const engines = [
  {
    id: 'analysis',
    name: 'Repository Analysis',
    description: 'Analyze source files, functions and classes.',
  },
  {
    id: 'features',
    name: 'Feature Discovery',
    description: 'Discover potential extension opportunities.',
  },
  {
    id: 'baseline',
    name: 'Baseline Validation',
    description: 'Execute repository regression tests.',
  },
  {
    id: 'planning',
    name: 'Task Planning',
    description: 'Generate structured engineering task plans.',
  },
  {
    id: 'context',
    name: 'Context Extraction',
    description: 'Extract relevant source code and test context.',
  },
  {
    id: 'api_inventory',
    name: 'API Awareness',
    description: 'Inspect existing public APIs.',
  },
  {
    id: 'generation',
    name: 'AI Generation',
    description: 'Generate a proposal using the local AI model.',
  },
  {
  id: 'review',
  name: 'Proposal Quality Review',
  description: 'Evaluate generated feature specifications.',
},
]

export default function PipelineControl() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [error, setError] = useState('')
  const [starting, setStarting] = useState(false)

  const running = jobs.some(job => job.status === 'RUNNING')

  async function loadJobs() {
    try {
      const response = await fetch('/api/pipeline/jobs')

      if (!response.ok) {
        throw new Error('Unable to retrieve jobs')
      }

      const data = await response.json()
      setJobs(data.jobs.reverse())
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Connection failed'
      )
    }
  }

  useEffect(() => {
    void loadJobs()

    const timer = setInterval(() => {
      void loadJobs()
    }, 1500)

    return () => clearInterval(timer)
  }, [])

  async function runEngine(engine: string) {
    setError('')
    setStarting(true)

    try {
      const response = await fetch(
        `/api/pipeline/run/${engine}`,
        { method: 'POST' }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Execution failed')
      }

      await loadJobs()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Execution failed'
      )
    } finally {
      setStarting(false)
    }
  }

  return (
    <section>
      <div className="mb-8">
        <p className="mb-2 text-sm font-medium text-indigo-400">
          AUTOMATION WORKSPACE
        </p>

        <h2 className="text-3xl font-bold">
          Pipeline Control Center
        </h2>

        <p className="mt-2 text-zinc-400">
          Execute engineering workflows and monitor job results.
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-400">
          {error}
        </div>
      )}

      <div className="mb-6 rounded-xl border border-indigo-500/30 bg-indigo-500/5 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-bold">
              Full Analysis Pipeline
            </h3>

            <p className="mt-2 text-sm text-zinc-400">
              Execute all seven configured engines sequentially.
            </p>
          </div>

          <button
            disabled={running || starting}
            onClick={() => runEngine('full')}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 font-medium hover:bg-indigo-500 disabled:opacity-40"
          >
            {running || starting
              ? <LoaderCircle className="animate-spin" size={18} />
              : <Play size={18} />}

            {running || starting ? 'Executing...' : 'Run Pipeline'}
          </button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {engines.map(engine => (
          <div
            key={engine.id}
            className="rounded-xl border border-zinc-800 bg-[#121214] p-5"
          >
            <Activity className="mb-4 text-indigo-400" />

            <h3 className="font-semibold">{engine.name}</h3>

            <p className="mb-5 mt-2 text-sm text-zinc-500">
              {engine.description}
            </p>

            <button
              disabled={running || starting}
              onClick={() => runEngine(engine.id)}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-zinc-700 py-2 text-sm hover:bg-zinc-800 disabled:opacity-40"
            >
              <Play size={15} />
              Execute
            </button>
          </div>
        ))}
      </div>

      <div className="mt-8">
        <div className="mb-5 flex items-center gap-3">
          <Terminal className="text-indigo-400" />

          <h3 className="text-xl font-semibold">
            Execution History
          </h3>
        </div>

        {jobs.length === 0 && (
          <div className="rounded-xl border border-zinc-800 p-10 text-center text-zinc-500">
            No execution jobs available.
          </div>
        )}

        <div className="space-y-4">
          {jobs.map(job => (
            <div
              key={job.id}
              className="rounded-xl border border-zinc-800 bg-[#121214] p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h4 className="font-semibold capitalize">
                    {job.engine.replaceAll('_', ' ')}
                  </h4>

                  <p className="mt-1 font-mono text-xs text-zinc-500">
                    {job.id}
                  </p>
                </div>

                <div className="flex items-center gap-2 text-sm">
                  {job.status === 'COMPLETED' && (
                    <CheckCircle2 className="text-green-400" size={18} />
                  )}

                  {job.status === 'FAILED' && (
                    <XCircle className="text-red-400" size={18} />
                  )}

                  {job.status === 'RUNNING' && (
                    <LoaderCircle
                      className="animate-spin text-indigo-400"
                      size={18}
                    />
                  )}

                  {job.status}
                </div>
              </div>

              {job.current_stage && (
                <p className="mt-4 text-sm text-indigo-400">
                  Current stage: {job.current_stage}
                </p>
              )}

              {job.status !== 'RUNNING' && (
                <div className="mt-4 flex items-center gap-2 text-sm text-zinc-400">
                  <Clock size={15} />
                  {job.duration_seconds.toFixed(2)} seconds
                </div>
              )}

              {job.error && (
                <p className="mt-4 text-sm text-red-400">
                  {job.error}
                </p>
              )}

              {job.logs.map((log, index) => (
                <details
                  key={index}
                  className="mt-4 rounded-lg border border-zinc-800"
                >
                  <summary className="cursor-pointer p-3 text-sm">
                    {log.stage} — Exit code: {log.exit_code}
                  </summary>

                  <pre className="max-h-80 overflow-auto whitespace-pre-wrap bg-black/40 p-4 font-mono text-xs text-green-400">
                    {log.output || 'No output'}
                  </pre>

                  {log.errors && (
                    <pre className="whitespace-pre-wrap p-4 text-xs text-red-400">
                      {log.errors}
                    </pre>
                  )}
                </details>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}