import { Routes, Route } from 'react-router-dom'
import CalculatorPage from './assets/pages/CalculatorPage'
import ResultsPage from './assets/pages/ResultsPage'
import  TopNav  from './assets/components/navbar'
import './App.css'

function App() {
  return (
    <>
      <Routes>
        <Route element={<TopNav />}>
          <Route index element={<CalculatorPage />} />
          <Route path="/Calculator" element={<CalculatorPage />} />
          <Route path="/Results" element={<ResultsPage/>} />
        </Route>
      </Routes>
    </>
  )
}

export default App
