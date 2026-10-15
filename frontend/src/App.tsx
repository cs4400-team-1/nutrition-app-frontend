import { useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import CalculatorPage from './assets/pages/CalculatorPage'
import ResultsPage from './assets/pages/ResultsPage'
import LibraryPage from './assets/pages/libraryPage'
import UserPage from './assets/pages/userPage'
import { applyTheme, type ThemeMode } from './assets/pages/userScript'
import  TopNav  from './assets/components/navbar'
import SignInPage from './assets/pages/SignInPage'
import SignUpPage from './assets/pages/SignUpPage'

function App() {
  // Apply the saved theme on every page, not just the user page
  useEffect(() => {
    applyTheme((localStorage.getItem('app-theme') as ThemeMode) || 'system')
  }, [])

  return (
    <>
      <Routes>
        <Route element={<TopNav />}>
          <Route index element={<CalculatorPage />} />
          <Route path="/Calculator" element={<CalculatorPage />} />
          <Route path="/Results" element={<ResultsPage/>} />
          <Route path="/library" element={<LibraryPage />} />
          <Route path="/user" element={<UserPage />} />
          <Route path="/sign-in" element={<SignInPage />} />
          <Route path="/sign-up" element={<SignUpPage />} />
        </Route>
      </Routes>
    </>
  )
}

export default App
