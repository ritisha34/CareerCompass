import { describe, expect, it } from 'vitest'
import { roleInterviewQuestions, roleRequirements } from '../data/roleData.js'
import {
  applyInterviewAssessment,
  calculateReadiness,
  createInitialProfile,
  extractSkillsFromText,
  getRoadmapSkills,
  toggleSkillConfirmation,
} from './careerProfile.js'

describe('role data', () => {
  it('provides five role-specific interview questions for each role', () => {
    for (const [role, requirements] of Object.entries(roleRequirements)) {
      expect(roleInterviewQuestions[role]).toHaveLength(5)
      expect(roleInterviewQuestions[role].map((question) => question.skill).sort())
        .toEqual(requirements.map((skill) => skill.name).sort())
    }
  })
})

describe('career profile', () => {
  it('calculates readiness from weighted skills', () => {
    const profile = createInitialProfile()

    expect(calculateReadiness('Data Analyst', profile.skillRecord)).toEqual({
      score: 60,
      heldWeight: 60,
      totalWeight: 100,
      gaps: ['Statistics', 'Python'],
    })
  })

  it('adds a skill to the held score after a passing interview check', () => {
    const profile = createInitialProfile()
    const updated = applyInterviewAssessment(profile.skillRecord, {
      skill: 'Statistics',
      score: 80,
      passed: true,
      reason: 'Applied the concept correctly and explained the limitation.',
    })

    expect(updated.Statistics.confirmed).toBe(true)
    expect(updated.Statistics.practiceNeeded).toBe(false)
    expect(updated.Statistics.reason).toContain('80')
    expect(calculateReadiness('Data Analyst', updated).score).toBe(80)
  })

  it('flags a weak skill for practice without removing a self-confirmed skill', () => {
    const profile = createInitialProfile()
    const updated = applyInterviewAssessment(profile.skillRecord, {
      skill: 'SQL',
      score: 50,
      passed: false,
      reason: 'The answer did not group rows by customer.',
    })

    expect(updated.SQL.confirmed).toBe(true)
    expect(updated.SQL.practiceNeeded).toBe(true)
    expect(updated.SQL.reason).toContain('group rows')
    expect(calculateReadiness('Data Analyst', updated).score).toBe(60)
    expect(getRoadmapSkills('Data Analyst', updated).map((item) => item.name)).toContain('SQL')
  })

  it('updates confirmation reasons when a user changes a skill', () => {
    const profile = createInitialProfile()
    const updated = toggleSkillConfirmation(profile.skillRecord, 'Python', true)

    expect(updated.Python.confirmed).toBe(true)
    expect(updated.Python.source).toBe('user')
    expect(updated.Python.reason).toMatch(/confirmed/i)
  })

  it('extracts role skills from text using case-insensitive aliases', () => {
    expect(extractSkillsFromText('Built a dashboard in POWER BI and queried Postgres.', 'Data Analyst'))
      .toEqual(['SQL', 'Data Visualization'])
  })
})
