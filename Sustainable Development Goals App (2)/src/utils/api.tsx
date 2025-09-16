import { projectId, publicAnonKey } from './supabase/info'
import { isDemoMode, getDemoData, createDemoActions } from './demoData'

const BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-7520491e`

interface ApiResponse<T> {
  data?: T
  error?: string
}

class ApiClient {
  private getHeaders(includeAuth: boolean = false): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    }
    
    if (includeAuth) {
      const token = localStorage.getItem('supabase_access_token')
      if (token && token !== 'demo-token') {
        headers['Authorization'] = `Bearer ${token}`
      } else {
        headers['Authorization'] = `Bearer ${publicAnonKey}`
      }
    } else {
      headers['Authorization'] = `Bearer ${publicAnonKey}`
    }
    
    return headers
  }

  private async request<T>(
    endpoint: string, 
    options: RequestInit = {}, 
    requireAuth: boolean = false
  ): Promise<ApiResponse<T>> {
    try {
      // Add timeout to prevent hanging requests
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 15000) // 15 second timeout
      
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        ...options,
        signal: controller.signal,
        headers: {
          ...this.getHeaders(requireAuth),
          ...options.headers,
        },
      })
      
      clearTimeout(timeoutId)

      const data = await response.json()

      if (!response.ok) {
        console.error(`API Error ${response.status}:`, data)
        
        // Handle JWT/auth specific errors
        if (response.status === 401) {
          // Clear invalid token and redirect to login
          localStorage.removeItem('supabase_access_token')
          if (requireAuth && data.error?.includes('JWT') || data.error?.includes('Invalid')) {
            return { error: 'Session expired. Please sign in again.' }
          }
        }
        
        return { error: data.error || `HTTP ${response.status}` }
      }

      return { data }
    } catch (error) {
      console.error('API Request failed:', error)
      
      // Provide more specific error messages
      if (error instanceof DOMException && error.name === 'AbortError') {
        return { error: 'Request timed out. Please try again or use demo mode.' }
      }
      
      if (error instanceof TypeError && error.message.includes('fetch')) {
        return { error: 'Unable to connect to server. Please check your internet connection.' }
      }
      
      return { error: 'Network request failed. Please try again.' }
    }
  }

  // Auth endpoints
  async signup(email: string, password: string, name: string, avatar?: string, location?: string) {
    return this.request('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ email, password, name, avatar, location }),
    })
  }

  async createDemoUser() {
    return this.request('/auth/demo', {
      method: 'POST',
    }, false)
  }

  async validateSession() {
    // Handle demo mode locally
    if (isDemoMode()) {
      const demoData = getDemoData()
      if (demoData?.user) {
        return { data: { user: demoData.user } }
      }
      return { error: 'Demo user not found' }
    }
    
    return this.request('/auth/session', {
      method: 'POST',
    }, true)
  }

  // Actions endpoints
  async addAction(goal: string, action: string, impact: number, type: 'environmental' | 'social' | 'economic', image?: string) {
    // Handle demo mode locally
    if (isDemoMode()) {
      const demoData = getDemoData()
      if (demoData?.user) {
        const newAction = {
          id: `demo-action-${Date.now()}`,
          userId: demoData.user.id,
          goal,
          action,
          impact,
          type,
          image: image || null,
          date: new Date().toISOString(),
          userName: demoData.user.name,
          userLocation: demoData.user.location
        }
        
        // Update demo actions in localStorage
        const currentActions = demoData.actions || []
        const updatedActions = [newAction, ...currentActions]
        localStorage.setItem('demo_actions', JSON.stringify(updatedActions))
        
        // Update demo user stats
        const updatedUser = {
          ...demoData.user,
          totalContributions: demoData.user.totalContributions + 1,
          totalImpact: demoData.user.totalImpact + impact
        }
        localStorage.setItem('demo_user', JSON.stringify(updatedUser))
        
        return { data: { action: newAction } }
      }
      return { error: 'Demo user not found' }
    }
    
    return this.request('/actions', {
      method: 'POST',
      body: JSON.stringify({ goal, action, impact, type, image }),
    }, true)
  }

  async getUserActions() {
    // Handle demo mode locally
    if (isDemoMode()) {
      const demoData = getDemoData()
      if (demoData?.actions) {
        return { data: { actions: demoData.actions } }
      }
      return { data: { actions: [] } }
    }
    
    return this.request('/actions/user', {
      method: 'GET',
    }, true)
  }

  async getUserProgress() {
    // Handle demo mode locally
    if (isDemoMode()) {
      const demoData = getDemoData()
      if (demoData?.actions) {
        const actions = demoData.actions
        
        // Generate progress data by month (similar to server logic)
        const progressData = []
        const monthlyData = {}
        let cumulativeImpact = 0
        
        actions.slice().reverse().forEach(action => {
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
        
        return { 
          data: {
            progressData, 
            impactByType: impactTypePercentages,
            totalActions: actions.length,
            totalImpact: actions.reduce((sum, action) => sum + action.impact, 0)
          }
        }
      }
      return { data: { progressData: [], impactByType: [], totalActions: 0, totalImpact: 0 } }
    }
    
    return this.request('/user/progress', {
      method: 'GET',
    }, true)
  }

  async updateProfile(profileData: { name: string; email: string; location?: string; bio?: string; avatar?: string }) {
    // Handle demo mode locally
    if (isDemoMode()) {
      const demoData = getDemoData()
      if (demoData?.user) {
        const updatedUser = {
          ...demoData.user,
          ...profileData,
          updatedAt: new Date().toISOString()
        }
        localStorage.setItem('demo_user', JSON.stringify(updatedUser))
        return { data: { user: updatedUser } }
      }
      return { error: 'Demo user not found' }
    }
    
    return this.request('/user/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    }, true)
  }

  // Community endpoints
  async getCommunityFeed() {
    // Handle demo mode locally
    if (isDemoMode()) {
      const demoData = getDemoData()
      if (demoData?.actions) {
        return { data: { actions: demoData.actions } }
      }
      return { data: { actions: [] } }
    }
    
    return this.request('/community/feed', {
      method: 'GET',
    })
  }

  async getCommunityStats() {
    // Handle demo mode locally
    if (isDemoMode()) {
      const demoData = getDemoData()
      if (demoData?.user && demoData?.actions) {
        // Return mock community stats for demo mode
        return { 
          data: {
            totalMembers: 127,
            totalActions: 2453,
            totalImpact: 98750,
            totalCountries: 67
          }
        }
      }
      return { data: { totalMembers: 0, totalActions: 0, totalImpact: 0, totalCountries: 0 } }
    }
    
    return this.request('/community/stats', {
      method: 'GET',
    })
  }

  // Health check
  async healthCheck() {
    return this.request('/health', {
      method: 'GET',
    })
  }
}

export const api = new ApiClient()