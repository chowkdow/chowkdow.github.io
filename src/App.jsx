import { Routes, Route } from 'react-router-dom'
import Header from './components/Header.jsx'
import Home from './pages/Home.jsx'
import CloudPreview from './pages/CloudPreview.jsx'
import LogoPreview from './pages/LogoPreview.jsx'
import WorksPreview from './pages/WorksPreview.jsx'
// WillowStrip is kept but not rendered for now - swap it back in for the old hero scene
// import WillowStrip from './components/WillowStrip.jsx'

function App() {
  return (
    <div>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/preview/clouds" element={<CloudPreview />} />
        <Route path="/preview/logo" element={<LogoPreview />} />
        <Route path="/preview/works" element={<WorksPreview />} />
      </Routes>
    </div>
  )
}

export default App
