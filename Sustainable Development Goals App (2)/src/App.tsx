import React, { useState, useEffect } from 'react';
import { AuthForm } from './components/AuthForm';
import { LandingPage } from './components/LandingPage';
import { Dashboard } from './components/Dashboard';
import { CommunityFeed } from './components/CommunityFeed';
import { SDGGoals } from './components/SDGGoals';
import { ProgressTracker } from './components/ProgressTracker';
import { Navigation } from './components/Navigation';
import { ErrorBoundary } from './components/ErrorBoundary';
import { NotificationSystem } from './components/NotificationSystem';
import { Button } from './components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { supabase } from './utils/supabase/client';
import { api } from './utils/api';
import { useAppStore } from './store/useAppStore';
import { User, LogOut } from 'lucide-react';

interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  location?: string;
  totalContributions: number;
  totalImpact: number;
}

interface Action {
  id: string;
  userId: string;
  goal: string;
  action: string;
  impact: number;
  date: string;
  type: 'environmental' | 'social' | 'economic';
  userName?: string;
  userAvatar?: string;
  userLocation?: string;
}

export default function App() {
  const { 
    user, 
    isAuthenticated, 
    actions, 
    activeTab, 
    isLoading,
    setUser, 
    setAuthenticated, 
    setActions, 
    addAction,
    setActiveTab, 
    setLoading,
    updateUserStats,
    triggerActionNotification,
    addNotification,
    reset,
    darkMode
  } = useAppStore();
  
  const [showLanding, setShowLanding] = useState(true);

  // Check for existing session on app load
  useEffect(() => {
    checkSession();
  }, []);

  // Load user data when authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      loadUserActions();
    }
  }, [isAuthenticated, user]);

  // Initialize dark mode on app load
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  const checkSession = async () => {
    try {
      // Check for demo mode first
      const { isDemoMode, getDemoData } = await import('./utils/demoData');
      
      if (isDemoMode()) {
        const demoData = getDemoData();
        if (demoData?.user) {
          console.log('Loading demo mode...');
          setUser(demoData.user);
          setActions(demoData.actions || []);
          setAuthenticated(true);
          setShowLanding(false);
          setLoading(false);
          return;
        }
      }
      
      // Regular session check
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError) {
        console.error('Session error:', sessionError);
        // Clear any invalid tokens
        localStorage.removeItem('supabase_access_token');
        setLoading(false);
        return;
      }
      
      if (session?.access_token) {
        localStorage.setItem('supabase_access_token', session.access_token);
        
        const { data: userData, error } = await api.validateSession();
        
        if (userData?.user && !error) {
          setUser(userData.user);
          setAuthenticated(true);
          setShowLanding(false);
        } else if (error) {
          console.error('Session validation failed:', error);
          // Clear invalid token
          localStorage.removeItem('supabase_access_token');
        }
      }
    } catch (error) {
      console.error('Session check failed:', error);
      // Clear any potentially invalid tokens
      localStorage.removeItem('supabase_access_token');
    } finally {
      setLoading(false);
    }
  };

  const loadUserActions = async () => {
    try {
      const { data, error } = await api.getUserActions();
      if (data?.actions && !error) {
        setActions(data.actions);
      }
    } catch (error) {
      console.error('Failed to load user actions:', error);
    }
  };

  const handleLogin = async (email: string, password: string) => {
    try {
      const { data: { session }, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('Login error:', error);
        
        // Provide more helpful error messages
        if (error.message.includes('Invalid login credentials')) {
          throw new Error('Invalid email or password. Please check your credentials and try again.');
        } else if (error.message.includes('Email not confirmed')) {
          throw new Error('Please check your email and confirm your account before signing in.');
        } else if (error.message.includes('Too many requests')) {
          throw new Error('Too many login attempts. Please wait a moment and try again.');
        } else {
          throw new Error(error.message || 'Login failed. Please try again.');
        }
      }

      if (session?.access_token) {
        localStorage.setItem('supabase_access_token', session.access_token);
        
        const { data: userData, error: userError } = await api.validateSession();
        
        if (userData?.user && !userError) {
          setUser(userData.user);
          setAuthenticated(true);
          setShowLanding(false);
        } else {
          throw new Error('Failed to load user data. Please try again.');
        }
      }
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  };

  const handleSignup = async (name: string, email: string, password: string, avatar?: string, location?: string) => {
    try {
      const { data, error } = await api.signup(email, password, name, avatar, location);
      
      if (error) {
        console.error('Signup error:', error);
        
        // Provide more helpful error messages
        if (error.includes('User already registered')) {
          throw new Error('An account with this email already exists. Please try signing in instead.');
        } else if (error.includes('Password should be at least')) {
          throw new Error('Password must be at least 6 characters long.');
        } else if (error.includes('Invalid email')) {
          throw new Error('Please enter a valid email address.');
        } else if (error.includes('Unable to connect')) {
          throw new Error('Cannot connect to server. Please try demo mode or check your connection.');
        } else {
          throw new Error(error || 'Account creation failed. Please try again.');
        }
      }

      // After successful signup, sign in the user
      await handleLogin(email, password);
      
      // Add a welcome notification for new users
      setTimeout(() => {
        addNotification({
          id: `welcome-${Date.now()}`,
          type: 'achievement',
          title: 'Welcome to Action for Goals! 🎉',
          message: 'Start your SDG journey by logging your first sustainability action.',
          date: new Date().toISOString(),
          read: false
        });
      }, 1000);
    } catch (error) {
      console.error('Signup failed:', error);
      throw error;
    }
  };

  const handleLogout = async () => {
    try {
      // Check if we're in demo mode
      const { isDemoMode, clearDemoMode } = await import('./utils/demoData');
      
      if (isDemoMode()) {
        clearDemoMode();
      } else {
        await supabase.auth.signOut();
        localStorage.removeItem('supabase_access_token');
      }
      
      reset();
      setShowLanding(true);
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const handleAddAction = async (goal: string, action: string, impact: number, type: 'environmental' | 'social' | 'economic', image?: string) => {
    try {
      const { data, error } = await api.addAction(goal, action, impact, type, image);
      
      if (error) {
        console.error('Failed to add action:', error);
        throw error;
      }

      if (data?.action) {
        // Add to store
        addAction(data.action);
        
        // Trigger notifications based on action
        triggerActionNotification(impact);
        
        // Update user stats in store
        updateUserStats(impact, 1, impact);
        
        // Update user in store
        if (user) {
          setUser({
            ...user,
            totalContributions: user.totalContributions + 1,
            totalImpact: user.totalImpact + impact
          });
        }
      }
    } catch (error) {
      console.error('Failed to add action:', error);
      throw error;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-green-600 rounded-full flex items-center justify-center mx-auto animate-pulse">
            <span className="text-white text-2xl">🎯</span>
          </div>
          <h2 className="text-xl font-semibold text-gray-700">Loading Action for Goals...</h2>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return showLanding ? (
      <LandingPage onGetStarted={() => setShowLanding(false)} />
    ) : (
      <AuthForm onLogin={handleLogin} onSignup={handleSignup} />
    );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background">
        <Navigation 
          user={user} 
          onLogout={handleLogout} 
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onUpdateUser={(updatedUser) => {
            if (user) {
              setUser({ ...user, ...updatedUser });
            }
          }}
        />
        
        <main className="container mx-auto px-4 pt-6">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsContent value="dashboard">
              <Dashboard 
                user={user} 
                actions={actions} 
                onAddAction={handleAddAction}
              />
            </TabsContent>
            
            <TabsContent value="goals">
              <SDGGoals 
                onSelectGoal={(goal) => console.log('Selected goal:', goal)} 
                onAddAction={handleAddAction}
                actions={actions}
              />
            </TabsContent>
            
            <TabsContent value="community">
              <CommunityFeed actions={actions} onAddAction={handleAddAction} />
            </TabsContent>
            
            <TabsContent value="progress">
              <ProgressTracker actions={actions} user={user} />
            </TabsContent>
          </Tabs>
        </main>

        {/* Global Notification System */}
        <NotificationSystem />
      </div>
    </ErrorBoundary>
  );
}