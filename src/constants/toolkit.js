// Edit this list: it drives the interactive graph in <SkillOrbit />.
// Each entry becomes one node; `items` are the chips shown when it is picked.
export const TOOLKIT = [
  {
    id: 'skills',
    label: 'Skills',
    hint: 'What I hand the model',
    items: ['Hallmark', 'Matt Pocock', 'design-taste-frontend', 'ponytail'],
  },
  {
    id: 'plugins',
    label: 'Plugins',
    hint: 'What I extend the harness with',
    items: ['Claude Code', 'OpenCode', 'Custom skills'],
  },
  {
    id: 'rules',
    label: 'Rules',
    hint: 'The ruleset I define',
    items: ['Preview before production', 'No secrets in commits', 'Small reviewable diffs', 'Keep the visuals'],
  },
  {
    id: 'mcp',
    label: 'MCP',
    hint: 'What I connect',
    items: ['Supabase', 'GitHub', 'Chrome DevTools'],
  },
  {
    id: 'source',
    label: 'Source',
    hint: 'Where the rest lives',
    items: ['Markdown (.md)', 'GitHub'],
  },
]
