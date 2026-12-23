import { useEffect } from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import Header from './Header.jsx'
import Hero from './hero/Hero.jsx'
import Statement from './sections/Statement.jsx'
import { Footer, Industries, Work } from './sections/Sections.jsx'
import Services from './sections/Services.jsx'
import Process from './sections/Process.jsx'

export default function App() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({ autoRaf: true, anchors: true })
    return () => lenis.destroy()
  }, [])

  return (
    <>
      <Header />
      <main>
        <Hero />
        <Statement />
        <Work />
        <Services />
        <Process />
        <Industries />
      </main>
      <Footer />
    </>
  )
}
