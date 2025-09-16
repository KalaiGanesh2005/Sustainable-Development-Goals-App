import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogDescription 
} from './ui/dialog';
import { Alert, AlertDescription } from './ui/alert';
import { 
  Mail, 
  ArrowLeft,
  AlertCircle,
  Check,
  Clock
} from 'lucide-react';
import { supabase } from '../utils/supabase/client';

interface ForgotPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBackToLogin?: () => void;
}

export function ForgotPasswordModal({ isOpen, onClose, onBackToLogin }: ForgotPasswordModalProps) {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage(null);

    try {
      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        throw new Error('Please enter a valid email address');
      }

      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) {
        if (error.message.includes('For security purposes')) {
          // Supabase doesn't reveal if email exists, so we show success anyway
          setIsSubmitted(true);
          setMessage({ 
            type: 'success', 
            text: 'If an account with this email exists, you will receive a password reset link shortly.' 
          });
        } else {
          throw new Error(error.message || 'Failed to send reset email');
        }
      } else {
        setIsSubmitted(true);
        setMessage({ 
          type: 'success', 
          text: 'Password reset email sent! Check your inbox and follow the instructions.' 
        });
      }
    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: error instanceof Error ? error.message : 'Failed to send reset email' 
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setEmail('');
    setIsSubmitted(false);
    setMessage(null);
    onClose();
  };

  const handleResendEmail = () => {
    setIsSubmitted(false);
    setMessage(null);
    handlePasswordReset({ preventDefault: () => {} } as React.FormEvent);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Mail className="h-5 w-5" />
            <span>Reset Password</span>
          </DialogTitle>
          <DialogDescription>
            {isSubmitted 
              ? "We've sent you a password reset link"
              : "Enter your email address and we'll send you a link to reset your password"
            }
          </DialogDescription>
        </DialogHeader>

        {message && (
          <Alert className={
            message.type === 'success' ? 'border-green-200 bg-green-50' :
            message.type === 'error' ? 'border-red-200 bg-red-50' :
            'border-blue-200 bg-blue-50'
          }>
            {message.type === 'success' ? (
              <Check className="h-4 w-4 text-green-600" />
            ) : message.type === 'error' ? (
              <AlertCircle className="h-4 w-4 text-red-600" />
            ) : (
              <Clock className="h-4 w-4 text-blue-600" />
            )}
            <AlertDescription className={
              message.type === 'success' ? 'text-green-800' :
              message.type === 'error' ? 'text-red-800' :
              'text-blue-800'
            }>
              {message.text}
            </AlertDescription>
          </Alert>
        )}

        {!isSubmitted ? (
          <form onSubmit={handlePasswordReset} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                required
                disabled={isLoading}
              />
            </div>

            <div className="bg-blue-50 dark:bg-blue-950 p-3 rounded-lg">
              <div className="flex items-start space-x-2">
                <Mail className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                <div className="text-xs text-blue-800 dark:text-blue-200">
                  <p className="font-medium mb-1">What happens next:</p>
                  <ul className="space-y-1">
                    <li>• We'll send a secure link to your email</li>
                    <li>• Click the link to create a new password</li>
                    <li>• The link expires in 1 hour for security</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-3 pt-4">
              {onBackToLogin && (
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={onBackToLogin}
                  disabled={isLoading}
                  className="flex items-center space-x-2"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Back to Login</span>
                </Button>
              )}
              <Button 
                type="submit" 
                disabled={isLoading || !email}
                className="flex items-center space-x-2"
              >
                <Mail className="h-4 w-4" />
                <span>{isLoading ? 'Sending...' : 'Send Reset Link'}</span>
              </Button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="text-center py-6">
              <div className="mx-auto w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mb-4">
                <Check className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Email Sent!</h3>
              <p className="text-muted-foreground text-sm">
                We've sent a password reset link to:
              </p>
              <p className="font-medium mt-1">{email}</p>
            </div>

            <div className="bg-yellow-50 dark:bg-yellow-950 p-3 rounded-lg">
              <div className="flex items-start space-x-2">
                <Clock className="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                <div className="text-xs text-yellow-800 dark:text-yellow-200">
                  <p className="font-medium mb-1">Didn't receive the email?</p>
                  <ul className="space-y-1">
                    <li>• Check your spam/junk folder</li>
                    <li>• Make sure you entered the correct email</li>
                    <li>• Wait a few minutes, then try resending</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="flex justify-center space-x-3 pt-4">
              <Button 
                variant="outline" 
                onClick={handleResendEmail}
                disabled={isLoading}
                className="flex items-center space-x-2"
              >
                <Mail className="h-4 w-4" />
                <span>{isLoading ? 'Sending...' : 'Resend Email'}</span>
              </Button>
              {onBackToLogin && (
                <Button 
                  onClick={onBackToLogin}
                  className="flex items-center space-x-2"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Back to Login</span>
                </Button>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}