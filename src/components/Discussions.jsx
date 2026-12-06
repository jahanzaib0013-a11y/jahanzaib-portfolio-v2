import { useEffect, useMemo, useState } from 'react'

import { GITHUB_PROFILE, MANUAL_DISCUSSIONS } from '../constants/discussions'
import { SectionWrapper } from '../hoc'
import SectionHead from './SectionHead'

// Public forum only: threads in other people's repos that I opened, answered or
// reviewed - never my own project log. Public search API, no token, 10 req/min,
// so the result is cached for ten minutes in the tab.
const API =
  'https://api.github.com/search/issues?q=involves:jahanzaib0013-a11y+-user:jahanzaib0013-a11y&sort=created&order=desc&per_page=12'
const CACHE_KEY = 'discussions:github'
const CACHE_MS = 10 * 60 * 1000

const readCache = () => {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const { at, items } = JSON.parse(raw)
    return Date.now() - at < CACHE_MS ? items : null
  } catch {
    return null
  }
}

const mapItem = (it) => ({
  id: `${it.repository_url}-${it.number}`,
  platform: 'GitHub',
  kind: it.pull_request ? 'PR' : 'Issue',
  repo: it.repository_url.split('/').slice(-2).join('/'),
  title: it.title,
  url: it.html_url,
  date: (it.created_at || '').slice(0, 10),
})

const fetchDiscussions = async () => {
  const res = await fetch(API, { headers: { Accept: 'application/vnd.github+json' } })
  if (!res.ok) throw new Error(String(res.status))
  const data = await res.json()
  return (data.items || []).map(mapItem)
}

// Each card's plate gets a colour from its repo name, so the grid reads as a set
// of distinct screens without inventing any data.
const TINTS = [
  'rgba(31, 58, 147, 0.9)',
  'rgba(63, 125, 110, 0.9)',
  'rgba(228, 87, 46, 0.8)',
  'rgba(90, 87, 102, 0.9)',
]
const tintOf = (seed) =>
  TINTS[[...seed].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % TINTS.length]

const ownerOf = (repo) => (repo.includes('/') ? repo.split('/')[0] : repo.replace(/^@/, ''))

const Skeleton = () => (
  <div className='flex flex-col' aria-busy='true' aria-label='Loading discussions'>
    {[0, 1, 2, 3].map((i) => (
      <div key={i} className='grid grid-cols-[3.5rem_1fr] gap-4 border-b border-rule py-4 sm:grid-cols-[5.5rem_1fr_auto]'>
        <div className='h-3 w-10 animate-pulse rounded bg-rule' />
        <div className='flex flex-col gap-2'>
          <div className='h-3 w-2/3 animate-pulse rounded bg-rule' />
          <div className='h-3 w-1/3 animate-pulse rounded bg-rule' />
        </div>
      </div>
    ))}
  </div>
)

/**
 * Threads, in public: the live list of issues and PRs I open on GitHub, merged
 * with hand-added links from other platforms. The UI never assumes GitHub is
 * the only source - platform chips follow the data.
 */
const Discussions = () => {
  const [items, setItems] = useState(readCache)
  const [failed, setFailed] = useState(false)
  const [platform, setPlatform] = useState('All')

  useEffect(() => {
    if (items) return undefined
    let alive = true
    fetchDiscussions()
      .then((next) => {
        if (!alive) return
        setItems(next)
        try {
          sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), items: next }))
        } catch {
          // private mode: just refetch next time
        }
      })
      .catch(() => {
        if (alive) setFailed(true)
      })
    return () => {
      alive = false
    }
  }, [items])

  const all = useMemo(() => [...MANUAL_DISCUSSIONS, ...(items || [])], [items])
  const platforms = useMemo(() => ['All', ...new Set(all.map((d) => d.platform))], [all])
  const shown = platform === 'All' ? all : all.filter((d) => d.platform === platform)

  return (
    <>
      <SectionHead
        index='08'
        title='Public threads'
        meta='GitHub · forum'
        blurb='Where I show up in other people’s repos - questions, reviews and fixes - not my own project log.'
      />

      <div className='flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-b border-rule pb-3'>
        <div className='flex flex-wrap gap-2'>
          {platforms.map((p) => {
            const on = p === platform
            return (
              <button
                key={p}
                type='button'
                aria-pressed={on}
                onClick={() => setPlatform(p)}
                className={`rounded-pill border px-3 py-1.5 font-mono text-eyebrow uppercase transition-colors duration-200 ${
                  on
                    ? 'border-ink bg-ink text-paper'
                    : 'border-rule text-graphite hover:border-graphite hover:text-ink'
                }`}
              >
                {p}
              </button>
            )
          })}
        </div>
        <div className='flex items-center gap-5'>
          <span className='inline-flex items-center gap-2 font-mono text-eyebrow uppercase text-mute'>
            <span className='h-1.5 w-1.5 animate-pulse rounded-full bg-ok' aria-hidden='true' />
            Live{items ? ` · ${items.length}` : ''}
          </span>
          <a
            href={GITHUB_PROFILE}
            target='_blank'
            rel='noreferrer'
            className='rule-link font-mono text-eyebrow uppercase'
          >
            All on GitHub ↗
          </a>
        </div>
      </div>

      {!items && !failed && <Skeleton />}

      {failed && !items && (
        <p className='py-8 text-caption text-graphite'>
          GitHub did not answer.{' '}
          <a href={GITHUB_PROFILE} target='_blank' rel='noreferrer' className='rule-link'>
            Open the profile
          </a>
        </p>
      )}

      {shown.length > 0 && (
        <div className='mt-5 grid gap-2 sm:grid-cols-3 lg:grid-cols-4'>
          {shown.map((d) => (
            <a
              key={d.id}
              href={d.url}
              target='_blank'
              rel='noreferrer'
              className='group flex flex-col overflow-hidden rounded-card border border-rule bg-surface transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-graphite/40 hover:shadow-lift'
            >
              <div className='relative flex h-12 items-end justify-between overflow-hidden border-b border-rule bg-night px-2.5 py-1.5'>
                <span
                  aria-hidden='true'
                  className='absolute inset-0'
                  style={{
                    background: `radial-gradient(120% 110% at 18% 0%, ${tintOf(d.repo)} 0%, rgba(20, 19, 26, 0) 62%)`,
                    opacity: 0.55,
                  }}
                />
                <span className='relative font-display text-[0.9rem] leading-none text-paper'>
                  {d.kind}
                </span>
                {d.platform === 'GitHub' ? (
                  <img
                    src={`https://github.com/${ownerOf(d.repo)}.png?size=96`}
                    alt=''
                    width={32}
                    height={32}
                    loading='lazy'
                    className='relative h-8 w-8 rounded-full object-cover ring-1 ring-white/25'
                  />
                ) : (
                  <span className='relative grid h-5 w-5 place-items-center rounded-full bg-paper/15 font-mono text-[8px] uppercase text-paper'>
                    {d.platform.slice(0, 1)}
                  </span>
                )}
              </div>
              <div className='flex flex-1 flex-col p-2.5'>
                <p className='line-clamp-2 text-[11px] font-medium leading-snug text-ink transition-colors duration-200 group-hover:text-blueprint'>
                  {d.title}
                </p>
                <p className='mt-auto truncate pt-1.5 font-mono text-[9px] uppercase tracking-wide text-mute'>
                  {d.repo} · {d.date}
                </p>
              </div>
            </a>
          ))}
        </div>
      )}
    </>
  )
}

export default SectionWrapper(Discussions, 'discussions')
