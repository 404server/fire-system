import { Navigate, Route, Routes } from 'react-router';
import { RequireAuth } from './auth';
import Layout from './components/Layout';
import Admin from './pages/admin/Admin';
import AuthPage from './pages/AuthPage';
import Calls from './pages/Calls';
import Home from './pages/Home';
import Profile from './pages/Profile';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<AuthPage key="login" mode="login" />} />
      <Route path="/signup" element={<AuthPage key="signup" mode="signup" />} />

      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />

        <Route element={<RequireAuth />}>
          <Route path="/calls" element={<Calls />} />
          <Route path="/profile" element={<Profile />} />
        </Route>

        <Route element={<RequireAuth role="ADMIN" />}>
          <Route path="/admin" element={<Admin />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
