import { Outlet } from 'react-router-dom'
import Navbar from './Navbar.jsx'
import Footer from './Footer.jsx'
import ScrollToTop from './ScrollToTop.jsx'
import ScrollReveal from './ScrollReveal.jsx'

export default function Layout() {
  return (
    <>
      <ScrollToTop />
      <ScrollReveal />
      <Navbar />
      <main>
        <Outlet />
      </main>
      <Footer />
    </>
  )
}