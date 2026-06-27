import HistoryView from '@/app/components/historyInstanceView/HistoryView'
import { notFound } from 'next/navigation'

type HistoryInstancePageProps = {
  params: Promise<{
    id: string
  }>
}

export default async function HistoryInstancePage({
  params,
}: HistoryInstancePageProps) {
  const { id } = await params
  const historyId = Number(id)

  if (!Number.isInteger(historyId) || historyId <= 0) {
    notFound()
  }

  return <HistoryView id={historyId} />
}
