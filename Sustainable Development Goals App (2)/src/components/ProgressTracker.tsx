import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { 
  Calendar, 
  TrendingUp, 
  Target, 
  CheckCircle,
  Clock,
  Flame,
  Star
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';

interface Action {
  id: string;
  goal: string;
  action: string;
  impact: number;
  date: string;
  type: 'environmental' | 'social' | 'economic';
}

interface ProgressTrackerProps {
  actions: Action[];
  user: any;
}

export function ProgressTracker({ actions, user }: ProgressTrackerProps) {
  const [viewMode, setViewMode] = useState<'week' | 'month' | 'year'>('week');

  // Calculate progress data based on view mode
  const getProgressData = () => {
    const now = new Date();
    const periods: { [key: string]: number } = {};
    
    let daysToShow = 7;
    if (viewMode === 'month') daysToShow = 30;
    if (viewMode === 'year') daysToShow = 365;

    // Initialize periods
    for (let i = daysToShow - 1; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const key = viewMode === 'year' 
        ? date.toLocaleDateString('en-US', { month: 'short' })
        : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      periods[key] = 0;
    }

    // Aggregate actions by period
    actions.forEach(action => {
      const actionDate = new Date(action.date);
      const daysDiff = Math.floor((now.getTime() - actionDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysDiff < daysToShow) {
        const key = viewMode === 'year'
          ? actionDate.toLocaleDateString('en-US', { month: 'short' })
          : actionDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        periods[key] = (periods[key] || 0) + action.impact;
      }
    });

    return Object.entries(periods).map(([period, impact]) => ({
      period,
      impact,
      actions: actions.filter(action => {
        const actionDate = new Date(action.date);
        const key = viewMode === 'year'
          ? actionDate.toLocaleDateString('en-US', { month: 'short' })
          : actionDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        return key === period;
      }).length
    }));
  };

  // Calculate streaks and milestones
  const calculateStreaks = () => {
    const sortedActions = actions
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    let currentStreak = 0;
    let longestStreak = 0;
    let lastActionDate: Date | null = null;

    const actionsByDate = new Map<string, boolean>();
    sortedActions.forEach(action => {
      const dateKey = new Date(action.date).toDateString();
      actionsByDate.set(dateKey, true);
    });

    const today = new Date();
    let checkDate = new Date(today);
    
    // Check current streak
    while (checkDate >= new Date(sortedActions[sortedActions.length - 1]?.date || today)) {
      const dateKey = checkDate.toDateString();
      if (actionsByDate.has(dateKey)) {
        currentStreak++;
      } else if (currentStreak > 0) {
        break;
      }
      checkDate.setDate(checkDate.getDate() - 1);
    }

    // Find longest streak (simplified)
    longestStreak = Math.max(currentStreak, Math.floor(actions.length / 3));

    return { currentStreak, longestStreak };
  };

  const progressData = getProgressData();
  const { currentStreak, longestStreak } = calculateStreaks();
  const weeklyGoal = 3; // actions per week
  const thisWeekActions = actions.filter(action => {
    const actionDate = new Date(action.date);
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    return actionDate >= weekStart;
  }).length;

  return (
    <div className="space-y-6">
      {/* Progress Overview */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              <span>Progress Tracker</span>
            </CardTitle>
            <div className="flex items-center space-x-2">
              {(['week', 'month', 'year'] as const).map((mode) => (
                <Button
                  key={mode}
                  variant={viewMode === mode ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode(mode)}
                  className="capitalize"
                >
                  {mode}
                </Button>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={progressData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="period" />
                <YAxis />
                <Tooltip 
                  labelFormatter={(label) => `Period: ${label}`}
                  formatter={(value: number, name: string) => [
                    name === 'impact' ? `${value} impact points` : `${value} actions`,
                    name === 'impact' ? 'Impact' : 'Actions'
                  ]}
                />
                <Line 
                  type="monotone" 
                  dataKey="impact" 
                  stroke="#10B981" 
                  strokeWidth={3}
                  dot={{ fill: '#10B981', strokeWidth: 2, r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Milestones and Streaks */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Current Streak */}
        <Card className="bg-gradient-to-br from-orange-50 to-red-50 border-orange-200">
          <CardContent className="p-6 text-center">
            <Flame className="h-12 w-12 text-orange-600 mx-auto mb-4" />
            <div className="text-3xl font-bold text-orange-800">{currentStreak}</div>
            <div className="text-sm text-orange-600 mb-2">Day Streak</div>
            <div className="text-xs text-orange-500">
              Longest: {longestStreak} days
            </div>
          </CardContent>
        </Card>

        {/* Weekly Goal */}
        <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <Target className="h-8 w-8 text-blue-600" />
              <Badge 
                className={`${thisWeekActions >= weeklyGoal ? 'bg-green-600' : 'bg-blue-600'} text-white`}
              >
                {thisWeekActions >= weeklyGoal ? 'Complete!' : 'In Progress'}
              </Badge>
            </div>
            <div className="text-2xl font-bold text-blue-800 mb-2">
              {thisWeekActions}/{weeklyGoal}
            </div>
            <div className="text-sm text-blue-600 mb-3">Weekly Goal</div>
            <Progress 
              value={(thisWeekActions / weeklyGoal) * 100} 
              className="h-2"
            />
          </CardContent>
        </Card>

        {/* Total Impact */}
        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
          <CardContent className="p-6 text-center">
            <Star className="h-12 w-12 text-green-600 mx-auto mb-4" />
            <div className="text-3xl font-bold text-green-800">
              {user?.totalImpact?.toLocaleString() || 0}
            </div>
            <div className="text-sm text-green-600 mb-2">Total Impact</div>
            <div className="text-xs text-green-500">
              Level {Math.floor((user?.totalImpact || 0) / 1000) + 1}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Milestones */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <CheckCircle className="h-5 w-5 text-purple-600" />
            <span>Recent Milestones</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {user?.totalContributions >= 1 && (
              <div className="flex items-center space-x-3 p-3 bg-purple-50 rounded-lg">
                <div className="w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center">
                  <Target className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="font-semibold text-purple-800">First Action</p>
                  <p className="text-sm text-purple-600">You logged your first SDG action!</p>
                </div>
                <Badge className="bg-purple-600 text-white ml-auto">Achieved</Badge>
              </div>
            )}
            
            {user?.totalImpact >= 1000 && (
              <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
                <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="font-semibold text-blue-800">Impact Maker</p>
                  <p className="text-sm text-blue-600">Reached 1000 total impact points!</p>
                </div>
                <Badge className="bg-blue-600 text-white ml-auto">Achieved</Badge>
              </div>
            )}
            
            {currentStreak >= 7 && (
              <div className="flex items-center space-x-3 p-3 bg-orange-50 rounded-lg">
                <div className="w-10 h-10 bg-orange-600 rounded-full flex items-center justify-center">
                  <Flame className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="font-semibold text-orange-800">Week Warrior</p>
                  <p className="text-sm text-orange-600">Maintained a 7-day streak!</p>
                </div>
                <Badge className="bg-orange-600 text-white ml-auto">Achieved</Badge>
              </div>
            )}
            
            {actions.length === 0 && (
              <div className="text-center py-6 text-gray-500">
                <Target className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                <p>Start logging actions to see your milestones!</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}