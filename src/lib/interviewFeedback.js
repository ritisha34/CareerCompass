import { roleInterviewQuestions } from '../data/roleData.js'

export const answerCharacterLimit = 5000
export const interviewRubric = {
  accuracy: 'Technical or domain correctness for the question.',
  reasoning: 'Clear, relevant reasoning and explanation of trade-offs.',
  practicalApplication: 'A workable approach that could be applied in a real task.',
  communication: 'A clear, structured answer appropriate for a junior role.',
}

export function validateInterviewRequest(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new Error('Provide an interview answer to evaluate.')
  }

  const questions = roleInterviewQuestions[body.role]
  const question = questions?.find((item) => item.id === body.questionId)
  if (!question) throw new Error('The selected role or interview question is not supported.')
  if (typeof body.answer !== 'string' || !body.answer.trim()) {
    throw new Error('Write an answer before requesting feedback.')
  }
  if (body.answer.length > answerCharacterLimit) {
    throw new Error(`Keep answers under ${answerCharacterLimit} characters.`)
  }

  return { question, answer: body.answer.trim() }
}

export function parseInterviewFeedback(content) {
  let result
  try {
    result = JSON.parse(content)
  } catch {
    throw new Error('The feedback provider returned invalid JSON.')
  }

  const criteria = Object.keys(interviewRubric)
  if (!result || typeof result !== 'object' || !result.criteria || typeof result.feedback !== 'string') {
    throw new Error('The feedback provider returned an incomplete evaluation.')
  }
  for (const criterion of criteria) {
    if (!Number.isInteger(result.criteria[criterion]) || result.criteria[criterion] < 0 || result.criteria[criterion] > 4) {
      throw new Error('The feedback provider returned an invalid rubric score.')
    }
  }
  if (typeof result.strengths !== 'string' || typeof result.improvements !== 'string') {
    throw new Error('The feedback provider returned incomplete coaching notes.')
  }

  const total = criteria.reduce((sum, criterion) => sum + result.criteria[criterion], 0)
  const score = Math.round((total / (criteria.length * 4)) * 100)

  return {
    criteria: Object.fromEntries(criteria.map((criterion) => [criterion, result.criteria[criterion]])),
    score,
    passed: score >= 75,
    feedback: result.feedback.slice(0, 1200),
    strengths: result.strengths.slice(0, 600),
    improvements: result.improvements.slice(0, 600),
  }
}
