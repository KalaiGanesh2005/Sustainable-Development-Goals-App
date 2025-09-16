// Demo data for offline mode
export const createDemoUser = () => ({
  id: 'demo-user-local',
  name: 'Demo User',
  email: 'demo@actionforgoals.com',
  location: 'Kingston, Jamaica',
  totalContributions: 5,
  totalImpact: 1250,
  createdAt: new Date().toISOString()
});

export const createDemoActions = (userId: string) => [
  {
    id: 'demo-action-1',
    userId: userId,
    goal: 'Clean Energy',
    action: 'Installed solar panels on dormitory roof, powering common areas with renewable energy',
    impact: 300,
    type: 'environmental' as const,
    date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    userName: 'Demo User',
    userLocation: 'Kingston, Jamaica',
    image: 'https://images.unsplash.com/photo-1655300256486-4ec7251bf84e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzb2xhciUyMHBhbmVscyUyMHJlbmV3YWJsZSUyMGVuZXJneXxlbnwxfHx8fDE3NTc3Mzg4NDN8MA&ixlib=rb-4.1.0&q=80&w=1080'
  },
  {
    id: 'demo-action-2',
    userId: userId,
    goal: 'Quality Education',
    action: 'Organized coding workshops for underprivileged youth in the community',
    impact: 250,
    type: 'social' as const,
    date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    userName: 'Demo User',
    userLocation: 'Kingston, Jamaica',
    image: 'https://images.unsplash.com/photo-1753613648137-602c669cbe07?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdHVkZW50cyUyMGxlYXJuaW5nJTIwY29kaW5nfGVufDF8fHx8MTc1Nzc0NjM2Nnww&ixlib=rb-4.1.0&q=80&w=1080'
  },
  {
    id: 'demo-action-3',
    userId: userId,
    goal: 'Sustainable Cities',
    action: 'Led campus recycling initiative, reducing waste by 40%',
    impact: 200,
    type: 'environmental' as const,
    date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    userName: 'Demo User',
    userLocation: 'Kingston, Jamaica'
  },
  {
    id: 'demo-action-4',
    userId: userId,
    goal: 'No Poverty',
    action: 'Started micro-loan program for local entrepreneurs',
    impact: 300,
    type: 'economic' as const,
    date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    userName: 'Demo User',
    userLocation: 'Kingston, Jamaica'
  },
  {
    id: 'demo-action-5',
    userId: userId,
    goal: 'Zero Hunger',
    action: 'Organized food drive that provided 500 meals to homeless shelter',
    impact: 200,
    type: 'social' as const,
    date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
    userName: 'Demo User',
    userLocation: 'Kingston, Jamaica',
    image: 'https://images.unsplash.com/photo-1696362934463-4e8126da8c56?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmb29kJTIwZG9uYXRpb24lMjBjb21tdW5pdHklMjBraXRjaGVufGVufDF8fHx8MTc1Nzc0NjM3MHww&ixlib=rb-4.1.0&q=80&w=1080'
  }
];

export const enableDemoMode = () => {
  const demoUser = createDemoUser();
  const demoActions = createDemoActions(demoUser.id);
  
  // Store demo data in localStorage for persistence
  localStorage.setItem('demo_mode', 'true');
  localStorage.setItem('demo_user', JSON.stringify(demoUser));
  localStorage.setItem('demo_actions', JSON.stringify(demoActions));
  localStorage.setItem('supabase_access_token', 'demo-token');
  
  return { user: demoUser, actions: demoActions };
};

export const isDemoMode = () => {
  return localStorage.getItem('demo_mode') === 'true';
};

export const getDemoData = () => {
  if (!isDemoMode()) return null;
  
  const user = JSON.parse(localStorage.getItem('demo_user') || 'null');
  const actions = JSON.parse(localStorage.getItem('demo_actions') || '[]');
  
  return { user, actions };
};

export const clearDemoMode = () => {
  localStorage.removeItem('demo_mode');
  localStorage.removeItem('demo_user');
  localStorage.removeItem('demo_actions');
  localStorage.removeItem('supabase_access_token');
};