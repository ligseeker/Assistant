import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import Layout from './components/Layout'
import ReviewPage from './pages/ReviewPage'
import StudentPage from './pages/StudentPage'

function HomePage() {
  return (
    <main>
      <h1>无障碍听题助手</h1>
      <p>面向视力障碍初高中学生的无障碍听题与学习辅助平台</p>
    </main>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-center" />
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/review/:paperId" element={<ReviewPage />} />
          <Route path="/exam/:paperId" element={<StudentPage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  )
}

export default App
