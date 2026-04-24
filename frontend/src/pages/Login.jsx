import React from 'react';
import { auth, googleProvider, githubProvider, db } from '../firebase';
import { signInWithPopup } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import useAuthStore from '../store/authStore';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const setUser = useAuthStore((state) => state.setUser);
  const navigate = useNavigate();

  const handleLogin = async (provider) => {
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      const userData = {
        uid: user.uid,
        displayName: user.displayName,
        email: user.email,
        photoURL: user.photoURL,
        lastLogin: new Date().toISOString()
      };

      // Ensure user profile in Firestore
      const userRef = doc(db, 'users', user.uid);
      await setDoc(userRef, userData, { merge: true });

      setUser({ ...userData, accessToken: await user.getIdToken() });
      navigate('/');
    } catch (error) {
      console.error("Login failed:", error);
      alert("Login failed. Check console for details.");
    }
  };

  return (
    <div className="flex min-h-[80vh] items-center justify-center bg-slate-50">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">
        <h1 className="mb-2 text-center text-3xl font-bold text-slate-800">Welcome to SmartHub</h1>
        <p className="mb-8 text-center text-slate-500">Sign in to access your city services</p>
        
        <div className="space-y-4">
          <button 
            onClick={() => handleLogin(googleProvider)}
            className="flex w-full items-center justify-center gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Sign in with Google
          </button>
          
          <button 
            onClick={() => handleLogin(githubProvider)}
            className="flex w-full items-center justify-center gap-3 rounded-lg bg-slate-900 px-4 py-3 font-medium text-white transition hover:bg-slate-800"
          >
            Sign in with GitHub
          </button>
        </div>
      </div>
    </div>
  );
}
