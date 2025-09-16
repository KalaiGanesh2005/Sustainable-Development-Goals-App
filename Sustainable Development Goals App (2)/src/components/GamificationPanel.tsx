import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Button } from './ui/button';
import { 
  Trophy, 
  Flame, 
  Star, 
  Target, 
  Zap,
  Award,
  TrendingUp,
  Calendar
} from 'lucide-react';

interface User {
  id: string;
  name: string;
  level: number;
  points: number;
  streak: number;
  badges: string[];
  totalContributions: number;
  totalImpact: number;
}

interface GamificationPanelProps {
  user: User;
}

export function GamificationPanel({ user }: GamificationPanelProps) {
  const currentLevelPoints = (user.level - 1) * 1000;
  const nextLevelPoints = user.level * 1000;
  const progressToNextLevel = ((user.points - currentLevelPoints) / (nextLevelPoints - currentLevelPoints)) * 100;

  const achievements = [
    {
      id: 'first_action',
      name: 'First Steps',
      description: 'Log your first SDG action',
      icon: <Target className="h-6 w-6" />,
      unlocked: user.totalContributions >= 1,
      color: 'bg-green-100 text-green-800'
    },
    {
      id: 'streak_3',
      name: 'Getting Started',
      description: 'Maintain a 3-day streak',
      icon: <Flame className="h-6 w-6" />,
      unlocked: user.streak >= 3,
      color: 'bg-orange-100 text-orange-800'
    },
    {
      id: 'impact_1000',
      name: 'Impact Maker',
      description: 'Reach 1000 total impact points',
      icon: <Zap className="h-6 w-6" />,
      unlocked: user.totalImpact >= 1000,
      color: 'bg-blue-100 text-blue-800'
    },
    {
      id: 'level_5',
      name: 'Rising Star',
      description: 'Reach level 5',
      icon: <Star className="h-6 w-6" />,
      unlocked: user.level >= 5,
      color: 'bg-purple-100 text-purple-800'
    },
    {
      id: 'contributions_25',
      name: 'Consistent Contributor',
      description: 'Log 25 actions',
      icon: <Award className="h-6 w-6" />,
      unlocked: user.totalContributions >= 25,
      color: 'bg-indigo-100 text-indigo-800'
    },
    {
      id: 'streak_30',
      name: 'Dedication Master',
      description: 'Maintain a 30-day streak',
      icon: <Calendar className="h-6 w-6" />,
      unlocked: user.streak >= 30,
      color: 'bg-yellow-100 text-yellow-800'
    }
  ];

  const unlockedAchievements = achievements.filter(a => a.unlocked);
  const lockedAchievements = achievements.filter(a => !a.unlocked);

  return (
    <div className="space-y-6">
      {/* Level and Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Trophy className="h-5 w-5 text-yellow-600" />
            <span>Your Progress</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center space-x-2">
                <Badge className="bg-gradient-to-r from-yellow-400 to-yellow-600 text-white">
                  Level {user.level}
                </Badge>
                <span className="text-sm text-gray-600">
                  {user.points} / {nextLevelPoints} points
                </span>
              </div>
              <p className="text-sm text-gray-500 mt-1">
                {nextLevelPoints - user.points} points to next level
              </p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-green-600">{user.points}</div>
              <div className="text-sm text-gray-500">Total Points</div>
            </div>
          </div>
          
          <Progress value={progressToNextLevel} className="h-3" />
        </CardContent>
      </Card>

      {/* Streak and Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <Flame className="h-8 w-8 text-orange-600 mx-auto mb-2" />
            <div className="text-2xl font-bold">{user.streak}</div>
            <div className="text-sm text-gray-600">Day Streak</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <TrendingUp className="h-8 w-8 text-blue-600 mx-auto mb-2" />
            <div className="text-2xl font-bold">{user.totalContributions}</div>
            <div className="text-sm text-gray-600">Actions</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <Zap className="h-8 w-8 text-purple-600 mx-auto mb-2" />
            <div className="text-2xl font-bold">{user.totalImpact.toLocaleString()}</div>
            <div className="text-sm text-gray-600">Impact Points</div>
          </CardContent>
        </Card>
      </div>

      {/* Achievements */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Award className="h-5 w-5 text-purple-600" />
            <span>Achievements</span>
            <Badge variant="secondary" className="ml-auto">
              {unlockedAchievements.length} / {achievements.length}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Unlocked Achievements */}
          {unlockedAchievements.length > 0 && (
            <div>
              <h4 className="font-semibold text-sm text-gray-700 mb-3">Unlocked</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {unlockedAchievements.map((achievement) => (
                  <div
                    key={achievement.id}
                    className="flex items-center space-x-3 p-3 bg-green-50 border border-green-200 rounded-lg"
                  >
                    <div className="flex-shrink-0 text-green-600">
                      {achievement.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-green-800">
                        {achievement.name}
                      </p>
                      <p className="text-xs text-green-600 truncate">
                        {achievement.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Locked Achievements */}
          {lockedAchievements.length > 0 && (
            <div>
              <h4 className="font-semibold text-sm text-gray-700 mb-3">Coming Next</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {lockedAchievements.slice(0, 4).map((achievement) => (
                  <div
                    key={achievement.id}
                    className="flex items-center space-x-3 p-3 bg-gray-50 border border-gray-200 rounded-lg opacity-60"
                  >
                    <div className="flex-shrink-0 text-gray-400">
                      {achievement.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-gray-600">
                        {achievement.name}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {achievement.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Daily Challenge */}
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 text-blue-800">
            <Target className="h-5 w-5" />
            <span>Today's Challenge</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <p className="text-blue-700">
              Log an action related to "Clean Water and Sanitation" to earn bonus points!
            </p>
            <div className="flex items-center justify-between">
              <Badge className="bg-blue-600 text-white">
                +50 Bonus Points
              </Badge>
              <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                Accept Challenge
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}