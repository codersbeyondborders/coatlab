import React, { useState } from 'react';
import { Button, Card, Input, Loader, Select } from '../components/UI';
import { MockBackend } from '../services/mockBackend';
import { User, UserRole } from '../types';
import { Mail, Lock, User as UserIcon, MapPin, Eye, EyeOff, Accessibility } from 'lucide-react';

interface SignupProps {
  onSignup: (user: User) => void;
  onSwitchToLogin?: () => void;
}

export const Signup: React.FC<SignupProps> = ({ onSignup, onSwitchToLogin }) => {
  const [loading, setLoading] = useState(false);
  
  // Basic Details
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.USER);
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');
  
  // Accessibility Preferences (Optional)
  const [highContrast, setHighContrast] = useState(false);
  const [screenReaderOptimized, setScreenReaderOptimized] = useState(false);
  const [dyslexiaFont, setDyslexiaFont] = useState(false);
  const [fontSize, setFontSize] = useState<'normal' | 'large' | 'extra-large'>('normal');
  const [reducedMotion, setReducedMotion] = useState(false);
  const [keyboardNavigation, setKeyboardNavigation] = useState(false);
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!name.trim()) {
      newErrors.name = 'Name is required';
    }
    
    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    
    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }
    
    if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    if (!city.trim()) {
      newErrors.city = 'City is required';
    }
    
    if (!country.trim()) {
      newErrors.country = 'Country is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    try {
      // In a real app, this would create a new user account
      // For demo purposes, we'll create a mock user and log them in
      const newUser: User = {
        id: `u${Date.now()}`, // Temporary ID generation
        name: name.trim(),
        role: role,
        location: {
          city: city.trim(),
          country: country.trim(),
          coordinates: [0, 0] // Would be geocoded in real app
        },
        badges: [],
        bio: '',
        accessibilityPrefs: {
          highContrast,
          screenReaderOptimized,
          dyslexiaFont
        },
        joinedCompetitionIds: []
      };
      
      // In a real app, you'd call MockBackend.createUser(newUser, password)
      // For now, we'll just log them in with the new user
      onSignup(newUser);
    } catch (error) {
      console.error("Signup failed", error);
      setErrors({ submit: 'Signup failed. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="max-w-2xl mx-auto space-y-8 py-12 px-4">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold text-slate-900">Join CoAT Lab</h2>
        <p className="text-slate-600">Create your account and personalize your experience</p>
      </div>

      <Card className="space-y-6">
        <form onSubmit={handleSignup} className="space-y-6">
          {/* Basic Information Section */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-200 pb-2">
              Basic Information
            </h3>
            
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                <UserIcon size={16} /> Full Name <span className="text-red-500">*</span>
              </label>
              <Input 
                type="text" 
                placeholder="John Doe" 
                value={name}
                onChange={e => setName(e.target.value)}
                required
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? 'name-error' : undefined}
              />
              {errors.name && (
                <p id="name-error" className="text-sm text-red-600" role="alert">{errors.name}</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                <Mail size={16} /> Email Address <span className="text-red-500">*</span>
              </label>
              <Input 
                type="email" 
                placeholder="you@example.com" 
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? 'email-error' : undefined}
              />
              {errors.email && (
                <p id="email-error" className="text-sm text-red-600" role="alert">{errors.email}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                  <Lock size={16} /> Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Input 
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••" 
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    aria-invalid={!!errors.password}
                    aria-describedby={errors.password ? 'password-error' : undefined}
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {errors.password && (
                  <p id="password-error" className="text-sm text-red-600" role="alert">{errors.password}</p>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                  <Lock size={16} /> Confirm Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Input 
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="••••••••" 
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    required
                    aria-invalid={!!errors.confirmPassword}
                    aria-describedby={errors.confirmPassword ? 'confirm-password-error' : undefined}
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700"
                    aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p id="confirm-password-error" className="text-sm text-red-600" role="alert">{errors.confirmPassword}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">
                I am a... <span className="text-red-500">*</span>
              </label>
              <Select
                value={role}
                onChange={e => setRole(e.target.value as UserRole)}
                required
              >
                <option value={UserRole.USER}>User (I use assistive technology)</option>
                <option value={UserRole.MAKER}>Maker (I build/create solutions)</option>
                <option value={UserRole.ORGANIZER}>Organizer (I run events/competitions)</option>
                <option value={UserRole.SPONSOR}>Sponsor (I support projects)</option>
              </Select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                  <MapPin size={16} /> City <span className="text-red-500">*</span>
                </label>
                <Input 
                  type="text" 
                  placeholder="London" 
                  value={city}
                  onChange={e => setCity(e.target.value)}
                  required
                  aria-invalid={!!errors.city}
                  aria-describedby={errors.city ? 'city-error' : undefined}
                />
                {errors.city && (
                  <p id="city-error" className="text-sm text-red-600" role="alert">{errors.city}</p>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                  <MapPin size={16} /> Country <span className="text-red-500">*</span>
                </label>
                <Input 
                  type="text" 
                  placeholder="United Kingdom" 
                  value={country}
                  onChange={e => setCountry(e.target.value)}
                  required
                  aria-invalid={!!errors.country}
                  aria-describedby={errors.country ? 'country-error' : undefined}
                />
                {errors.country && (
                  <p id="country-error" className="text-sm text-red-600" role="alert">{errors.country}</p>
                )}
              </div>
            </div>
          </div>

          {/* Accessibility Preferences Section */}
          <div className="space-y-4 pt-4 border-t border-slate-200">
            <div className="flex items-center gap-2">
              <Accessibility size={20} className="text-blue-600" />
              <h3 className="text-lg font-bold text-slate-900">
                Accessibility Preferences <span className="text-sm font-normal text-slate-500">(Optional)</span>
              </h3>
            </div>
            <p className="text-sm text-slate-600">
              Customize your experience to match your needs. These preferences can be changed anytime in your profile.
            </p>

            <div className="space-y-4">
              <label className="flex items-center gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={highContrast}
                  onChange={e => setHighContrast(e.target.checked)}
                  className="w-5 h-5 text-blue-600 border-slate-300 rounded focus:ring-2 focus:ring-blue-500"
                />
                <div>
                  <span className="text-sm font-semibold text-slate-900">High Contrast Mode</span>
                  <p className="text-xs text-slate-600">Increase color contrast for better visibility</p>
                </div>
              </label>

              <label className="flex items-center gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={screenReaderOptimized}
                  onChange={e => setScreenReaderOptimized(e.target.checked)}
                  className="w-5 h-5 text-blue-600 border-slate-300 rounded focus:ring-2 focus:ring-blue-500"
                />
                <div>
                  <span className="text-sm font-semibold text-slate-900">Screen Reader Optimized</span>
                  <p className="text-xs text-slate-600">Optimize content structure for screen readers</p>
                </div>
              </label>

              <label className="flex items-center gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={dyslexiaFont}
                  onChange={e => setDyslexiaFont(e.target.checked)}
                  className="w-5 h-5 text-blue-600 border-slate-300 rounded focus:ring-2 focus:ring-blue-500"
                />
                <div>
                  <span className="text-sm font-semibold text-slate-900">Dyslexia-Friendly Font</span>
                  <p className="text-xs text-slate-600">Use fonts designed for readers with dyslexia</p>
                </div>
              </label>

              <label className="flex items-center gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={reducedMotion}
                  onChange={e => setReducedMotion(e.target.checked)}
                  className="w-5 h-5 text-blue-600 border-slate-300 rounded focus:ring-2 focus:ring-blue-500"
                />
                <div>
                  <span className="text-sm font-semibold text-slate-900">Reduce Motion</span>
                  <p className="text-xs text-slate-600">Minimize animations and transitions</p>
                </div>
              </label>

              <label className="flex items-center gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={keyboardNavigation}
                  onChange={e => setKeyboardNavigation(e.target.checked)}
                  className="w-5 h-5 text-blue-600 border-slate-300 rounded focus:ring-2 focus:ring-blue-500"
                />
                <div>
                  <span className="text-sm font-semibold text-slate-900">Enhanced Keyboard Navigation</span>
                  <p className="text-xs text-slate-600">Improve keyboard shortcuts and navigation</p>
                </div>
              </label>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-900">
                  Preferred Font Size
                </label>
                <Select
                  value={fontSize}
                  onChange={e => setFontSize(e.target.value as 'normal' | 'large' | 'extra-large')}
                >
                  <option value="normal">Normal</option>
                  <option value="large">Large</option>
                  <option value="extra-large">Extra Large</option>
                </Select>
              </div>
            </div>
          </div>

          {errors.submit && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600" role="alert">{errors.submit}</p>
            </div>
          )}

          <div className="flex flex-col gap-3">
            <Button type="submit" className="w-full">
              Create Account
            </Button>
            
            {onSwitchToLogin && (
              <div className="text-center">
                <p className="text-sm text-slate-600">
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={onSwitchToLogin}
                    className="text-blue-600 hover:text-blue-700 font-semibold underline focus:outline-none focus:ring-2 focus:ring-blue-500 rounded"
                  >
                    Sign in
                  </button>
                </p>
              </div>
            )}
          </div>
        </form>
      </Card>
    </div>
  );
};

