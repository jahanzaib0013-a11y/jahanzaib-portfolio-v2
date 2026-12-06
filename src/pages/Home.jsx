import {
  About,
  KnowledgeMap,
  Blog,
  Collaboration,
  Discussions,
  Contact,
  Experience,
  Hero,
  Marquee,
  Statement,
  Tech,
  Works,
} from '../components'

/**
 * The single-page portfolio itself: the hero's film, then the desk sections.
 * Navbar, Footer and the page-wide overlays live in <App /> so every route
 * shares them.
 */
const Home = () => (
  <>
    <Hero />
    <Marquee />
    <About />
    <KnowledgeMap />
    {/* Dark moment #1 — the manifesto band between the desk sections. */}
    <Statement />
    <Tech />
    <Experience />
    <Works />
    <Blog />
    <Collaboration />
    <Discussions />
    <Contact />
  </>
)

export default Home
