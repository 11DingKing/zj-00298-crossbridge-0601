import { Routes, Route, Navigate } from "react-router-dom";
import { useEffect } from "react";
import { useStore } from "./store/useStore";
import Login from "./pages/Login";
import StudentPlanner from "./pages/StudentPlanner";
import StudentHistory from "./pages/StudentHistory";
import AdvisorReview from "./pages/AdvisorReview";
import AdvisorReviewDetail from "./pages/AdvisorReviewDetail";
import Statistics from "./pages/Statistics";
import NotFound from "./pages/NotFound";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  const { initData, currentUser } = useStore();

  useEffect(() => {
    initData();
  }, [initData]);

  const getDefaultRoute = () => {
    if (!currentUser) return "/login";
    switch (currentUser.role) {
      case "student":
        return "/student/planner";
      case "advisor":
        return "/advisor/review";
      case "admin":
        return "/admin/statistics";
      default:
        return "/login";
    }
  };

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<Navigate to={getDefaultRoute()} replace />} />

      <Route
        path="/student/planner"
        element={
          <ProtectedRoute allowedRoles={["student"]}>
            <StudentPlanner />
          </ProtectedRoute>
        }
      />

      <Route
        path="/student/history"
        element={
          <ProtectedRoute allowedRoles={["student"]}>
            <StudentHistory />
          </ProtectedRoute>
        }
      />

      <Route
        path="/advisor/review"
        element={
          <ProtectedRoute allowedRoles={["advisor", "admin"]}>
            <AdvisorReview />
          </ProtectedRoute>
        }
      />

      <Route
        path="/advisor/review/:id"
        element={
          <ProtectedRoute allowedRoles={["advisor", "admin"]}>
            <AdvisorReviewDetail />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/statistics"
        element={
          <ProtectedRoute allowedRoles={["admin", "advisor"]}>
            <Statistics />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
