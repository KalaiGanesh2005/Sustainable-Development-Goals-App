import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Input } from './ui/input';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { useAppStore } from '../store/useAppStore';
import { Search, User, Target, Users, X, MapPin, Calendar } from 'lucide-react';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const { actions, user } = useAppStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredActions, setFilteredActions] = useState(actions);
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'environmental' | 'social' | 'economic'>('all');

  useEffect(() => {
    if (!searchQuery.trim() && selectedFilter === 'all') {
      setFilteredActions(actions.slice(0, 20)); // Show recent 20 actions
      return;
    }

    const filtered = actions.filter(action => {
      const matchesQuery = searchQuery === '' || 
        action.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
        action.goal.toLowerCase().includes(searchQuery.toLowerCase()) ||
        action.userName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        action.userLocation?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesFilter = selectedFilter === 'all' || action.type === selectedFilter;

      return matchesQuery && matchesFilter;
    });

    setFilteredActions(filtered.slice(0, 50)); // Limit to 50 results
  }, [searchQuery, selectedFilter, actions]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      
      if (e.key === 'Escape') {
        handleClose();
      } else if (e.key === '1' && e.ctrlKey) {
        e.preventDefault();
        setSelectedFilter('environmental');
      } else if (e.key === '2' && e.ctrlKey) {
        e.preventDefault();
        setSelectedFilter('social');
      } else if (e.key === '3' && e.ctrlKey) {
        e.preventDefault();
        setSelectedFilter('economic');
      } else if (e.key === '0' && e.ctrlKey) {
        e.preventDefault();
        setSelectedFilter('all');
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const handleClose = () => {
    setSearchQuery('');
    setSelectedFilter('all');
    onClose();
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'environmental':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'social':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'economic':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="flex items-center space-x-2">
            <Search className="h-5 w-5" />
            <span>Search Community Actions</span>
          </DialogTitle>
          <div className="space-y-4 mt-4">
            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search actions, goals, users, or locations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4"
                autoFocus
              />
            </div>

            {/* Filter Buttons */}
            <div className="flex flex-wrap gap-2">
              <Button
                variant={selectedFilter === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedFilter('all')}
                title="Ctrl+0"
              >
                All Actions
              </Button>
              <Button
                variant={selectedFilter === 'environmental' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedFilter('environmental')}
                className={selectedFilter === 'environmental' ? 'bg-green-600 hover:bg-green-700' : ''}
                title="Ctrl+1"
              >
                Environmental
              </Button>
              <Button
                variant={selectedFilter === 'social' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedFilter('social')}
                className={selectedFilter === 'social' ? 'bg-blue-600 hover:bg-blue-700' : ''}
                title="Ctrl+2"
              >
                Social
              </Button>
              <Button
                variant={selectedFilter === 'economic' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedFilter('economic')}
                className={selectedFilter === 'economic' ? 'bg-purple-600 hover:bg-purple-700' : ''}
                title="Ctrl+3"
              >
                Economic
              </Button>
            </div>
            
            {/* Keyboard shortcuts hint */}
            <div className="text-xs text-muted-foreground bg-muted/50 rounded-md p-2">
              <strong>Tips:</strong> Use Ctrl+0-3 for quick filters • Press Escape to close • Start typing to search
            </div>
          </div>
        </DialogHeader>

        {/* Results */}
        <div className="flex-1 overflow-y-auto mt-4 space-y-3">
          {filteredActions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Search className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
              <h3 className="text-lg font-semibold mb-2">No Results Found</h3>
              <p>Try adjusting your search terms or filters</p>
            </div>
          ) : (
            filteredActions.map((action) => (
              <Card key={action.id} className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="p-4">
                  <div className="flex items-start space-x-4">
                    <Avatar className="h-10 w-10 flex-shrink-0">
                      <AvatarImage src={action.userAvatar} alt={action.userName} />
                      <AvatarFallback className="bg-gradient-to-br from-blue-500 to-green-500 text-white">
                        <User className="h-5 w-5" />
                      </AvatarFallback>
                    </Avatar>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="font-semibold text-sm">{action.userName || 'Anonymous'}</span>
                        {action.userLocation && (
                          <div className="flex items-center text-xs text-muted-foreground">
                            <MapPin className="h-3 w-3 mr-1" />
                            {action.userLocation}
                          </div>
                        )}
                        <div className="flex items-center text-xs text-muted-foreground">
                          <Calendar className="h-3 w-3 mr-1" />
                          {new Date(action.date).toLocaleDateString()}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-start space-x-2">
                          <Target className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                          <span className="text-sm font-medium text-green-700 dark:text-green-300">
                            {action.goal}
                          </span>
                        </div>
                        
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {action.action}
                        </p>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <Badge className={getTypeColor(action.type)}>
                              {action.type}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              Impact: {action.impact}
                            </Badge>
                          </div>
                          
                          <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                            <span>{action.likes || 0} likes</span>
                            <span>{action.comments?.length || 0} comments</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Results Count */}
        {filteredActions.length > 0 && (
          <div className="flex-shrink-0 pt-4 border-t text-center text-sm text-muted-foreground">
            Showing {filteredActions.length} of {actions.length} actions
            {searchQuery && ` for "${searchQuery}"`}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}