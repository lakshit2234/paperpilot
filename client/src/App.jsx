import { Routes, Route, NavLink } from "react-router-dom";
import PapersPage from "./pages/PapersPage.jsx";
import PaperDetailPage from "./pages/PaperDetailPage.jsx";

const Placeholder = ({ name }) => <h2>{name} page</h2>;

export default function App() {
  return (
    <div className="app">
      <header className="navbar">
        <span className="brand">PaperPilot</span>
        <nav>
          <NavLink to="/" end>Dashboard</NavLink>
          <NavLink to="/papers">Papers</NavLink>
        </nav>
      </header>
      <main className="container">
        <Routes>
          <Route path="/" element={<Placeholder name="Dashboard" />} />
          <Route path="/papers" element={<PapersPage />} />
          <Route path="/papers/:id" element={<PaperDetailPage />} />
          <Route path="*" element={<Placeholder name="404 Not found" />} />
        </Routes>
      </main>
    </div>
  );
}