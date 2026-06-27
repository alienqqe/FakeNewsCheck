import AuthNav from './components/AuthNav'
import FactCheckSection from './components/FactCheckSection'

export default function Home() {
  return (
    <main className='flex min-h-screen flex-col bg-zinc-50 text-zinc-950'>
      <header className='border-b border-zinc-200 bg-white px-6 py-5'>
        <div className='flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between'>
          <div>
            <h1 className='text-xl font-semibold'>Fake News Check</h1>
          </div>
          <AuthNav />
        </div>
      </header>

      <section className='flex flex-1 justify-center px-6 py-12'>
        <FactCheckSection />
      </section>
    </main>
  )
}
