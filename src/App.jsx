import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'

import { Cursor, Footer, Mascot, Navbar, WhatsAppButton } from './components'
import ScrollToTop from './components/ScrollToTop'
import Home from './pages/Home'

// The blog pages are routes of their own, so their weight (the markdown
// parser, the article bodies) is fetched only when a reader goes there.
const BlogIndex = lazy(() => import('./pages/BlogIndex'))
const BlogPost = lazy(() => import('./pages/BlogPost'))

const App = () => {
  return (
    <BrowserRouter>
      <div className='relative z-0 bg-paper'>
        {/* One stacking context above the fixed plate layer, so every section —
            positioned or not — paints over the background instead of under it. */}
        <div className='relative z-10'>
          <Navbar />
          <ScrollToTop />
          <Suspense fallback={null}>
            <Routes>
              <Route path='/' element={<Home />} />
              <Route path='/blog' element={<BlogIndex />} />
              <Route path='/blog/:slug' element={<BlogPost />} />
              <Route path='*' element={<Home />} />
            </Routes>
          </Suspense>
          <Footer />
        </div>
        {/* Page-wide overlays live out here, not inside the z-10 content block:
            siblings of a lower stacking context still paint above it when their
            own z-index says so, which is what puts the mascot (z-30) over the
            sections and under the navbar and the WhatsApp button (both z-40). */}
        <Mascot />
        <Cursor />
        <WhatsAppButton />
      </div>
    </BrowserRouter>
  )
}

export default App
