import { Check, Plus } from 'lucide-react'
import { allSkills, roleRequirements } from '../data/roleData.js'

export function SkillsPage({ role, skillRecord, onToggleSkill, navigate }) {
  return (
    <div className="page">
      <div className="page-heading">
        <div><span className="eyebrow">SKILL RECORD</span><h1>My skills</h1></div>
        <button className="secondary-button" onClick={() => navigate('onboarding')}><Plus size={17} /> Add skills</button>
      </div>
      <section className="card skill-review-wide">
        <div className="card-heading">
          <div><h2>{role} skills</h2><p>Confirm skills you can demonstrate. Interview checks can also confirm or flag skills for practice.</p></div>
        </div>
        <div className="skill-grid">
          {allSkills.map((skill) => {
            const record = skillRecord[skill]
            const isRequired = roleRequirements[role].some((item) => item.name === skill)
            return (
              <button
                key={skill}
                className={`skill-row ${record.confirmed ? 'confirmed' : ''} ${record.practiceNeeded ? 'needs-practice' : ''}`}
                onClick={() => onToggleSkill(skill, !record.confirmed)}
                aria-pressed={record.confirmed}
              >
                <span className="skill-checkbox">{record.confirmed && <Check size={13} />}</span>
                <span className="skill-detail">
                  <strong>{skill}</strong>
                  <small>{record.practiceNeeded ? 'Needs practice' : record.confirmed ? 'Confirmed' : 'Not confirmed'}{isRequired ? ' · Required for this role' : ''}</small>
                  {record.reason && <small className="skill-reason">{record.reason}</small>}
                </span>
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}
