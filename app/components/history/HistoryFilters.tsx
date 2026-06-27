'use client'
import { useArticleStore } from '@/app/store/useArticleStore'

const HistoryFilters = () => {
  const searchFilter = useArticleStore((state) => state.searchFilter)
  const setSearchFilter = useArticleStore((state) => state.setSearchFilter)

  return (
    <section className='rounded-md border border-zinc-200 bg-white p-4 shadow-sm'>
      <div className='w-full'>
        <label className='block w-full'>
          <span className='mb-1.5 block text-sm font-medium text-zinc-700'>
            Search
          </span>
          <input
            type='text'
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            placeholder='Search checked articles or claims'
            className='min-h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 outline-none transition placeholder:text-zinc-400 focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10'
          />
        </label>
      </div>
    </section>
  )
}

export default HistoryFilters
