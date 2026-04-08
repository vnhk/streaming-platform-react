import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import ProductionDetailsPage from './pages/ProductionDetailsPage'
import ProductionListPage from './pages/ProductionListPage'
import RemoteControlPage from './pages/RemoteControlPage'
import VideoPlayerPage from './pages/VideoPlayerPage'

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<ProductionListPage />} />
        <Route path="/production/:name" element={<ProductionDetailsPage />} />
        <Route
          path="/player/:productionName/:videoFolderId"
          element={<VideoPlayerPage />}
        />
        <Route path="/remote" element={<RemoteControlPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  )
}
