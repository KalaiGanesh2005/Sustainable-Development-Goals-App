import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { AddActionModal } from './AddActionModal';
import { GamificationPanel } from './GamificationPanel';
import { api } from '../utils/api';
import { useAppStore } from '../store/useAppStore';
import { 
  BarChart3, 
  TrendingUp, 
  Target, 
  Plus, 
  Calendar,
  Leaf,
  Users2,
  Coins,
  Trophy,
  Flame
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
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
}

interface DashboardProps {
  user: User | null;
  actions: Action[];
  onAddAction: (goal: string, action: string, impact: number, type: 'environmental' | 'social' | 'economic', image?: string) => Promise<void>;
}

export function Dashboard({ user, actions, onAddAction }: DashboardProps) {
  const { updateUserStats } = useAppStore();
  const [showAddAction, setShowAddAction] = useState(false);
  const [progressData, setProgressData] = useState<any[]>([]);
  const [impactByType, setImpactByType] = useState<any[]>([]);
  const [isLoadingProgress, setIsLoadingProgress] = useState(true);
  const [showGamification, setShowGamification] = useState(false);

  // Enhanced user with gamification data
  const enhancedUser = user ? {
    ...user,
    level: Math.floor((user.totalImpact || 0) / 1000) + 1,
    points: user.totalImpact || 0,
    streak: 7, // This would come from backend
    badges: ['first_action', 'impact_1000'] // This would come from backend
  } : null;

  // Load progress data from API
  useEffect(() => {
    loadProgressData();
  }, [user]);

  const loadProgressData = async () => {
    try {
      const { data, error } = await api.getUserProgress();
      if (data && !error) {
        setProgressData(data.progressData || []);
        setImpactByType(data.impactByType || []);
      } else {
        // Fallback to mock data
        setProgressData([
          { month: 'Jan', impact: 2400 },
          { month: 'Feb', impact: 3200 },
          { month: 'Mar', impact: 4100 },
          { month: 'Apr', impact: 5200 },
          { month: 'May', impact: 6800 },
          { month: 'Jun', impact: user?.totalImpact || 8394 }
        ]);
        setImpactByType([
          { name: 'Environmental', value: 45, color: '#10B981' },
          { name: 'Social', value: 35, color: '#3B82F6' },
          { name: 'Economic', value: 20, color: '#F59E0B' }
        ]);
      }
    } catch (error) {
      console.error('Failed to load progress data:', error);
    } finally {
      setIsLoadingProgress(false);
    }
  };

  const getActionTypeIcon = (type: string) => {
    switch (type) {
      case 'environmental':
        return <Leaf className="h-4 w-4 text-green-600" />;
      case 'social':
        return <Users2 className="h-4 w-4 text-blue-600" />;
      case 'economic':
        return <Coins className="h-4 w-4 text-yellow-600" />;
      default:
        return <Target className="h-4 w-4" />;
    }
  };

  const getActionTypeBadge = (type: string) => {
    switch (type) {
      case 'environmental':
        return <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50">Environmental</Badge>;
      case 'social':
        return <Badge variant="outline" className="text-blue-600 border-blue-200 bg-blue-50">Social</Badge>;
      case 'economic':
        return <Badge variant="outline" className="text-yellow-600 border-yellow-200 bg-yellow-50">Economic</Badge>;
      default:
        return <Badge variant="outline">Other</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0">
        <div>
          <h1 className="text-3xl font-bold">Your Impact Dashboard</h1>
          <p className="text-gray-600 mt-1">
            Every action contributes to the bigger picture. Track your contributions and see your cumulative impact.
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Button 
            onClick={() => setShowGamification(!showGamification)}
            variant="outline"
            className="flex items-center space-x-2"
          >
            <Trophy className="h-4 w-4" />
            <span className="hidden sm:inline">Achievements</span>
          </Button>
          <Button 
            onClick={() => setShowAddAction(true)}
            className="bg-green-600 hover:bg-green-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Log an Action</span>
            <span className="sm:hidden">Add</span>
          </Button>
        </div>
      </div>

      {/* Gamification Panel */}
      {showGamification && enhancedUser && (
        <GamificationPanel user={enhancedUser} />
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Level</CardTitle>
            <Trophy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{enhancedUser?.level || 1}</div>
            <p className="text-xs text-muted-foreground">
              {1000 - ((enhancedUser?.points || 0) % 1000)} points to next level
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Streak</CardTitle>
            <Flame className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{enhancedUser?.streak || 0}</div>
            <p className="text-xs text-muted-foreground">
              days in a row
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Contributions</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{user?.totalContributions || 0}</div>
            <p className="text-xs text-muted-foreground">
              +12% from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Impact Score</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{user?.totalImpact?.toLocaleString() || 0}</div>
            <p className="text-xs text-muted-foreground">
              +18% from last month
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Progress Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Impact Over Time</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={progressData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line 
                  type="monotone" 
                  dataKey="impact" 
                  stroke="#10B981" 
                  strokeWidth={3}
                  dot={{ fill: '#10B981' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Impact Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Impact by Category</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={impactByType}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {impactByType.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-4 space-y-2">
              {impactByType.map((entry, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: entry.color }}
                    />
                    <span className="text-sm">{entry.name}</span>
                  </div>
                  <span className="text-sm font-medium">{entry.value}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Calendar className="h-5 w-5" />
            <span>Recent Actions</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {actions.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Target className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>No actions logged yet. Start making an impact!</p>
              <Button 
                onClick={() => setShowAddAction(true)}
                variant="outline"
                className="mt-4"
              >
                Log Your First Action
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {actions.slice(0, 5).map((action) => (
                <div key={action.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-4">
                    {getActionTypeIcon(action.type)}
                    <div>
                      <div className="font-medium">{action.action}</div>
                      <div className="text-sm text-gray-600">SDG: {action.goal}</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    {getActionTypeBadge(action.type)}
                    <div className="text-right">
                      <div className="font-medium text-green-600">+{action.impact} impact</div>
                      <div className="text-sm text-gray-500">{action.date}</div>
                    </div>
                  </div>
                </div>
              ))}
              
              {actions.length > 5 && (
                <div className="text-center pt-4 border-t">
                  <Button variant="outline">View All Actions</Button>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* SDG Goal Progress */}
      <Card>
        <CardHeader>
          <CardTitle>Your Top SDG Goals</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-medium">Clean Energy</span>
                <span className="text-sm text-gray-600">85% contribution</span>
              </div>
              <Progress value={85} className="h-2" />
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-medium">Climate Action</span>
                <span className="text-sm text-gray-600">72% contribution</span>
              </div>
              <Progress value={72} className="h-2" />
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-medium">Quality Education</span>
                <span className="text-sm text-gray-600">68% contribution</span>
              </div>
              <Progress value={68} className="h-2" />
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-medium">Zero Hunger</span>
                <span className="text-sm text-gray-600">45% contribution</span>
              </div>
              <Progress value={45} className="h-2" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Add Action Modal */}
      <AddActionModal
        isOpen={showAddAction}
        onClose={() => setShowAddAction(false)}
        onAddAction={onAddAction}
      />
    </div>
  );
}