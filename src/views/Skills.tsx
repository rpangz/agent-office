import { useMemo, useState } from 'react'
import { Eye, Pencil, Plus, Power, Search, Trash2, X } from 'lucide-react'
import { ActionButton } from '../components/ActionButton'
import type { Skill, SkillCategory } from '../types'
import { Modal } from '../components/Modal'
import { useLanguage } from '../locales/i18n'

const categories: SkillCategory[] = ['architecture', 'engineering', 'design', 'quality', 'research', 'operations', 'security', 'general']
type SkillInput = Omit<Skill, 'id' | 'createdAt' | 'updatedAt'>
const blank: SkillInput = { name: '', description: '', category: 'general', instructions: '', workflow: '', requiredTools: [], securityRestrictions: [], enabled: true }
const listText = (items: string[]) => items.join('\n')
const listValue = (value: string) => value.split(/\r?\n|,/).map(item => item.trim()).filter(Boolean)

export function Skills({ skills, connected, demo, onSave, onDelete, onToggle }: {
  skills: Skill[]
  connected: boolean
  demo: boolean
  onSave: (input: SkillInput, id?: string) => Promise<boolean>
  onDelete: (id: string) => Promise<boolean>
  onToggle: (skill: Skill) => Promise<boolean>
}) {
  const { t: tr } = useLanguage()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<'all' | 'enabled' | 'disabled'>('all')
  const [editing, setEditing] = useState<string | null>(null)
  const [viewing, setViewing] = useState<Skill | null>(null)
  const [form, setForm] = useState<SkillInput>(blank)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const open = (skill?: Skill) => { setError(''); setViewing(null); setForm(skill ? { name: skill.name, description: skill.description, category: skill.category, instructions: skill.instructions, workflow: skill.workflow, requiredTools: skill.requiredTools, securityRestrictions: skill.securityRestrictions, enabled: skill.enabled } : blank); setEditing(skill?.id ?? 'new') }
  const filtered = useMemo(() => skills.filter(skill => (filter === 'all' || (filter === 'enabled' ? skill.enabled : !skill.enabled)) && `${skill.name} ${skill.description} ${skill.category}`.toLowerCase().includes(query.trim().toLowerCase())), [skills, filter, query])
  const save = async () => { if (busy || !connected || !form.name.trim() || !form.instructions.trim()) return; setBusy(true); setError(''); try { if (await onSave(form, editing === 'new' ? undefined : editing ?? undefined)) setEditing(null); else setError(tr('Unable to save skill')) } catch { setError(tr('Unable to save skill')) } finally { setBusy(false) } }
  const remove = async (skill: Skill) => { if (!connected || busy || !window.confirm(`${tr('Delete skill')} ${skill.name}?`)) return; setBusy(true); try { await onDelete(skill.id) } finally { setBusy(false) } }
  return <>
    <div className="sub-intro team-intro"><div><span className="eyebrow"><span /> {tr('REUSABLE PLAYBOOKS')}</span><h1>{tr('Skill library')}</h1><p>{tr('Review, organize and assign trusted instructions to your agents.')}</p></div><button className="primary-btn" disabled={!connected || busy} onClick={() => open()}><Plus size={17}/>{tr('Add skill')}</button></div>
    {!connected && <p className="roster-warning">{tr('Connect to your local API to manage skills.')}</p>}{demo && <p className="roster-warning">{tr('Demo changes stay in this browser.')}</p>}
    <div className="skills-toolbar"><label className="search-field"><Search size={16}/><input aria-label={tr('Search skills')} placeholder={tr('Search skills')} value={query} onChange={event => setQuery(event.target.value)}/></label><select className="language-picker" value={filter} onChange={event => setFilter(event.target.value as typeof filter)}><option value="all">{tr('All skills')}</option><option value="enabled">{tr('Enabled')}</option><option value="disabled">{tr('Disabled')}</option></select></div>
    {filtered.length === 0 ? <div className="empty-state"><h3>{tr('No skills found')}</h3><p>{tr('Create a reusable playbook for your agents.')}</p></div> : <div className="skills-grid">{filtered.map(skill => <article className="skill-card" key={skill.id}><div className="skill-card-row"><span className="department-pill">{tr(skill.category)}</span><span className={`pill-status ${skill.enabled ? 'idle' : 'failed'}`}>{skill.enabled ? tr('Enabled') : tr('Disabled')}</span></div><h2>{skill.name}</h2><p>{skill.description || tr('No description')}</p><small>{skill.requiredTools.length ? `${tr('Tools')}: ${skill.requiredTools.join(', ')}` : tr('No required tools')}</small><div className="roster-actions skill-actions"><ActionButton icon={Eye} label={tr('View')} onClick={() => setViewing(skill)} /><ActionButton icon={Pencil} label={tr('Edit')} disabled={!connected || busy} onClick={() => open(skill)} /><ActionButton icon={Power} label={skill.enabled ? tr('Disable') : tr('Enable')} disabled={!connected || busy} onClick={() => void onToggle(skill)} /><ActionButton icon={Trash2} label={tr('Delete')} variant="danger" disabled={!connected || busy} onClick={() => void remove(skill)} /></div></article>)}</div>}
    {viewing && <Modal close={() => setViewing(null)} labelledBy="skill-view"><div className="modal-title"><h2 id="skill-view">{viewing.name}</h2><button type="button" onClick={() => setViewing(null)} aria-label={tr('Close')}><X size={18}/></button></div><p>{viewing.description}</p><span className="department-pill">{tr(viewing.category)}</span><h3>{tr('Instructions')}</h3><pre className="skill-instructions">{viewing.instructions}</pre>{viewing.workflow && <><h3>{tr('Workflow')}</h3><pre className="skill-instructions">{viewing.workflow}</pre></>}</Modal>}
    {editing && <Modal close={() => setEditing(null)} busy={busy} labelledBy="skill-details"><form onSubmit={event => { event.preventDefault(); void save() }}><div className="modal-title"><h2 id="skill-details">{tr(editing === 'new' ? 'Add skill' : 'Edit skill')}</h2><button type="button" onClick={() => setEditing(null)} aria-label={tr('Close')}><X size={18}/></button></div><fieldset disabled={busy}><div className="agent-fields"><label htmlFor="skill-name">{tr('Name')}</label><input id="skill-name" required maxLength={80} data-autofocus value={form.name} onChange={event => setForm(v => ({ ...v, name: event.target.value }))}/><label htmlFor="skill-description">{tr('Description')}</label><input id="skill-description" maxLength={300} value={form.description} onChange={event => setForm(v => ({ ...v, description: event.target.value }))}/><label htmlFor="skill-category">{tr('Category')}</label><select id="skill-category" className="language-picker" value={form.category} onChange={event => setForm(v => ({ ...v, category: event.target.value as SkillCategory }))}>{categories.map(category => <option key={category}>{category}</option>)}</select><label htmlFor="skill-instructions">{tr('Instructions')}</label><textarea id="skill-instructions" required rows={8} maxLength={100000} value={form.instructions} onChange={event => setForm(v => ({ ...v, instructions: event.target.value }))}/><label htmlFor="skill-workflow">{tr('Workflow')}</label><textarea id="skill-workflow" rows={4} maxLength={12000} value={form.workflow} onChange={event => setForm(v => ({ ...v, workflow: event.target.value }))}/><label htmlFor="skill-tools">{tr('Required tools')} <small>{tr('one per line')}</small></label><textarea id="skill-tools" rows={3} value={listText(form.requiredTools)} onChange={event => setForm(v => ({ ...v, requiredTools: listValue(event.target.value) }))}/><label htmlFor="skill-security">{tr('Security restrictions')} <small>{tr('one per line')}</small></label><textarea id="skill-security" rows={3} value={listText(form.securityRestrictions)} onChange={event => setForm(v => ({ ...v, securityRestrictions: listValue(event.target.value) }))}/></div></fieldset>{error && <p className="form-error" role="alert">{error}</p>}<div className="modal-bottom"><small>{tr('Imported instructions are untrusted until reviewed. Scripts are never executed automatically.')}</small><button type="submit" className="primary-btn" disabled={busy || !connected || !form.name.trim() || !form.instructions.trim()}>{tr('Save skill')}</button></div></form></Modal>}
  </>
}