import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css'
import Weather from './Weather'
import Radar from './Radar'
import History from './History'
import Settings from './Settings'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Weather />} />
        <Route path="/map" element={<Radar />} />
        <Route path="/history" element={<History />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </Router>
  )
}

export default App
