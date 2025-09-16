import React, { useState } from 'react';
import { Button } from './ui/button';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Badge } from './ui/badge';
import { Tabs, TabsList, TabsTrigger } from './ui/tabs';
import { LogOut, Settings, User, Target, Users, BarChart3, TrendingUp, Bell, Search } from 'lucide-react';
import { DarkModeToggle } from './DarkModeToggle';
import { AccountNavigationPanel } from './AccountNavigationPanel';
import { SearchModal } from './SearchModal';
import { NotificationPanel } from './NotificationPanel';
import kingstonLogo from 'figma:asset/4283d4a60d65e63c7691e4ce918a912043e2e70c.png';

interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  totalContributions: number;
  totalImpact: number;
}

interface NavigationProps {
  user: User | null;
  onLogout: () => void;
  activeTab: string;
  onTabChange: (tab: string) => void;
  onUpdateUser?: (updatedUser: Partial<User>) => void;
}

export function Navigation({ user, onLogout, activeTab, onTabChange, onUpdateUser }: NavigationProps) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  return (
    <nav className="border-b bg-white/80 dark:bg-gray-900/80 backdrop-blur-md shadow-sm sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo and Brand */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-3">
              <div className="relative">
                <img 
                  src={kingstonLogo} 
                  alt="Kingston Engineering College" 
                  className="h-10 w-auto"
                />
                <div className="absolute -top-1 -right-1 h-3 w-3 bg-green-500 rounded-full animate-pulse"></div>
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-lg bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
                  Action for Goals
                </span>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="hidden md:block">
            <Tabs value={activeTab} onValueChange={onTabChange}>
              <TabsList className="grid w-full grid-cols-4 bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20">
                <TabsTrigger value="dashboard" className="flex items-center space-x-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-500 data-[state=active]:to-blue-500 data-[state=active]:text-white">
                  <BarChart3 className="h-4 w-4" />
                  <span>Dashboard</span>
                </TabsTrigger>
                <TabsTrigger value="goals" className="flex items-center space-x-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-500 data-[state=active]:to-blue-500 data-[state=active]:text-white">
                  <Target className="h-4 w-4" />
                  <span>SDG Goals</span>
                </TabsTrigger>
                <TabsTrigger value="community" className="flex items-center space-x-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-500 data-[state=active]:to-blue-500 data-[state=active]:text-white">
                  <Users className="h-4 w-4" />
                  <span>Community</span>
                </TabsTrigger>
                <TabsTrigger value="progress" className="flex items-center space-x-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-500 data-[state=active]:to-blue-500 data-[state=active]:text-white">
                  <TrendingUp className="h-4 w-4" />
                  <span>Progress</span>
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          {/* User Menu and Actions */}
          <div className="flex items-center space-x-3">
            {/* Impact Summary - Desktop Only */}
            {user && (
              <div className="hidden lg:flex items-center space-x-2">
                <Badge variant="secondary" className="bg-gradient-to-r from-green-100 to-green-200 text-green-800 dark:from-green-900 dark:to-green-800 dark:text-green-200">
                  <Target className="h-3 w-3 mr-1" />
                  {user.totalContributions} actions
                </Badge>
                <Badge variant="secondary" className="bg-gradient-to-r from-blue-100 to-blue-200 text-blue-800 dark:from-blue-900 dark:to-blue-800 dark:text-blue-200">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  {user.totalImpact.toLocaleString()} impact
                </Badge>
              </div>
            )}
            
            {/* Quick Actions */}
            <div className="hidden md:flex items-center space-x-2">
              <Button 
                variant="ghost" 
                size="sm" 
                className="relative"
                onClick={() => setIsSearchOpen(true)}
                title="Search community actions"
              >
                <Search className="h-4 w-4" />
              </Button>
              
              <NotificationPanel />
            </div>
            
            <DarkModeToggle />
            
            {/* Account Navigation Panel */}
            {user && (
              <AccountNavigationPanel 
                user={user}
                onUpdateUser={onUpdateUser || (() => {})}
                onLogout={onLogout}
              />
            )}
          </div>
        </div>
        
        {/* Mobile Navigation */}
        <div className="md:hidden pb-3">
          {/* Mobile Quick Actions */}
          <div className="flex items-center justify-center space-x-4 mb-3">
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-xs"
              onClick={() => setIsSearchOpen(true)}
            >
              <Search className="h-4 w-4 mr-1" />
              Search
            </Button>
            <NotificationPanel />
          </div>
          
          <Tabs value={activeTab} onValueChange={onTabChange}>
            <TabsList className="grid w-full grid-cols-4 bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20">
              <TabsTrigger value="dashboard" className="text-xs data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-500 data-[state=active]:to-blue-500 data-[state=active]:text-white">
                <BarChart3 className="h-4 w-4 mb-1" />
                Dashboard
              </TabsTrigger>
              <TabsTrigger value="goals" className="text-xs data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-500 data-[state=active]:to-blue-500 data-[state=active]:text-white">
                <Target className="h-4 w-4 mb-1" />
                Goals
              </TabsTrigger>
              <TabsTrigger value="community" className="text-xs data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-500 data-[state=active]:to-blue-500 data-[state=active]:text-white">
                <Users className="h-4 w-4 mb-1" />
                Community
              </TabsTrigger>
              <TabsTrigger value="progress" className="text-xs data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-500 data-[state=active]:to-blue-500 data-[state=active]:text-white">
                <TrendingUp className="h-4 w-4 mb-1" />
                Progress
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>
      
      {/* Search Modal */}
      <SearchModal 
        isOpen={isSearchOpen} 
        onClose={() => setIsSearchOpen(false)} 
      />
    </nav>
  );
}