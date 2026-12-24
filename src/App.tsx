import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import WelcomePage from './pages/WelcomePage'
import TodayPage from './pages/TodayPage'
import LightWallPage from './pages/LightWallPage'
import TimelinePage from './pages/TimelinePage'
import StatsPage from './pages/StatsPage'

function App() {
  return (
    <Routes>
      <Route path="/" element={<WelcomePage />} />
      <Route element={<Layout />}>
        <Route path="/today" element={<TodayPage />} />
        <Route path="/light-wall" element={<LightWallPage />} />
        <Route path="/timeline" element={<TimelinePage />} />
        <Route path="/stats" element={<StatsPage />} />
      </Route>
    </Routes>
  )
}

export default App
