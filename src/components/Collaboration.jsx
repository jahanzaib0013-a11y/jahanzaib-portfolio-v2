import { motion, useReducedMotion } from 'framer-motion'

import { SectionWrapper } from '../hoc'
import SectionHead from './SectionHead'
import SkillOrbit from './SkillOrbit'

const STEPS = [
  { k: '01', icon: 'contract', title: 'Contract', body: 'Problem, constraints, data shapes.' },
  { k: '02', icon: 'diff', title: 'Small diffs', body: 'One change. Read every line.' },
  { k: '03', icon: 'verify', title: 'Verify', body: 'Real inputs, not the demo.' },
]

const iconProps = {
  width: 18,
  height: 18,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
}

const StepIcon = ({ name }) => {
  if (name === 'contract') {
    return (
      <svg {...iconProps}>
        <path d='M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z' />
        <path d='M14 3v5h5' />
        <path d='M9 13h6M9 17h4' />
      </svg>
    )
  }
  if (name === 'diff') {
    return (
      <svg {...iconProps}>
        <path d='M8 3h8l4 4v14H8Z' />
        <path d='M16 3v4h4' />
        <path d='M11 12h4M13 10v4M11 17h4' />
      </svg>
    )
  }
  return (
    <svg {...iconProps}>
      <circle cx='12' cy='12' r='9' />
      <path d='m8 12 3 3 5-6' />
    </svg>
  )
}

const LoopIcon = () => (
  <svg
    width='14'
    height='14'
    viewBox='0 0 24 24'
    fill='none'
    stroke='currentColor'
    strokeWidth='1.6'
    strokeLinecap='round'
    strokeLinejoin='round'
    aria-hidden='true'
  >
    <path d='M4 10a8 8 0 0 1 14-4M20 14a8 8 0 0 1-14 4' />
    <path d='M18 2v4h-4M6 22v-4h4' />
  </svg>
)

// The one thing each step actually does, shown instead of described.
const StepVisual = ({ name }) => {
  const shell =
    'mt-3 overflow-hidden whitespace-pre-wrap rounded-card border border-rule bg-paper/70 px-3 py-2 font-mono text-[10.5px] leading-[1.7] text-graphite'
  if (name === 'contract') {
    return (
      <pre className={shell}>
        <span className='text-blueprint'>{'{'}</span>
        {` "title": `}
        <span className='text-ink'>string</span>
        {`,\n  "mood": `}
        <span className='text-ink'>{'"calm" | "dark"'}</span>
        {` `}
        <span className='text-blueprint'>{'}'}</span>
      </pre>
    )
  }
  if (name === 'diff') {
    return (
      <pre className={shell}>
        <span className='text-flare'>{'- trust(model)'}</span>
        {'\n'}
        <span className='text-ok'>{'+ validate(schema)'}</span>
      </pre>
    )
  }
  return (
    <pre className={shell}>
      {`in   1,204 rows\nout  1,204 `}
      <span className='text-ok'>{'✓'}</span>
    </pre>
  )
}

/**
 * The process behind the work, and the toolkit around it. Text is kept to
 * labels: the loop is a rail of icons, and the right card is a graph you open
 * by clicking the person.
 */
const Collaboration = () => {
  const calm = useReducedMotion()
  const rise = (delay = 0) =>
    calm
      ? {}
      : {
          initial: { opacity: 0, y: 10 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.6 },
          transition: { duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] },
        }

  return (
  <>
    <SectionHead
      index='07'
      title='How I work'
      meta='Process · toolkit'
      blurb='I build with AI as a pair: it drafts, I decide. Click through the stack I use to do it.'
    />

    <div className='grid gap-6 lg:grid-cols-[1fr_1fr]'>
      <article className='flex flex-col rounded-card border border-rule bg-surface p-6 sm:p-8'>
        <p className='font-mono text-eyebrow uppercase text-blueprint'>Working with Claude</p>
        <h3 className='mt-3 font-display text-h3 text-ink'>Draft, decide, verify.</h3>

        <ol className='mt-7 flex flex-1 flex-col'>
          {STEPS.map((step, i) => (
            <motion.li key={step.k} className='relative flex gap-4 pb-7 last:pb-0' {...rise(i * 0.08)}>
              {i < STEPS.length - 1 && (
                <motion.span
                  aria-hidden='true'
                  className='absolute bottom-1 left-[22px] top-12 w-px origin-top bg-rule'
                  initial={calm ? false : { scaleY: 0 }}
                  whileInView={calm ? undefined : { scaleY: 1 }}
                  viewport={{ once: true, amount: 0.6 }}
                  transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                />
              )}
              <span className='relative z-10 grid h-11 w-11 shrink-0 place-items-center rounded-full border border-rule bg-surface text-blueprint'>
                <StepIcon name={step.icon} />
              </span>
              <div className='min-w-0 pt-1.5'>
                <p className='flex items-baseline gap-2'>
                  <span className='font-mono text-eyebrow text-mute tabular-nums'>{step.k}</span>
                  <span className='text-label font-medium text-ink'>{step.title}</span>
                </p>
                <p className='mt-1 text-caption text-graphite'>{step.body}</p>
                <StepVisual name={step.icon} />
              </div>
            </motion.li>
          ))}
        </ol>

        <p className='mt-6 flex items-center gap-2 border-t border-rule pt-4 font-mono text-eyebrow uppercase text-mute'>
          <motion.span
            className='inline-flex'
            animate={calm ? undefined : { rotate: 360 }}
            transition={{ repeat: Infinity, duration: 9, ease: 'linear' }}
          >
            <LoopIcon />
          </motion.span>
          Repeat until it verifies
        </p>
      </article>

      <article className='flex flex-col rounded-card border border-rule bg-surface p-6 sm:p-8'>
        <div className='flex items-start justify-between gap-4'>
          <p className='font-mono text-eyebrow uppercase text-blueprint'>Toolkit</p>
          <span className='shrink-0 rounded-pill border border-rule px-2.5 py-1 font-mono text-eyebrow uppercase text-mute'>
            Open source · coming soon
          </span>
        </div>
        <h3 className='mt-3 font-display text-h3 text-ink'>Click the person.</h3>
        <div className='mt-6 flex-1'>
          <SkillOrbit />
        </div>
      </article>
    </div>
  </>
  )
}

export default SectionWrapper(Collaboration, 'collaboration')
