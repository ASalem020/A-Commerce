import React from 'react'
import { useStore } from '@/store/store'

export default function QnA({ productId }) {
  const { qna, addQuestion } = useStore()
  const list = qna?.[productId] || []

  const [name, setName] = React.useState('')
  const [question, setQuestion] = React.useState('')
  const [submitting, setSubmitting] = React.useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (!question.trim()) return
    setSubmitting(true)
    await new Promise(r => setTimeout(r, 250))
    addQuestion(productId, { name, question })
    setName('')
    setQuestion('')
    setSubmitting(false)
  }

  return (
    <div className="space-y-4">
      <form onSubmit={submit} className="rounded-lg border p-4 grid gap-3">
        <h3 className="font-medium">Ask a question</h3>
        <div className="grid sm:grid-cols-2 gap-3">
          <input type="text" className="w-full rounded-md border px-3 py-2 text-sm bg-background" placeholder="Your name (optional)" value={name} onChange={(e)=>setName(e.target.value)} />
          <input type="text" className="w-full rounded-md border px-3 py-2 text-sm bg-background" placeholder="Your question" value={question} onChange={(e)=>setQuestion(e.target.value)} />
        </div>
        <div className="flex justify-end">
          <button disabled={submitting || !question.trim()} className="rounded-md bg-primary text-primary-foreground px-4 py-2 text-sm disabled:opacity-50">
            {submitting ? 'Submitting...' : 'Submit question'}
          </button>
        </div>
      </form>

      <div className="grid md:grid-cols-2 gap-4">
        {list.length === 0 ? (
          <p className="text-sm text-muted-foreground">No questions yet. Be the first to ask about this product.</p>
        ) : (
          list.map((q) => (
            <div key={q.id} className="rounded-lg border ring-1 ring-border/60 bg-card p-4 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium">{q.name}</span>
                <span className="text-xs text-muted-foreground">{new Date(q.createdAt).toLocaleDateString()}</span>
              </div>
              <p className="text-sm mb-2">Q: {q.question}</p>
              {q.answer ? (
                <p className="text-sm text-foreground/80">A: {q.answer}</p>
              ) : (
                <p className="text-xs text-muted-foreground">Awaiting answer</p>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}
