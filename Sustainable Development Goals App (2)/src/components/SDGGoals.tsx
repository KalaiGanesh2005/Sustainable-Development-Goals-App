import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Plus, TrendingUp } from 'lucide-react';
import { AddActionModal } from './AddActionModal';

interface SDGGoal {
  id: number;
  title: string;
  description: string;
  progress: number;
  color: string;
  icon: string;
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

interface SDGGoalsProps {
  onSelectGoal?: (goal: SDGGoal) => void;
  onAddAction: (goal: string, action: string, impact: number, type: 'environmental' | 'social' | 'economic', image?: string) => Promise<void>;
  actions?: Action[];
}

export function SDGGoals({ onSelectGoal, onAddAction, actions = [] }: SDGGoalsProps) {
  const [selectedGoal, setSelectedGoal] = useState<SDGGoal | null>(null);
  const [showAddAction, setShowAddAction] = useState(false);
  
  const sdgGoals: SDGGoal[] = [
    {
      id: 1,
      title: "No Poverty",
      description: "End poverty in all its forms everywhere",
      progress: 23,
      color: "bg-red-500",
      icon: "🏠"
    },
    {
      id: 2,
      title: "Zero Hunger",
      description: "End hunger, achieve food security and improved nutrition",
      progress: 31,
      color: "bg-yellow-500",
      icon: "🌾"
    },
    {
      id: 3,
      title: "Good Health",
      description: "Ensure healthy lives and promote well-being for all",
      progress: 58,
      color: "bg-green-500",
      icon: "🏥"
    },
    {
      id: 4,
      title: "Quality Education",
      description: "Ensure inclusive and equitable quality education",
      progress: 67,
      color: "bg-red-600",
      icon: "📚"
    },
    {
      id: 5,
      title: "Gender Equality",
      description: "Achieve gender equality and empower all women and girls",
      progress: 42,
      color: "bg-orange-500",
      icon: "⚖️"
    },
    {
      id: 6,
      title: "Clean Water",
      description: "Ensure availability and sustainable management of water",
      progress: 55,
      color: "bg-blue-500",
      icon: "💧"
    },
    {
      id: 7,
      title: "Clean Energy",
      description: "Ensure access to affordable, reliable, sustainable energy",
      progress: 73,
      color: "bg-yellow-600",
      icon: "⚡"
    },
    {
      id: 8,
      title: "Decent Work",
      description: "Promote sustained, inclusive economic growth",
      progress: 45,
      color: "bg-purple-600",
      icon: "💼"
    },
    {
      id: 9,
      title: "Innovation",
      description: "Build resilient infrastructure, promote innovation",
      progress: 61,
      color: "bg-orange-600",
      icon: "🏗️"
    },
    {
      id: 10,
      title: "Reduced Inequalities",
      description: "Reduce inequality within and among countries",
      progress: 38,
      color: "bg-pink-500",
      icon: "🤝"
    },
    {
      id: 11,
      title: "Sustainable Cities",
      description: "Make cities and human settlements inclusive and sustainable",
      progress: 52,
      color: "bg-orange-700",
      icon: "🏙️"
    },
    {
      id: 12,
      title: "Responsible Consumption",
      description: "Ensure sustainable consumption and production patterns",
      progress: 29,
      color: "bg-yellow-700",
      icon: "♻️"
    },
    {
      id: 13,
      title: "Climate Action",
      description: "Take urgent action to combat climate change",
      progress: 34,
      color: "bg-green-700",
      icon: "🌍"
    },
    {
      id: 14,
      title: "Life Below Water",
      description: "Conserve and sustainably use the oceans, seas",
      progress: 41,
      color: "bg-blue-600",
      icon: "🐟"
    },
    {
      id: 15,
      title: "Life on Land",
      description: "Protect, restore and promote sustainable use of ecosystems",
      progress: 47,
      color: "bg-green-600",
      icon: "🌳"
    },
    {
      id: 16,
      title: "Peace & Justice",
      description: "Promote peaceful and inclusive societies for sustainable development",
      progress: 35,
      color: "bg-blue-800",
      icon: "⚖️"
    },
    {
      id: 17,
      title: "Partnerships",
      description: "Strengthen the means of implementation and revitalize partnerships",
      progress: 64,
      color: "bg-blue-900",
      icon: "🤝"
    }
  ];

  // Calculate user contributions for each goal
  const userContributionsByGoal = useMemo(() => {
    const contributions: { [key: string]: { count: number; impact: number } } = {};
    
    actions.forEach(action => {
      const goalTitle = action.goal;
      if (contributions[goalTitle]) {
        contributions[goalTitle].count++;
        contributions[goalTitle].impact += action.impact;
      } else {
        contributions[goalTitle] = { count: 1, impact: action.impact };
      }
    });
    
    return contributions;
  }, [actions]);

  const handleAddActionClick = (goal: SDGGoal) => {
    setSelectedGoal(goal);
    setShowAddAction(true);
  };

  const handleAddAction = async (action: string, impact: number, type: 'environmental' | 'social' | 'economic', image?: string) => {
    if (selectedGoal) {
      await onAddAction(selectedGoal.title, action, impact, type, image);
      setShowAddAction(false);
      setSelectedGoal(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2">The 17 Sustainable Development Goals</h1>
        <p className="text-gray-600 max-w-3xl mx-auto">
          Track your personal contributions to each goal and see your collective impact. 
          Every action counts towards the 2030 agenda for sustainable development.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {sdgGoals.map((goal) => {
          const userContribution = userContributionsByGoal[goal.title] || { count: 0, impact: 0 };
          
          return (
            <Card 
              key={goal.id} 
              className="hover:shadow-lg transition-shadow duration-200 group"
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className={`w-10 h-10 ${goal.color} rounded-lg flex items-center justify-center text-white font-bold`}>
                    {goal.id}
                  </div>
                  <span className="text-2xl">{goal.icon}</span>
                </div>
                <CardTitle className="text-lg">{goal.title}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-gray-600 line-clamp-2">
                  {goal.description}
                </p>
                
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Global Progress</span>
                    <Badge variant="outline" className="text-xs">
                      {goal.progress}%
                    </Badge>
                  </div>
                  <Progress value={goal.progress} className="h-2" />
                </div>
                
                <div className="pt-2 border-t space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Your Actions</span>
                    <div className="text-right">
                      <div className="font-medium text-green-600">
                        {userContribution.count} {userContribution.count === 1 ? 'action' : 'actions'}
                      </div>
                      {userContribution.impact > 0 && (
                        <div className="text-xs text-gray-500 flex items-center gap-1 justify-end">
                          <TrendingUp className="h-3 w-3" />
                          {userContribution.impact} impact
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <Button
                    size="sm"
                    className="w-full bg-green-600 hover:bg-green-700 group-hover:bg-green-700 transition-colors"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAddActionClick(goal);
                    }}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Action
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
      
      <div className="text-center py-8">
        <p className="text-sm text-gray-500">
          Ready to start tracking your impact? Click "Add Action" on any goal above to begin your sustainability journey.
        </p>
        <div className="flex justify-center space-x-4 mt-4">
          <Badge variant="outline">Global Movement</Badge>
          <Badge variant="outline">Measurable Impact</Badge>
          <Badge variant="outline">Collective Action</Badge>
        </div>
      </div>

      {/* Add Action Modal */}
      {showAddAction && selectedGoal && (
        <AddActionModal
          isOpen={showAddAction}
          onClose={() => {
            setShowAddAction(false);
            setSelectedGoal(null);
          }}
          onAddAction={handleAddAction}
          selectedGoal={selectedGoal.title}
        />
      )}
    </div>
  );
}