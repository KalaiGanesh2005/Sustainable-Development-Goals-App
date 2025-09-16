import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Separator } from './ui/separator';
import { 
  User, 
  MapPin, 
  Calendar, 
  Award, 
  Target, 
  TrendingUp, 
  Users, 
  Heart, 
  Star,
  Edit3,
  Share2,
  Crown,
  Zap
} from 'lucide-react';
import { motion } from 'motion/react';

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

interface UserProfileCardProps {
  user: User;
  onEditProfile: () => void;
  showEditButton?: boolean;
}

export function UserProfileCard({ user, onEditProfile, showEditButton = true }: UserProfileCardProps) {
  const [isFollowing, setIsFollowing] = useState(false);

  // Calculate user stats and level
  const calculateUserLevel = (contributions: number) => {
    if (contributions >= 100) return { level: 'Champion', color: 'text-purple-600', bgColor: 'bg-purple-100', icon: Crown };
    if (contributions >= 50) return { level: 'Leader', color: 'text-blue-600', bgColor: 'bg-blue-100', icon: Award };
    if (contributions >= 20) return { level: 'Advocate', color: 'text-green-600', bgColor: 'bg-green-100', icon: Star };
    return { level: 'Starter', color: 'text-gray-600', bgColor: 'bg-gray-100', icon: Target };
  };

  const calculateNextLevelProgress = (contributions: number) => {
    if (contributions >= 100) return { current: contributions, next: contributions, progress: 100 };
    if (contributions >= 50) return { current: contributions, next: 100, progress: (contributions - 50) / 50 * 100 };
    if (contributions >= 20) return { current: contributions, next: 50, progress: (contributions - 20) / 30 * 100 };
    return { current: contributions, next: 20, progress: contributions / 20 * 100 };
  };

  const userLevel = calculateUserLevel(user.totalContributions);
  const levelProgress = calculateNextLevelProgress(user.totalContributions);
  const LevelIcon = userLevel.icon;

  // Calculate SDG completion rate (mock data)
  const sdgProgress = Math.min(Math.round((user.totalContributions / 17) * 100), 100);

  const joinedDate = user.joinedDate ? new Date(user.joinedDate).toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long' 
  }) : 'Recently';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card className="overflow-hidden border-0 shadow-lg">
        {/* Header with gradient background */}
        <div className="relative h-32 bg-gradient-to-br from-green-400 via-blue-500 to-purple-600">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="absolute top-4 right-4 flex space-x-2">
            {showEditButton && (
              <Button 
                size="sm" 
                variant="secondary" 
                className="bg-white/90 hover:bg-white"
                onClick={onEditProfile}
              >
                <Edit3 className="h-4 w-4 mr-1" />
                Edit
              </Button>
            )}
            <Button size="sm" variant="secondary" className="bg-white/90 hover:bg-white">
              <Share2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <CardHeader className="relative pb-2">
          {/* Profile Picture */}
          <div className="flex items-start space-x-4 -mt-12">
            <div className="relative">
              <Avatar className="h-24 w-24 border-4 border-white shadow-lg">
                <AvatarImage src={user.avatar} alt={user.name} />
                <AvatarFallback className="bg-gradient-to-br from-green-400 to-blue-500 text-white text-2xl">
                  {user.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                </AvatarFallback>
              </Avatar>
              
              {/* Level Badge */}
              <div className={`absolute -bottom-2 -right-2 ${userLevel.bgColor} rounded-full p-2 border-2 border-white shadow-md`}>
                <LevelIcon className={`h-4 w-4 ${userLevel.color}`} />
              </div>
            </div>

            <div className="flex-1 pt-8">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">{user.name}</h2>
                  <Badge className={`${userLevel.bgColor} ${userLevel.color} mt-1`}>
                    {userLevel.level}
                  </Badge>
                </div>
                
                {!showEditButton && (
                  <Button 
                    variant={isFollowing ? "outline" : "default"}
                    onClick={() => setIsFollowing(!isFollowing)}
                    className="ml-4"
                  >
                    {isFollowing ? (
                      <>
                        <Users className="h-4 w-4 mr-2" />
                        Following
                      </>
                    ) : (
                      <>
                        <Heart className="h-4 w-4 mr-2" />
                        Follow
                      </>
                    )}
                  </Button>
                )}
              </div>

              {/* Location and Join Date */}
              <div className="flex items-center space-x-4 mt-2 text-sm text-muted-foreground">
                {user.location && (
                  <div className="flex items-center space-x-1">
                    <MapPin className="h-4 w-4" />
                    <span>{user.location}</span>
                  </div>
                )}
                <div className="flex items-center space-x-1">
                  <Calendar className="h-4 w-4" />
                  <span>Joined {joinedDate}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bio */}
          {user.bio && (
            <div className="mt-4">
              <p className="text-gray-700 leading-relaxed">{user.bio}</p>
            </div>
          )}
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-4">
            <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
              <CardContent className="p-4 text-center">
                <div className="flex items-center justify-center mb-2">
                  <Target className="h-5 w-5 text-green-600 mr-2" />
                  <span className="text-sm font-medium text-green-800">SDG Actions</span>
                </div>
                <div className="text-2xl font-bold text-green-700">{user.totalContributions}</div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
              <CardContent className="p-4 text-center">
                <div className="flex items-center justify-center mb-2">
                  <Zap className="h-5 w-5 text-blue-600 mr-2" />
                  <span className="text-sm font-medium text-blue-800">Impact Points</span>
                </div>
                <div className="text-2xl font-bold text-blue-700">{user.totalImpact.toLocaleString()}</div>
              </CardContent>
            </Card>
          </div>

          <Separator />

          {/* Level Progress */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-gray-700">Level Progress</h3>
              <span className="text-xs text-muted-foreground">
                {levelProgress.current} / {levelProgress.next} actions
              </span>
            </div>
            <Progress value={levelProgress.progress} className="h-2" />
            <p className="text-xs text-muted-foreground">
              {levelProgress.next - levelProgress.current} more actions to reach the next level
            </p>
          </div>

          <Separator />

          {/* SDG Engagement */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-gray-700 flex items-center">
                <TrendingUp className="h-4 w-4 mr-2" />
                SDG Engagement
              </h3>
              <span className="text-xs text-muted-foreground">{sdgProgress}%</span>
            </div>
            <Progress value={sdgProgress} className="h-2" />
            <p className="text-xs text-muted-foreground">
              Contributing to {Math.min(user.totalContributions, 17)} out of 17 SDG goals
            </p>
          </div>

          <Separator />

          {/* Achievements Preview */}
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-gray-700 flex items-center">
              <Award className="h-4 w-4 mr-2" />
              Recent Achievements
            </h3>
            
            <div className="flex flex-wrap gap-2">
              {user.totalContributions >= 1 && (
                <Badge variant="secondary" className="bg-green-100 text-green-800">
                  🎯 First Steps
                </Badge>
              )}
              {user.totalContributions >= 5 && (
                <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                  ⭐ Early Adopter
                </Badge>
              )}
              {user.totalImpact >= 1000 && (
                <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                  ⚡ Impact Maker
                </Badge>
              )}
              {user.totalContributions >= 20 && (
                <Badge variant="secondary" className="bg-green-100 text-green-800">
                  🌱 Sustainability Advocate
                </Badge>
              )}
              {user.totalContributions < 1 && (
                <span className="text-xs text-muted-foreground">
                  Complete your first action to earn achievements!
                </span>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <Button variant="outline" size="sm" className="w-full">
              <TrendingUp className="h-4 w-4 mr-2" />
              View Progress
            </Button>
            <Button variant="outline" size="sm" className="w-full">
              <Award className="h-4 w-4 mr-2" />
              Achievements
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}