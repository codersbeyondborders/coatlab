
import React, { useEffect, useState } from 'react';
import { Search, Filter, MessagesSquare, BookText, Trophy, Wrench, Calendar, BarChart, ArrowRight, Users, TrendingUp, Activity } from 'lucide-react';
import { Button, Card, Badge, Loader, Input, Select } from '../components/UI';
import { MockBackend } from '../services/mockBackend';
import { User, Competition, CompetitionStatus, ForumPost, ToolkitComponent, Manual, RepairSession } from '../types';

interface DashboardProps {
  currentUser: User | null;
  onChangeView: (view: string) => void;
}

type CategoryFilter = 'all' | 'forums' | 'manuals' | 'competitions' | 'toolkit' | 'events' | 'data';

export const Dashboard: React.FC<DashboardProps> = ({ currentUser, onChangeView }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<string>('competitions');
  
  // Quick Stats
  const [stats, setStats] = useState({
    competitions: 0,
    posts: 0,
    toolkits: 0,
    manuals: 0,
    events: 0,
    repairData: 0
  });

  // All Items for Tab Content
  const [allCompetitions, setAllCompetitions] = useState<Competition[]>([]);
  const [allPosts, setAllPosts] = useState<ForumPost[]>([]);
  const [allToolkits, setAllToolkits] = useState<ToolkitComponent[]>([]);
  const [allManuals, setAllManuals] = useState<Manual[]>([]);
  const [allEvents, setAllEvents] = useState<any[]>([]);
  const [allRepairData, setAllRepairData] = useState<RepairSession[]>([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [competitions, posts, toolkits, manuals, events, repairData] = await Promise.all([
        MockBackend.getCompetitions(),
        MockBackend.getPosts(),
        MockBackend.getToolkit(),
        MockBackend.getManuals(),
        Promise.all([MockBackend.getWorkshops(), MockBackend.getLocalEvents()]).then(([w, e]) => [...w, ...e]),
        MockBackend.getRepairData()
      ]);

      setStats({
        competitions: competitions.length,
        posts: posts.length,
        toolkits: toolkits.length,
        manuals: manuals.length,
        events: events.length,
        repairData: repairData.length
      });

      // Store all items for tab content
      setAllCompetitions(competitions);
      setAllPosts(posts);
      setAllToolkits(toolkits);
      setAllManuals(manuals);
      setAllEvents(events);
      setAllRepairData(repairData);
    } finally {
      setLoading(false);
    }
  };

  const quickAccessItems = [
    {
      id: 'forum',
      title: 'Discussion Forums',
      description: 'Join conversations, ask questions, and share ideas with the community',
      icon: MessagesSquare,
      color: 'blue',
      view: 'forum'
    },
    {
      id: 'manuals',
      title: 'User Guides',
      description: 'Accessible guides and manuals for assistive technology maintenance',
      icon: BookText,
      color: 'green',
      view: 'manuals'
    },
    {
      id: 'competitions',
      title: 'Competitions',
      description: 'Participate in challenges and co-create innovative AT solutions',
      icon: Trophy,
      color: 'yellow',
      view: 'competitions'
    },
    {
      id: 'toolkit',
      title: 'Toolkit',
      description: 'Resources, templates, and tools for building accessible technology',
      icon: Wrench,
      color: 'purple',
      view: 'toolkit'
    },
    {
      id: 'events',
      title: 'Events',
      description: 'Online workshops and local repair events in your community',
      icon: Calendar,
      color: 'orange',
      view: 'events'
    },
    {
      id: 'data',
      title: 'Open Data',
      description: 'Community data sharing and citizen science research projects',
      icon: BarChart,
      color: 'red',
      view: 'data'
    }
  ];

  const filteredItems = categoryFilter === 'all' 
    ? quickAccessItems 
    : quickAccessItems.filter(item => item.id === categoryFilter);

  const getColorClasses = (color: string) => {
    const colors: { [key: string]: { bg: string; text: string; border: string; hover: string } } = {
      blue: { bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-200', hover: 'hover:bg-blue-100' },
      green: { bg: 'bg-green-50', text: 'text-green-600', border: 'border-green-200', hover: 'hover:bg-green-100' },
      yellow: { bg: 'bg-yellow-50', text: 'text-yellow-600', border: 'border-yellow-200', hover: 'hover:bg-yellow-100' },
      purple: { bg: 'bg-purple-50', text: 'text-purple-600', border: 'border-purple-200', hover: 'hover:bg-purple-100' },
      orange: { bg: 'bg-orange-50', text: 'text-orange-600', border: 'border-orange-200', hover: 'hover:bg-orange-100' },
      red: { bg: 'bg-red-50', text: 'text-red-600', border: 'border-red-200', hover: 'hover:bg-red-100' }
    };
    return colors[color] || colors.blue;
  };

  const tabs = [
    { id: 'competitions', label: 'Competitions', view: 'competitions', icon: Trophy, color: 'yellow' },
    { id: 'posts', label: 'Forum Posts', view: 'forum', icon: MessagesSquare, color: 'blue' },
    { id: 'toolkits', label: 'Toolkits', view: 'toolkit', icon: Wrench, color: 'purple' },
    { id: 'manuals', label: 'User Guides', view: 'manuals', icon: BookText, color: 'green' },
    { id: 'events', label: 'Events', view: 'events', icon: Calendar, color: 'orange' },
    { id: 'data', label: 'Data Records', view: 'data', icon: BarChart, color: 'red' }
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Dashboard</h1>
          <p className="text-slate-600">Quick access to all community resources and activities</p>
        </div>

        {/* Search and Filter */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 mb-8">
          <div className="grid md:grid-cols-3 gap-4">
            <div className="relative md:col-span-2">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
              <Input 
                placeholder="Search across all features (forums, manuals, competitions, toolkit, events, data)..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="pl-10"
                aria-label="Search dashboard"
              />
            </div>
            <Select 
              value={categoryFilter} 
              onChange={e => setCategoryFilter(e.target.value as CategoryFilter)}
              aria-label="Filter by category"
            >
              <option value="all">All Categories</option>
              <option value="forums">Discussion Forums</option>
              <option value="manuals">User Guides</option>
              <option value="competitions">Competitions</option>
              <option value="toolkit">Toolkit</option>
              <option value="events">Events</option>
              <option value="data">Open Data</option>
            </Select>
          </div>
        </div>

        {/* Stats Tabs */}
        {loading ? (
          <Loader />
        ) : (
          <>
            <div className="bg-white rounded-lg border border-slate-200 mb-8 overflow-hidden">
              <div className="flex flex-wrap border-b border-slate-200">
                {tabs.map(tab => {
                  const Icon = tab.icon;
                  const colorClasses = getColorClasses(tab.color);
                  const isActive = activeTab === tab.id;
                  
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex-1 min-w-[120px] px-4 py-4 text-center transition-all ${
                        isActive
                          ? `${colorClasses.bg} ${colorClasses.text} border-b-2 ${colorClasses.border} font-bold`
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                      aria-label={`View ${tab.label}`}
                      aria-selected={isActive}
                      role="tab"
                    >
                      <div className="flex flex-col items-center gap-2">
                        <Icon size={20} className={isActive ? colorClasses.text : 'text-slate-400'} />
                        <div className="text-sm font-semibold uppercase tracking-wide">{tab.label}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tab Content */}
            <div className="bg-white rounded-lg border border-slate-200 p-6 mb-8 min-h-[400px]">
              {activeTab === 'competitions' && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                      <Trophy size={24} className="text-yellow-600" /> Competitions
                    </h2>
                    <Button 
                      variant="ghost" 
                      onClick={() => onChangeView('competitions')}
                      className="text-sm"
                      aria-label="View all competitions"
                    >
                      View Full Page <ArrowRight size={14} className="ml-1" />
                    </Button>
                  </div>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {allCompetitions.map(comp => (
                      <Card 
                        key={comp.id}
                        onClick={() => onChangeView('competitions')}
                        className="cursor-pointer hover:shadow-lg transition-all border border-slate-200"
                      >
                        <div className="p-4">
                          <div className="flex items-center justify-between mb-2">
                            <h3 className="font-bold text-slate-900">{comp.title}</h3>
                            <Badge color={comp.status === CompetitionStatus.ACTIVE ? 'green' : comp.status === CompetitionStatus.UPCOMING ? 'blue' : 'gray'}>
                              {comp.status}
                            </Badge>
                          </div>
                          <p className="text-sm text-slate-600 line-clamp-2 mb-3">{comp.description}</p>
                          <div className="flex items-center gap-2 text-xs text-slate-500">
                            <Users size={14} /> {comp.participantsCount} participants
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'posts' && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                      <MessagesSquare size={24} className="text-blue-600" /> Forum Posts
                    </h2>
                    <Button 
                      variant="ghost" 
                      onClick={() => onChangeView('forum')}
                      className="text-sm"
                      aria-label="View all forum posts"
                    >
                      View Full Page <ArrowRight size={14} className="ml-1" />
                    </Button>
                  </div>
                  <div className="space-y-4">
                    {allPosts.map(post => (
                      <Card 
                        key={post.id}
                        onClick={() => onChangeView('forum')}
                        className="cursor-pointer hover:shadow-lg transition-all border border-slate-200"
                      >
                        <div className="p-4">
                          <div className="flex items-center justify-between mb-2">
                            <h3 className="font-bold text-slate-900">{post.title}</h3>
                            <Badge color="gray">{post.type}</Badge>
                          </div>
                          <p className="text-sm text-slate-600 line-clamp-2 mb-3">{post.content}</p>
                          <div className="flex items-center gap-4 text-xs text-slate-500">
                            <span className="flex items-center gap-1">
                              <Users size={14} /> {post.upvotes} upvotes
                            </span>
                            <span className="flex items-center gap-1">
                              <MessagesSquare size={14} /> {post.commentsCount} comments
                            </span>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'toolkits' && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                      <Wrench size={24} className="text-purple-600" /> Toolkits
                    </h2>
                    <Button 
                      variant="ghost" 
                      onClick={() => onChangeView('toolkit')}
                      className="text-sm"
                      aria-label="View all toolkits"
                    >
                      View Full Page <ArrowRight size={14} className="ml-1" />
                    </Button>
                  </div>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {allToolkits.map(toolkit => (
                      <Card 
                        key={toolkit.id}
                        onClick={() => onChangeView('toolkit')}
                        className="cursor-pointer hover:shadow-lg transition-all border border-slate-200"
                      >
                        <div className="p-4">
                          <h3 className="font-bold text-slate-900 mb-2">{toolkit.name}</h3>
                          <p className="text-sm text-slate-600 line-clamp-2 mb-3">{toolkit.description}</p>
                          <div className="flex items-center gap-2">
                            <Badge color="blue" className="text-xs">{toolkit.accessibilityStandard}</Badge>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'manuals' && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                      <BookText size={24} className="text-green-600" /> User Guides
                    </h2>
                    <Button 
                      variant="ghost" 
                      onClick={() => onChangeView('manuals')}
                      className="text-sm"
                      aria-label="View all user manuals"
                    >
                      View Full Page <ArrowRight size={14} className="ml-1" />
                    </Button>
                  </div>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {allManuals.map(manual => (
                      <Card 
                        key={manual.id}
                        onClick={() => onChangeView('manuals')}
                        className="cursor-pointer hover:shadow-lg transition-all border border-slate-200"
                      >
                        <div className="p-4">
                          <h3 className="font-bold text-slate-900 mb-2">{manual.title}</h3>
                          <p className="text-sm text-slate-600 line-clamp-2 mb-3">{manual.summary}</p>
                          <div className="flex items-center gap-2">
                            <Badge color="gray" className="text-xs">{manual.deviceCategory}</Badge>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'events' && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                      <Calendar size={24} className="text-orange-600" /> Events
                    </h2>
                    <Button 
                      variant="ghost" 
                      onClick={() => onChangeView('events')}
                      className="text-sm"
                      aria-label="View all events"
                    >
                      View Full Page <ArrowRight size={14} className="ml-1" />
                    </Button>
                  </div>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {allEvents.map((event, idx) => (
                      <Card 
                        key={idx}
                        onClick={() => onChangeView('events')}
                        className="cursor-pointer hover:shadow-lg transition-all border border-slate-200"
                      >
                        <div className="p-4">
                          <h3 className="font-bold text-slate-900 mb-2">{event.title || event.name}</h3>
                          <p className="text-sm text-slate-600 line-clamp-2 mb-3">{event.description}</p>
                          {event.date && (
                            <div className="text-xs text-slate-500 flex items-center gap-1">
                              <Calendar size={14} /> {new Date(event.date).toLocaleDateString()}
                            </div>
                          )}
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'data' && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                      <BarChart size={24} className="text-red-600" /> Data Records
                    </h2>
                    <Button 
                      variant="ghost" 
                      onClick={() => onChangeView('data')}
                      className="text-sm"
                      aria-label="View all data records"
                    >
                      View Full Page <ArrowRight size={14} className="ml-1" />
                    </Button>
                  </div>
                  <div className="space-y-4">
                    {allRepairData.map(session => (
                      <Card 
                        key={session.id}
                        onClick={() => onChangeView('data')}
                        className="cursor-pointer hover:shadow-lg transition-all border border-slate-200"
                      >
                        <div className="p-4">
                          <div className="flex items-center justify-between mb-2">
                            <h3 className="font-bold text-slate-900">{session.deviceName}</h3>
                            <Badge color={session.status === 'completed' ? 'green' : 'gray'}>
                              {session.status}
                            </Badge>
                          </div>
                          <p className="text-sm text-slate-600 mb-2">{session.issueDescription}</p>
                          <div className="text-xs text-slate-500">
                            {new Date(session.date).toLocaleDateString()}
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Quick Access Grid */}
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                <Activity size={24} className="text-blue-600" /> Quick Access
              </h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredItems.map(item => {
                  const Icon = item.icon;
                  const colorClasses = getColorClasses(item.color);
                  
                  return (
                    <Card
                      key={item.id}
                      onClick={() => onChangeView(item.view)}
                      className={`${colorClasses.bg} border-2 ${colorClasses.border} ${colorClasses.hover} cursor-pointer transition-all hover:scale-[1.02] hover:shadow-lg group`}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onChangeView(item.view);
                        }
                      }}
                      aria-label={`Go to ${item.title}`}
                    >
                      <div className="flex items-start gap-4">
                        <div className={`p-3 rounded-lg ${colorClasses.bg} ${colorClasses.text} group-hover:scale-110 transition-transform`}>
                          <Icon size={32} />
                        </div>
                        <div className="flex-1">
                          <h3 className="text-xl font-bold text-slate-900 mb-2">{item.title}</h3>
                          <p className="text-sm text-slate-600 mb-4 leading-relaxed">{item.description}</p>
                          <div className="flex items-center gap-2 text-sm font-bold text-slate-700 group-hover:text-slate-900 transition-colors">
                            <span>Explore</span>
                            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                          </div>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>

            {/* Recent Activity */}
            <div className="grid lg:grid-cols-2 gap-8">
              {/* Recent Competitions */}
              {allCompetitions.filter(c => c.status === CompetitionStatus.ACTIVE || c.status === CompetitionStatus.UPCOMING).slice(0, 3).length > 0 && (
                <Card>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                      <Trophy size={20} className="text-yellow-600" /> Recent Competitions
                    </h3>
                    <Button 
                      variant="ghost" 
                      onClick={() => onChangeView('competitions')}
                      className="text-sm"
                      aria-label="View all competitions"
                    >
                      View All <ArrowRight size={14} className="ml-1" />
                    </Button>
                  </div>
                  <div className="space-y-3">
                    {allCompetitions.filter(c => c.status === CompetitionStatus.ACTIVE || c.status === CompetitionStatus.UPCOMING).slice(0, 3).map(comp => (
                      <div 
                        key={comp.id}
                        onClick={() => onChangeView('competitions')}
                        className="p-3 bg-slate-50 rounded-lg hover:bg-slate-100 cursor-pointer transition-colors"
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onChangeView('competitions');
                          }
                        }}
                        aria-label={`View competition: ${comp.title}`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="font-bold text-slate-900 text-sm">{comp.title}</h4>
                          <Badge color={comp.status === CompetitionStatus.ACTIVE ? 'green' : 'blue'}>
                            {comp.status}
                          </Badge>
                        </div>
                        <p className="text-xs text-slate-600 line-clamp-2">{comp.description}</p>
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              {/* Recent Forum Posts */}
              {allPosts.slice(0, 3).length > 0 && (
                <Card>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                      <MessagesSquare size={20} className="text-blue-600" /> Recent Forum Posts
                    </h3>
                    <Button 
                      variant="ghost" 
                      onClick={() => onChangeView('forum')}
                      className="text-sm"
                      aria-label="View all forum posts"
                    >
                      View All <ArrowRight size={14} className="ml-1" />
                    </Button>
                  </div>
                  <div className="space-y-3">
                    {allPosts.slice(0, 3).map(post => (
                      <div 
                        key={post.id}
                        onClick={() => onChangeView('forum')}
                        className="p-3 bg-slate-50 rounded-lg hover:bg-slate-100 cursor-pointer transition-colors"
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onChangeView('forum');
                          }
                        }}
                        aria-label={`View forum post: ${post.title}`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="font-bold text-slate-900 text-sm">{post.title}</h4>
                          <Badge color="gray">{post.type}</Badge>
                        </div>
                        <p className="text-xs text-slate-600 line-clamp-2">{post.content}</p>
                        <div className="flex items-center gap-2 mt-2 text-xs text-slate-500">
                          <Users size={12} /> {post.upvotes} upvotes
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </div>

            {/* Additional Resources */}
            <div className="grid lg:grid-cols-2 gap-8 mt-8">
              {/* Recent Toolkits */}
              {allToolkits.slice(0, 3).length > 0 && (
                <Card>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                      <Wrench size={20} className="text-purple-600" /> Featured Toolkits
                    </h3>
                    <Button 
                      variant="ghost" 
                      onClick={() => onChangeView('toolkit')}
                      className="text-sm"
                      aria-label="View all toolkits"
                    >
                      View All <ArrowRight size={14} className="ml-1" />
                    </Button>
                  </div>
                  <div className="space-y-3">
                    {allToolkits.slice(0, 3).map(toolkit => (
                      <div 
                        key={toolkit.id}
                        onClick={() => onChangeView('toolkit')}
                        className="p-3 bg-slate-50 rounded-lg hover:bg-slate-100 cursor-pointer transition-colors"
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onChangeView('toolkit');
                          }
                        }}
                        aria-label={`View toolkit: ${toolkit.name}`}
                      >
                        <h4 className="font-bold text-slate-900 text-sm mb-1">{toolkit.name}</h4>
                        <p className="text-xs text-slate-600 line-clamp-2">{toolkit.description}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <Badge color="blue" className="text-xs">{toolkit.accessibilityStandard}</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              {/* Recent User Manuals */}
              {allManuals.slice(0, 3).length > 0 && (
                <Card>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                      <BookText size={20} className="text-green-600" /> Featured User Guides
                    </h3>
                    <Button 
                      variant="ghost" 
                      onClick={() => onChangeView('manuals')}
                      className="text-sm"
                      aria-label="View all user manuals"
                    >
                      View All <ArrowRight size={14} className="ml-1" />
                    </Button>
                  </div>
                  <div className="space-y-3">
                    {allManuals.slice(0, 3).map(manual => (
                      <div 
                        key={manual.id}
                        onClick={() => onChangeView('manuals')}
                        className="p-3 bg-slate-50 rounded-lg hover:bg-slate-100 cursor-pointer transition-colors"
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onChangeView('manuals');
                          }
                        }}
                        aria-label={`View user manual: ${manual.title}`}
                      >
                        <h4 className="font-bold text-slate-900 text-sm mb-1">{manual.title}</h4>
                        <p className="text-xs text-slate-600 line-clamp-2">{manual.summary}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <Badge color="gray" className="text-xs">{manual.deviceCategory}</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

