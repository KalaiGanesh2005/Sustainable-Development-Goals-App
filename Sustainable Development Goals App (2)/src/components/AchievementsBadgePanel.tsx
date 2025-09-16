import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { 
  Award, 
  Crown, 
  Star, 
  Zap, 
  Target, 
  Heart, 
  Leaf, 
  Users, 
  TrendingUp,
  CheckCircle
} from 'lucide-react';
import { motion } from 'motion/react';

interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: React.ComponentType<any>;
  color: string;
  progress: number;
  maxProgress: number;
  unlocked: boolean;
  unlockedDate?: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

interface AchievementsBadgePanelProps {
  userContributions: number;
  userImpact: number;
}

export function AchievementsBadgePanel({ userContributions, userImpact }: AchievementsBadgePanelProps) {
  const achievements: Achievement[] = [
    {
      id: 'first_action',
      name: 'First Steps',
      description: 'Log your first SDG action',
      icon: Target,
      color: 'text-green-600',
      progress: Math.min(userContributions, 1),
      maxProgress: 1,
      unlocked: userContributions >= 1,
      rarity: 'common'
    },
    {
      id: 'early_adopter',
      name: 'Early Adopter',
      description: 'Complete 5 SDG actions',
      icon: Star,
      color: 'text-blue-600',
      progress: Math.min(userContributions, 5),
      maxProgress: 5,
      unlocked: userContributions >= 5,
      rarity: 'common'
    },
    {
      id: 'impact_maker',
      name: 'Impact Maker',
      description: 'Achieve 1000 impact points',
      icon: Zap,
      color: 'text-yellow-600',
      progress: Math.min(userImpact, 1000),
      maxProgress: 1000,
      unlocked: userImpact >= 1000,
      rarity: 'rare'
    },
    {
      id: 'sustainability_advocate',
      name: 'Sustainability Advocate',
      description: 'Complete 20 SDG actions',
      icon: Leaf,
      color: 'text-green-600',
      progress: Math.min(userContributions, 20),
      maxProgress: 20,
      unlocked: userContributions >= 20,
      rarity: 'rare'
    },
    {
      id: 'community_leader',
      name: 'Community Leader',
      description: 'Complete 50 SDG actions',
      icon: Users,
      color: 'text-purple-600',
      progress: Math.min(userContributions, 50),
      maxProgress: 50,
      unlocked: userContributions >= 50,
      rarity: 'epic'
    },
    {
      id: 'sdg_champion',
      name: 'SDG Champion',
      description: 'Achieve 5000 impact points',
      icon: Crown,
      color: 'text-yellow-600',
      progress: Math.min(userImpact, 5000),
      maxProgress: 5000,
      unlocked: userImpact >= 5000,
      rarity: 'epic'
    },
    {
      id: 'sustainability_hero',
      name: 'Sustainability Hero',
      description: 'Complete 100 SDG actions',
      icon: Award,
      color: 'text-red-600',
      progress: Math.min(userContributions, 100),
      maxProgress: 100,
      unlocked: userContributions >= 100,
      rarity: 'legendary'
    },
    {
      id: 'global_impact',
      name: 'Global Impact',
      description: 'Achieve 10000 impact points',
      icon: Heart,
      color: 'text-red-600',
      progress: Math.min(userImpact, 10000),
      maxProgress: 10000,
      unlocked: userImpact >= 10000,
      rarity: 'legendary'
    }
  ];

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'border-gray-300 bg-gray-50';
      case 'rare': return 'border-blue-300 bg-blue-50';
      case 'epic': return 'border-purple-300 bg-purple-50';
      case 'legendary': return 'border-yellow-300 bg-yellow-50';
      default: return 'border-gray-300 bg-gray-50';
    }
  };

  const getRarityBadgeColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'bg-gray-100 text-gray-800';
      case 'rare': return 'bg-blue-100 text-blue-800';
      case 'epic': return 'bg-purple-100 text-purple-800';
      case 'legendary': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const unlockedAchievements = achievements.filter(a => a.unlocked);
  const nextAchievements = achievements.filter(a => !a.unlocked).slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <Card className="bg-gradient-to-r from-green-500 to-blue-600 text-white border-0">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Award className="h-5 w-5" />
            <span>Achievement Progress</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold">{unlockedAchievements.length}</div>
              <div className="text-sm opacity-90">Unlocked</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{achievements.length}</div>
              <div className="text-sm opacity-90">Total</div>
            </div>
          </div>
          <Progress 
            value={(unlockedAchievements.length / achievements.length) * 100} 
            className="mt-4 h-2" 
          />
        </CardContent>
      </Card>

      {/* Unlocked Achievements */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold flex items-center space-x-2">
          <CheckCircle className="h-5 w-5 text-green-600" />
          <span>Unlocked Achievements</span>
        </h3>
        
        {unlockedAchievements.length === 0 ? (
          <Card className="p-6 text-center">
            <Target className="h-12 w-12 text-gray-400 mx-auto mb-3" />
            <p className="text-muted-foreground">
              Start logging your SDG actions to unlock achievements!
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {unlockedAchievements.map((achievement, index) => (
              <motion.div
                key={achievement.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className={`border-2 ${getRarityColor(achievement.rarity)} hover:shadow-lg transition-all duration-300`}>
                  <CardContent className="p-4">
                    <div className="flex items-start space-x-3">
                      <div className={`p-2 rounded-lg bg-white shadow-sm`}>
                        <achievement.icon className={`h-6 w-6 ${achievement.color}`} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="font-semibold text-sm">{achievement.name}</h4>
                          <Badge className={`text-xs ${getRarityBadgeColor(achievement.rarity)}`}>
                            {achievement.rarity}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mb-2">
                          {achievement.description}
                        </p>
                        <div className="flex items-center space-x-2">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          <span className="text-xs text-green-600 font-medium">Unlocked!</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Next Achievements */}
      {nextAchievements.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold flex items-center space-x-2">
            <TrendingUp className="h-5 w-5 text-blue-600" />
            <span>Next Achievements</span>
          </h3>
          
          <div className="space-y-3">
            {nextAchievements.map((achievement, index) => (
              <motion.div
                key={achievement.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="border border-gray-200 hover:border-blue-300 transition-colors">
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 rounded-lg bg-gray-100">
                        <achievement.icon className="h-5 w-5 text-gray-500" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="font-medium text-sm text-gray-700">{achievement.name}</h4>
                          <Badge variant="outline" className="text-xs">
                            {achievement.rarity}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mb-2">
                          {achievement.description}
                        </p>
                        <div className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span>Progress</span>
                            <span>{achievement.progress}/{achievement.maxProgress}</span>
                          </div>
                          <Progress 
                            value={(achievement.progress / achievement.maxProgress) * 100} 
                            className="h-1.5" 
                          />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}