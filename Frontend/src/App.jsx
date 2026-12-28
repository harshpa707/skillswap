import { Routes, Route, Navigate } from "react-router-dom";

// Pages
import Home from "./pages/Home";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Signup from "./pages/Signup";
import StudentSignup from "./pages/StudentSignup";
import TeacherSignup from "./pages/TeacherSignup";
import Login from "./pages/Login";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import MySkills from "./pages/MySkills";
import Requests from "./pages/Requests";
import Messages from "./pages/Messages";
import Settings from "./pages/Settings";
import Explore from "./pages/Explore";
import TeacherAvailability from "./pages/TeacherAvailability";
import BookSession from "./pages/BookSession";
import MySessions from "./pages/MySessions";
import PublicProfile from "./pages/PublicProfile";

// Components
import ProtectedRoute from "./components/ProtectedRoute";

// Admin
import AdminProtectedRoute from "./admin/AdminProtectedRoute";
import AdminLayout from "./admin/AdminLayout";
import AdminLogin from "./admin/AdminLogin";
import AdminDashboard from "./admin/AdminDashboard";
import AdminUsers from "./admin/AdminUsers";
import AdminRequests from "./admin/AdminRequests";
import AdminUserProfile from "./admin/AdminUserProfile";
import AdminSiteContent from "./admin/AdminSiteContent";

// Video Calling
import { CallManagerProvider } from "./video/CallManager.jsx";

function App() {
  return (
    <CallManagerProvider>
      <Routes>
        <Route path="/" element={<Home />} />

        <Route
          path="/explore"
          element={<Navigate to="/explore/all" replace />}
        />

        <Route path="/explore/:category" element={<Explore />} />
        <Route path="/category/:category" element={<Explore />} />

        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />

        {/* Authentication */}
        <Route path="/signup" element={<Signup />} />
        <Route path="/signup/student" element={<StudentSignup />} />
        <Route path="/signup/teacher" element={<TeacherSignup />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        <Route
          path="/reset-password/:token"
          element={<ResetPassword />}
        />

        {/* Dashboard */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* Skills */}
        <Route
          path="/my-skills"
          element={
            <ProtectedRoute>
              <MySkills />
            </ProtectedRoute>
          }
        />

        {/* Requests */}
        <Route
          path="/requests"
          element={
            <ProtectedRoute>
              <Requests />
            </ProtectedRoute>
          }
        />

        {/* Messages */}
        <Route
          path="/messages"
          element={
            <ProtectedRoute>
              <Messages />
            </ProtectedRoute>
          }
        />

        {/* Profile */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile/:role/:id"
          element={<PublicProfile />}
        />

        {/* Settings */}
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <Settings />
            </ProtectedRoute>
          }
        />

        {/* Teacher Availability */}
        <Route
          path="/availability"
          element={
            <ProtectedRoute>
              <TeacherAvailability />
            </ProtectedRoute>
          }
        />

        {/* Book Session */}
        <Route
          path="/book-session/:teacherId"
          element={
            <ProtectedRoute>
              <BookSession />
            </ProtectedRoute>
          }
        />

        {/* My Sessions */}
        <Route
          path="/sessions"
          element={
            <ProtectedRoute>
              <MySessions />
            </ProtectedRoute>
          }
        />

        {/* Admin */}
        <Route path="/admin/login" element={<AdminLogin />} />

        <Route element={<AdminProtectedRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route
              index
              element={<Navigate to="/admin/dashboard" replace />}
            />

            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="users" element={<AdminUsers />} />

            <Route
              path="users/:role/:id"
              element={<AdminUserProfile />}
            />

            <Route
              path="students"
              element={<AdminUsers role="student" />}
            />

            <Route
              path="teachers"
              element={<AdminUsers role="teacher" />}
            />

            <Route path="requests" element={<AdminRequests />} />
            <Route path="content" element={<AdminSiteContent />} />
          </Route>
        </Route>
        <Route
          path="*"
          element={<Navigate to="/explore/all" replace />}
        />
      </Routes>
    </CallManagerProvider>
  );
}

export default App;