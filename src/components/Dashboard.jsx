import { ArrowRight, Download, Settings } from 'lucide-react'
import { roleRequirements } from '../data/roleData.js'

export function Dashboard({ role, readiness, skillRecord, roadmapSkills, navigate, onExport, onReset }) {
  const nextStop = roadmapSkills[0]
  const mostRecentUpdate = Object.entries(skillRecord)
    .filter(([, record]) => record.updatedAt)
    .sort((a, b) => b[1].updatedAt.localeCompare(a[1].updatedAt))[0]

  return (
    <div className="page">
      <div className="today-heading">
        <div>
          <span className="eyebrow">YOUR CAREER COMPASS</span>
          <h1>{nextStop ? `Your next step is ${nextStop.name}.` : 'You are ready for what is next.'}</h1>
          <p>Goal: {role}</p>
        </div>
        <button className="secondary-button" onClick={() => navigate('skills')}><Settings size={16} /> Edit skills</button>
      </div>
      <div className="today-layout">
        <section className="today-score">
          <strong className="big-score">{readiness.score}%</strong>
          <p><b>{readiness.heldWeight / 5} of {readiness.totalWeight / 5} skill points.</b> {readiness.gaps.length ? `${readiness.gaps.slice(0, 2).join(' and ')} ${readiness.gaps.length === 1 ? 'is' : 'are'} still to build.` : 'You have confirmed every required skill.'}</p>
          <button className="primary-button" onClick={() => navigate(nextStop ? 'roadmap' : 'interview')}>
            {nextStop?.practiceNeeded ? `Practice ${nextStop.name}` : nextStop ? `Start ${nextStop.name}` : 'Practice an interview'} <ArrowRight size={17} />
          </button>
          <div className="score-note">Readiness reflects confirmed weighted skills. A practice flag does not remove a skill you confirmed yourself.</div>
        </section>
        <section className="today-skills" aria-label={`${role} required skills`}>
          {roleRequirements[role].map((skill) => {
            const record = skillRecord[skill.name]
            const isNext = nextStop?.name === skill.name
            const status = record.practiceNeeded ? 'Practice' : record.confirmed ? 'Done' : isNext ? 'Next' : 'Later'
            const statusClass = record.practiceNeeded ? 'practice' : record.confirmed ? 'done' : isNext ? 'next' : 'later'
            return (
              <div className={`today-skill ${isNext ? 'is-next' : ''}`} key={skill.name} title={record.reason}>
                <strong>{skill.name}</strong>
                <span>weight {skill.weight / 5}</span>
                <span className={`skill-state ${statusClass}`}>{status}</span>
              </div>
            )
          })}
          <button className="roadmap-link" onClick={() => navigate('roadmap')}>View the full {role} roadmap <ArrowRight size={15} /></button>
        </section>
      </div>
      {mostRecentUpdate && (
        <p className="recent-update">
          <strong>Latest skill update:</strong> {mostRecentUpdate[0]} - {mostRecentUpdate[1].reason}
        </p>
      )}
      <div className="today-footer">
        <button className="text-button" onClick={onExport}><Download size={15} /> Download progress summary</button>
        <span>Weights show each skill's share of the role requirements.</span>
        <button className="text-button reset-progress-button" onClick={onReset}>Reset saved progress</button>
      </div>
    </div>
  )
}
