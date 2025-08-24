import React, { useEffect, useState } from 'react'

export default function PageFade({ children, k }) {
  const [show, setShow] = useState(false)

  useEffect(() => {
    setShow(false)
    // Use rAF to ensure the class change is applied in a new frame
    const raf = requestAnimationFrame(() => setShow(true))
    return () => cancelAnimationFrame(raf)
  }, [k])

  return (
    <div 
      key={k} 
      className={`transition-all duration-700 ease-out ${
        show 
          ? 'opacity-100 translate-y-0 scale-100' 
          : 'opacity-0 translate-y-4 scale-95'
      }`}
    >
      {children}
    </div>
  )
}
