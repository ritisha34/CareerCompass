import { useRef, useState } from 'react'
import { CheckCircle2, ChevronDown, Compass } from 'lucide-react'
import { roleInterviewQuestions, roleRequirements } from './data/roleData.js'
import { Dashboard } from './components/Dashboard.jsx'
import { InterviewPractice } from './components/InterviewPractice.jsx'
import { Onboarding } from './components/Onboarding.jsx'
import { ProfileResetDialog } from './components/ProfileResetDialog.jsx'
import { Roadmap } from './components/Roadmap.jsx'
import { SkillsPage } from './components/SkillsPage.jsx'
import {
  applyInterviewAssessment,
  calculateReadiness,
  createInitialProfile,
  extractSkillsFromText,
  getRoadmapSkills,
  toggleSkillConfirmation,
} from './lib/careerProfile.js'
import { clearProfile, loadProfile, saveProfile } from './lib/profileStorage.js'
import { extractTextFromPdf } from './lib/resumeParser.js'
import './App.css'

function App() {
  const [initialLoad] = useState(loadProfile)
  const [profile, setProfile] = useState(initialLoad.profile)
  const profileRef = useRef(initialLoad.profile)
  const [storageError, setStorageError] = useState(initialLoad.error)
  const [activePage, setActivePage] = useState('dashboard')
  const [onboardingStep, setOnboardingStep] = useState(1)
  const [uploadedFile, setUploadedFile] = useState('')
  const [manualText, setManualText] = useState('')
  const [suggestedSkills, setSuggestedSkills] = useState([])
  const [resumeError, setResumeError] = useState('')
  const [resumeStatus, setResumeStatus] = useState('')
  const [resetOpen, setResetOpen] = useState(false)
  const [toast, setToast] = useState('')
  const [interviewIndex, setInterviewIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const [interviewFeedback, setInterviewFeedback] = useState(null)
  const [feedbackError, setFeedbackError] = useState('')
  const [feedbackLoading, setFeedbackLoading] = useState(false)

  function updateProfile(updater) {
    const nextProfile = typeof updater === 'function' ? updater(profileRef.current) : updater
    profileRef.current = nextProfile
    setProfile(nextProfile)
    try {
      saveProfile(nextProfile)
      setStorageError(null)
    } catch (error) {
      setStorageError(error.message)
    }
  }

  const role = profile.targetRole
  const requirements = roleRequirements[role]
  const readiness = calculateReadiness(role, profile.skillRecord)
  const roadmapSkills = getRoadmapSkills(role, profile.skillRecord)
  const priority = new Map(roadmapSkills.map((skill, index) => [skill.name, index]))
  const interviewQuestions = [...roleInterviewQuestions[role]].sort(
    (a, b) => (priority.get(a.skill) ?? Number.MAX_SAFE_INTEGER) - (priority.get(b.skill) ?? Number.MAX_SAFE_INTEGER),
  )

  function showToast(message) {
    setToast(message)
    window.setTimeout(() => setToast(''), 2600)
  }

  function navigate(page) {
    setActivePage(page)
  }

  function changeRole(nextRole) {
    updateProfile((current) => ({ ...current, targetRole: nextRole }))
    setSuggestedSkills(extractSkillsFromText(manualText, nextRole))
    setInterviewIndex(0)
    setInterviewFeedback(null)
  }

  function toggleSkill(skill, confirmed) {
    updateProfile((current) => ({
      ...current,
      skillRecord: toggleSkillConfirmation(current.skillRecord, skill, confirmed),
    }))
  }

  function toggleTask(skill) {
    updateProfile((current) => ({
      ...current,
      completedTasks: current.completedTasks.includes(skill)
        ? current.completedTasks.filter((item) => item !== skill)
        : [...current.completedTasks, skill],
    }))
  }

  function analyzeManualText() {
    const matches = extractSkillsFromText(manualText, role)
    setSuggestedSkills(matches)
    setResumeStatus(matches.length
      ? `Found ${matches.length} potential skill match${matches.length === 1 ? '' : 'es'}. Review and confirm them in the next step.`
      : 'No role-skill matches found. You can still confirm skills manually.')
    setResumeError('')
  }

  async function handleFileChange(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setResumeError('')
    setResumeStatus('')
    setUploadedFile(file.name)
    try {
      const text = await extractTextFromPdf(file)
      setManualText(text)
      const matches = extractSkillsFromText(text, role)
      setSuggestedSkills(matches)
      setResumeStatus(matches.length
        ? `Read this PDF locally and found ${matches.length} potential skill match${matches.length === 1 ? '' : 'es'}. Review them before confirming.`
        : 'The PDF was read locally, but no role-skill matches were found. You can confirm skills manually.')
    } catch (error) {
      setUploadedFile('')
      setResumeError(error.message)
    }
  }

  async function submitInterviewAnswer(question, answer) {
    setFeedbackLoading(true)
    setFeedbackError('')
    setInterviewFeedback(null)

    try {
      const response = await fetch('/api/interview-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, questionId: question.id, answer }),
      })
      let result
      try {
        result = await response.json()
      } catch {
        throw new Error('The feedback service returned an unreadable response.')
      }
      if (!response.ok) throw new Error(result.error || 'Interview feedback could not be generated.')
      if (result.role !== role || result.questionId !== question.id || result.skill !== question.skill) {
        throw new Error('The feedback service returned a result for a different interview question.')
      }
      if (!Number.isInteger(result.score) || typeof result.passed !== 'boolean' || !result.criteria) {
        throw new Error('The feedback service returned an incomplete evaluation.')
      }

      const reason = `${result.feedback} ${result.improvements}`
      updateProfile((current) => ({
        ...current,
        skillRecord: applyInterviewAssessment(current.skillRecord, {
          skill: result.skill,
          score: result.score,
          reason,
        }),
        interviewResults: [
          {
            role: result.role,
            skill: result.skill,
            questionId: result.questionId,
            score: result.score,
            passed: result.passed,
            criteria: result.criteria,
            feedback: result.feedback,
            strengths: result.strengths,
            improvements: result.improvements,
            updatedAt: new Date().toISOString(),
          },
          ...current.interviewResults,
        ].slice(0, 50),
      }))
      setInterviewFeedback(result)
    } catch (error) {
      setFeedbackError(error.message)
    } finally {
      setFeedbackLoading(false)
    }
  }

  function restartInterview() {
    setInterviewIndex(0)
    setAnswers({})
    setInterviewFeedback(null)
    setFeedbackError('')
  }

  function finishInterview() {
    showToast('Interview result and skill update saved')
    navigate('dashboard')
  }

  function exportProgress() {
    const exportData = {
      targetRole: role,
      readiness,
      skills: Object.entries(profile.skillRecord).map(([name, value]) => ({ name, ...value })),
      completedTasks: profile.completedTasks,
      interviewResults: profile.interviewResults,
    }
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'careercompass-progress.json'
    link.click()
    URL.revokeObjectURL(url)
  }

  function resetProfile() {
    try {
      clearProfile()
      const resetProfile = createInitialProfile()
      profileRef.current = resetProfile
      setProfile(resetProfile)
      setStorageError(null)
      setResetOpen(false)
      setOnboardingStep(1)
      setUploadedFile('')
      setManualText('')
      setSuggestedSkills([])
      setInterviewIndex(0)
      setAnswers({})
      setInterviewFeedback(null)
      setFeedbackError('')
      setActivePage('dashboard')
      showToast('Saved progress was reset')
    } catch (error) {
      setStorageError(error.message)
      setResetOpen(false)
    }
  }

  return (
    <div className="app-shell">
      <main className="main-content">
        <header className="topbar">
          <button className="brand" onClick={() => navigate('dashboard')}>
            <Compass size={20} strokeWidth={2.4} />
            <span>CareerCompass</span>
          </button>
          <nav className="top-nav" aria-label="Main navigation">
            <button className={activePage === 'dashboard' ? 'active' : ''} onClick={() => navigate('dashboard')}>Today</button>
            <button className={activePage === 'roadmap' ? 'active' : ''} onClick={() => navigate('roadmap')}>Roadmap</button>
            <button className={activePage === 'interview' ? 'active' : ''} onClick={() => navigate('interview')}>Interview</button>
          </nav>
          <button className="role-select" onClick={() => navigate('onboarding')} aria-label={`Change target role, currently ${role}`}>
            <span>{role}</span><ChevronDown size={15} />
          </button>
        </header>

        {storageError && <div className="storage-banner" role="alert">{storageError}</div>}

        {activePage === 'onboarding' && (
          <Onboarding
            step={onboardingStep}
            setStep={setOnboardingStep}
            role={role}
            onRoleChange={changeRole}
            confirmedSkills={requirements.filter((skill) => profile.skillRecord[skill.name].confirmed).map((skill) => skill.name)}
            onToggleSkill={toggleSkill}
            uploadedFile={uploadedFile}
            onFileChange={handleFileChange}
            manualText={manualText}
            onManualTextChange={setManualText}
            onAnalyzeManual={analyzeManualText}
            suggestedSkills={suggestedSkills}
            resumeError={resumeError}
            resumeStatus={resumeStatus}
            navigate={navigate}
          />
        )}

        {activePage === 'skills' && (
          <SkillsPage role={role} skillRecord={profile.skillRecord} onToggleSkill={toggleSkill} navigate={navigate} />
        )}

        {activePage === 'dashboard' && (
          <Dashboard
            role={role}
            readiness={readiness}
            skillRecord={profile.skillRecord}
            roadmapSkills={roadmapSkills}
            navigate={navigate}
            onExport={exportProgress}
            onReset={() => setResetOpen(true)}
          />
        )}

        {activePage === 'roadmap' && (
          <Roadmap
            role={role}
            tasks={roadmapSkills}
            completedTasks={profile.completedTasks}
            onToggleTask={toggleTask}
            navigate={navigate}
          />
        )}

        {activePage === 'interview' && (
          <InterviewPractice
            role={role}
            questions={interviewQuestions}
            index={interviewIndex}
            setIndex={(index) => { setInterviewIndex(index); setInterviewFeedback(null); setFeedbackError('') }}
            answers={answers}
            setAnswers={setAnswers}
            feedback={interviewFeedback}
            feedbackError={feedbackError}
            loading={feedbackLoading}
            onSubmitAnswer={submitInterviewAnswer}
            onRestart={restartInterview}
            onFinish={finishInterview}
          />
        )}
      </main>

      {resetOpen && <ProfileResetDialog onCancel={() => setResetOpen(false)} onConfirm={resetProfile} />}
      {toast && <div className="toast"><CheckCircle2 size={18} /> {toast}</div>}
    </div>
  )
}

export default App
