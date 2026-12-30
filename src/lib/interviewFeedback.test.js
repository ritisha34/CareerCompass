import { describe, expect, it } from 'vitest'
import { parseInterviewFeedback, validateInterviewRequest } from './interviewFeedback.js'

describe('interview feedback contract', () => {
  it('accepts only a question that belongs to the selected role', () => {
    expect(() => validateInterviewRequest({
      role: 'Web Developer',
      questionId: 'data-analyst-sql',
      answer: 'A valid answer.',
    })).toThrow(/not supported/i)
  })

  it('rejects empty and oversized answers', () => {
    expect(() => validateInterviewRequest({
      role: 'Data Analyst',
      questionId: 'data-analyst-sql',
      answer: '   ',
    })).toThrow(/write an answer/i)
    expect(() => validateInterviewRequest({
      role: 'Data Analyst',
      questionId: 'data-analyst-sql',
      answer: 'a'.repeat(5001),
    })).toThrow(/5000 characters/i)
  })

  it('calculates pass status from the validated rubric, not an AI-provided flag', () => {
    const evaluation = parseInterviewFeedback(JSON.stringify({
      criteria: { accuracy: 4, reasoning: 3, practicalApplication: 3, communication: 2 },
      feedback: 'A useful answer.',
      strengths: 'Correct aggregation.',
      improvements: 'Explain edge cases.',
      passed: true,
    }))

    expect(evaluation.score).toBe(75)
    expect(evaluation.passed).toBe(true)
    expect(evaluation).not.toHaveProperty('passed', false)
  })

  it('rejects invalid rubric values instead of accepting model output as-is', () => {
    expect(() => parseInterviewFeedback(JSON.stringify({
      criteria: { accuracy: 8, reasoning: 3, practicalApplication: 3, communication: 2 },
      feedback: 'Feedback.',
      strengths: 'Strength.',
      improvements: 'Improvement.',
    }))).toThrow(/invalid rubric score/i)
  })
})
