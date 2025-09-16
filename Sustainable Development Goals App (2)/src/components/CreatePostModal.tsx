import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Badge } from './ui/badge';
import { ImageIcon, X, Plus, Camera, Zap } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface CreatePostModalProps {
  user: any;
  onCreatePost: (goal: string, action: string, impact: number, type: 'environmental' | 'social' | 'economic', image?: string) => Promise<void>;
  trigger?: React.ReactNode;
}

export function CreatePostModal({ user, onCreatePost, trigger }: CreatePostModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [goal, setGoal] = useState('');
  const [action, setAction] = useState('');
  const [impact, setImpact] = useState(10);
  const [type, setType] = useState<'environmental' | 'social' | 'economic'>('environmental');
  const [image, setImage] = useState<string>('');
  const [imagePreview, setImagePreview] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  const sdgGoals = [
    'No Poverty', 'Zero Hunger', 'Good Health and Well-being', 'Quality Education',
    'Gender Equality', 'Clean Water and Sanitation', 'Affordable and Clean Energy',
    'Decent Work and Economic Growth', 'Industry, Innovation and Infrastructure',
    'Reduced Inequality', 'Sustainable Cities and Communities', 'Responsible Consumption',
    'Climate Action', 'Life Below Water', 'Life on Land', 'Peace and Justice',
    'Partnerships for the Goals'
  ];

  const impactLevels = [
    { value: 10, label: 'Small Impact', color: 'bg-green-100 text-green-800' },
    { value: 25, label: 'Medium Impact', color: 'bg-blue-100 text-blue-800' },
    { value: 50, label: 'High Impact', color: 'bg-purple-100 text-purple-800' },
    { value: 100, label: 'Major Impact', color: 'bg-orange-100 text-orange-800' }
  ];

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setImagePreview(result);
        setImage(result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImage('');
    setImagePreview('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goal || !action) return;

    setIsLoading(true);
    try {
      await onCreatePost(goal, action, impact, type, image || undefined);
      setIsOpen(false);
      // Reset form
      setGoal('');
      setAction('');
      setImpact(10);
      setType('environmental');
      setImage('');
      setImagePreview('');
    } catch (error) {
      console.error('Failed to create post:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'environmental': return 'bg-green-100 text-green-800';
      case 'social': return 'bg-blue-100 text-blue-800';
      case 'economic': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button className="w-full bg-green-600 hover:bg-green-700">
            <Plus className="h-4 w-4 mr-2" />
            Share Your Impact
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Zap className="h-5 w-5 text-green-600" />
            <span>Share Your SDG Action</span>
          </DialogTitle>
          <DialogDescription>
            Share your sustainable development action with the community. Choose an SDG goal, describe your impact, and inspire others to take action.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* User Info */}
          <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
            <div className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center">
              <span className="text-white font-semibold">
                {user?.name?.split(' ').map((n: string) => n[0]).join('').toUpperCase() || 'U'}
              </span>
            </div>
            <div>
              <p className="font-semibold">{user?.name}</p>
              <p className="text-sm text-gray-600">{user?.location || 'Making an impact'}</p>
            </div>
          </div>

          {/* SDG Goal Selection */}
          <div className="space-y-2">
            <Label htmlFor="goal">SDG Goal *</Label>
            <Select value={goal} onValueChange={setGoal} required>
              <SelectTrigger>
                <SelectValue placeholder="Select an SDG goal" />
              </SelectTrigger>
              <SelectContent>
                {sdgGoals.map((sdgGoal, index) => (
                  <SelectItem key={index} value={sdgGoal}>
                    <div className="flex items-center space-x-2">
                      <Badge variant="outline" className="text-xs">
                        {index + 1}
                      </Badge>
                      <span>{sdgGoal}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Action Description */}
          <div className="space-y-2">
            <Label htmlFor="action">What did you do? *</Label>
            <Textarea
              id="action"
              placeholder="Describe your action and its impact on the SDG goal..."
              value={action}
              onChange={(e) => setAction(e.target.value)}
              className="min-h-[100px]"
              required
            />
          </div>

          {/* Impact and Type */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Impact Level</Label>
              <div className="grid grid-cols-2 gap-2">
                {impactLevels.map((level) => (
                  <Button
                    key={level.value}
                    type="button"
                    variant={impact === level.value ? "default" : "outline"}
                    onClick={() => setImpact(level.value)}
                    className="h-auto p-3 flex flex-col items-center space-y-1"
                  >
                    <span className="font-semibold">{level.value}</span>
                    <span className="text-xs">{level.label}</span>
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Action Type</Label>
              <div className="space-y-2">
                {(['environmental', 'social', 'economic'] as const).map((actionType) => (
                  <Button
                    key={actionType}
                    type="button"
                    variant={type === actionType ? "default" : "outline"}
                    onClick={() => setType(actionType)}
                    className="w-full justify-start"
                  >
                    <Badge className={`mr-2 ${getTypeColor(actionType)}`}>
                      {actionType.charAt(0).toUpperCase() + actionType.slice(1)}
                    </Badge>
                  </Button>
                ))}
              </div>
            </div>
          </div>

          {/* Image Upload */}
          <div className="space-y-2">
            <Label>Add Photo (Optional)</Label>
            {!imagePreview ? (
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  id="image-upload"
                />
                <label htmlFor="image-upload" className="cursor-pointer">
                  <Camera className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">Click to upload a photo</p>
                  <p className="text-sm text-gray-500 mt-1">Show the world your impact!</p>
                </label>
              </div>
            ) : (
              <div className="relative">
                <ImageWithFallback
                  src={imagePreview}
                  alt="Action preview"
                  className="w-full h-48 object-cover rounded-lg"
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={removeImage}
                  className="absolute top-2 right-2"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>

          {/* Points Preview */}
          <Card className="bg-green-50 border-green-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-green-800">Points You'll Earn</p>
                  <p className="text-sm text-green-600">Based on your impact level</p>
                </div>
                <Badge className="bg-green-600 text-white text-lg px-3 py-1">
                  +{impact} points
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Submit Button */}
          <Button 
            type="submit" 
            className="w-full bg-green-600 hover:bg-green-700"
            disabled={isLoading || !goal || !action}
          >
            {isLoading ? 'Sharing...' : 'Share Your Impact'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}