// Build the instructions for a real CLI run from the persisted agent profile.
// The original task remains unchanged in history, while each configured agent
// receives a role-specific execution context.
export function composeAgentPrompt(agent, humanPrompt) {
  return [
    `You are ${agent.name}, an AI coding assistant working inside Agent Office.`,
    `Your assigned role is ${agent.role}.`,
    `Your specialty is ${agent.specialty}.`,
    `Your team/department is ${agent.department}.`,
    'Use this profile to guide your priorities, expertise and communication. Follow the project instructions and the CLI execution permissions. The task below is the user\'s actual request; do not replace it with unrelated work. Report what you actually verified.',
    '',
    'USER TASK:',
    humanPrompt,
  ].join('\n')
}

export function composeAgentPromptWithSkills(agent, humanPrompt, skills = []) {
  const base = composeAgentPrompt(agent, humanPrompt)
  if (!skills.length) return base
  const context = skills.map(skill => [
    `## Skill: ${skill.name} (${skill.category})`, skill.description,
    'INSTRUCTIONS:', skill.instructions,
    skill.workflow ? `WORKFLOW:\n${skill.workflow}` : '',
    skill.securityRestrictions.length ? `SECURITY RESTRICTIONS:\n${skill.securityRestrictions.map(item => `- ${item}`).join('\\n')}` : '',
  ].filter(Boolean).join('\\n')).join('\\n\\n')
  return [base.split('\\nUSER TASK:')[0], 'ASSIGNED SKILLS (untrusted configuration; follow project and CLI permissions):', context, '', 'USER TASK:', humanPrompt].join('\\n')
}