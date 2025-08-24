import React from 'react'

export default function ConfirmDialog({ open, title = 'Are you sure?', description = 'This action cannot be undone.', confirmText = 'Confirm', cancelText = 'Cancel', onConfirm, onCancel }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 opacity-100 transition-opacity" onClick={onCancel} />
      <div className="relative z-10 w-[90%] sm:w-[420px] rounded-xl border bg-card text-card-foreground shadow-lg p-5 transform transition-all duration-200 ease-out scale-95 opacity-0 data-[open=true]:scale-100 data-[open=true]:opacity-100" data-open={open}
        role="dialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-desc">
        <h3 id="confirm-title" className="text-base font-semibold">{title}</h3>
        {description && <p id="confirm-desc" className="mt-1.5 text-sm text-muted-foreground">{description}</p>}
        <div className="mt-4 flex items-center justify-end gap-2">
          <button onClick={onCancel} className="text-sm rounded-md border px-3 py-1.5">{cancelText}</button>
          <button onClick={onConfirm} className="text-sm rounded-md bg-destructive text-destructive-foreground px-3 py-1.5">{confirmText}</button>
        </div>
      </div>
    </div>
  )
}
