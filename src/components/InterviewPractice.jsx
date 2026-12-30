import { useState } from 'react'
import { ArrowRight, Award, Check, RotateCcw, Sparkles } from 'lucide-react'

export function InterviewPractice({
  role,
  questions,
  index,
  setIndex,
  answers,
  setAnswers,
  feedback,
  feedbackError,
  loading,
  onSubmitAnswer,
  onRestart,
  onFinish,
}) {
  const question = questions[index]
  const [consentedQuestion, setConsentedQuestion] = useState(null)
  const consentKey = `${role}:${question.id}`
  const consent = consentedQuestion === consentKey

  const currentFeedback = feedback?.questionId === question.id ? feedback : null
  const answer = answers[question.id] || ''

  function changeAnswer(value) {
    setAnswers((current) => ({ ...current, [question.id]: value }))
  }

  return (
    <div className="page interview-page">
      <section className="interview-panel">
        <div className="interview-title">
          <div><span className="eyebrow">{role.toUpperCase()} MOCK INTERVIEW</span><h1>Practice: {question.skill}</h1></div>
          <button className="quiet-button" onClick={() => { setConsentedQuestion(null); onRestart() }}><RotateCcw size={15} /> Restart</button>
        </div>
        <div className="interview-main">
          <div className="question-progress"><span>Question {index + 1} of {questions.length}</span></div>
          <div className="question-body">
            <h2>{question.question}</h2>
            <label htmlFor="answer">Your answer</label>
            <textarea
              id="answer"
              placeholder="Type your response here..."
              value={answer}
              onChange={(event) => changeAnswer(event.target.value)}
              disabled={Boolean(currentFeedback) || loading}
              maxLength={5000}
            />
            <div className="answer-count">{answer.length} / 5000 characters</div>
          </div>

          {feedbackError && <p className="form-error" role="alert">{feedbackError}</p>}
          {currentFeedback ? (
            <div className="feedback-panel" aria-live="polite">
              <div className="feedback-score">
                <Award size={20} />
                <div>
                  <strong>{currentFeedback.passed ? 'Skill check passed' : 'More practice recommended'} · {currentFeedback.score}/100</strong>
                  <span>{currentFeedback.passed
                    ? `${question.skill} is now confirmed by this interview check.`
                    : `${question.skill} is flagged on your roadmap. Self-confirmed skills remain held.`}</span>
                </div>
              </div>
              <p>{currentFeedback.feedback}</p>
              <div className="feedback-columns">
                <div><strong>What went well</strong><p>{currentFeedback.strengths}</p></div>
                <div><strong>Next improvement</strong><p>{currentFeedback.improvements}</p></div>
              </div>
              <div className="rubric-scores">
                {Object.entries(currentFeedback.criteria).map(([name, value]) => (
                  <span key={name}>{name.replace(/([A-Z])/g, ' $1')}: <b>{value}/4</b></span>
                ))}
              </div>
              <div className="feedback-actions">
                {index === questions.length - 1 ? (
                  <button className="primary-button" onClick={onFinish}>Finish session <Check size={17} /></button>
                ) : (
                  <button className="primary-button" onClick={() => setIndex(index + 1)}>Next question <ArrowRight size={17} /></button>
                )}
              </div>
            </div>
          ) : (
            <div className="interview-actions">
              <label className="ai-consent">
                <input type="checkbox" checked={consent} onChange={(event) => setConsentedQuestion(event.target.checked ? consentKey : null)} />
                <span>I agree to send this answer to OpenAI for feedback. The answer is not saved in my profile.</span>
              </label>
              <button
                className="primary-button"
                onClick={() => onSubmitAnswer(question, answer)}
                disabled={!consent || !answer.trim() || loading}
              >
                {loading ? 'Evaluating...' : 'Get AI feedback'} {!loading && <ArrowRight size={17} />}
              </button>
            </div>
          )}
        </div>
        <div className="interview-sample">
          <button onClick={() => changeAnswer(`I would clarify the goal, check the relevant data and constraints, then explain a practical approach and how I would verify the result.`)}>
            <Sparkles size={14} /> Insert a practice starter
          </button>
          <span>Feedback is practice guidance, not a hiring prediction.</span>
        </div>
      </section>
    </div>
  )
}
