import { Check, CheckCircle2, ExternalLink, GraduationCap, Sparkles } from 'lucide-react'
import { learningResources } from '../data/learningResources.js'
import { createStudyPromptUrl } from '../lib/studyPrompt.js'

export function Roadmap({ role, tasks, completedTasks, onToggleTask, navigate }) {
  const completedCount = tasks.filter((task) => completedTasks.includes(task.name)).length
  const firstOpen = tasks.findIndex((task) => !completedTasks.includes(task.name))

  return (
    <div className="page">
      <div className="roadmap-heading">
        <div><span className="eyebrow">YOUR LEARNING PATH</span><h1>The {role} line</h1><p>{completedCount ? `${completedCount} stop${completedCount === 1 ? '' : 's'} behind you.` : `${tasks.length} skill stops, chosen for your goal.`}</p></div>
        <div className="roadmap-count"><strong>{completedCount}</strong><span>of {tasks.length} complete</span></div>
      </div>
      <div className="roadmap-content">
        <div className="roadmap-list">
          {tasks.map((task, index) => {
            const resource = learningResources[task.name]
            const done = completedTasks.includes(task.name)
            const isNext = index === firstOpen
            return (
              <section className={`roadmap-stop ${done ? 'completed' : ''} ${isNext ? 'current' : ''}`} key={task.name}>
                <button className="stop-marker" onClick={() => onToggleTask(task.name)} aria-label={`Mark ${task.name} ${done ? 'incomplete' : 'complete'}`}>
                  {done && <Check size={15} />}
                </button>
                <div className="task-main">
                  <div className="task-meta">
                    <span>STOP {String(index + 1).padStart(2, '0')}</span>
                    {isNext && <b>{task.practiceNeeded ? 'Practice flagged' : 'You are here'}</b>}
                  </div>
                  <h2>{task.name}</h2>
                  <p>{done ? 'Completed - nice work.' : task.practiceNeeded ? task.reason : isNext ? `Start with ${resource?.title}.` : `${resource?.title} · ${resource?.time}`}</p>
                  {!done && <div className="resource-row"><span className="provider">{resource?.provider}</span><span>{resource?.kind}</span><span>{task.weight}% role weight</span></div>}
                </div>
                {!done && (
                  <div className="resource-actions">
                    <a className="resource-button" href={resource?.url} target="_blank" rel="noreferrer">
                      Explore resource <ExternalLink size={14} />
                    </a>
                    <a
                      className="study-prompt-button"
                      href={createStudyPromptUrl(task.name, role)}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Study ${task.name} with a prefilled ChatGPT prompt`}
                    >
                      <Sparkles size={14} /> Study with ChatGPT
                    </a>
                  </div>
                )}
              </section>
            )
          })}
          {tasks.length === 0 && <div className="roadmap-empty"><CheckCircle2 size={20} /> Every role skill is confirmed. Keep practicing to maintain your momentum.</div>}
          <div className="roadmap-end" aria-hidden="true"><span>GOAL</span></div>
        </div>
        <aside className="roadmap-note">
          <h2>Your progress, your pace.</h2>
          <p>Mark a stop complete after practice. Completion is saved, but it does not change readiness until you confirm the skill or pass its interview check.</p>
          <button className="secondary-button" onClick={() => navigate('interview')}><GraduationCap size={16} /> Practice interview</button>
          <div className="roadmap-note-score"><strong>{completedCount}/{tasks.length}</strong><span>learning stops complete</span></div>
        </aside>
      </div>
    </div>
  )
}
