import { randomUUID } from 'node:crypto'
import { appendFile, mkdir, open, readFile, rename, rm } from 'node:fs/promises'
import { dirname } from 'node:path'

export const SKILL_CATEGORIES = ['architecture', 'engineering', 'design', 'quality', 'research', 'operations', 'security', 'general']
const ID = /^[a-zA-Z0-9-]{1,80}$/
const unsafeControl = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/
const validText = (value, max, required = true) => typeof value === 'string' && (!required || value.trim().length > 0) && value.length <= max && !unsafeControl.test(value)
const validSingleLine = (value, max, required = true) => validText(value, max, required) && !/[\r\n]/.test(value)
const validList = (value, maxItems, maxText) => Array.isArray(value) && value.length <= maxItems && value.every(item => validSingleLine(item, maxText))

export function validateSkill(input) {

  if (!input || typeof input !== 'object' || Array.isArray(input)) return 'Invalid skill.'
  if (!validSingleLine(input.name, 80)) return 'Skill name must be 1–80 characters.'
  if (!validSingleLine(input.description || '', 300, false)) return 'Skill description is too long.'
  if (!SKILL_CATEGORIES.includes(input.category)) return 'Unknown skill category.'
  if (!validText(input.instructions, 100000)) return 'Skill instructions must be 1–100000 characters.'
  if (!validText(input.workflow || '', 12000, false)) return 'Skill workflow is too long.'
  if (!validList(input.requiredTools || [], 20, 80)) return 'Invalid required tools.'
  if (!validList(input.securityRestrictions || [], 20, 300)) return 'Invalid security restrictions.'
  if (input.enabled !== undefined && typeof input.enabled !== 'boolean') return 'Invalid skill state.'
  return null
}

export function makeSkill(input, id = randomUUID(), now = new Date().toISOString(), previous) {
  return { id, name: input.name.trim(), description: (input.description || '').trim(), category: input.category,
    instructions: input.instructions.trim(), workflow: (input.workflow || '').trim(),
    requiredTools: [...new Set(input.requiredTools || [])].map(value => value.trim()),
    securityRestrictions: [...new Set(input.securityRestrictions || [])].map(value => value.trim()),
    createdAt: previous?.createdAt || now, updatedAt: now, enabled: input.enabled !== false }
}

export function validStoredSkills(value) {
  return Array.isArray(value) && value.every(skill => !validateSkill(skill) && ID.test(skill.id) &&
    typeof skill.createdAt === 'string' && typeof skill.updatedAt === 'string' && typeof skill.enabled === 'boolean') &&
    new Set(value.map(skill => skill.id)).size === value.length
}

export function toSkillMarkdown(skill) {
  return ['---', `name: ${skill.name}`, `description: ${skill.description}`, `category: ${skill.category}`,
    'requiredTools:', ...skill.requiredTools.map(tool => `  - ${tool}`), '---', '', '# Instructions', '', skill.instructions,
    ...(skill.workflow ? ['', '# Workflow', '', skill.workflow] : []), ...(skill.securityRestrictions.length ? ['', '# Security restrictions', '', ...skill.securityRestrictions.map(item => `- ${item}`)] : [])].join('\\n')
}

export async function appendSkillAudit(path, event) {
  await mkdir(dirname(path), { recursive: true })
  await appendFile(path, JSON.stringify({ at: new Date().toISOString(), ...event }) + '\\n', { mode: 0o600 })
}

export async function atomicWrite(path, contents) {
  await mkdir(dirname(path), { recursive: true })
  const temporary = `${path}.${randomUUID()}.tmp`
  try {
    const file = await open(temporary, 'wx', 0o600)
    try { await file.writeFile(contents); await file.sync() } finally { await file.close() }
    await rename(temporary, path)
  } finally { await rm(temporary, { force: true }).catch(() => {}) }
}

export const DEFAULT_SKILL_ID = 'system-analysis-web-security'

function markdownValue(frontmatter, key) {
  const match = frontmatter.match(new RegExp('^' + key + ':\\s*(.*)', 'm'))
  return match ? match[1].trim() : ''
}

export function parseSkillMarkdown(markdown, id = DEFAULT_SKILL_ID) {
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/)
  if (!match) throw new Error('Invalid SKILL.md front matter.')
  const frontmatter = match[1]
  const body = match[2].trim()
  const section = name => {
    const marker = '# ' + name
    const start = body.indexOf(marker)
    if (start < 0) return ''
    const content = body.slice(start + marker.length).replace(/^\r?\n/, '')
    const next = content.search(/\r?\n# /)
    return (next < 0 ? content : content.slice(0, next)).trim()
  }
  const tools = [...frontmatter.matchAll(/^\s+-\s+(.+)$/gm)].map(item => item[1].trim())
  return makeSkill({
    name: markdownValue(frontmatter, 'name'),
    description: markdownValue(frontmatter, 'description'),
    category: markdownValue(frontmatter, 'category') || 'security',
    instructions: section('Instructions'),
    workflow: section('Workflow'),
    requiredTools: tools,
    securityRestrictions: section('Security restrictions').split(/\r?\n/).map(item => item.replace(/^-\s*/, '').trim()).filter(Boolean),
    enabled: true,
  }, id)
}

export async function loadMarkdownSkill(path, id = DEFAULT_SKILL_ID) {
  return parseSkillMarkdown(await readFile(path, 'utf8'), id)
}

export async function loadSkillFile(path, builtInPath) {
  try {
    const stored = JSON.parse(await readFile(path, 'utf8'))
    if (!validStoredSkills(stored)) throw new Error('Invalid skills.json; retained an empty skill library.')
    return stored
  } catch (error) {
    if (error.code === 'ENOENT') return builtInPath ? [await loadMarkdownSkill(builtInPath)] : []
    throw error
  }
}