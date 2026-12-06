import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion } from 'framer-motion'

import { SectionWrapper } from '../hoc'
import SectionHead from './SectionHead'

// Written case studies, not links: each one is problem → flow → design →
// tradeoff, short enough to scan and specific enough to be useful.
const GROUPS = [
  {
    key: 'Building blocks',
    items: [
      {
        n: '01',
        title: 'Caching',
        flow: ['Client', 'Redis', 'Postgres'],
        problem: 'The same few rows are read thousands of times a minute; the database should not see most of them.',
        design: [
          'Cache-aside: read cache, on miss read the row and set it with a TTL.',
          'LRU eviction so hot keys stay and one-off keys leave on their own.',
          'Invalidate on write, and guard the miss with a lock or stale-while-revalidate.',
        ],
        tradeoff: 'Freshness against latency. A hot key is a single point of failure, so it gets its own replicas.',
      },
      {
        n: '02',
        title: 'CDN',
        flow: ['Browser', 'Edge PoP', 'Origin'],
        problem: 'Visitors are spread across the world and the origin is in one region.',
        design: [
          'Immutable, hashed filenames with a year-long TTL; HTML stays short-lived.',
          'Edge PoPs serve the asset; an origin shield stops a miss storm from hitting the source.',
          'Purge or version on deploy instead of lowering the TTL everywhere.',
        ],
        tradeoff: 'Staleness against bandwidth. Versioned URLs make the cache safe to keep forever.',
      },
      {
        n: '03',
        title: 'Authentication',
        flow: ['Client', 'Gateway', 'Service'],
        problem: 'Every service needs to know who the caller is without asking one central database on each request.',
        design: [
          'OAuth login issues a short-lived JWT access token and a rotating refresh token.',
          'The gateway verifies the signature once and forwards the claims.',
          'Refresh tokens live in a revocable store, in httpOnly cookies.',
        ],
        tradeoff: 'Stateless verification against instant revocation: short access tokens keep the window small.',
      },
      {
        n: '04',
        title: 'Kafka',
        flow: ['Producer', 'Topic', 'Consumer group'],
        problem: 'Services must react to events asynchronously and absorb traffic spikes.',
        design: [
          'One topic per event type, partitioned by key so an entity keeps its order.',
          'Consumer groups for scale; commit offsets only after the work is done.',
          'Idempotent consumers plus a dead-letter topic for poison messages.',
        ],
        tradeoff: 'Ordering exists only inside a partition, and delivery is at-least-once, so consumers dedupe.',
      },
      {
        n: '05',
        title: 'Location-based systems',
        flow: ['Query', 'Cell index', 'PostGIS'],
        problem: '“Nearby” over millions of points cannot scan every row.',
        design: [
          'Cell prefixes (geohash, S2 or H3) turn proximity into a few indexed lookups.',
          'PostGIS for the exact radius query; Redis for the hot cells.',
          'Shard by cell when one region gets too hot.',
        ],
        tradeoff: 'Cell size: too large and every query returns too many candidates, too small and it fans out.',
      },
      {
        n: '06',
        title: 'Databases & indexing',
        flow: ['Query', 'B-tree', 'Table'],
        problem: 'Queries that are instant at 10k rows crawl at 10M.',
        design: [
          'B-tree indexes for equality and ranges; column order in a composite index matters.',
          'Covering indexes to avoid the table lookup; read replicas for the read-heavy paths.',
          'EXPLAIN ANALYZE before adding anything, and cap the connection pool.',
        ],
        tradeoff: 'Every index speeds reads and slows writes plus storage. Measure, then keep only the ones that earn it.',
      },
    ],
  },
  {
    key: 'Case studies',
    items: [
      {
        n: '07',
        title: 'URL shortener',
        flow: ['Client', 'Edge', 'Key store'],
        problem: 'Turn a long URL into a short key and redirect reads fast - reads outnumber creates 100 to 1.',
        design: [
          'Key from a base62 counter (or a hash with a collision retry) - short, unique, no coordination.',
          'key → URL row in Postgres, hot keys in Redis with an LRU.',
          'The redirect happens at the edge; click analytics go to a queue, never the request path.',
        ],
        tradeoff: 'Sequential keys leak volume; random keys need retries. Cache-first keeps the redirect at sub-millisecond cost.',
      },
      {
        n: '08',
        title: 'Yelp',
        flow: ['Client', 'Search', 'Ranking', 'PostGIS'],
        problem: 'Find and rank businesses by location, text and opening hours.',
        design: [
          'PostGIS (or geohash cells) for the geometry, Elasticsearch for text and filters.',
          'A ranking service merges distance, rating and freshness.',
          'Review ingestion through Kafka; photos on a CDN, never the app servers.',
        ],
        tradeoff: 'Index freshness against cost: reviews can lag minutes, but the search must never go down.',
      },
      {
        n: '09',
        title: 'Google Drive',
        flow: ['Client', 'Metadata', 'Object storage'],
        problem: 'Store files, sync every device and share them safely.',
        design: [
          'Chunked uploads to object storage; metadata and permissions in the database.',
          'A change log per user drives delta sync; a content hash dedupes identical files.',
          'Signed download URLs, and ACL checks at the metadata layer before signing.',
        ],
        tradeoff: 'Strong consistency against offline speed: versions resolve conflicts, last writer does not just win.',
      },
      {
        n: '10',
        title: 'Group chat',
        flow: ['Client', 'WS gateway', 'Fan-out', 'Members'],
        problem: 'Deliver messages in real time to thousands of sockets, with order per conversation.',
        design: [
          'WebSocket gateways; presence in Redis with a TTL.',
          'Messages written once, then fanned out to online members; offline members get push.',
          'A per-conversation sequence number gives ordering; receipts stay async.',
        ],
        tradeoff: 'Fan-out on write is fast to read and expensive to send; on read it flips. Most chats do write.',
      },
      {
        n: '11',
        title: 'YouTube',
        flow: ['Upload', 'Queue', 'Transcode', 'CDN'],
        problem: 'Accept a huge upload, make it playable everywhere, cheaply.',
        design: [
          'Upload to object storage → queue → a transcode ladder (multiple resolutions) → CDN.',
          'Metadata in a database; views counted asynchronously, never synchronously.',
          'Recommendations from batch jobs plus an online ranker.',
        ],
        tradeoff: 'Startup latency against storage and compute: transcode a little up front, the rest on demand.',
      },
      {
        n: '12',
        title: 'Instagram feed',
        flow: ['Follow graph', 'Fan-out', 'Redis feed'],
        problem: 'Build a feed from who you follow without reading twelve timelines per request.',
        design: [
          'Fan-out on write for normal accounts: the feed is precomputed in Redis.',
          'Fan-out on read for the huge accounts, merged at request time.',
          'Rank, then cursor-paginate so pages are stable.',
        ],
        tradeoff: 'Write amplification against read latency: hybrid fan-out keeps both bounded.',
      },
    ],
  },
]

// Real Excalidraw exports, generated by scripts/excalidraw-diagrams.mjs.
const diagrams = import.meta.glob('../assets/diagrams/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
})

const Flow = ({ steps, svg }) => {
  const calm = useReducedMotion()
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  const [active, setActive] = useState(calm ? steps.length - 1 : -1)

  // One node every 800ms once the card is on screen.
  useEffect(() => {
    if (!inView || calm || active >= steps.length - 1) return undefined
    const id = window.setTimeout(() => setActive((a) => a + 1), active < 0 ? 350 : 800)
    return () => window.clearTimeout(id)
  }, [inView, active, steps.length, calm])

  // Excalidraw emits one top-level group per element in scene order: for each
  // step a rectangle, its label, then the arrow to the next. Walk that order and
  // light the groups up as the sequence advances.
  useEffect(() => {
    const groups = ref.current?.querySelectorAll('svg > g')
    if (!groups?.length) return
    groups.forEach((group, idx) => {
      const step = Math.floor(idx / 3)
      const kind = idx % 3 // 0 rect, 1 label, 2 arrow
      const on = kind === 2 ? step < active : step <= active
      group.style.transition = 'opacity .4s ease'
      group.style.opacity = on ? '1' : '0.16'
    })
  }, [active, svg])

  return (
    <div ref={ref} className='mt-4'>
      <div
        role='img'
        aria-label={`Flow: ${steps.join(' to ')}`}
        className='[&_svg]:block [&_svg]:h-auto [&_svg]:w-full'
        dangerouslySetInnerHTML={{ __html: svg }}
      />
      <div className='mt-2.5 flex items-center gap-3'>
        <span className='h-px flex-1 overflow-hidden bg-rule' aria-hidden='true'>
          <span
            className='block h-full bg-blueprint transition-all duration-500 ease-out'
            style={{ width: `${((active + 1) / steps.length) * 100}%` }}
          />
        </span>
        <button
          type='button'
          onClick={() => setActive(-1)}
          aria-label='Replay the flow'
          className='shrink-0 font-mono text-[10px] uppercase text-mute transition-colors hover:text-blueprint'
        >
          ↻ replay
        </button>
      </div>
    </div>
  )
}

const Study = ({ item }) => {
  const calm = useReducedMotion()
  return (
    <article className='flex flex-col rounded-card border border-rule bg-surface p-5 transition-all duration-300 ease-out hover:border-graphite/40 hover:shadow-lift sm:p-6'>
      <div className='flex items-baseline gap-3'>
        <span className='font-mono text-eyebrow text-mute tabular-nums'>{item.n}</span>
        <h3 className='font-display text-h3 text-ink'>{item.title}</h3>
      </div>
      <p className='mt-3 text-caption leading-relaxed text-graphite'>{item.problem}</p>
      <Flow steps={item.flow} svg={diagrams[`../assets/diagrams/${item.n}.svg`]} />
      <motion.ul
        className='mt-4 flex flex-col gap-2'
        initial='hidden'
        whileInView='show'
        viewport={{ once: true, amount: 0.5 }}
        variants={{ show: { transition: { delayChildren: calm ? 0 : 2.2, staggerChildren: calm ? 0 : 0.12 } } }}
      >
        {item.design.map((line) => (
          <motion.li
            key={line}
            className='flex gap-2.5 text-caption leading-relaxed text-graphite'
            variants={{ hidden: { opacity: 0, y: 6 }, show: { opacity: 1, y: 0 } }}
          >
            <span aria-hidden='true' className='mt-[0.55em] h-1 w-1 shrink-0 rounded-full bg-blueprint' />
            {line}
          </motion.li>
        ))}
      </motion.ul>
      <p className='mt-auto border-t border-rule pt-4 font-mono text-[10px] uppercase leading-relaxed tracking-wide text-mute'>
        Tradeoff · {item.tradeoff}
      </p>
    </article>
  )
}

/**
 * The study log behind the architecture talk: short written case studies from
 * a system design course, each with its request path drawn as a flow.
 */
const KnowledgeMap = () => {
  const total = GROUPS.reduce((sum, g) => sum + g.items.length, 0)
  return (
    <>
      <SectionHead
        index='02'
        title='System design'
        meta='Written case studies'
        blurb='Problem, path, design, tradeoff - the mental model under the architecture I ship, written down instead of linked.'
      />

      <div className='mb-12 flex flex-wrap items-baseline gap-x-8 gap-y-3 border-b border-rule pb-6 font-mono text-eyebrow uppercase text-mute'>
        <span>
          <strong className='text-ink tabular-nums'>{String(total).padStart(2, '0')}</strong> studies
        </span>
        <span>
          <strong className='text-ink tabular-nums'>{String(GROUPS.length).padStart(2, '0')}</strong> themes
        </span>
        <span>No external links</span>
      </div>

      <div className='flex flex-col gap-12'>
        {GROUPS.map((group) => (
          <div key={group.key}>
            <p className='flex items-baseline justify-between gap-4 pb-4'>
              <span className='font-mono text-eyebrow uppercase text-blueprint'>{group.key}</span>
              <span className='font-mono text-eyebrow uppercase text-mute tabular-nums'>
                {String(group.items.length).padStart(2, '0')}
              </span>
            </p>
            <div className='grid gap-4 border-t border-rule pt-4 md:grid-cols-2'>
              {group.items.map((item) => (
                <Study key={item.n} item={item} />
              ))}
            </div>
          </div>
        ))}
      </div>

      <p className='mt-12 border-t border-rule pt-6 font-mono text-eyebrow uppercase text-mute'>
        Written from study notes · no borrowed material
      </p>
    </>
  )
}

export default SectionWrapper(KnowledgeMap, 'architecture')
