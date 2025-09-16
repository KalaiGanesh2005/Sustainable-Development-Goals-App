import React, { useState } from 'react';
import { Button } from './ui/button';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Badge } from './ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Separator } from './ui/separator';
import { Switch } from './ui/switch';
import { Progress } from './ui/progress';
import { 
  Sheet, 
  SheetContent, 
  SheetDescription,
  SheetHeader, 
  SheetTitle, 
  SheetTrigger 
} from './ui/sheet';
import {
  User,
  Settings,
  Shield,
  Bell,
  Palette,
  Globe,
  Eye,
  Award,
  BookmarkCheck,
  TrendingUp,
  History,
  Target,
  Star,
  Heart,
  Lock,
  Smartphone,
  LogOut,
  ChevronRight,
  Camera,
  Edit3,
  Crown,
  Zap
} from 'lucide-react';
import { motion } from 'motion/react';
import { DarkModeToggle } from './DarkModeToggle';
import { AccountSettingsModal } from './AccountSettingsModal';
import { ChangePasswordModal } from './ChangePasswordModal';
import { useAppStore } from '../store/useAppStore';

interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  location?: string;
  totalContributions: number;
  totalImpact: number;
  bio?: string;
  joinedDate?: string;
  achievements?: string[];
}

interface AccountNavigationPanelProps {
  user: User;
  onUpdateUser: (updatedUser: Partial<User>) => void;
  onLogout: () => void;
}

export function AccountNavigationPanel({ user, onUpdateUser, onLogout }: AccountNavigationPanelProps) {
  const { darkMode } = useAppStore();
  const [showAccountSettings, setShowAccountSettings] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [isOpen, setIsOpen] = useState(false);

  // Calculate user level based on contributions
  const calculateUserLevel = (contributions: number) => {
    if (contributions >= 100) return { level: 'Champion', color: 'text-purple-600', icon: Crown };
    if (contributions >= 50) return { level: 'Leader', color: 'text-blue-600', icon: Award };
    if (contributions >= 20) return { level: 'Advocate', color: 'text-green-600', icon: Star };
    return { level: 'Starter', color: 'text-gray-600', icon: Target };
  };

  // Calculate impact score (normalized to 100)
  const calculateImpactScore = (totalImpact: number) => {
    return Math.min(Math.round((totalImpact / 5000) * 100), 100);
  };

  const userLevel = calculateUserLevel(user.totalContributions);
  const impactScore = calculateImpactScore(user.totalImpact);
  const LevelIcon = userLevel.icon;

  const menuSections = [
    {
      title: "Profile & Personalization",
      items: [
        {
          icon: User,
          label: "Edit Profile",
          description: "Update your personal information",
          action: () => setShowAccountSettings(true),
          badge: null
        },
        {
          icon: Camera,
          label: "Profile Picture",
          description: "Change your avatar",
          action: () => setShowAccountSettings(true),
          badge: null
        },
        {
          icon: Palette,
          label: "Theme & Appearance",
          description: "Customize your visual experience",
          action: () => setShowAccountSettings(true),
          badge: darkMode ? "Dark" : "Light"
        },
        {
          icon: Globe,
          label: "Language & Region",
          description: "Set your preferred language",
          action: () => {},
          badge: "English"
        }
      ]
    },
    {
      title: "Activity & Progress",
      items: [
        {
          icon: TrendingUp,
          label: "Impact Dashboard",
          description: "View your SDG contributions",
          action: () => {},
          badge: `${user.totalImpact} pts`
        },
        {
          icon: Award,
          label: "Achievements & Badges",
          description: "Your sustainability milestones",
          action: () => {},
          badge: user.achievements?.length || 0
        },
        {
          icon: BookmarkCheck,
          label: "Saved Goals & Projects",
          description: "Your favorite SDG content",
          action: () => {},
          badge: null
        },
        {
          icon: History,
          label: "Contribution History",
          description: "All your past actions",
          action: () => {},
          badge: user.totalContributions
        }
      ]
    },
    {
      title: "Settings & Preferences",
      items: [
        {
          icon: Bell,
          label: "Notifications",
          description: "Manage your alerts",
          action: () => {},
          badge: notificationsEnabled ? "On" : "Off",
          hasToggle: true
        },
        {
          icon: Eye,
          label: "Privacy Controls",
          description: "Manage data sharing",
          action: () => setShowAccountSettings(true),
          badge: null
        },
        {
          icon: Settings,
          label: "App Preferences",
          description: "Customize your experience",
          action: () => setShowAccountSettings(true),
          badge: null
        }
      ]
    },
    {
      title: "Security & Account",
      items: [
        {
          icon: Lock,
          label: "Change Password",
          description: "Update your account security",
          action: () => setShowChangePassword(true),
          badge: null
        },
        {
          icon: Shield,
          label: "Two-Factor Authentication",
          description: "Enhanced account protection",
          action: () => {},
          badge: "Setup"
        },
        {
          icon: Smartphone,
          label: "Connected Devices",
          description: "Manage logged-in devices",
          action: () => {},
          badge: null
        }
      ]
    }
  ];

  return (
    <>
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" className="relative h-10 w-10 rounded-full border-2 border-green-200 hover:border-green-400 transition-all duration-300">
            <Avatar className="h-8 w-8">
              <AvatarImage src={user.avatar} alt={user.name} />
              <AvatarFallback className="bg-gradient-to-br from-green-400 to-blue-500 text-white">
                {user.name.split(' ').map(n => n[0]).join('').toUpperCase()}
              </AvatarFallback>
            </Avatar>
            {/* Online indicator */}
            <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 bg-green-500 border-2 border-white rounded-full"></div>
          </Button>
        </SheetTrigger>
        
        <SheetContent className="w-full sm:w-[480px] overflow-y-auto bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800">
          <SheetHeader className="space-y-6 pb-6">
            <SheetDescription className="sr-only">
              Account settings and profile management panel
            </SheetDescription>
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Avatar className="h-16 w-16 border-4 border-white shadow-lg">
                  <AvatarImage src={user.avatar} alt={user.name} />
                  <AvatarFallback className="bg-gradient-to-br from-green-400 to-blue-500 text-white text-xl">
                    {user.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <Button 
                  size="sm" 
                  className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full bg-white hover:bg-gray-50 text-gray-600 shadow-md"
                  onClick={() => setShowAccountSettings(true)}
                >
                  <Edit3 className="h-3 w-3" />
                </Button>
              </div>
              
              <div className="flex-1 space-y-2">
                <div className="flex items-center space-x-2">
                  <SheetTitle className="text-xl font-bold">{user.name}</SheetTitle>
                  <LevelIcon className={`h-5 w-5 ${userLevel.color}`} />
                </div>
                <p className="text-sm text-muted-foreground">{user.email}</p>
                <div className="flex items-center space-x-2">
                  <Badge variant="secondary" className={`${userLevel.color} bg-opacity-10`}>
                    {userLevel.level}
                  </Badge>
                  {user.location && (
                    <Badge variant="outline" className="text-xs">
                      📍 {user.location}
                    </Badge>
                  )}
                </div>
              </div>
            </div>

            {/* Impact Score Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="bg-gradient-to-r from-green-500 to-blue-600 text-white border-0">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center justify-between text-lg">
                    <span className="flex items-center space-x-2">
                      <Zap className="h-5 w-5" />
                      <span>Impact Score</span>
                    </span>
                    <span className="text-2xl font-bold">{impactScore}/100</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <Progress value={impactScore} className="h-2 mb-3" />
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="text-center">
                      <div className="text-2xl font-bold">{user.totalContributions}</div>
                      <div className="opacity-90">Actions</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold">{user.totalImpact.toLocaleString()}</div>
                      <div className="opacity-90">Impact Points</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </SheetHeader>

          <div className="space-y-6">
            {menuSections.map((section, sectionIndex) => (
              <motion.div
                key={section.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + sectionIndex * 0.1 }}
                className="space-y-3"
              >
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                  {section.title}
                </h3>
                
                <div className="space-y-2">
                  {section.items.map((item, itemIndex) => (
                    <motion.div
                      key={item.label}
                      whileHover={{ x: 4 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      {item.hasToggle ? (
                        <div className="w-full h-auto p-4 bg-white/70 dark:bg-gray-800/70 hover:bg-white dark:hover:bg-gray-800 border border-gray-200/50 dark:border-gray-700/50 rounded-lg">
                          <div className="flex items-center justify-between w-full">
                            <div className="flex items-center space-x-3">
                              <div className="p-2 bg-gradient-to-br from-green-100 to-blue-100 dark:from-green-900 dark:to-blue-900 rounded-lg">
                                <item.icon className="h-4 w-4 text-green-600 dark:text-green-400" />
                              </div>
                              <div className="text-left">
                                <div className="font-medium text-sm">{item.label}</div>
                                <div className="text-xs text-muted-foreground">{item.description}</div>
                              </div>
                            </div>
                            
                            <div className="flex items-center space-x-2">
                              <Switch
                                checked={notificationsEnabled}
                                onCheckedChange={setNotificationsEnabled}
                              />
                            </div>
                          </div>
                        </div>
                      ) : (
                        <Button
                          variant="ghost"
                          className="w-full justify-start h-auto p-4 bg-white/70 dark:bg-gray-800/70 hover:bg-white dark:hover:bg-gray-800 border border-gray-200/50 dark:border-gray-700/50 rounded-lg"
                          onClick={item.action}
                        >
                          <div className="flex items-center justify-between w-full">
                            <div className="flex items-center space-x-3">
                              <div className="p-2 bg-gradient-to-br from-green-100 to-blue-100 dark:from-green-900 dark:to-blue-900 rounded-lg">
                                <item.icon className="h-4 w-4 text-green-600 dark:text-green-400" />
                              </div>
                              <div className="text-left">
                                <div className="font-medium text-sm">{item.label}</div>
                                <div className="text-xs text-muted-foreground">{item.description}</div>
                              </div>
                            </div>
                            
                            <div className="flex items-center space-x-2">
                              {item.badge && (
                                <Badge variant="secondary" className="text-xs">
                                  {item.badge}
                                </Badge>
                              )}
                              <ChevronRight className="h-4 w-4 text-muted-foreground" />
                            </div>
                          </div>
                        </Button>
                      )}
                    </motion.div>
                  ))}
                </div>
                
                {sectionIndex < menuSections.length - 1 && <Separator className="my-4" />}
              </motion.div>
            ))}

            {/* Quick Actions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="space-y-3"
            >
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                Quick Actions
              </h3>
              
              <div className="grid grid-cols-2 gap-3">
                <Button variant="outline" className="h-20 flex-col space-y-2 bg-white/70 hover:bg-white">
                  <Heart className="h-5 w-5 text-red-500" />
                  <span className="text-xs">Support Us</span>
                </Button>
                
                <Button variant="outline" className="h-20 flex-col space-y-2 bg-white/70 hover:bg-white">
                  <Target className="h-5 w-5 text-blue-500" />
                  <span className="text-xs">Set Goals</span>
                </Button>
              </div>
            </motion.div>

            {/* Logout Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="pt-4"
            >
              <Separator className="mb-4" />
              <Button 
                variant="ghost" 
                className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950"
                onClick={onLogout}
              >
                <LogOut className="mr-3 h-4 w-4" />
                Sign Out
              </Button>
            </motion.div>

            {/* App Info */}
            <div className="text-center text-xs text-muted-foreground pt-4 border-t">
              <p>Action for Goals v1.0</p>
              <p>Kingston Engineering College</p>
              <p className="flex items-center justify-center space-x-1 mt-1">
                <span>Made with</span>
                <Heart className="h-3 w-3 text-red-500" />
                <span>for sustainability</span>
              </p>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* Modals */}
      <AccountSettingsModal
        isOpen={showAccountSettings}
        onClose={() => setShowAccountSettings(false)}
        user={user}
        onUpdateUser={onUpdateUser}
      />

      <ChangePasswordModal
        isOpen={showChangePassword}
        onClose={() => setShowChangePassword(false)}
      />
    </>
  );
}