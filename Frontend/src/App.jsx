import { Routes, Route, Navigate } from "react-router-dom";

// Pages
import Home from "./pages/Home";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Signup from "./pages/Signup";
import StudentSignup from "./pages/StudentSignup";
import TeacherSignup from "./pages/TeacherSignup";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import MySkills from "./pages/MySkills";
import Requests from "./pages/Requests";
import Messages from "./pages/Messages";
import Settings from "./pages/Settings";
import Programming from "./pages/Programming";
import Photography from "./pages/Photography";
import Business from "./pages/Business";
import Marketing from "./pages/Marketing";
import Design from "./pages/Design";

// Components
import Explore from "./pages/Explore";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <Routes>
      {/* Public Pages */}
      <Route path="/" element={<Home />} />
      <Route
        path="/explore"
        element={<Navigate to="/explore/all" replace />}
      />
      <Route path="/explore/:category" element={<Explore />} />
      <Route path="/category/programming" element={<Programming />} />
      <Route path="/category/photography" element={<Photography />} />
      <Route path="/category/business" element={<Business />} />
      <Route path="/category/marketing" element={<Marketing />} />
      <Route path="/category/design" element={<Design />} />
      <Route path="/category/:category" element={<Explore />} />
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/signup/student" element={<StudentSignup />} />
      <Route path="/signup/teacher" element={<TeacherSignup />} />
      <Route path="/login" element={<Login />} />

      {/* Protected Dashboard */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      {/* Protected My Skills */}
      <Route
        path="/my-skills"
        element={
          <ProtectedRoute>
            <MySkills />
          </ProtectedRoute>
        }
      />

      {/* Protected Requests */}
      <Route
        path="/requests"
        element={
          <ProtectedRoute>
            <Requests />
          </ProtectedRoute>
        }
      />

      {/* Protected Messages */}
      <Route
        path="/messages"
        element={
          <ProtectedRoute>
            <Messages />
          </ProtectedRoute>
        }
      />

      <Route path="/profile" element={<Profile />} />

      {/* Protected Settings */}
      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <Settings />
          </ProtectedRoute>
        }
      />

      {/* Unknown URL */}
      <Route
        path="*"
        element={<Navigate to="/explore/all" replace />}
      />
    </Routes>
  );
}

export default App;
