import aws from '../assets/avatars/aws.svg'
import openai from '../assets/avatars/openai.svg'

// A real mark for the topics that name a brand; the text stays for the rest.
const tagLogo = (tag) => {
  if (tag.includes('AWS')) return aws
  if (tag.includes('AI')) return openai
  return null
}

const icon = {
  width: 12,
  height: 12,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  className: 'shrink-0',
}

const Calendar = () => (
  <svg {...icon}>
    <rect x='3' y='5' width='18' height='16' rx='2' />
    <path d='M8 3v4M16 3v4M3 10h18' />
  </svg>
)

const Clock = () => (
  <svg {...icon}>
    <circle cx='12' cy='12' r='9' />
    <path d='M12 7v5l3 2' />
  </svg>
)

/**
 * The one metadata line for a post: topic as a chip, date and read time with
 * their own marks instead of a run of slashes.
 */
const PostMeta = ({ post, className = '' }) => (
  <p
    className={`flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono text-eyebrow uppercase text-mute ${className}`}
  >
    <span
      className='flex items-center gap-1.5 rounded-pill border border-rule px-2 py-0.5 text-blueprint'
      title={post.tag}
    >
      {tagLogo(post.tag) ? (
        <img
          src={tagLogo(post.tag)}
          alt={post.tag}
          className='h-3 w-auto max-w-[1.6rem] object-contain'
        />
      ) : (
        post.tag
      )}
    </span>
    <span className='inline-flex items-center gap-1.5'>
      <Calendar />
      <time className='tabular-nums'>{post.date}</time>
    </span>
    <span className='inline-flex items-center gap-1.5'>
      <Clock />
      <span className='tabular-nums'>{post.readTime}</span>
    </span>
  </p>
)

export default PostMeta
