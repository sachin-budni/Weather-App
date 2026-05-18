import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { DarkModeProvider } from './DarkModeContext';
import { SavedLocationsProvider } from './SavedLocationsContext';
import './App.css'
import Weather from './Weather'
import Radar from './Radar'
import History from './History'
import Settings from './Settings'
import Alerts from './Alerts'
import Comparison from './Comparison'

function App() {
  return (
    <DarkModeProvider>
      <SavedLocationsProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Weather />} />
          <Route path="/map" element={<Radar />} />
          <Route path="/history" element={<History />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/alerts" element={<Alerts />} />
          <Route path="/compare" element={<Comparison />} />
        </Routes>
      </Router>
      </SavedLocationsProvider>
    </DarkModeProvider>
  )
}

export default App
