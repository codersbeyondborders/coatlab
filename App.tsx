
import React, { useState, useEffect } from 'react';
import { Menu, X, Hammer, User as UserIcon, Search, Accessibility, Bot } from 'lucide-react';
import { Home } from './pages/Home';
import { Forum } from './pages/Forum';
import { Competitions } from './pages/Competitions';
import { AIAssistant } from './pages/AIAssistant';
import { UserManuals } from './pages/UserManuals';
import { Toolkit } from './pages/Toolkit';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { Profile } from './pages/Profile';
import { Members } from './pages/Members';
import { DataStory } from './pages/DataStory';
import { Events } from './pages/Events';
import { Dashboard } from './pages/Dashboard';
import { User } from './types';
import { Input } from './components/UI';
import { A11yMenu, A11ySettings } from './components/A11yMenu';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // Accessibility State
  const [a11ySettings, setA11ySettings] = useState<A11ySettings>({
    fontSize: 0,
    lineHeight: 0,
    grayscale: false,
    highContrast: false
  });
  const [showA11yMenu, setShowA11yMenu] = useState(false);

  // Apply Font Size to Root
  useEffect(() => {
    const percentage = 100 + (a11ySettings.fontSize * 10);
    document.documentElement.style.fontSize = `${percentage}%`;
  }, [a11ySettings.fontSize]);

  const getA11yClasses = () => {
    const classes = [];
    if (a11ySettings.lineHeight === 1) classes.push('leading-relaxed');
    if (a11ySettings.lineHeight === 2) classes.push('leading-loose');
    if (a11ySettings.grayscale) classes.push('grayscale');
    if (a11ySettings.highContrast) classes.push('contrast-[1.25] brightness-105 saturate-[1.2]');
    return classes.join(' ');
  };

  // Simplified Nav for Header
  const headerNav = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'manuals', label: 'Manuals' },
    { id: 'competitions', label: 'Competitions' },
    { id: 'toolkit', label: 'Toolkit' },
    { id: 'forum', label: 'Forum' },
    { id: 'forum', label: 'Events' },
    { id: 'data', label: 'Data' },
  ];

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    setCurrentView('profile');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentView('home');
  };

  const renderView = () => {
    switch (currentView) {
      case 'home': return <Home onChangeView={setCurrentView} />;
      case 'dashboard': return <Dashboard currentUser={currentUser} onChangeView={setCurrentView} />;
      case 'forum': return <Forum currentUser={currentUser} />;
      case 'competitions': return <Competitions currentUser={currentUser} onUpdateUser={setCurrentUser} />;
      case 'workshops': return <Events currentUser={currentUser} />;
      case 'events': return <Events currentUser={currentUser} />;
      case 'ai-assistant': return <AIAssistant currentUser={currentUser} />;
      case 'manuals': return <UserManuals currentUser={currentUser} />;
      case 'toolkit': return <Toolkit currentUser={currentUser} />;
      case 'data': return <DataStory currentUser={currentUser} />;
      case 'members': return <Members />;
      case 'login': return <Login onLogin={handleLogin} onSwitchToSignup={() => setCurrentView('signup')} />;
      case 'signup': return <Signup onSignup={handleLogin} onSwitchToLogin={() => setCurrentView('login')} />;
      case 'profile': return <Profile user={currentUser} onUpdateUser={setCurrentUser} />;
      default: return <Home onChangeView={setCurrentView} />;
    }
  };

  return (
    <div className={`min-h-screen bg-white font-sans flex flex-col transition-all duration-300 ${getA11yClasses()}`}>
      {/* Navigation Bar */}
      <nav className="bg-slate-900 sticky top-0 z-40 shadow-lg border-b border-slate-800" role="navigation" aria-label="Main navigation">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Logo */}
            <div className="flex items-center gap-6 lg:gap-8">
              <button
                onClick={() => setCurrentView('home')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setCurrentView('home');
                  }
                }}
                className="flex-shrink-0 flex items-center group focus:outline-none focus:ring-2 focus:ring-yellow-200 focus:ring-offset-2 focus:ring-offset-slate-900 rounded-lg px-2 py-1"
                aria-label="Go to home page"
              >
                <span className="text-2xl font-black text-yellow-200 tracking-tight group-hover:text-yellow-100 transition-colors">
                  CoAT Lab
                </span>
              </button>
              
              {/* Search Bar (Desktop) */}
              <div className="hidden md:block relative w-56 lg:w-64">
                <label htmlFor="header-search" className="sr-only">Search</label>
                <input 
                  id="header-search"
                  type="search" 
                  placeholder="Search..." 
                  className="w-full bg-white border-0 rounded-full py-1.5 pl-3 pr-9 text-sm text-slate-900 placeholder-slate-500 focus:ring-2 focus:ring-yellow-200 focus:outline-none transition-all"
                  aria-label="Search"
                />
                <button 
                  type="submit"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-yellow-200 rounded-full p-1"
                  aria-label="Submit search"
                >
                  <Search size={16} aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Desktop Menu */}
            <div className="hidden xl:flex items-center gap-1">
              <div className="flex items-center gap-1">
                {headerNav.map(item => (
                  <button
                    key={item.id}
                    onClick={() => setCurrentView(item.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setCurrentView(item.id);
                      }
                    }}
                    className={`px-4 py-2 rounded-lg font-semibold text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-yellow-200 focus:ring-offset-2 focus:ring-offset-slate-900 ${
                      currentView === item.id 
                        ? 'text-yellow-200 bg-slate-800' 
                        : 'text-slate-300 hover:text-yellow-200 hover:bg-slate-800/50'
                    }`}
                    aria-current={currentView === item.id ? 'page' : undefined}
                    aria-label={`Navigate to ${item.label}`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              
              {/* My Profile Toggle */}
              <button 
                onClick={() => currentUser ? setCurrentView('profile') : setCurrentView('login')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    currentUser ? setCurrentView('profile') : setCurrentView('login');
                  }
                }}
                className="flex items-center gap-1.5 bg-white px-2.5 py-1.5 rounded-full shadow-md hover:shadow-lg transition-all focus:outline-none focus:ring-2 focus:ring-yellow-200 focus:ring-offset-2 focus:ring-offset-slate-900"
                aria-label={currentUser ? 'Go to my profile' : 'Login or sign up'}
              >
                <div className="w-7 h-7 rounded-full bg-slate-200 flex items-center justify-center overflow-hidden ring-1 ring-slate-300">
                   {currentUser ? (
                     <span className="text-xs font-bold text-slate-700 uppercase">{currentUser.name.charAt(0)}</span>
                   ) : (
                     <UserIcon size={16} className="text-slate-600" aria-hidden="true" />
                   )}
                </div>
                <span className="font-semibold text-xs text-slate-700 hidden xl:inline">
                  {currentUser ? currentUser.name.split(' ')[0] : 'My Account'}
                </span>
              </button>
            </div>

            {/* Mobile Menu Button */}
            <div className="flex items-center xl:hidden">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setMobileMenuOpen(!mobileMenuOpen);
                  }
                }}
                className="p-2 rounded-lg text-yellow-200 hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-yellow-200 focus:ring-offset-2 focus:ring-offset-slate-900"
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-menu"
                aria-label="Toggle mobile menu"
              >
                <span className="sr-only">{mobileMenuOpen ? 'Close menu' : 'Open menu'}</span>
                {mobileMenuOpen ? <X className="block h-6 w-6" aria-hidden="true" /> : <Menu className="block h-6 w-6" aria-hidden="true" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu Panel */}
        {mobileMenuOpen && (
          <div 
            id="mobile-menu"
            className="xl:hidden bg-white border-t border-slate-200 shadow-xl absolute w-full z-50"
            role="menu"
            aria-label="Mobile navigation menu"
          >
            <div className="px-4 py-6 space-y-2">
              <div className="relative mb-6">
                <label htmlFor="mobile-search" className="sr-only">Search</label>
                <Input 
                  id="mobile-search"
                  placeholder="Search..." 
                  className="w-full pr-10"
                  aria-label="Search"
                />
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} aria-hidden="true" />
              </div>

              <nav aria-label="Mobile navigation">
                {headerNav.map(item => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setCurrentView(item.id);
                      setMobileMenuOpen(false);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setCurrentView(item.id);
                        setMobileMenuOpen(false);
                      }
                    }}
                    className={`block w-full text-left px-4 py-3 rounded-lg text-base font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                      currentView === item.id
                        ? 'text-blue-600 bg-blue-50'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                    role="menuitem"
                    aria-current={currentView === item.id ? 'page' : undefined}
                  >
                    {item.label}
                  </button>
                ))}
              </nav>
              
              <div className="border-t border-slate-200 my-4 pt-4">
                {currentUser ? (
                  <>
                    <button
                      onClick={() => {
                        setCurrentView('profile');
                        setMobileMenuOpen(false);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setCurrentView('profile');
                          setMobileMenuOpen(false);
                        }
                      }}
                      className="flex items-center gap-3 w-full text-left px-4 py-3 rounded-lg text-base font-semibold text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                      role="menuitem"
                    >
                      <UserIcon size={20} aria-hidden="true" />
                      My Profile
                    </button>
                    <button
                      onClick={() => {
                        handleLogout();
                        setMobileMenuOpen(false);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleLogout();
                          setMobileMenuOpen(false);
                        }
                      }}
                      className="flex items-center gap-3 w-full text-left px-4 py-3 rounded-lg text-base font-semibold text-red-600 hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                      role="menuitem"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => {
                      setCurrentView('login');
                      setMobileMenuOpen(false);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setCurrentView('login');
                        setMobileMenuOpen(false);
                      }
                    }}
                    className="w-full px-4 py-3 rounded-lg text-base font-semibold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
                    role="menuitem"
                  >
                    Login / Signup
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main className="flex-1 w-full relative">
        {renderView()}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 pt-16 pb-8 border-t border-slate-800" role="contentinfo">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
            
            {/* Logo & Description */}
            <div className="lg:col-span-1 space-y-6">
              <div>
                <h2 className="text-3xl font-black text-yellow-200 tracking-tight mb-2">CoAT Lab</h2>
                <p className="text-sm text-slate-300 leading-relaxed">Co-creating and Co-Repairing Assistive Technology</p>
              </div>
              <div className="space-y-3">
                <h3 className="font-semibold text-sm text-white">Subscribe to our Newsletter</h3>
                <form 
                  className="flex flex-col gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    // Handle newsletter subscription
                  }}
                  aria-label="Newsletter subscription"
                >
                  <label htmlFor="newsletter-email" className="sr-only">Email address</label>
                  <input
                    id="newsletter-email"
                    type="email"
                    placeholder="your.email@example.com"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2.5 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-yellow-200 focus:border-transparent transition-all"
                    required
                    aria-label="Email address for newsletter"
                  />
                  <button
                    type="submit"
                    className="w-full bg-yellow-200 text-slate-900 px-6 py-2.5 rounded-lg font-semibold hover:bg-yellow-100 focus:outline-none focus:ring-2 focus:ring-yellow-200 focus:ring-offset-2 focus:ring-offset-slate-900 transition-colors"
                    aria-label="Subscribe to newsletter"
                  >
                    Subscribe
                  </button>
                </form>
              </div>
            </div>

            {/* About Links */}
            <div>
              <h3 className="text-base font-bold text-white mb-4">About</h3>
              <ul className="space-y-3" role="list">
                <li>
                  <button
                    onClick={() => setCurrentView('home')}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setCurrentView('home');
                      }
                    }}
                    className="text-sm text-slate-300 hover:text-yellow-200 focus:outline-none focus:ring-2 focus:ring-yellow-200 focus:ring-offset-2 focus:ring-offset-slate-900 rounded px-1 transition-colors"
                  >
                    About Us
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setCurrentView('home')}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setCurrentView('home');
                      }
                    }}
                    className="text-sm text-slate-300 hover:text-yellow-200 focus:outline-none focus:ring-2 focus:ring-yellow-200 focus:ring-offset-2 focus:ring-offset-slate-900 rounded px-1 transition-colors"
                  >
                    Our Mission
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setCurrentView('members')}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setCurrentView('members');
                      }
                    }}
                    className="text-sm text-slate-300 hover:text-yellow-200 focus:outline-none focus:ring-2 focus:ring-yellow-200 focus:ring-offset-2 focus:ring-offset-slate-900 rounded px-1 transition-colors"
                  >
                    Team
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setCurrentView('data')}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setCurrentView('data');
                      }
                    }}
                    className="text-sm text-slate-300 hover:text-yellow-200 focus:outline-none focus:ring-2 focus:ring-yellow-200 focus:ring-offset-2 focus:ring-offset-slate-900 rounded px-1 transition-colors"
                  >
                    Project Info
                  </button>
                </li>
              </ul>
            </div>

            {/* Resources Links */}
            <div>
              <h3 className="text-base font-bold text-white mb-4">Resources</h3>
              <ul className="space-y-3" role="list">
                <li>
                  <button
                    onClick={() => setCurrentView('manuals')}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setCurrentView('manuals');
                      }
                    }}
                    className="text-sm text-slate-300 hover:text-yellow-200 focus:outline-none focus:ring-2 focus:ring-yellow-200 focus:ring-offset-2 focus:ring-offset-slate-900 rounded px-1 transition-colors"
                  >
                    User Manuals
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setCurrentView('ai-assistant')}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setCurrentView('ai-assistant');
                      }
                    }}
                    className="text-sm text-slate-300 hover:text-yellow-200 focus:outline-none focus:ring-2 focus:ring-yellow-200 focus:ring-offset-2 focus:ring-offset-slate-900 rounded px-1 transition-colors"
                  >
                    AI Assistant
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setCurrentView('competitions')}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setCurrentView('competitions');
                      }
                    }}
                    className="text-sm text-slate-300 hover:text-yellow-200 focus:outline-none focus:ring-2 focus:ring-yellow-200 focus:ring-offset-2 focus:ring-offset-slate-900 rounded px-1 transition-colors"
                  >
                    Competitions
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setCurrentView('forum')}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setCurrentView('forum');
                      }
                    }}
                    className="text-sm text-slate-300 hover:text-yellow-200 focus:outline-none focus:ring-2 focus:ring-yellow-200 focus:ring-offset-2 focus:ring-offset-slate-900 rounded px-1 transition-colors"
                  >
                    Community
                  </button>
                </li>
              </ul>
            </div>

            {/* Contact/Additional Info */}
            <div>
              <h3 className="text-base font-bold text-white mb-4">Connect</h3>
              <ul className="space-y-3" role="list">
                <li>
                  <a
                    href="#"
                    className="text-sm text-slate-300 hover:text-yellow-200 focus:outline-none focus:ring-2 focus:ring-yellow-200 focus:ring-offset-2 focus:ring-offset-slate-900 rounded px-1 transition-colors"
                    aria-label="Contact us"
                  >
                    Contact Us
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-sm text-slate-300 hover:text-yellow-200 focus:outline-none focus:ring-2 focus:ring-yellow-200 focus:ring-offset-2 focus:ring-offset-slate-900 rounded px-1 transition-colors"
                    aria-label="Privacy policy"
                  >
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-sm text-slate-300 hover:text-yellow-200 focus:outline-none focus:ring-2 focus:ring-yellow-200 focus:ring-offset-2 focus:ring-offset-slate-900 rounded px-1 transition-colors"
                    aria-label="Terms of service"
                  >
                    Terms of Service
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-sm text-slate-300 hover:text-yellow-200 focus:outline-none focus:ring-2 focus:ring-yellow-200 focus:ring-offset-2 focus:ring-offset-slate-900 rounded px-1 transition-colors"
                    aria-label="Accessibility statement"
                  >
                    Accessibility
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Copyright */}
          <div className="pt-8 border-t border-slate-800">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <p className="text-sm text-slate-400 text-center md:text-left">
                © {new Date().getFullYear()} Inclusive Make & Repair Community. All rights reserved.
                <br className="hidden md:inline" />
                <span className="md:ml-2">Designed for an inclusive global-local collaboration environment.</span>
              </p>
            </div>
          </div>
        </div>
      </footer>

      {/* Accessibility & AI Assistant Floating Buttons */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-4">
        {showA11yMenu && (
          <A11yMenu 
            settings={a11ySettings} 
            onUpdate={setA11ySettings} 
            onClose={() => setShowA11yMenu(false)} 
          />
        )}
        <div className="flex flex-col gap-3">
          {/* AI Assistant Button */}
          <button 
            onClick={() => setCurrentView('ai-assistant')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setCurrentView('ai-assistant');
              }
            }}
            className="p-3 rounded-full shadow-lg transition-all hover:scale-110 focus:ring-4 focus:ring-offset-2 focus:ring-purple-500 outline-none bg-purple-600 text-white hover:bg-purple-700"
            aria-label="Open AI Assistant"
          >
            <Bot size={28} aria-hidden="true" />
          </button>
          
          {/* Accessibility Button */}
          <button 
            onClick={() => setShowA11yMenu(!showA11yMenu)}
            className={`p-3 rounded-full shadow-lg transition-all hover:scale-110 focus:ring-4 focus:ring-offset-2 focus:ring-blue-500 outline-none ${showA11yMenu ? 'bg-slate-900 text-white rotate-12' : 'bg-blue-600 text-white'}`}
            aria-label="Open Accessibility Tools"
          >
           {showA11yMenu ? <X size={28} /> : <Accessibility size={28} />}
          </button>
        </div>
      </div>

    </div>
  );
};

export default App;
