import { Routes, Route, Navigate } from 'react-router-dom'
import { Layout } from '@/components/common/Layout'
import { ConverterPage } from '@/components/converter/ConverterPage'
import { SvgEditorPage } from '@/components/svg-editor/SvgEditorPage'
import { BackgroundRemoverPage } from '@/components/background-remover/BackgroundRemoverPage'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Navigate to="/converter" replace />} />
        <Route path="converter" element={<ConverterPage />} />
        <Route path="svg-editor" element={<SvgEditorPage />} />
        <Route path="background-remover" element={<BackgroundRemoverPage />} />
      </Route>
    </Routes>
  )
}

export default App
