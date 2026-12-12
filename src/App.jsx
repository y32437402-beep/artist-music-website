import { Link, Route, Routes } from 'react-router-dom'

function SetupNotice() {
  return (
    <main className="setup">
      <p className="eyebrow">ARTIST WEBSITE · FOUNDATION</p>
      <h1>The foundation is ready.</h1>
      <p className="copy">
        The visual direction will be built from the approved Fluxora reference.
        No artist image, backend credentials, or private data are stored in this repository.
      </p>
      <nav aria-label="Main navigation">
        <Link to="/">Home</Link>
        <Link to="/about">About</Link>
        <Link to="/music">Music</Link>
        <Link to="/contact">Contact</Link>
      </nav>
    </main>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="*" element={<SetupNotice />} />
    </Routes>
  )
}
