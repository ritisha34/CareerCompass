import {
  ArrowLeft, ArrowRight, BriefcaseBusiness, Check, FileText, Gauge,
  Sparkles, Upload,
} from 'lucide-react'
import { roleRequirements } from '../data/roleData.js'

export function Onboarding({
  step,
  setStep,
  role,
  onRoleChange,
  confirmedSkills,
  onToggleSkill,
  uploadedFile,
  onFileChange,
  manualText,
  onManualTextChange,
  onAnalyzeManual,
  suggestedSkills,
  resumeError,
  resumeStatus,
  navigate,
}) {
  return (
    <div className="page onboarding-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">GETTING STARTED</span>
          <h1>Build your career profile</h1>
        </div>
        <div className="step-indicator">Step {step} of 2</div>
      </div>

      {step === 1 ? (
        <div className="onboarding-grid">
          <section className="card upload-card">
            <div className="card-heading">
              <div className="step-number">1</div>
              <div>
                <h2>Add your experience</h2>
                <p>Choose a PDF resume or enter your skills manually.</p>
              </div>
            </div>
            <label className={`dropzone ${uploadedFile ? 'has-file' : ''}`}>
              <input type="file" accept="application/pdf,.pdf" onChange={onFileChange} />
              {uploadedFile ? (
                <>
                  <div className="file-icon"><FileText size={24} /></div>
                  <strong>{uploadedFile}</strong>
                  <span>Read locally in this browser</span>
                </>
              ) : (
                <>
                  <div className="upload-icon"><Upload size={23} /></div>
                  <strong>Choose a PDF resume</strong>
                  <span>PDF only · maximum 5 MB · scanned PDFs are not supported</span>
                </>
              )}
            </label>
            <p className="privacy-note">Resume text is processed locally and is not sent to an AI provider.</p>
            <div className="divider"><span>or</span></div>
            <label className="manual-label" htmlFor="manual-skills">Paste your experience</label>
            <textarea
              id="manual-skills"
              placeholder="Example: Used SQL and Excel to build monthly sales reports..."
              value={manualText}
              onChange={(event) => onManualTextChange(event.target.value)}
            />
            {resumeError && <p className="form-error" role="alert">{resumeError}</p>}
            {resumeStatus && <p className="form-status" role="status">{resumeStatus}</p>}
            <button className="secondary-button analyze-button" onClick={onAnalyzeManual} disabled={!manualText.trim()}>
              Find skill matches <Sparkles size={16} />
            </button>
          </section>

          <section className="card role-card">
            <div className="card-heading">
              <div className="step-number">2</div>
              <div>
                <h2>Choose your target role</h2>
                <p>We will compare your confirmed skills to role requirements.</p>
              </div>
            </div>
            <div className="role-options">
              {Object.keys(roleRequirements).map((option) => (
                <button key={option} className={role === option ? 'selected' : ''} onClick={() => onRoleChange(option)}>
                  <span className="role-icon">
                    {option === 'Data Analyst' ? <Gauge size={21} /> : option === 'Web Developer' ? <BriefcaseBusiness size={21} /> : <Sparkles size={21} />}
                  </span>
                  <span>
                    <strong>{option}</strong>
                    <small>{option === 'Data Analyst' ? 'Data, reporting & insights' : option === 'Web Developer' ? 'Products built for the web' : 'Strategy, users & delivery'}</small>
                  </span>
                  <span className="radio">{role === option && <Check size={12} />}</span>
                </button>
              ))}
            </div>
          </section>
        </div>
      ) : (
        <section className="card skills-review-card">
          <div className="card-heading">
            <div className="step-number"><Sparkles size={18} /></div>
            <div>
              <h2>Review {role} skills</h2>
              <p>Potential matches are suggestions. Confirm only the skills you can demonstrate.</p>
            </div>
          </div>
          {suggestedSkills.length > 0 && (
            <p className="form-status" role="status">Found {suggestedSkills.length} potential match{suggestedSkills.length === 1 ? '' : 'es'} from your text. Review each one below.</p>
          )}
          <div className="review-skills">
            {roleRequirements[role].map((skill) => {
              const selected = confirmedSkills.includes(skill.name)
              const suggested = suggestedSkills.includes(skill.name)
              return (
                <button
                  key={skill.name}
                  className={`review-skill ${selected ? 'confirmed' : ''}`}
                  onClick={() => onToggleSkill(skill.name, !selected)}
                  aria-pressed={selected}
                >
                  <span>
                    {skill.name}
                    {suggested && !selected && <small className="suggested-label">Suggested</small>}
                  </span>
                  <span className="review-check">{selected && <Check size={14} />}</span>
                </button>
              )
            })}
          </div>
        </section>
      )}

      <div className="onboarding-actions">
        {step === 2 ? (
          <button className="secondary-button" onClick={() => setStep(1)}><ArrowLeft size={17} /> Back</button>
        ) : <span />}
        {step === 1 ? (
          <button className="primary-button" onClick={() => { onAnalyzeManual(); setStep(2) }}>Review skills <ArrowRight size={17} /></button>
        ) : (
          <button className="primary-button" onClick={() => navigate('dashboard')}>See my results <ArrowRight size={17} /></button>
        )}
      </div>
    </div>
  )
}
