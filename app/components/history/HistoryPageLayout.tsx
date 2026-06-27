import AuthNav from '../AuthNav'
import ProtectedContent from '../ProtectedContent'
import HistoryFilters from './HistoryFilters'
import HistoryList from './HistoryList'

const HistoryPageLayout = () => {
  return (
    <main className='flex min-h-screen flex-col bg-zinc-50 text-zinc-950'>
      <header className='border-b border-zinc-200 bg-white px-6 py-5'>
        <div className='flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between'>
          <div>
            <h1 className='text-xl font-semibold'>Fact-check history</h1>
          </div>
          <AuthNav />
        </div>
      </header>

      <ProtectedContent>
        <section className='flex flex-1 justify-center px-6 py-10'>
          <div className='w-full max-w-6xl space-y-6'>
            <HistoryFilters />
            <HistoryList />
          </div>
        </section>
      </ProtectedContent>
    </main>
  )
}

export default HistoryPageLayout
