import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

import { BLOG_REPO, blogs } from '../constants/blogs'
import PostMeta from '../components/PostMeta'

const pad = (n) => String(n).padStart(2, '0')

const Cover = ({ post }) =>
  post.cover ? (
    <img
      src={post.cover}
      alt=''
      loading='lazy'
      className='h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]'
    />
  ) : null

const Featured = ({ post }) => (
  <Link
    to={`/blog/${post.slug}`}
    className='group grid overflow-hidden rounded-card border border-rule bg-surface transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-graphite/40 hover:shadow-lift lg:grid-cols-[1.15fr_1fr]'
  >
    <div className='relative aspect-[16/10] overflow-hidden bg-paper lg:aspect-auto lg:min-h-[380px]'>
      <div className='absolute inset-0'>
        <Cover post={post} />
      </div>
      <span className='absolute left-4 top-4 rounded-card border border-rule bg-paper/90 px-2 py-1 font-mono text-eyebrow uppercase text-graphite backdrop-blur-sm'>
        Latest
      </span>
    </div>
    <div className='flex flex-col p-6 sm:p-9'>
      <PostMeta post={post} />
      <h2 className='mt-4 font-display text-h2 text-ink text-balance'>{post.title}</h2>
      <p className='mt-4 text-body text-graphite'>{post.excerpt}</p>
      <span className='mt-auto flex items-center gap-2 pt-8 text-label font-medium text-ink'>
        <span className='rule-link'>Read the piece</span>
        <span
          aria-hidden='true'
          className='transition-transform duration-200 ease-out group-hover:translate-x-1'
        >
          →
        </span>
      </span>
    </div>
  </Link>
)

const Card = ({ post, index }) => (
  <Link
    to={`/blog/${post.slug}`}
    className='group flex flex-col overflow-hidden rounded-card border border-rule bg-surface transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-graphite/40 hover:shadow-lift'
  >
    <div className='relative aspect-[16/9] overflow-hidden bg-paper'>
      <Cover post={post} />
      <span className='absolute left-3 top-3 rounded-card border border-rule bg-paper/90 px-2 py-1 font-mono text-eyebrow uppercase text-graphite tabular-nums backdrop-blur-sm'>
        № {pad(index + 1)}
      </span>
    </div>
    <div className='flex flex-1 flex-col p-6'>
      <PostMeta post={post} />
      <h3 className='mt-3 font-display text-h3 text-ink'>{post.title}</h3>
      <p className='mt-2.5 line-clamp-3 flex-1 text-caption leading-relaxed text-graphite'>
        {post.excerpt}
      </p>
      <span className='mt-5 flex items-center gap-2 border-t border-rule pt-4 text-label font-medium text-ink'>
        <span className='rule-link'>Read the breakdown</span>
        <span
          aria-hidden='true'
          className='transition-transform duration-200 ease-out group-hover:translate-x-1'
        >
          →
        </span>
      </span>
    </div>
  </Link>
)

const BlogIndex = () => {
  const [tag, setTag] = useState('All')
  const counts = useMemo(
    () =>
      blogs.reduce((map, post) => {
        map[post.tag] = (map[post.tag] || 0) + 1
        return map
      }, {}),
    [],
  )
  const tags = useMemo(() => ['All', ...Object.keys(counts)], [counts])
  const filtered = tag === 'All' ? blogs : blogs.filter((post) => post.tag === tag)
  const [lead, ...rest] = filtered
  const latest = blogs[0]?.date ?? '-'

  // The article page owns its own title; the index names itself.
  useEffect(() => {
    document.title = 'Writing · Jahanzaib Iftikhar'
    return () => {
      document.title = 'Jahanzaib — Full-Stack AI Engineer'
    }
  }, [])

  return (
    <main className='pt-16'>
      <section className='border-b border-rule'>
        <div className='shell py-14 sm:py-20'>
          <p className='flex items-center gap-3 font-mono text-eyebrow uppercase text-mute'>
            <span className='text-blueprint'>06</span>
            <span aria-hidden='true'>/</span>
            <span>Writing</span>
          </p>
          <h1 className='mt-6 max-w-4xl font-display text-h1 text-ink text-balance'>
            Engineering writing
          </h1>
          <p className='mt-6 max-w-measure text-lead text-graphite'>
            Hard-won lessons from production AI, cloud infrastructure and fault-tolerant payment
            pipelines. Every piece comes from systems that shipped, not from a demo.
          </p>
          <div className='mt-10 flex flex-wrap items-baseline gap-x-8 gap-y-3 font-mono text-eyebrow uppercase text-mute'>
            <span>
              <strong className='text-ink tabular-nums'>{pad(blogs.length)}</strong> essays
            </span>
            <span>
              <strong className='text-ink tabular-nums'>{pad(tags.length - 1)}</strong> topics
            </span>
            <span>
              Latest <strong className='text-ink'>{latest}</strong>
            </span>
            <a href={BLOG_REPO} target='_blank' rel='noreferrer' className='rule-link'>
              GitHub archive ↗
            </a>
          </div>
        </div>
      </section>

      <section className='shell py-12 sm:py-16'>
        <div className='flex flex-wrap items-center justify-between gap-6'>
          <div className='flex flex-wrap gap-2'>
            {tags.map((t) => {
              const active = t === tag
              return (
                <button
                  key={t}
                  type='button'
                  aria-pressed={active}
                  onClick={() => setTag(t)}
                  className={`flex items-center gap-2 rounded-pill border px-4 py-2 font-mono text-eyebrow uppercase transition-colors duration-200 ${
                    active
                      ? 'border-ink bg-ink text-paper'
                      : 'border-rule text-graphite hover:border-graphite hover:text-ink'
                  }`}
                >
                  {t}
                  <span className='tabular-nums opacity-60'>{t === 'All' ? blogs.length : counts[t]}</span>
                </button>
              )
            })}
          </div>
          <p className='font-mono text-eyebrow uppercase text-mute tabular-nums'>
            {pad(filtered.length)} shown
          </p>
        </div>

        {lead ? (
          <div className='mt-10'>
            <Featured post={lead} />
          </div>
        ) : null}

        {rest.length ? (
          <div className='mt-6 grid gap-6 sm:grid-cols-2'>
            {rest.map((post) => (
              <Card key={post.slug} post={post} index={blogs.indexOf(post)} />
            ))}
          </div>
        ) : null}
      </section>

      <section className='border-t border-rule'>
        <div className='shell flex flex-col gap-8 py-14 sm:flex-row sm:items-end sm:justify-between'>
          <div>
            <p className='font-mono text-eyebrow uppercase text-blueprint'>Archive</p>
            <h2 className='mt-3 max-w-xl font-display text-h2 text-ink'>
              Every piece also lives on GitHub.
            </h2>
            <p className='mt-3 max-w-measure text-graphite'>
              The full markdown source, including drafts that never made it here, is in the
              dev-blog repository.
            </p>
          </div>
          <a
            href={BLOG_REPO}
            target='_blank'
            rel='noreferrer'
            className='inline-flex shrink-0 items-center gap-2 rounded-pill border border-ink px-5 py-3 text-label font-medium text-ink transition-colors duration-200 hover:bg-ink hover:text-paper'
          >
            Browse the repository
            <span aria-hidden='true'>↗</span>
          </a>
        </div>
      </section>
    </main>
  )
}

export default BlogIndex
