import { useState } from 'react';
import { auth, googleProvider, signInWithPopup, signInAnonymously } from '@/src/lib/firebase';
import { LogIn, User as UserIcon, Chrome } from 'lucide-react';
import { motion } from 'motion/react';
import { Logo } from './Logo';

export function LoginPage() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<string | null>(null);

  const handleGoogleLogin = async () => {
    setLoading('google');
    setError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/popup-closed-by-user') {
        // User closed the popup, don't show a scary error
        setError('Sign-in cancelled.');
      } else if (err.code === 'auth/admin-restricted-operation') {
        setError('Google Login is currently disabled. Please enable "Google" authentication in the Firebase Console.');
      } else {
        setError(err.message || 'Failed to sign in with Google');
      }
    } finally {
      setLoading(null);
    }
  };

  const handleGuestLogin = async () => {
    setLoading('guest');
    setError(null);
    try {
      await signInAnonymously(auth);
    } catch (err: any) {
      console.error("Guest Login Error:", err);
      if (err.code === 'auth/admin-restricted-operation' || err.code === 'auth/operation-not-allowed') {
        setError('Guest Login is currently disabled in Firebase. Please enable the "Anonymous" provider in your Firebase Console (Authentication > Sign-in method).');
      } else {
        setError(`Error (${err.code || 'unknown'}): ${err.message || 'Failed to sign in as guest'}`);
      }
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      <div className="atmosphere" />
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md glass-card p-10 flex flex-col items-center text-center relative z-10"
      >
        <div className="mb-8">
          <Logo size={80} />
        </div>
        
        <h1 className="text-4xl font-bold tracking-tighter mb-2 bg-clip-text text-transparent bg-gradient-to-r from-white to-white/50">
          AIZEL
        </h1>
        <p className="text-white/40 text-sm mb-10 uppercase tracking-[0.3em] font-medium">Creative Suite</p>

        <div className="w-full space-y-4">
          <button
            onClick={handleGoogleLogin}
            disabled={!!loading}
            className="w-full flex items-center justify-center gap-3 bg-white text-black font-bold py-4 rounded-xl hover:bg-white/90 transition-all active:scale-[0.98] disabled:opacity-50"
          >
            {loading === 'google' ? (
              <div className="w-5 h-5 border-2 border-black/20 border-t-black rounded-full animate-spin" />
            ) : (
              <Chrome className="w-5 h-5" />
            )}
            Continue with Google
          </button>

          <button
            onClick={handleGuestLogin}
            disabled={!!loading}
            className="w-full flex items-center justify-center gap-3 bg-white/5 border border-white/10 text-white font-bold py-4 rounded-xl hover:bg-white/10 transition-all active:scale-[0.98] disabled:opacity-50"
          >
            {loading === 'guest' ? (
              <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
            ) : (
              <UserIcon className="w-5 h-5" />
            )}
            Continue as Guest
          </button>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-6 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500 text-xs font-medium"
          >
            {error}
          </motion.div>
        )}

        <div className="mt-12 pt-8 border-t border-white/5 w-full">
          <p className="text-[10px] text-white/20 uppercase tracking-widest leading-relaxed">
            By continuing, you agree to AIZEL's <br />
            <a href="#" className="underline hover:text-white/40">Terms of Service</a> and <a href="#" className="underline hover:text-white/40">Privacy Policy</a>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
