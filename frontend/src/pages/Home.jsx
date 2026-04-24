import React from 'react';
import useAuthStore from '../store/authStore';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';
import WeatherCard from '../components/WeatherCard';
import NewsCard from '../components/NewsCard';

export default function Home() {
  const user = useAuthStore((state) => state.user);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-50 p-8 flex flex-col items-center">
      <div className="w-full max-w-6xl">
        <header className="mb-10 flex items-center justify-between rounded-xl bg-white p-6 shadow-sm border border-slate-100">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            SmartHub
          </h1>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              {user?.photoURL ? (
                <img src={user.photoURL} alt="Profile" className="h-12 w-12 rounded-full border-2 border-indigo-100 shadow-sm" />
              ) : (
                <div className="h-12 w-12 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-xl">
                  {user?.displayName?.charAt(0) || user?.email?.charAt(0) || '?'}
                </div>
              )}
              <div className="hidden sm:block">
                <p className="text-sm font-medium text-slate-800">{user?.displayName}</p>
                <p className="text-xs text-slate-500">{user?.email}</p>
              </div>
            </div>
            <button 
              onClick={handleLogout}
              className="rounded-lg bg-slate-100 px-4 py-2 text-slate-700 font-medium transition hover:bg-slate-200"
            >
              Sign Out
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
          <WeatherCard />
          <NewsCard />
          
          <div className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md">
            <h3 className="mb-3 text-xl font-semibold text-slate-800 flex items-center gap-2">
              <span className="text-purple-500">🤖</span> AI Assistant
            </h3>
            <p className="text-sm text-slate-500">Chat with Claude, GPT-4, or Gemini for city info.</p>
          </div>
          <div className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md">
            <h3 className="mb-3 text-xl font-semibold text-slate-800 flex items-center gap-2">
              <span className="text-green-500">💳</span> Services
            </h3>
            <p className="text-sm text-slate-500">Book city services and pay with Razorpay.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
