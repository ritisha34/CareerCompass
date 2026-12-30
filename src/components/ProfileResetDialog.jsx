import { X } from 'lucide-react'

export function ProfileResetDialog({ onCancel, onConfirm }) {
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onCancel() }}>
      <section className="modal" role="dialog" aria-modal="true" aria-labelledby="reset-title">
        <button className="modal-close" onClick={onCancel} aria-label="Close reset dialog"><X size={18} /></button>
        <h2 id="reset-title">Reset saved progress?</h2>
        <p>This removes your saved role, skill confirmations, interview feedback, and roadmap progress from this browser. This cannot be undone.</p>
        <div className="reset-actions">
          <button className="secondary-button" onClick={onCancel}>Keep my progress</button>
          <button className="delete-button" onClick={onConfirm}>Reset saved progress</button>
        </div>
      </section>
    </div>
  )
}
