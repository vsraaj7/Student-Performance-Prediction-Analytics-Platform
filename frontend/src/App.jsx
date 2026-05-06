import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import LoginPage          from './pages/Login';
import StudentDashboard   from './pages/StudentDashboard';
import FacultyDashboard   from './pages/FacultyDashboard';
import HODDashboard       from './pages/HODDashboard';
import AdminDashboard     from './pages/AdminDashboard';

function RoleRoute({ children, allowedRoles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (!allowedRoles.includes(user.role)) return <Navigate to={`/${user.role}`} replace />;
  return children;
}

function RootRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={`/${user.role}`} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login"   element={<LoginPage />} />
          <Route path="/"        element={<RootRedirect />} />
          <Route path="/student" element={
            <RoleRoute allowedRoles={["student"]}>
              <StudentDashboard />
            </RoleRoute>
          }/>
          <Route path="/faculty" element={
            <RoleRoute allowedRoles={["faculty"]}>
              <FacultyDashboard />
            </RoleRoute>
          }/>
          <Route path="/hod"     element={
            <RoleRoute allowedRoles={["hod"]}>
              <HODDashboard />
            </RoleRoute>
          }/>
          <Route path="/admin"   element={
            <RoleRoute allowedRoles={["admin"]}>
              <AdminDashboard />
            </RoleRoute>
          }/>
          <Route path="*"        element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
