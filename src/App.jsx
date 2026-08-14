import { useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import Nav from './components/Nav.jsx'
import Footer from './components/Footer.jsx'
import IntroSplash from './components/IntroSplash.jsx'
import Home from './pages/Home.jsx'
import Project from './pages/Project.jsx'
import About from './pages/About.jsx'
import Contact from './pages/Contact.jsx'
import IntroPreview from './pages/IntroPreview.jsx'
import FramePreview from './pages/FramePreview.jsx'
import { MascotColorProvider } from './mascotColorContext.jsx'

function App() {
  const [showIntro, setShowIntro] = useState(true)

  return (
    <MascotColorProvider>
      {showIntro && <IntroSplash onDone={() => setShowIntro(false)} />}
      <Nav />
      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/work/:slug" element={<Project />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/preview/intro" element={<IntroPreview />} />
          <Route path="/preview/frame" element={<FramePreview />} />
        </Routes>
      </main>
      <Footer />
    </MascotColorProvider>
  )
}

export default App
