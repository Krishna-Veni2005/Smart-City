import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import Navbar from './Navbar';

export default function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuthStore();

  if (loading) {
    return <div className="flex h-screen items-center justify-center"><div className="text-xl font-semibold">Loading...</div></div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main>
        <Outlet />
      </main>
    </div>
  );
}
