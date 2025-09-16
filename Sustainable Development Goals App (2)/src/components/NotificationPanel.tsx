import React from 'react';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { ScrollArea } from './ui/scroll-area';
import { useAppStore } from '../store/useAppStore';
import { 
  Bell, 
  Trophy, 
  Star, 
  Target, 
  CheckCircle, 
  X,
  BellOff
} from 'lucide-react';

export function NotificationPanel() {
  const { notifications, removeNotification, addNotification } = useAppStore();
  const unreadCount = notifications.filter(n => !n.read).length;

  const getIcon = (type: string) => {
    switch (type) {
      case 'achievement':
        return <Trophy className="h-4 w-4 text-yellow-600" />;
      case 'milestone':
        return <Star className="h-4 w-4 text-purple-600" />;
      case 'reminder':
        return <Bell className="h-4 w-4 text-blue-600" />;
      default:
        return <CheckCircle className="h-4 w-4 text-green-600" />;
    }
  };

  const getColor = (type: string) => {
    switch (type) {
      case 'achievement':
        return 'border-l-yellow-500 bg-yellow-50 dark:bg-yellow-950';
      case 'milestone':
        return 'border-l-purple-500 bg-purple-50 dark:bg-purple-950';
      case 'reminder':
        return 'border-l-blue-500 bg-blue-50 dark:bg-blue-950';
      default:
        return 'border-l-green-500 bg-green-50 dark:bg-green-950';
    }
  };

  const addSampleNotification = () => {
    const sampleNotifications = [
      {
        id: `sample-${Date.now()}`,
        type: 'achievement' as const,
        title: 'Action Streak!',
        message: 'You\'ve logged actions for 3 days in a row! Keep it up!',
        date: new Date().toISOString(),
        read: false
      },
      {
        id: `sample-${Date.now()}-2`,
        type: 'milestone' as const,
        title: 'Impact Milestone',
        message: 'Your actions have created 1000 points of positive impact!',
        date: new Date().toISOString(),
        read: false
      },
      {
        id: `sample-${Date.now()}-3`,
        type: 'reminder' as const,
        title: 'Daily Action Reminder',
        message: 'Don\'t forget to log your SDG action for today!',
        date: new Date().toISOString(),
        read: false
      }
    ];

    const randomNotification = sampleNotifications[Math.floor(Math.random() * sampleNotifications.length)];
    addNotification(randomNotification);
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="sm" className="relative">
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <div className="absolute -top-1 -right-1 h-5 w-5 bg-red-500 rounded-full flex items-center justify-center">
              <span className="text-xs text-white font-medium">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            </div>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="end">
        <Card className="border-0 shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Bell className="h-5 w-5" />
                <span>Notifications</span>
                {unreadCount > 0 && (
                  <Badge variant="destructive" className="h-5 text-xs">
                    {unreadCount}
                  </Badge>
                )}
              </div>
              {/* Demo button to add sample notifications */}
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={addSampleNotification}
                className="h-6 w-6 p-0 hover:bg-muted"
                title="Add sample notification"
              >
                <Target className="h-3 w-3" />
              </Button>
            </CardTitle>
          </CardHeader>
          
          <CardContent className="p-0">
            {notifications.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <BellOff className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
                <h3 className="font-semibold mb-2">No Notifications</h3>
                <p className="text-sm">You're all caught up!</p>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={addSampleNotification}
                  className="mt-3"
                >
                  Add Sample
                </Button>
              </div>
            ) : (
              <ScrollArea className="h-[400px]">
                <div className="space-y-1 p-2">
                  {notifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={`
                        ${getColor(notification.type)} 
                        border-l-4 rounded-r-md p-3 group hover:shadow-sm transition-shadow
                        ${!notification.read ? 'ring-1 ring-primary/20' : 'opacity-75'}
                      `}
                    >
                      <div className="flex items-start space-x-3">
                        <div className="flex-shrink-0 mt-0.5">
                          {getIcon(notification.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="font-semibold text-sm text-gray-900 dark:text-gray-100">
                                {notification.title}
                              </p>
                              <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">
                                {notification.message}
                              </p>
                              <div className="flex items-center space-x-2 mt-2">
                                <Badge variant="outline" className="text-xs capitalize">
                                  {notification.type}
                                </Badge>
                                <span className="text-xs text-muted-foreground">
                                  {new Date(notification.date).toLocaleTimeString([], {
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })}
                                </span>
                              </div>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeNotification(notification.id)}
                              className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-gray-200 dark:hover:bg-gray-700"
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            )}
            
            {notifications.length > 0 && (
              <div className="border-t p-3">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    notifications.forEach(n => removeNotification(n.id));
                  }}
                  className="w-full text-xs"
                >
                  Clear All Notifications
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </PopoverContent>
    </Popover>
  );
}