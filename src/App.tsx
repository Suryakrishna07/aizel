/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import * as Tabs from '@radix-ui/react-tabs';
import { 
  Sparkles, 
  Image as ImageIcon, 
  Music, 
  Video, 
  MessageSquare,
  Cpu,
  Settings2,
  LogOut,
  User as UserIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/src/lib/utils';
import { auth, signOut } from '@/src/lib/firebase';
import { useAuth, AuthProvider } from '@/src/lib/AuthContext';
import { LoginPage } from './components/LoginPage';
import { Logo } from './components/Logo';

// Components for each tab will be imported or defined here
import { IntelligenceTab } from './components/IntelligenceTab';
import { ImageTab } from './components/ImageTab';
import { MusicTab } from './components/MusicTab';
import { VideoTab } from './components/VideoTab';
import { BackgroundSettings } from './components/BackgroundSettings';

function AppContent() {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('intelligence');

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="atmosphere" />
        <div className="w-12 h-12 border-4 border-orange-500/20 border-t-orange-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  const tabs = [
    { id: 'intelligence', label: 'Intelligence', icon: MessageSquare, description: 'Analyze & Create' },
    { id: 'images', label: 'Images', icon: ImageIcon, description: 'Generate & Edit' },
    { id: 'music', label: 'Music', icon: Music, description: 'Lyria Audio' },
    { id: 'video', label: 'Video', icon: Video, description: 'Veo Motion' },
  ];

  const handleSignOut = () => signOut(auth);

  return (
    <div className="min-h-screen relative flex flex-col items-center p-4 md:p-8">
      <div className="atmosphere" />
      
      <header className="w-full max-w-6xl flex justify-between items-center mb-12">
        <div className="flex items-center gap-3">
          <Logo size={40} />
          <h1 className="text-3xl font-bold tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-white to-white/50">
            AIZEL
          </h1>
        </div>
        
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-white/60">
          <BackgroundSettings />
          <div className="h-4 w-px bg-white/10" />
          <div className="flex items-center gap-3">
            <div className="flex flex-col items-end">
              <span className="text-xs text-white font-semibold">{user.isAnonymous ? 'Guest User' : user.displayName}</span>
              <span className="text-[10px] text-white/40">{user.email || 'Anonymous'}</span>
            </div>
            <button 
              onClick={handleSignOut}
              className="p-2 glass-card hover:bg-red-500/10 hover:text-red-500 transition-all group"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </nav>
      </header>

      <main className="w-full max-w-6xl flex-1 flex flex-col">
        <Tabs.Root 
          value={activeTab} 
          onValueChange={setActiveTab}
          className="flex flex-col md:flex-row gap-8 flex-1"
        >
          <Tabs.List className="flex flex-col gap-2 w-full md:w-64 shrink-0">
            {tabs.map((tab) => (
              <Tabs.Trigger
                key={tab.id}
                value={tab.id}
                className={cn(
                  "flex items-center gap-4 p-4 rounded-2xl text-left transition-all group",
                  activeTab === tab.id 
                    ? "glass-card bg-white/10 border-white/20 shadow-xl" 
                    : "hover:bg-white/5 text-white/40 hover:text-white/70"
                )}
              >
                <div className={cn(
                  "p-2 rounded-lg transition-colors",
                  activeTab === tab.id ? "bg-orange-600 text-white" : "bg-white/5 group-hover:bg-white/10"
                )}>
                  <tab.icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-semibold text-sm">{tab.label}</div>
                  <div className="text-[10px] opacity-60 uppercase tracking-widest">{tab.description}</div>
                </div>
              </Tabs.Trigger>
            ))}
            
            <div className="mt-auto p-4 glass-card bg-orange-600/10 border-orange-600/20">
              <div className="flex items-center gap-2 mb-2">
                <Cpu className="w-4 h-4 text-orange-500" />
                <span className="text-xs font-bold text-orange-500 uppercase tracking-tighter">System Status</span>
              </div>
              <div className="text-[10px] text-white/60">
                All models operational. Using Gemini 3.1 Preview.
              </div>
            </div>
          </Tabs.List>

          <div className="flex-1 glass-card p-6 md:p-8 relative overflow-hidden flex flex-col">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="flex-1 flex flex-col"
              >
                <Tabs.Content value="intelligence" className="flex-1 flex flex-col">
                  <IntelligenceTab />
                </Tabs.Content>
                <Tabs.Content value="images" className="flex-1 flex flex-col">
                  <ImageTab />
                </Tabs.Content>
                <Tabs.Content value="music" className="flex-1 flex flex-col">
                  <MusicTab />
                </Tabs.Content>
                <Tabs.Content value="video" className="flex-1 flex flex-col">
                  <VideoTab />
                </Tabs.Content>
              </motion.div>
            </AnimatePresence>
          </div>
        </Tabs.Root>
      </main>

      <footer className="w-full max-w-6xl mt-12 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4 text-white/40 text-xs">
        <div>© 2026 AIZEL Creative Suite. Powered by Google Gemini.</div>
        <div className="flex gap-6">
          <a href="#" className="hover:text-white">Privacy Policy</a>
          <a href="#" className="hover:text-white">Terms of Service</a>
          <a href="#" className="hover:text-white">Support</a>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

