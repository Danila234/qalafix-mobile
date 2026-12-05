import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import AdminLayout from './layouts/AdminLayout';
import Dashboard from './pages/Dashboard';
import Users from './pages/Users';
import UserProfile from './pages/UserProfile';
import Reports from './pages/Reports';
import Districts from './pages/Districts';
import Settings from './pages/Settings';
import MyProfile from './pages/MyProfile';
import Login from './pages/Login';
import Support from './pages/Support';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route
            path="/login"
            element={<Login />}
          />

          <Route element={<ProtectedRoute />}>
            <Route element={<AdminLayout />}>
              <Route
                path="/"
                element={<Dashboard />}
              />

              <Route
                path="/users"
                element={<Users />}
              />

              <Route
                path="/users/:id"
                element={<UserProfile />}
              />

              <Route
                path="/reports"
                element={<Reports />}
              />

              <Route
                path="/districts"
                element={<Districts />}
              />

              <Route
                path="/support"
                element={<Support />}
              />

              <Route
                path="/settings"
                element={<Settings />}
              />

              <Route
                path="/my-profile"
                element={<MyProfile />}
              />
            </Route>
          </Route>

          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}