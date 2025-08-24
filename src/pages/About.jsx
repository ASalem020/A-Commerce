import React from 'react'

export default function About() {
  return (
    <main className="container mx-auto px-4 py-10">
      <section className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-semibold mb-4">About Us</h1>
        <p className="text-muted-foreground mb-6">
          We are a modern e-commerce brand focused on quality, design, and a delightful shopping experience. 
          Our products are curated from trusted manufacturers and crafted to last.
        </p>

        <div className="grid sm:grid-cols-3 gap-4">
          <div className="border rounded-xl p-4 bg-card">
            <h3 className="font-medium mb-2">Our Mission</h3>
            <p className="text-sm text-muted-foreground">Deliver beautiful products with exceptional service.</p>
          </div>
          <div className="border rounded-xl p-4 bg-card">
            <h3 className="font-medium mb-2">Sustainability</h3>
            <p className="text-sm text-muted-foreground">We prioritize eco-friendly materials and packaging.</p>
          </div>
          <div className="border rounded-xl p-4 bg-card">
            <h3 className="font-medium mb-2">Support</h3>
            <p className="text-sm text-muted-foreground">Our team is here for you 7 days a week.</p>
          </div>
        </div>
      </section>
    </main>
  )
}
