import { Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import TopBar from "./components/TopBar";
import StreakAlert from "./components/ui/StreakAlert";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import Leaderboard from "./pages/Leaderboard";
import AIInsights from "./pages/AIInsights";
import Recommendations from "./pages/Recommendations";
import ContestHistory from "./pages/ContestHistory";
import Settings from "./pages/Settings";
import DSAPaths from "./pages/DSAPaths";
import Architecture from "./pages/Architecture";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Landing from "./pages/Landing";
import MetricsLegend from "./components/ui/MetricsLegend";

function RequireAuth({ children }) {
  const token = localStorage.getItem("token");
  if (!token) return <Navigate to="/login" replace />;
  return children;
}

function AppLayout({ children }) {
  return (
    <div
      className="min-h-screen"
      style={{ background: "var(--bg-app)", color: "var(--text-primary)" }}
    >
      <Navbar />
      <TopBar />
      <main className="md:pl-64 pt-16">{children}</main>
      <StreakAlert />
      <MetricsLegend />
    </div>
  );
}

const protectedRoutes = [
  { path: "/dashboard", element: <Dashboard /> },
  { path: "/analytics", element: <AIInsights /> },
  { path: "/ai-insights", element: <AIInsights /> },
  { path: "/contests", element: <ContestHistory /> },
  { path: "/leaderboard", element: <Leaderboard /> },
  { path: "/recommendations", element: <Recommendations /> },
  { path: "/dsa-paths", element: <DSAPaths /> },
  { path: "/profile", element: <Profile /> },
  { path: "/settings", element: <Settings /> },
  { path: "/architecture", element: <Architecture /> },
];

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {protectedRoutes.map(({ path, element }) => (
        <Route
          key={path}
          path={path}
          element={
            <RequireAuth>
              <AppLayout>{element}</AppLayout>
            </RequireAuth>
          }
        />
      ))}

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
