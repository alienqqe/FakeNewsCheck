const summaryItems = [
  { label: 'Total checks', value: '24' },
  { label: 'Supported claims', value: '13' },
  { label: 'Refuted claims', value: '4' },
  { label: 'Need review', value: '7' },
]

const HistorySummary = () => {
  return (
    <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-4'>
      {summaryItems.map((item) => (
        <div
          key={item.label}
          className='rounded-md border border-zinc-200 bg-white p-4 shadow-sm'
        >
          <p className='text-sm text-zinc-500'>{item.label}</p>
          <p className='mt-2 text-2xl font-semibold text-zinc-950'>
            {item.value}
          </p>
        </div>
      ))}
    </div>
  )
}

export default HistorySummary
