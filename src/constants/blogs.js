import coverLlm from '../assets/blog/cover-llm-v2.webp'
import coverPayments from '../assets/blog/cover-payments-v2.webp'
import coverRag from '../assets/blog/cover-rag-v2.webp'

export const BLOG_REPO = 'https://github.com/jahanzaib0013-a11y/dev-blog/blob/main/posts'

// The article bodies are markdown, and only needed once a reader opens one.
// Globbing them lazily keeps ~50 KB of prose plus the markdown parser out of
// the first bundle; the card grid only needs the metadata below.
const articleFiles = import.meta.glob('../blog/*.md', {
  query: '?raw',
  import: 'default',
})

export const loadBlogContent = async (slug) => {
  const load = articleFiles[`../blog/${slug}.md`]
  return load ? load() : ''
}

export const blogs = [
  {
    slug: 'structured-llm-output',
    title: 'How I Get Reliable Structured Output from LLMs',
    excerpt:
      'The demo always works and request number forty always breaks. Schema contracts, structured mode, and validate-and-retry — how I made LLM output boringly reliable in production.',
    date: 'Jul 2026',
    readTime: '5 min read',
    tag: 'AI / LLMs',
    cover: coverLlm,
    url: `${BLOG_REPO}/structured-llm-output.md`,
  },
  {
    slug: 'payment-pipeline-aws',
    title: 'Building a Penny-Exact Payment Pipeline on AWS',
    excerpt:
      'Money is the one domain where “close enough” is a bug report. Nayax → SQS → Lambda → Postgres, idempotency, integer money math, and dead-letter queues that balance to the penny.',
    date: 'Jul 2026',
    readTime: '6 min read',
    tag: 'Backend / AWS',
    cover: coverPayments,
    url: `${BLOG_REPO}/payment-pipeline-aws.md`,
  },
  {
    slug: 'rag-in-production',
    title: 'RAG in Production: What Actually Moved the Needle',
    excerpt:
      'Almost none of the wins came from the model. Structure-aware chunking, retrieve-wide-re-rank-narrow, grounding, citations, and why you need an eval set before you ship.',
    date: 'Jul 2026',
    readTime: '6 min read',
    tag: 'AI / LLMs',
    cover: coverRag,
    url: `${BLOG_REPO}/rag-in-production.md`,
  },
]
