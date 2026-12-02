import type { ModelNotice } from '../hooks/useModelReadiness'

export default function ModelReadinessNotice({ notice, startupMessage }: { notice: ModelNotice; startupMessage?: string }) {
  if (!notice) return null

  const messages = {
    waiting: `${startupMessage || 'The model is starting.'} We will let you know here when it is ready.`,
    checking: 'The model is unavailable. Checking whether it becomes available. We will let you know here when it is ready.',
    ready: 'Model is ready. You can check your article or claim now.',
    timeout: 'The model is taking longer than expected. Please try again later.',
    unavailable: 'Model readiness could not be checked. Please try again later.',
  }

  return (
    <div
      role='status'
      aria-live='polite'
      className={`mt-5 rounded-md border px-4 py-3 text-sm ${
        notice === 'ready'
          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
          : 'border-zinc-200 bg-zinc-50 text-zinc-700'
      }`}
    >
      {messages[notice]}
    </div>
  )
}
