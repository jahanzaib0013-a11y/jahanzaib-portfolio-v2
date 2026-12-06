import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'

import { fadeIn } from '../utils/motion'
import { blogs } from '../constants/blogs'
import SectionHead from './SectionHead'
import FrameMock from './FrameMock'
import PostMeta from './PostMeta'
import { SectionWrapper } from '../hoc'

const BlogCard = ({ post, index }) => (
  <motion.div variants={fadeIn('up', 'spring', index * 0.1, 0.6)} className='h-full'>
    <article className='group h-full flex flex-col border border-rule bg-surface rounded-card overflow-hidden transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-graphite/40 hover:shadow-lift'>
      <Link
        to={`/blog/${post.slug}`}
        aria-label={`Read ${post.title}`}
        className='relative block aspect-[16/9] overflow-hidden bg-paper'
      >
        {post.cover ? (
          <img
            src={post.cover}
            alt=''
            loading='lazy'
            className='absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]'
          />
        ) : (
          // Missing cover: the drawing sheet stands in until the real art lands.
          <FrameMock variant='blueprint' seed={post.slug} className='absolute inset-0 w-full h-full' />
        )}
        <span className='absolute top-3 left-3 rounded-card bg-paper/90 backdrop-blur-sm border border-rule px-2 py-1 font-mono text-eyebrow text-graphite tabular-nums'>
          № {String(index + 1).padStart(2, '0')}
        </span>
      </Link>
      <div className='flex flex-col flex-1 p-6'>
        <PostMeta post={post} />
        <h3 className='mt-3 font-display text-h3 text-ink'>
          <Link
            to={`/blog/${post.slug}`}
            className='transition-colors duration-200 hover:text-blueprint'
          >
            {post.title}
          </Link>
        </h3>
        <p className='mt-2.5 text-caption text-graphite leading-relaxed flex-1 line-clamp-3'>
          {post.excerpt}
        </p>
        <Link
          to={`/blog/${post.slug}`}
          className='mt-5 pt-4 border-t border-rule self-start flex items-center gap-2 text-label font-medium text-ink'
        >
          <span className='rule-link'>Read the breakdown</span>
          <span
            aria-hidden='true'
            className='transition-transform duration-200 ease-out group-hover:translate-x-1'
          >
            →
          </span>
        </Link>
      </div>
    </article>
  </motion.div>
)

const Blog = () => {
  return (
    <>
      <SectionHead
        index='06'
        title='Engineering writing'
        meta={
          <Link to='/blog' className='rule-link'>
            All writing ↗
          </Link>
        }
        blurb={
          <>
            Lessons from shipping AI, cloud and payment pipelines. Read any piece here, or on{' '}
            <a
              href='https://github.com/jahanzaib0013-a11y/dev-blog'
              target='_blank'
              rel='noreferrer'
              className='rule-link'
            >
              GitHub
            </a>
            .
          </>
        }
      />

      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'>
        {blogs.map((post, i) => (
          <BlogCard key={post.slug} post={post} index={i} />
        ))}
      </div>
    </>
  )
}

export default SectionWrapper(Blog, 'blog')
