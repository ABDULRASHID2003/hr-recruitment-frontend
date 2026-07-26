import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import HRDashboard from './pages/HRDashboard';
import ApplicantDashboard from './pages/ApplicantDashboard';
import Applications from './pages/Applications';
import Applicants from './pages/Applicants';
import Pipeline from './pages/Pipeline';

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <div>Loading...</div>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/" element={!user ? <Navigate to="/login" /> : <Layout />}>
        <Route index element={
          user?.role === 'hr' ? <Navigate to="/hr/dashboard" /> : <Navigate to="/applicant/jobs" />
        } />
        <Route path="hr/dashboard" element={user?.role === 'hr' ? <HRDashboard /> : <Navigate to="/" />} />
        <Route path="hr/applications" element={user?.role === 'hr' ? <Applications /> : <Navigate to="/" />} />
        <Route path="hr/applicants" element={user?.role === 'hr' ? <Applicants /> : <Navigate to="/" />} />
        <Route path="hr/pipeline" element={user?.role === 'hr' ? <Pipeline /> : <Navigate to="/" />} />
        <Route path="applicant/*" element={user?.role === 'applicant' ? <ApplicantDashboard /> : <Navigate to="/" />} />
      </Route>
      <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
      <Route path="/register" element={!user ? <Register /> : <Navigate to="/" />} />
    </Routes>
  );
}

export default App;
