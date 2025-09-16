import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { CreatePostModal } from './CreatePostModal';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { api } from '../utils/api';
import { useAppStore } from '../store/useAppStore';
import { 
  Heart, 
  MessageCircle, 
  Share2, 
  TrendingUp, 
  Users, 
  Globe,
  Leaf,
  Users2,
  Coins,
  Send,
  MoreHorizontal,
  Plus
} from 'lucide-react';

interface Comment {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  content: string;
  date: string;
}

interface Action {
  id: string;
  userId: string;
  goal: string;
  action: string;
  impact: number;
  date: string;
  type: 'environmental' | 'social' | 'economic';
  image?: string;
  likes: number;
  comments: Comment[];
  shares: number;
  isLiked?: boolean;
}

interface CommunityFeedProps {
  actions: Action[];
  onAddAction?: (goal: string, action: string, impact: number, type: 'environmental' | 'social' | 'economic', image?: string) => Promise<void>;
}

export function CommunityFeed({ actions, onAddAction }: CommunityFeedProps) {
  const { user, updateAction } = useAppStore();
  const [communityActions, setCommunityActions] = useState<any[]>([]);
  const [communityStats, setCommunityStats] = useState({
    totalMembers: 12847,
    totalActions: 89234,
    totalImpact: 2400000,
    totalCountries: 127
  });
  const [isLoading, setIsLoading] = useState(true);
  const [commentTexts, setCommentTexts] = useState<{[key: string]: string}>({});
  const [showComments, setShowComments] = useState<{[key: string]: boolean}>({});

  const formatRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) {
      return 'Just now';
    } else if (diffInHours < 24) {
      return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
    } else {
      const diffInDays = Math.floor(diffInHours / 24);
      return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
    }
  };

  const handleLike = async (actionId: string) => {
    const action = communityActions.find(a => a.id === actionId);
    if (!action) return;

    const isCurrentlyLiked = action.isLiked;
    const newLikes = isCurrentlyLiked ? action.likes - 1 : action.likes + 1;

    // Optimistic update
    setCommunityActions(prev => 
      prev.map(a => a.id === actionId ? 
        { ...a, isLiked: !isCurrentlyLiked, likes: newLikes } : a
      )
    );

    try {
      // API call would go here
      // await api.toggleLike(actionId);
    } catch (error) {
      // Revert on error
      setCommunityActions(prev => 
        prev.map(a => a.id === actionId ? 
          { ...a, isLiked: isCurrentlyLiked, likes: action.likes } : a
        )
      );
    }
  };

  const handleComment = async (actionId: string) => {
    const commentText = commentTexts[actionId]?.trim();
    if (!commentText || !user) return;

    const newComment: Comment = {
      id: `comment-${Date.now()}`,
      userId: user.id,
      userName: user.name,
      userAvatar: user.avatar,
      content: commentText,
      date: new Date().toISOString()
    };

    // Optimistic update
    setCommunityActions(prev => 
      prev.map(a => a.id === actionId ? 
        { ...a, comments: [newComment, ...a.comments] } : a
      )
    );

    setCommentTexts(prev => ({ ...prev, [actionId]: '' }));

    try {
      // API call would go here
      // await api.addComment(actionId, commentText);
    } catch (error) {
      console.error('Failed to add comment:', error);
    }
  };

  const toggleComments = (actionId: string) => {
    setShowComments(prev => ({ ...prev, [actionId]: !prev[actionId] }));
  };

  useEffect(() => {
    loadCommunityData();
  }, []);

  const loadCommunityData = async () => {
    try {
      const [feedResponse, statsResponse] = await Promise.all([
        api.getCommunityFeed(),
        api.getCommunityStats()
      ]);

      if (feedResponse.data?.actions && Array.isArray(feedResponse.data.actions)) {
        try {
          // Transform server data to match expected format
          const transformedActions = feedResponse.data.actions.map((action: any) => ({
            ...action,
            user: {
              name: action.userName || 'User',
              avatar: action.userAvatar || '',
              location: action.userLocation || 'Unknown'
            },
            // Convert date to relative time format if needed
            date: action.date ? formatRelativeTime(action.date) : 'Recently',
            // Preserve image from server data
            image: action.image || undefined,
            // Default interaction counts
            likes: Math.floor(Math.random() * 100) + 1,
            comments: [],
            shares: Math.floor(Math.random() * 20) + 1,
            isLiked: false
          }));
          setCommunityActions(transformedActions);
        } catch (transformError) {
          console.error('Error transforming community actions:', transformError);
          setCommunityActions(mockCommunityActions);
        }
      } else {
        // Fallback to mock data
        setCommunityActions(mockCommunityActions);
      }

      if (statsResponse.data) {
        setCommunityStats(statsResponse.data);
      }
    } catch (error) {
      console.error('Failed to load community data:', error);
      setCommunityActions(mockCommunityActions);
    } finally {
      setIsLoading(false);
    }
  };

  // Mock community data as fallback
  const mockCommunityActions = [
    {
      id: 'c1',
      user: { name: 'Maria Silva', avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b47c?w=100&h=100&fit=crop&crop=face', location: 'São Paulo, Brazil' },
      goal: 'Clean Energy',
      action: 'Installed 20 solar panels on my apartment building, providing clean energy for 15 families',
      impact: 450,
      type: 'environmental' as const,
      date: '2 hours ago',
      likes: 24,
      comments: [
        {
          id: 'c1-1',
          userId: 'u1',
          userName: 'Alex Rivera',
          content: 'This is amazing! How did you manage to convince the building management?',
          date: new Date().toISOString()
        }
      ],
      shares: 5,
      isLiked: false
    },
    {
      id: 'c2',
      user: { name: 'James Wilson', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face', location: 'London, UK' },
      goal: 'Quality Education',
      action: 'Launched a free coding bootcamp for underserved youth in East London',
      impact: 350,
      type: 'social' as const,
      date: '4 hours ago',
      likes: 42,
      comments: [
        {
          id: 'c2-1',
          userId: 'u2',
          userName: 'Sarah Johnson',
          content: 'Fantastic initiative! Are you planning to expand to other areas?',
          date: new Date().toISOString()
        }
      ],
      shares: 12,
      isLiked: false
    },
    {
      id: 'c3',
      user: { name: 'Aisha Patel', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face', location: 'Mumbai, India' },
      goal: 'Zero Hunger',
      action: 'Organized a community kitchen that served 500 meals to homeless individuals',
      impact: 280,
      type: 'social' as const,
      date: '6 hours ago',
      likes: 67,
      comments: [],
      shares: 18,
      isLiked: false
    },
    {
      id: 'c4',
      user: { name: 'Erik Hansen', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face', location: 'Copenhagen, Denmark' },
      goal: 'Sustainable Cities',
      action: 'Created a bike-sharing program that reduced car emissions by 15% in our district',
      impact: 520,
      type: 'environmental' as const,
      date: '8 hours ago',
      likes: 89,
      comments: [],
      shares: 24,
      isLiked: false,
      image: 'https://images.unsplash.com/photo-1558618047-e81b6e50a2b7?w=800&h=400&fit=crop'
    },
    {
      id: 'c5',
      user: { name: 'Chen Wei', avatar: 'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?w=100&h=100&fit=crop&crop=face', location: 'Shanghai, China' },
      goal: 'Decent Work',
      action: 'Started a fair-trade cooperative supporting 50 local artisans',
      impact: 380,
      type: 'economic' as const,
      date: '12 hours ago',
      likes: 34,
      comments: [],
      shares: 9,
      isLiked: false
    }
  ];

  const getActionTypeIcon = (type: string) => {
    switch (type) {
      case 'environmental':
        return <Leaf className="h-4 w-4 text-green-600" />;
      case 'social':
        return <Users2 className="h-4 w-4 text-blue-600" />;
      case 'economic':
        return <Coins className="h-4 w-4 text-yellow-600" />;
      default:
        return <Globe className="h-4 w-4" />;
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
      <div className="text-center space-y-4">
        <h1 className="text-3xl font-bold mb-2">Community Impact Feed</h1>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Discover inspiring actions from our global community working towards the SDGs. 
          Connect, collaborate, and amplify your impact together.
        </p>
        
        {/* Create Post Section */}
        {user && onAddAction && (
          <Card className="max-w-2xl mx-auto">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center">
                  <span className="text-white font-semibold">
                    {user.name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U'}
                  </span>
                </div>
                <CreatePostModal 
                  user={user} 
                  onCreatePost={onAddAction}
                  trigger={
                    <Button variant="outline" className="flex-1 justify-start text-gray-500">
                      Share your SDG impact...
                    </Button>
                  }
                />
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Community Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <Users className="h-8 w-8 text-blue-600 mx-auto mb-2" />
            <div className="text-2xl font-bold">{communityStats.totalMembers.toLocaleString()}</div>
            <div className="text-sm text-gray-600">Active Members</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <TrendingUp className="h-8 w-8 text-green-600 mx-auto mb-2" />
            <div className="text-2xl font-bold">{communityStats.totalActions.toLocaleString()}</div>
            <div className="text-sm text-gray-600">Actions Logged</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <Globe className="h-8 w-8 text-purple-600 mx-auto mb-2" />
            <div className="text-2xl font-bold">{communityStats.totalCountries}</div>
            <div className="text-sm text-gray-600">Countries</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <Heart className="h-8 w-8 text-red-600 mx-auto mb-2" />
            <div className="text-2xl font-bold">{(communityStats.totalImpact / 1000000).toFixed(1)}M</div>
            <div className="text-sm text-gray-600">Total Impact</div>
          </CardContent>
        </Card>
      </div>

      {/* Feed */}
      <div className="space-y-6">
        {isLoading ? (
          <div className="text-center py-8">
            <div className="animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-1/4 mx-auto mb-4"></div>
              <div className="h-2 bg-gray-200 rounded w-1/2 mx-auto"></div>
            </div>
          </div>
        ) : (
          (communityActions || []).map((item) => (
          <Card key={item.id} className="hover:shadow-lg transition-shadow duration-200">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-3">
                  <Avatar>
                    <AvatarImage src={item.user?.avatar || ''} alt={item.user?.name || 'User'} />
                    <AvatarFallback>{(item.user?.name || 'U').split(' ').map(n => n[0]).join('')}</AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="flex items-center space-x-2">
                      <h3 className="font-semibold">{item.user?.name || 'User'}</h3>
                      <span className="text-sm text-gray-500">•</span>
                      <span className="text-sm text-gray-500">{item.user?.location || 'Unknown'}</span>
                    </div>
                    <div className="flex items-center space-x-2 mt-1">
                      <span className="text-sm text-gray-500">{item.date || 'Recently'}</span>
                      <span className="text-sm text-gray-500">•</span>
                      <Badge variant="outline" className="text-xs">SDG: {item.goal || 'Unknown'}</Badge>
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {getActionTypeIcon(item.type)}
                  {getActionTypeBadge(item.type)}
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-4">
              <p className="text-gray-800 leading-relaxed">{item.action || 'No description available'}</p>
              
              {/* Image if present */}
              {item.image && (
                <div className="mt-4">
                  <ImageWithFallback
                    src={item.image}
                    alt="Action image"
                    className="w-full h-64 object-cover rounded-lg"
                  />
                </div>
              )}
              
              <div className="flex items-center justify-between p-3 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg">
                <div className="flex items-center space-x-2">
                  <TrendingUp className="h-5 w-5 text-green-600" />
                  <span className="font-semibold text-green-600">+{item.impact || 0} Impact Score</span>
                </div>
                <Badge variant="secondary" className="bg-green-100 text-green-800">
                  High Impact Action
                </Badge>
              </div>
              
              {/* Interaction Stats */}
              <div className="flex items-center justify-between text-sm text-gray-500 pt-2">
                <div className="flex items-center space-x-4">
                  {item.likes > 0 && <span>{item.likes} likes</span>}
                  {item.comments?.length > 0 && <span>{item.comments.length} comments</span>}
                  {item.shares > 0 && <span>{item.shares} shares</span>}
                </div>
              </div>
              
              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-4 border-t">
                <div className="flex items-center space-x-1">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => handleLike(item.id)}
                    className={`flex items-center space-x-2 ${item.isLiked ? 'text-red-600' : 'text-gray-600 hover:text-red-600'}`}
                  >
                    <Heart className={`h-4 w-4 ${item.isLiked ? 'fill-current' : ''}`} />
                    <span>Like</span>
                  </Button>
                  
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => toggleComments(item.id)}
                    className="flex items-center space-x-2 text-gray-600 hover:text-blue-600"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Comment</span>
                  </Button>
                  
                  <Button variant="ghost" size="sm" className="flex items-center space-x-2 text-gray-600 hover:text-green-600">
                    <Share2 className="h-4 w-4" />
                    <span>Share</span>
                  </Button>
                </div>
                
                <Button variant="outline" size="sm">
                  Connect
                </Button>
              </div>

              {/* Comments Section */}
              {showComments[item.id] && (
                <div className="space-y-4 pt-4 border-t">
                  {/* Add Comment */}
                  {user && (
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center">
                        <span className="text-white text-sm font-semibold">
                          {user.name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U'}
                        </span>
                      </div>
                      <div className="flex-1 flex items-center space-x-2">
                        <Input
                          placeholder="Write a comment..."
                          value={commentTexts[item.id] || ''}
                          onChange={(e) => setCommentTexts(prev => ({ ...prev, [item.id]: e.target.value }))}
                          onKeyPress={(e) => e.key === 'Enter' && handleComment(item.id)}
                          className="flex-1"
                        />
                        <Button 
                          size="sm" 
                          onClick={() => handleComment(item.id)}
                          disabled={!commentTexts[item.id]?.trim()}
                        >
                          <Send className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                  
                  {/* Existing Comments */}
                  <div className="space-y-3 max-h-60 overflow-y-auto">
                    {item.comments?.map((comment) => (
                      <div key={comment.id} className="flex items-start space-x-3">
                        <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                          <span className="text-gray-600 text-sm font-semibold">
                            {comment.userName?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U'}
                          </span>
                        </div>
                        <div className="flex-1 bg-gray-50 rounded-lg p-3">
                          <div className="flex items-center space-x-2 mb-1">
                            <span className="font-semibold text-sm">{comment.userName}</span>
                            <span className="text-xs text-gray-500">
                              {formatRelativeTime(comment.date)}
                            </span>
                          </div>
                          <p className="text-sm text-gray-800">{comment.content}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))
        )}
      </div>

      {/* Load More */}
      <div className="text-center">
        <Button variant="outline" size="lg">
          Load More Actions
        </Button>
      </div>
    </div>
  );
}