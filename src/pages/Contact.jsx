import React from 'react'
import { useForm } from 'react-hook-form'

export default function Contact() {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting, isSubmitSuccessful } } = useForm()

  const onSubmit = async (data) => {
    await new Promise(r => setTimeout(r, 500))
    reset()
  }

  return (
    <main className="container mx-auto px-4 py-10">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl font-semibold mb-2">Contact us</h1>
        <p className="text-muted-foreground mb-6">We'd love to hear from you. Fill out the form and we'll get back to you.</p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm">Name</label>
              <input className="w-full mt-1 px-3 py-2 rounded-md border bg-background" {...register('name', { required: true })} />
              {errors.name && <p className="text-xs text-destructive mt-1">Name is required</p>}
            </div>
            <div>
              <label className="text-sm">Email</label>
              <input type="email" className="w-full mt-1 px-3 py-2 rounded-md border bg-background" {...register('email', { required: true })} />
              {errors.email && <p className="text-xs text-destructive mt-1">Email is required</p>}
            </div>
          </div>

          <div>
            <label className="text-sm">Subject</label>
            <input className="w-full mt-1 px-3 py-2 rounded-md border bg-background" {...register('subject', { required: true })} />
            {errors.subject && <p className="text-xs text-destructive mt-1">Subject is required</p>}
          </div>

          <div>
            <label className="text-sm">Message</label>
            <textarea rows={5} className="w-full mt-1 px-3 py-2 rounded-md border bg-background" {...register('message', { required: true })} />
            {errors.message && <p className="text-xs text-destructive mt-1">Message is required</p>}
          </div>

          <button type="submit" disabled={isSubmitting} className="inline-flex items-center justify-center rounded-md bg-primary text-primary-foreground px-4 py-2 hover:opacity-90 transition disabled:opacity-50">{isSubmitting ? 'Sending…' : 'Send message'}</button>
          {isSubmitSuccessful && <p className="text-sm text-green-600 mt-2">Thanks! We'll be in touch.</p>}
        </form>
      </div>
    </main>
  )
}
