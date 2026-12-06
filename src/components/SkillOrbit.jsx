import { useState } from 'react'

import chromeDevTools from '../assets/avatars/chrome-devtools.png'
import claude from '../assets/avatars/claude.svg'
import diff from '../assets/avatars/diff.svg'
import dietrichGebert from '../assets/avatars/dietrich-gebert.png'
import eye from '../assets/avatars/eye.svg'
import github from '../assets/avatars/github.png'
import leonxlnx from '../assets/avatars/leonxlnx.png'
import lock from '../assets/avatars/lock.svg'
import markdown from '../assets/avatars/markdown.svg'
import mattPocock from '../assets/avatars/matt-pocock.png'
import nutlope from '../assets/avatars/nutlope.png'
import opencode from '../assets/avatars/opencode.png'
import palette from '../assets/avatars/palette.svg'
import sparkle from '../assets/avatars/sparkle.svg'
import supabase from '../assets/avatars/supabase.png'
import { jahanzaib } from '../assets'
import { TOOLKIT } from '../constants/toolkit'

/**
 * A small constellation around the person: click the portrait to unfold the
 * nodes, then click a node to read that slice of the toolkit. Five fixed points
 * on a circle, drawn with one SVG and plain CSS - no graph library, no layout
 * math beyond a sine and a cosine.
 */

const RADIUS = 39 // percent of the square
const CENTRE = 50
const angleOf = (i) => -90 + (360 / TOOLKIT.length) * i
const pointOf = (i) => {
  const rad = (angleOf(i) * Math.PI) / 180
  return { x: CENTRE + Math.cos(rad) * RADIUS, y: CENTRE + Math.sin(rad) * RADIUS }
}

// Real pictures where the GitHub identity is known, initials otherwise. The
// avatars are fetched at 96px from github.com/<handle>.png and bundled.
const AVATARS = {
  Hallmark: nutlope,
  'Matt Pocock': mattPocock,
  'design-taste-frontend': leonxlnx,
  ponytail: dietrichGebert,
  'Claude Code': claude,
  OpenCode: opencode,
  'Custom skills': sparkle,
  Supabase: supabase,
  GitHub: github,
  'Chrome DevTools': chromeDevTools,
  'Markdown (.md)': markdown,
  'Preview before production': eye,
  'No secrets in commits': lock,
  'Small reviewable diffs': diff,
  'Keep the visuals': palette,
}

const initials = (name) =>
  name
    .split(/[\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase()

const iconProps = {
  width: 18,
  height: 18,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
}

// One mark per node, so the orbit reads as a picture instead of five words.
const NodeIcon = ({ name }) => {
  if (name === 'skills') {
    return (
      <svg {...iconProps}>
        <path d='M12 3l1.8 4.6L18 9.4l-4.2 1.8L12 16l-1.8-4.8L6 9.4l4.2-1.8z' />
        <path d='M18 15l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z' />
      </svg>
    )
  }
  if (name === 'plugins') {
    return (
      <svg {...iconProps}>
        <path d='M10 3h4v2.5a1.5 1.5 0 1 0 3 0V3h4v4h-2.5a1.5 1.5 0 1 0 0 3H21v4h-4v2.5a1.5 1.5 0 1 1-3 0V14H10v4H7v-2.5a1.5 1.5 0 1 0-3 0V18H3v-4h2.5a1.5 1.5 0 1 0 0-3H3V7h4V4.5a1.5 1.5 0 1 1 3 0Z' />
      </svg>
    )
  }
  if (name === 'rules') {
    return (
      <svg {...iconProps}>
        <path d='M9 6h11M9 12h11M9 18h11' />
        <path d='m3 6 1.5 1.5L7 5M3 12l1.5 1.5L7 11M3 18l1.5 1.5L7 17' />
      </svg>
    )
  }
  if (name === 'mcp') {
    return (
      <svg {...iconProps}>
        <path d='M9 2v5M15 2v5' />
        <path d='M6 7h12v4a6 6 0 0 1-12 0z' />
        <path d='M12 17v5' />
      </svg>
    )
  }
  return (
    <svg {...iconProps}>
      <path d='m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16' />
    </svg>
  )
}

const SkillOrbit = () => {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('skills')
  const node = TOOLKIT.find((n) => n.id === active) || TOOLKIT[0]

  return (
    <div>
      <div className='relative mx-auto aspect-square w-full max-w-[340px]'>
        <div
          className={`absolute inset-6 rounded-full border border-dashed border-rule transition-all duration-500 ease-out ${
            open ? 'scale-100 opacity-100' : 'scale-90 opacity-0'
          }`}
          aria-hidden='true'
        />
        <svg
          viewBox='0 0 100 100'
          className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${
            open ? 'opacity-100' : 'opacity-0'
          }`}
          aria-hidden='true'
        >
          {TOOLKIT.map((n, i) => {
            const p = pointOf(i)
            return (
              <line
                key={n.id}
                x1={CENTRE}
                y1={CENTRE}
                x2={p.x}
                y2={p.y}
                stroke='#e4e1ec'
                strokeWidth='0.3'
                strokeDasharray='1 1.4'
              />
            )
          })}
        </svg>

        <button
          type='button'
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={open ? 'Hide the toolkit graph' : 'Show the toolkit graph'}
          className='absolute left-1/2 top-1/2 z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-2 rounded-full focus-visible:outline-none'
        >
          <span className='grid h-24 w-24 place-items-center overflow-hidden rounded-full border border-rule bg-paper shadow-card transition-transform duration-300 ease-out hover:scale-[1.03]'>
            <img
              src={jahanzaib}
              alt='Jahanzaib'
              width={96}
              height={96}
              className='h-full w-full scale-110 object-cover object-top'
            />
          </span>
          <span className='font-mono text-eyebrow uppercase text-mute'>
            {open ? 'Close' : 'Click me'}
          </span>
        </button>

        {open &&
          TOOLKIT.map((n, i) => {
            const p = pointOf(i)
            const on = n.id === active
            return (
              <button
                key={n.id}
                type='button'
                onClick={() => setActive(n.id)}
                aria-pressed={on}
                aria-label={n.label}
                style={{ left: `${p.x}%`, top: `${p.y}%` }}
                className='group absolute z-20 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1.5'
              >
                <span
                  className={`font-mono text-[9px] uppercase tracking-[0.12em] transition-colors duration-200 ${
                    on ? 'text-ink' : 'text-mute'
                  }`}
                >
                  {n.label}
                </span>
                <span
                  className={`grid h-11 w-11 place-items-center rounded-full border transition-colors duration-200 ${
                    on
                      ? 'border-ink bg-ink text-paper'
                      : 'border-rule bg-surface text-graphite group-hover:border-graphite group-hover:text-ink'
                  }`}
                >
                  <NodeIcon name={n.id} />
                </span>
              </button>
            )
          })}
      </div>

      <div className='mt-6 border-t border-rule pt-5' aria-live='polite'>
        <p className='flex flex-wrap items-baseline gap-x-3 gap-y-1'>
          <span className='font-mono text-eyebrow uppercase text-blueprint'>{node.label}</span>
          <span className='text-caption text-graphite'>{node.hint}</span>
        </p>
        <div className='mt-3 flex flex-wrap gap-2'>
          {node.items.map((item) => (
            <span
              key={item}
              className='flex items-center gap-2 rounded-pill border border-rule py-1 pl-1 pr-3 font-mono text-eyebrow uppercase text-graphite'
            >
              {AVATARS[item] ? (
                <img
                  src={AVATARS[item]}
                  alt=''
                  width={24}
                  height={24}
                  className={`h-6 w-6 shrink-0 rounded-full ${
                    AVATARS[item].endsWith('.svg') ? 'object-contain p-0.5' : 'object-cover'
                  }`}
                />
              ) : (
                <span
                  aria-hidden='true'
                  className='grid h-6 w-6 shrink-0 place-items-center rounded-full bg-blueprint-soft text-[9px] tracking-normal text-blueprint'
                >
                  {initials(item)}
                </span>
              )}
              {item}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

export default SkillOrbit
