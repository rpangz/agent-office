import { FileText, FolderOpen } from 'lucide-react'
import type { OfficeTask } from '../types'
import { useAgents } from '../agents'
import { useLanguage } from '../locales/i18n'
import { statusName } from '../components/taskDisplay'

export function Reports({ tasks }: { tasks: OfficeTask[] }) {
  const { t: tr, formatAgo } = useLanguage()
  const agents = useAgents()
  const reports = tasks.filter(task => task.status === 'completed' && (task.report || task.lastMessage))
  return <>
    <div className="sub-intro"><span className="eyebrow"><span /> REPORTS</span><h1>Reports</h1><p>Final reports and findings produced by your agents.</p></div>
    {reports.length === 0 ? <div className="empty-state"><FileText size={30}/><h3>No reports yet</h3><p>Ask an agent to produce a report and it will appear here when the task completes.</p></div> : <div className="detail-list">{reports.map(task => {
      const agent = agents.find(item => item.id === task.agentId)
      return <article className="detail-task report-card" key={task.id}><div className="detail-top"><div><span>{agent?.name || task.agentName || task.agentId} · {formatAgo(task.updatedAt)}</span><h3>{task.prompt}</h3><small><FolderOpen size={13}/> {task.workspace}</small></div><span className="pill-status completed">{tr(statusName.completed)}</span></div><pre className="report-content">{task.report || task.lastMessage}</pre></article>
    })}</div>}
  </>
}