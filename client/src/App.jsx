import { Routes, Route, NavLink } from "react-router-dom";
import PapersPage from "./pages/PapersPage.jsx";
import PaperDetailPage from "./pages/PaperDetailPage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";

const NotFound = () => <h2>404 Not found</h2>;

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
          <Route path="/" element={<DashboardPage />} />
          <Route path="/papers" element={<PapersPage />} />
          <Route path="/papers/:id" element={<PaperDetailPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  );
}