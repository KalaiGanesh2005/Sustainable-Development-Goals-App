import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import { Badge } from './ui/badge';
import { Plus, Target } from 'lucide-react';

interface AddActionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddAction: (goal: string, action: string, impact: number, type: 'environmental' | 'social' | 'economic') => Promise<void>;
}

export function AddActionModal({ isOpen, onClose, onAddAction }: AddActionModalProps) {
  const [selectedGoal, setSelectedGoal] = useState('');
  const [actionDescription, setActionDescription] = useState('');
  const [impactScore, setImpactScore] = useState('');
  const [actionType, setActionType] = useState<'environmental' | 'social' | 'economic'>('environmental');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const sdgGoals = [
    "No Poverty",
    "Zero Hunger", 
    "Good Health",
    "Quality Education",
    "Gender Equality",
    "Clean Water",
    "Clean Energy",
    "Decent Work",
    "Innovation",
    "Reduced Inequalities",
    "Sustainable Cities",
    "Responsible Consumption",
    "Climate Action",
    "Life Below Water",
    "Life on Land",
    "Peace & Justice",
    "Partnerships"
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedGoal || !actionDescription || !impactScore) {
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      await onAddAction(selectedGoal, actionDescription, parseInt(impactScore), actionType);
      
      // Reset form
      setSelectedGoal('');
      setActionDescription('');
      setImpactScore('');
      setActionType('environmental');
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to add action. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getImpactSuggestion = (goal: string) => {
    const suggestions = {
      "Clean Energy": "Installing solar panels (+150), Using renewable energy (+75), Energy-efficient appliances (+50)",
      "Climate Action": "Tree planting (+100), Carbon offset purchase (+80), Using public transport (+30)",
      "Zero Hunger": "Food bank donation (+85), Community garden (+120), Food waste reduction (+60)",
      "Quality Education": "Tutoring volunteer (+120), Educational resource donation (+90), Online course creation (+200)",
      "Clean Water": "Water conservation (+70), Water filter donation (+110), Clean water project (+250)"
    };
    
    return suggestions[goal as keyof typeof suggestions] || "Small action (+25), Medium action (+75), Large action (+150)";
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Target className="h-5 w-5 text-green-600" />
            <span>Log Your SDG Action</span>
          </DialogTitle>
          <DialogDescription>
            Track your contribution to the Sustainable Development Goals. Every action counts towards building a better world.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}
          
          <div className="space-y-2">
            <Label htmlFor="goal">SDG Goal</Label>
            <Select value={selectedGoal} onValueChange={setSelectedGoal}>
              <SelectTrigger>
                <SelectValue placeholder="Select an SDG goal" />
              </SelectTrigger>
              <SelectContent>
                {sdgGoals.map((goal) => (
                  <SelectItem key={goal} value={goal}>
                    {goal}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="type">Action Category</Label>
            <Select value={actionType} onValueChange={(value: 'environmental' | 'social' | 'economic') => setActionType(value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="environmental">🌱 Environmental</SelectItem>
                <SelectItem value="social">👥 Social</SelectItem>
                <SelectItem value="economic">💰 Economic</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="action">Action Description</Label>
            <Textarea
              id="action"
              placeholder="Describe what action you took to contribute to this goal..."
              value={actionDescription}
              onChange={(e) => setActionDescription(e.target.value)}
              className="min-h-[100px]"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="impact">Impact Score</Label>
            <Input
              id="impact"
              type="number"
              placeholder="Enter impact score (1-500)"
              value={impactScore}
              onChange={(e) => setImpactScore(e.target.value)}
              min="1"
              max="500"
              required
            />
            {selectedGoal && (
              <div className="mt-2 p-3 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-800 font-medium mb-1">💡 Impact Score Suggestions for {selectedGoal}:</p>
                <p className="text-xs text-blue-700">{getImpactSuggestion(selectedGoal)}</p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <Badge variant="outline" className="text-green-600">🎯 Direct Impact</Badge>
            <Badge variant="outline" className="text-blue-600">📊 Measurable</Badge>
            <Badge variant="outline" className="text-orange-600">🌍 Global Goal</Badge>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" className="bg-green-600 hover:bg-green-700" disabled={isSubmitting}>
              <Plus className="h-4 w-4 mr-2" />
              {isSubmitting ? 'Adding...' : 'Log Action'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}