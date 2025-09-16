import { Hono } from 'npm:hono'
import { cors } from 'npm:hono/cors'
import { logger } from 'npm:hono/logger'
import { createClient } from 'npm:@supabase/supabase-js@2'
import * as kv from './kv_store.tsx'

const app = new Hono()

// Initialize Supabase client
const supabaseUrl = Deno.env.get('SUPABASE_URL')!
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const supabase = createClient(supabaseUrl, supabaseServiceKey)

// Middleware
app.use('*', cors({
  origin: '*',
  allowHeaders: ['*'],
  allowMethods: ['*'],
}))
app.use('*', logger(console.log))

// User registration
app.post('/make-server-7520491e/auth/signup', async (c) => {
  try {
    const { email, password, name, avatar, location } = await c.req.json()
    
    console.log('Creating user:', { email, name })
    
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name, avatar, location },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true
    })
    
    if (error) {
      console.log('Signup error:', error)
      return c.json({ error: error.message }, 400)
    }
    
    // Initialize user data in KV store
    await kv.set(`user:${data.user.id}`, {
      id: data.user.id,
      email,
      name,
      avatar: avatar || null,
      location: location || null,
      totalContributions: 0,
      totalImpact: 0,
      createdAt: new Date().toISOString()
    })
    
    return c.json({ user: data.user, message: 'User created successfully' })
  } catch (error) {
    console.log('Signup error:', error)
    return c.json({ error: 'Failed to create user' }, 500)
  }
})

// User login (handled by Supabase client, but we can track sessions)
app.post('/make-server-7520491e/auth/session', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    
    if (!accessToken) {
      return c.json({ error: 'No access token provided' }, 401)
    }
    
    const { data: { user }, error } = await supabase.auth.getUser(accessToken)
    
    if (error || !user) {
      return c.json({ error: 'Invalid access token' }, 401)
    }
    
    // Get user data from KV store
    const userData = await kv.get(`user:${user.id}`)
    
    if (!userData) {
      // Create user data if it doesn't exist (for existing users)
      const newUserData = {
        id: user.id,
        email: user.email,
        name: user.user_metadata?.name || 'User',
        avatar: user.user_metadata?.avatar || null,
        location: user.user_metadata?.location || null,
        totalContributions: 0,
        totalImpact: 0,
        createdAt: new Date().toISOString()
      }
      await kv.set(`user:${user.id}`, newUserData)
      return c.json({ user: newUserData })
    }
    
    return c.json({ user: userData })
  } catch (error) {
    console.log('Session error:', error)
    return c.json({ error: 'Failed to validate session' }, 500)
  }
})

// Add new action
app.post('/make-server-7520491e/actions', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const { data: { user }, error } = await supabase.auth.getUser(accessToken)
    
    if (error || !user) {
      return c.json({ error: 'Unauthorized' }, 401)
    }
    
    const { goal, action, impact, type, image } = await c.req.json()
    
    const actionData = {
      id: crypto.randomUUID(),
      userId: user.id,
      goal,
      action,
      impact,
      type,
      image: image || null,
      date: new Date().toISOString(),
      createdAt: new Date().toISOString()
    }
    
    // Store action
    await kv.set(`action:${actionData.id}`, actionData)
    
    // Update user stats
    const userData = await kv.get(`user:${user.id}`)
    if (userData) {
      userData.totalContributions = (userData.totalContributions || 0) + 1
      userData.totalImpact = (userData.totalImpact || 0) + impact
      await kv.set(`user:${user.id}`, userData)
    }
    
    // Add to user's actions list
    const userActionsKey = `user_actions:${user.id}`
    const userActions = await kv.get(userActionsKey) || []
    userActions.unshift(actionData.id)
    await kv.set(userActionsKey, userActions.slice(0, 100)) // Keep last 100 actions
    
    // Add to global actions feed
    const globalActions = await kv.get('global_actions') || []
    globalActions.unshift({
      ...actionData,
      userName: userData?.name || 'User',
      userAvatar: userData?.avatar,
      userLocation: userData?.location
    })
    await kv.set('global_actions', globalActions.slice(0, 50)) // Keep last 50 global actions
    
    return c.json({ action: actionData, message: 'Action added successfully' })
  } catch (error) {
    console.log('Add action error:', error)
    return c.json({ error: 'Failed to add action' }, 500)
  }
})

// Get user actions
app.get('/make-server-7520491e/actions/user', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const { data: { user }, error } = await supabase.auth.getUser(accessToken)
    
    if (error || !user) {
      return c.json({ error: 'Unauthorized' }, 401)
    }
    
    const userActionsIds = await kv.get(`user_actions:${user.id}`) || []
    const actions = []
    
    for (const actionId of userActionsIds) {
      const action = await kv.get(`action:${actionId}`)
      if (action) {
        actions.push(action)
      }
    }
    
    return c.json({ actions })
  } catch (error) {
    console.log('Get user actions error:', error)
    return c.json({ error: 'Failed to get user actions' }, 500)
  }
})

// Get community feed
app.get('/make-server-7520491e/community/feed', async (c) => {
  try {
    const globalActions = await kv.get('global_actions') || []
    return c.json({ actions: globalActions })
  } catch (error) {
    console.log('Get community feed error:', error)
    return c.json({ error: 'Failed to get community feed' }, 500)
  }
})

// Get community stats
app.get('/make-server-7520491e/community/stats', async (c) => {
  try {
    // Get all users and calculate stats
    const userKeys = await kv.getByPrefix('user:')
    const users = userKeys || []
    
    const totalMembers = users.length
    let totalActions = 0
    let totalImpact = 0
    const countries = new Set()
    
    for (const userData of users) {
      totalActions += userData.totalContributions || 0
      totalImpact += userData.totalImpact || 0
      if (userData.location) {
        const country = userData.location.split(',').pop()?.trim()
        if (country) countries.add(country)
      }
    }
    
    return c.json({
      totalMembers,
      totalActions,
      totalImpact,
      totalCountries: countries.size || 127 // Default to 127 if no location data
    })
  } catch (error) {
    console.log('Get community stats error:', error)
    return c.json({ error: 'Failed to get community stats' }, 500)
  }
})

// Get user progress data (for charts)
app.get('/make-server-7520491e/user/progress', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const { data: { user }, error } = await supabase.auth.getUser(accessToken)
    
    if (error || !user) {
      return c.json({ error: 'Unauthorized' }, 401)
    }
    
    const userActionsIds = await kv.get(`user_actions:${user.id}`) || []
    const actions = []
    
    for (const actionId of userActionsIds) {
      const action = await kv.get(`action:${actionId}`)
      if (action) {
        actions.push(action)
      }
    }
    
    // Generate progress data by month
    const progressData = []
    const monthlyData = {}
    let cumulativeImpact = 0
    
    actions.reverse().forEach(action => {
      const date = new Date(action.date)
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      
      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = 0
      }
      monthlyData[monthKey] += action.impact
    })
    
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    const currentDate = new Date()
    
    for (let i = 5; i >= 0; i--) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1)
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      const monthName = months[date.getMonth()]
      
      cumulativeImpact += monthlyData[monthKey] || 0
      progressData.push({
        month: monthName,
        impact: cumulativeImpact
      })
    }
    
    // Calculate impact by type
    const impactByType = { environmental: 0, social: 0, economic: 0 }
    actions.forEach(action => {
      impactByType[action.type] += action.impact
    })
    
    const totalTypeImpact = Object.values(impactByType).reduce((sum, val) => sum + val, 0)
    const impactTypePercentages = totalTypeImpact > 0 ? [
      { name: 'Environmental', value: Math.round((impactByType.environmental / totalTypeImpact) * 100), color: '#10B981' },
      { name: 'Social', value: Math.round((impactByType.social / totalTypeImpact) * 100), color: '#3B82F6' },
      { name: 'Economic', value: Math.round((impactByType.economic / totalTypeImpact) * 100), color: '#F59E0B' }
    ] : [
      { name: 'Environmental', value: 45, color: '#10B981' },
      { name: 'Social', value: 35, color: '#3B82F6' },
      { name: 'Economic', value: 20, color: '#F59E0B' }
    ]
    
    return c.json({ 
      progressData, 
      impactByType: impactTypePercentages,
      totalActions: actions.length,
      totalImpact: actions.reduce((sum, action) => sum + action.impact, 0)
    })
  } catch (error) {
    console.log('Get user progress error:', error)
    return c.json({ error: 'Failed to get user progress' }, 500)
  }
})

// Create demo user endpoint
app.post('/make-server-7520491e/auth/demo', async (c) => {
  try {
    const demoEmail = 'demo@actionforgoals.com'
    const demoPassword = 'demo123'
    const demoName = 'Demo User'
    
    console.log('Creating demo user...')
    
    // Try to create demo user (will fail if already exists)
    const { data, error } = await supabase.auth.admin.createUser({
      email: demoEmail,
      password: demoPassword,
      user_metadata: { 
        name: demoName, 
        avatar: null, 
        location: 'Kingston, Jamaica' 
      },
      email_confirm: true
    })
    
    let userId = data?.user?.id
    
    // If user already exists, that's okay
    if (error && error.message.includes('User already registered')) {
      console.log('Demo user already exists, continuing...')
      // Try to get existing user by email
      const { data: { users }, error: listError } = await supabase.auth.admin.listUsers()
      if (!listError && users) {
        const existingUser = users.find(u => u.email === demoEmail)
        userId = existingUser?.id
      }
    } else if (error) {
      console.log('Error creating demo user:', error)
      return c.json({ error: error.message }, 400)
    }
    
    if (userId) {
      // Check if user data already exists
      const existingUserData = await kv.get(`user:${userId}`)
      
      if (!existingUserData) {
        // Initialize demo user data with sample actions
        await kv.set(`user:${userId}`, {
          id: userId,
          email: demoEmail,
          name: demoName,
          avatar: null,
          location: 'Kingston, Jamaica',
          totalContributions: 5,
          totalImpact: 1250,
          createdAt: new Date().toISOString()
        })
        
        // Add some sample actions for the demo user
        const sampleActions = [
          {
            id: crypto.randomUUID(),
            userId: userId,
            goal: 'Clean Energy',
            action: 'Installed solar panels on dormitory roof, powering common areas with renewable energy',
            impact: 300,
            type: 'environmental',
            image: 'https://images.unsplash.com/photo-1655300256486-4ec7251bf84e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzb2xhciUyMHBhbmVscyUyMHJlbmV3YWJsZSUyMGVuZXJneXxlbnwxfHx8fDE3NTc3Mzg4NDN8MA&ixlib=rb-4.1.0&q=80&w=1080',
            date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
            createdAt: new Date().toISOString()
          },
          {
            id: crypto.randomUUID(),
            userId: userId,
            goal: 'Quality Education',
            action: 'Organized coding workshops for underprivileged youth in the community',
            impact: 250,
            type: 'social',
            image: 'https://images.unsplash.com/photo-1753613648137-602c669cbe07?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdHVkZW50cyUyMGxlYXJuaW5nJTIwY29kaW5nfGVufDF8fHx8MTc1Nzc0NjM2Nnww&ixlib=rb-4.1.0&q=80&w=1080',
            date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days ago
            createdAt: new Date().toISOString()
          },
          {
            id: crypto.randomUUID(),
            userId: userId,
            goal: 'Sustainable Cities',
            action: 'Led campus recycling initiative, reducing waste by 40%',
            impact: 200,
            type: 'environmental',
            image: null,
            date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), // 1 week ago
            createdAt: new Date().toISOString()
          },
          {
            id: crypto.randomUUID(),
            userId: userId,
            goal: 'No Poverty',
            action: 'Started micro-loan program for local entrepreneurs',
            impact: 300,
            type: 'economic',
            image: null,
            date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(), // 10 days ago
            createdAt: new Date().toISOString()
          },
          {
            id: crypto.randomUUID(),
            userId: userId,
            goal: 'Zero Hunger',
            action: 'Organized food drive that provided 500 meals to homeless shelter',
            impact: 200,
            type: 'social',
            image: 'https://images.unsplash.com/photo-1696362934463-4e8126da8c56?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmb29kJTIwZG9uYXRpb24lMjBjb21tdW5pdHklMjBraXRjaGVufGVufDF8fHx8MTc1Nzc0NjM3MHww&ixlib=rb-4.1.0&q=80&w=1080',
            date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(), // 2 weeks ago
            createdAt: new Date().toISOString()
          }
        ]
        
        // Store sample actions
        const actionIds = []
        for (const action of sampleActions) {
          await kv.set(`action:${action.id}`, action)
          actionIds.push(action.id)
        }
        
        // Store user's action list
        await kv.set(`user_actions:${userId}`, actionIds)
      }
      
      return c.json({ message: 'Demo user setup completed', user: { id: userId, email: demoEmail, name: demoName } })
    } else {
      return c.json({ error: 'Failed to create or find demo user' }, 500)
    }
    
    return c.json({ message: 'Demo user already exists' })
  } catch (error) {
    console.log('Demo user error:', error)
    return c.json({ error: 'Failed to create demo user' }, 500)
  }
})

// Update user profile
app.put('/make-server-7520491e/user/profile', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const { data: { user }, error } = await supabase.auth.getUser(accessToken)
    
    if (error || !user) {
      return c.json({ error: 'Unauthorized' }, 401)
    }
    
    const { name, email, location, bio, avatar } = await c.req.json()
    
    // Update user data in KV store
    const userData = await kv.get(`user:${user.id}`)
    if (userData) {
      const updatedUserData = {
        ...userData,
        name: name || userData.name,
        email: email || userData.email,
        location: location || userData.location,
        bio: bio || userData.bio,
        avatar: avatar || userData.avatar,
        updatedAt: new Date().toISOString()
      }
      
      await kv.set(`user:${user.id}`, updatedUserData)
      
      // Update Supabase auth user metadata if needed
      if (name !== userData.name || avatar !== userData.avatar || location !== userData.location) {
        await supabase.auth.admin.updateUserById(user.id, {
          user_metadata: {
            ...user.user_metadata,
            name: name || userData.name,
            avatar: avatar || userData.avatar,
            location: location || userData.location
          }
        })
      }
      
      return c.json({ user: updatedUserData, message: 'Profile updated successfully' })
    } else {
      return c.json({ error: 'User data not found' }, 404)
    }
  } catch (error) {
    console.log('Update profile error:', error)
    return c.json({ error: 'Failed to update profile' }, 500)
  }
})

// Health check
app.get('/make-server-7520491e/health', (c) => {
  return c.json({ status: 'OK', timestamp: new Date().toISOString() })
})

Deno.serve(app.fetch)