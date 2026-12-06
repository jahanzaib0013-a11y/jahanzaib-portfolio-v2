import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

import { blogs, loadBlogContent } from '../constants/blogs'
import PostMeta from '../components/PostMeta'

const BASE_TITLE = 'Jahanzaib — Full-Stack AI Engineer'

// The markdown bodies open with their own title and cover, which the page
// header already shows; strip them so the article starts at the prose.
const cleanArticle = (markdown) =>
  markdown
    .replace(/^\s*#\s+[^\n]*\n+/, '')
    .replace(/^\s*!\[[^\]]*\]\([^)]*\)\s*\n+/, '')
    .trim()

const Aside = ({ post }) => (
  <aside className='lg:sticky lg:top-24 lg:self-start'>
    <div className='flex flex-col gap-6 lg:border-t lg:border-rule lg:pt-6'>
      <div>
        <p className='font-mono text-eyebrow uppercase text-mute'>Written by</p>
        <p className='mt-2 font-display text-h3 text-ink'>Jahanzaib Iftikhar</p>
        <p className='mt-1 text-caption text-graphite'>Full-Stack AI Engineer</p>
      </div>
      <dl className='grid grid-cols-2 gap-x-4 gap-y-3 font-mono text-eyebrow uppercase'>
        <div>
          <dt className='text-mute'>Published</dt>
          <dd className='mt-1 text-ink'>{post.date}</dd>
        </div>
        <div>
          <dt className='text-mute'>Reading</dt>
          <dd className='mt-1 text-ink'>{post.readTime}</dd>
        </div>
        <div className='col-span-2'>
          <dt className='text-mute'>Topic</dt>
          <dd className='mt-1 text-blueprint'>{post.tag}</dd>
        </div>
      </dl>
      <a
        href={post.url}
        target='_blank'
        rel='noreferrer'
        className='rule-link self-start font-mono text-eyebrow uppercase'
      >
        Markdown on GitHub ↗
      </a>
    </div>
  </aside>
)

const BlogPost = () => {
  const { slug } = useParams()
  const post = useMemo(() => blogs.find((p) => p.slug === slug), [slug])
  const index = post ? blogs.indexOf(post) : -1
  const newer = index > 0 ? blogs[index - 1] : null
  const older = index >= 0 && index < blogs.length - 1 ? blogs[index + 1] : null
  const [content, setContent] = useState(null)

  useEffect(() => {
    if (!post) return undefined
    let alive = true
    setContent(null)
    loadBlogContent(post.slug).then((markdown) => {
      if (alive) setContent(cleanArticle(markdown))
    })
    return () => {
      alive = false
    }
  }, [post])

  useEffect(() => {
    if (!post) return undefined
    document.title = `${post.title} · Jahanzaib Iftikhar`
    const meta = document.querySelector('meta[name="description"]')
    const previous = meta?.getAttribute('content')
    if (meta) meta.setAttribute('content', post.excerpt)
    return () => {
      document.title = BASE_TITLE
      if (meta && previous) meta.setAttribute('content', previous)
    }
  }, [post])

  if (!post) {
    return (
      <main className='pt-16'>
        <div className='shell flex min-h-[60vh] flex-col items-start justify-center py-20'>
          <p className='font-mono text-eyebrow uppercase text-blueprint'>404</p>
          <h1 className='mt-4 font-display text-h1 text-ink'>That piece does not exist.</h1>
          <p className='mt-4 text-graphite'>It may have moved, or never been published.</p>
          <Link
            to='/blog'
            className='mt-8 inline-flex items-center gap-2 rounded-pill border border-ink px-5 py-3 text-label font-medium text-ink transition-colors duration-200 hover:bg-ink hover:text-paper'
          >
            <span aria-hidden='true'>←</span> All writing
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className='pt-16'>
      <div className='shell py-12 sm:py-16'>
        <Link
          to='/blog'
          className='inline-flex items-center gap-2 font-mono text-eyebrow uppercase text-mute transition-colors duration-200 hover:text-ink'
        >
          <span aria-hidden='true'>←</span> All writing
        </Link>

        <header className='mt-10 border-b border-rule pb-10'>
          <PostMeta post={post} />
          <h1 className='mt-5 max-w-4xl font-display text-h1 text-ink text-balance'>{post.title}</h1>
          <p className='mt-6 max-w-measure text-lead text-graphite'>{post.excerpt}</p>
        </header>

        {post.cover ? (
          <figure className='mt-10 overflow-hidden rounded-card border border-rule bg-paper'>
            <img src={post.cover} alt='' className='aspect-[16/9] w-full object-cover' />
          </figure>
        ) : null}

        <div className='mt-12 grid gap-12 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-16'>
          <Aside post={post} />

          <article className='blog-prose max-w-measure'>
            {content === null ? (
              <div className='space-y-4' aria-busy='true' aria-label='Loading article'>
                <div className='h-4 w-2/3 animate-pulse rounded bg-rule' />
                <div className='h-4 w-full animate-pulse rounded bg-rule' />
                <div className='h-4 w-5/6 animate-pulse rounded bg-rule' />
                <div className='h-4 w-1/2 animate-pulse rounded bg-rule' />
              </div>
            ) : content ? (
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
            ) : (
              <p className='font-mono text-eyebrow uppercase text-mute'>
                The text of this piece is not in the bundle yet.
              </p>
            )}
          </article>
        </div>

        <nav
          aria-label='More writing'
          className='mt-16 grid gap-4 border-t border-rule pt-8 sm:grid-cols-2'
        >
          {older ? (
            <Link
              to={`/blog/${older.slug}`}
              className='group flex flex-col rounded-card border border-rule bg-surface p-5 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-graphite/40 hover:shadow-lift'
            >
              <span className='font-mono text-eyebrow uppercase text-mute'>← Older</span>
              <span className='mt-2 font-display text-h3 text-ink'>{older.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {newer ? (
            <Link
              to={`/blog/${newer.slug}`}
              className='group flex flex-col rounded-card border border-rule bg-surface p-5 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-graphite/40 hover:shadow-lift sm:text-right'
            >
              <span className='font-mono text-eyebrow uppercase text-mute'>Newer →</span>
              <span className='mt-2 font-display text-h3 text-ink'>{newer.title}</span>
            </Link>
          ) : null}
        </nav>

        <div className='mt-14 flex flex-col gap-6 rounded-card border border-rule bg-surface p-8 sm:flex-row sm:items-center sm:justify-between'>
          <div>
            <p className='font-mono text-eyebrow uppercase text-blueprint'>Open to roles</p>
            <h2 className='mt-2 font-display text-h3 text-ink'>Building something like this?</h2>
          </div>
          <Link
            to='/#contact'
            className='inline-flex items-center gap-2 self-start rounded-pill bg-ink px-5 py-3 text-label font-medium text-paper transition-colors duration-200 hover:bg-blueprint'
          >
            Get in touch <span aria-hidden='true'>→</span>
          </Link>
        </div>
      </div>
    </main>
  )
}

export default BlogPost
