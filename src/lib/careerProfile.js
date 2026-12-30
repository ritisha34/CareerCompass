import { allSkills, roleRequirements, skillAliases } from '../data/roleData.js'

export const initialConfirmedSkills = ['SQL', 'Excel', 'Data Visualization']
export const interviewPassScore = 75

function createSkillEntry(skill) {
  const confirmed = initialConfirmedSkills.includes(skill)
  return {
    confirmed,
    practiceNeeded: false,
    source: confirmed ? 'sample-profile' : 'not-confirmed',
    reason: confirmed ? 'Included in the sample profile.' : 'Confirm this skill or pass its interview check.',
    assessmentScore: null,
    updatedAt: null,
  }
}

export function createInitialProfile() {
  return {
    version: 1,
    targetRole: 'Data Analyst',
    skillRecord: Object.fromEntries(allSkills.map((skill) => [skill, createSkillEntry(skill)])),
    completedTasks: [],
    interviewResults: [],
  }
}

export function calculateReadiness(role, skillRecord) {
  const requirements = roleRequirements[role]
  const held = requirements.filter((skill) => skillRecord[skill.name]?.confirmed)
  const heldWeight = held.reduce((total, skill) => total + skill.weight, 0)
  const totalWeight = requirements.reduce((total, skill) => total + skill.weight, 0)
  const gaps = requirements
    .filter((skill) => !skillRecord[skill.name]?.confirmed)
    .sort((a, b) => b.weight - a.weight)
    .map((skill) => skill.name)

  return {
    score: Math.round((heldWeight / totalWeight) * 100),
    heldWeight,
    totalWeight,
    gaps,
  }
}

export function getRoadmapSkills(role, skillRecord) {
  return roleRequirements[role]
    .filter((skill) => !skillRecord[skill.name]?.confirmed || skillRecord[skill.name]?.practiceNeeded)
    .map((skill) => ({
      ...skill,
      practiceNeeded: Boolean(skillRecord[skill.name]?.practiceNeeded),
      reason: skillRecord[skill.name]?.reason || 'Confirm this skill or pass its interview check.',
    }))
    .sort((a, b) => Number(b.practiceNeeded) - Number(a.practiceNeeded) || b.weight - a.weight)
}

export function toggleSkillConfirmation(skillRecord, skill, confirmed) {
  const current = skillRecord[skill] || createSkillEntry(skill)
  return {
    ...skillRecord,
    [skill]: {
      ...current,
      confirmed,
      practiceNeeded: confirmed ? false : current.practiceNeeded,
      source: 'user',
      reason: confirmed
        ? 'You confirmed this skill in your profile.'
        : 'You removed your confirmation in your profile.',
      updatedAt: new Date().toISOString(),
    },
  }
}

export function applyInterviewAssessment(skillRecord, assessment) {
  const { skill, score, reason } = assessment
  const current = skillRecord[skill] || createSkillEntry(skill)
  const passed = score >= interviewPassScore
  const reasonText = passed
    ? `Passed the interview skill check (${score}/100): ${reason}`
    : `Interview flagged this skill for practice (${score}/100): ${reason}`

  return {
    ...skillRecord,
    [skill]: {
      ...current,
      confirmed: current.confirmed || passed,
      practiceNeeded: !passed,
      source: passed ? 'interview-check' : current.source,
      reason: reasonText,
      assessmentScore: score,
      updatedAt: new Date().toISOString(),
    },
  }
}

export function extractSkillsFromText(text, role) {
  if (typeof text !== 'string' || !text.trim()) return []
  const requiredSkills = roleRequirements[role].map((skill) => skill.name)
  return requiredSkills.filter((skill) => skillAliases[skill]?.test(text))
}

export function validateProfile(profile) {
  if (!profile || typeof profile !== 'object' || Array.isArray(profile)) return false
  if (profile.version !== 1 || !roleRequirements[profile.targetRole]) return false
  if (!profile.skillRecord || typeof profile.skillRecord !== 'object' || Array.isArray(profile.skillRecord)) return false
  if (!Array.isArray(profile.completedTasks) || !Array.isArray(profile.interviewResults)) return false
  return allSkills.every((skill) => {
    const entry = profile.skillRecord[skill]
    return entry && typeof entry.confirmed === 'boolean' && typeof entry.practiceNeeded === 'boolean'
  })
}
