import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import Home from './pages/Home.jsx'
import Activities from './pages/Activities.jsx'
import ActivityDetail from './pages/ActivityDetail.jsx'
import GalleryPage from './pages/GalleryPage.jsx'
import AlbumPage from './pages/AlbumPage.jsx'
import SignUps from './pages/SignUps.jsx'
import SignUpForm from './pages/SignUpForm.jsx'
import About from './pages/About.jsx'
import Search from './pages/Search.jsx'
import NotFound from './pages/NotFound.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/activities" element={<Activities />} />
        <Route path="/activities/:activityId" element={<ActivityDetail />} />
        <Route path="/gallery" element={<GalleryPage />} />
        <Route path="/gallery/:albumId" element={<AlbumPage />} />
        <Route path="/signup" element={<SignUps />} />
        <Route path="/signup/:formId" element={<SignUpForm />} />
        <Route path="/about" element={<About />} />
        <Route path="/search" element={<Search />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
