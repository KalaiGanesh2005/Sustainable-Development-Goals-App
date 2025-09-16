import React from 'react';
import { Button } from './ui/button';
import { ArrowRight, Target, Users, TrendingUp } from 'lucide-react';
import kingstonLogo from 'figma:asset/4283d4a60d65e63c7691e4ce918a912043e2e70c.png';

interface LandingPageProps {
  onGetStarted: () => void;
}

export function LandingPage({ onGetStarted }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="container mx-auto px-4 py-16">
          <div className="flex flex-col lg:flex-row items-center justify-between">
            <div className="lg:w-1/2 space-y-8">
              <div className="space-y-6">
                <div className="flex items-center space-x-4">
                  <img 
                    src={kingstonLogo} 
                    alt="Kingston Engineering College" 
                    className="h-16 w-auto"
                  />
                  <div className="flex flex-col">
                    <span className="text-lg font-semibold text-gray-700">Kingston Engineering College</span>
                    <span className="text-sm text-gray-500">Sustainable Development Initiative</span>
                  </div>
                </div>
                <h1 className="text-4xl lg:text-6xl font-bold text-gray-900">
                  Action for <span className="text-green-600">Goals</span>
                </h1>
                <p className="text-lg text-gray-600 max-w-md">
                  Track your impact on the UN Sustainable Development Goals. Make every action count towards a better world by 2030.
                </p>
              </div>
              
              <div className="flex items-center space-x-8">
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600">17</div>
                  <div className="text-sm text-gray-600">Global Goals</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600">2030</div>
                  <div className="text-sm text-gray-600">Target Year</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-orange-600">100%</div>
                  <div className="text-sm text-gray-600">Your Impact</div>
                </div>
              </div>
              
              <div className="space-y-4">
                <Button 
                  onClick={onGetStarted} 
                  size="lg" 
                  className="bg-green-600 hover:bg-green-700 text-white px-8 py-3"
                >
                  Start Making Impact
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </div>
            </div>
            
            <div className="lg:w-1/2 mt-12 lg:mt-0">
              <img 
                src="https://images.unsplash.com/photo-1708417145375-ed79c7131fab?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwZW9wbGUlMjB3b3JraW5nJTIwdG9nZXRoZXIlMjBzdXN0YWluYWJsZSUyMGRldmVsb3BtZW50fGVufDF8fHx8MTc1NzQ5NzEzM3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                alt="People working together for sustainable development goals"
                className="w-full h-auto rounded-2xl shadow-2xl"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Join the Global Movement
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Connect with like-minded individuals, track your sustainability actions, and make a real difference in achieving the SDGs.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
                <Target className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold">Track Your Impact</h3>
              <p className="text-gray-600">
                Log your sustainable actions and see how they contribute to the 17 SDGs with real-time progress tracking.
              </p>
            </div>
            
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                <Users className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold">Community Connection</h3>
              <p className="text-gray-600">
                Connect with a global community of changemakers and share your sustainability journey.
              </p>
            </div>
            
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto">
                <TrendingUp className="h-8 w-8 text-orange-600" />
              </div>
              <h3 className="text-xl font-semibold">Real-time Progress</h3>
              <p className="text-gray-600">
                Watch your contributions grow with live charts and see your collective impact on global goals.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}