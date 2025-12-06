
import React, { useEffect, useState } from 'react';
import { Video, Calendar, Users, ExternalLink, Clock, CheckCircle, Globe } from 'lucide-react';
import { Button, Card, Badge, Loader } from '../components/UI';
import { MockBackend } from '../services/mockBackend';
import { Workshop, User } from '../types';

interface WorkshopsProps {
  currentUser: User | null;
}

export const Workshops: React.FC<WorkshopsProps> = ({ currentUser }) => {
  const [workshops, setWorkshops] = useState<Workshop[]>([]);
  const [loading, setLoading] = useState(true);
  const [registeringId, setRegisteringId] = useState<string | null>(null);

  useEffect(() => {
    const fetchWorkshops = async () => {
      setLoading(true);
      try {
        const data = await MockBackend.getWorkshops();
        setWorkshops(data);
      } finally {
        setLoading(false);
      }
    };
    fetchWorkshops();
  }, []);

  const handleRegister = async (workshop: Workshop) => {
    if (!currentUser) return;
    setRegisteringId(workshop.id);
    try {
        const updated = await MockBackend.registerForWorkshop(workshop.id, currentUser.id);
        setWorkshops(prev => prev.map(w => w.id === updated.id ? updated : w));
    } catch (error) {
        console.error("Registration failed", error);
    } finally {
        setRegisteringId(null);
    }
  };

  const getStatusBadge = (status: Workshop['status']) => {
    switch(status) {
        case 'live': return <Badge color="red" className="animate-pulse">LIVE NOW</Badge>;
        case 'upcoming': return <Badge color="green">Upcoming</Badge>;
        case 'completed': return <Badge color="gray">Completed</Badge>;
    }
  };

  return (
    <div className="grid lg:grid-cols-3 gap-8">
      {/* Main Content: Workshop List */}
      <div className="lg:col-span-2 space-y-8">
        <header>
            <h2 className="text-3xl font-bold text-slate-900">Online Workshops</h2>
            <p className="text-slate-600 mt-2">Skill-sharing sessions, webinars, and live repair demos.</p>
        </header>

        {loading ? <Loader /> : (
            <div className="space-y-6">
                {workshops.map(workshop => {
                    const isRegistered = currentUser && workshop.registeredUserIds.includes(currentUser.id);
                    const isFull = workshop.registeredUserIds.length >= workshop.maxParticipants;

                    return (
                        <Card key={workshop.id} className={`border-l-4 ${workshop.status === 'live' ? 'border-l-red-500' : 'border-l-blue-500'} hover:shadow-md transition-shadow`}>
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center gap-3">
                                    {getStatusBadge(workshop.status)}
                                    <span className="text-sm text-slate-500 font-medium bg-slate-100 px-2 py-1 rounded">
                                        {workshop.category}
                                    </span>
                                </div>
                                {isRegistered && (
                                    <div className="flex items-center gap-1 text-green-600 text-sm font-bold">
                                        <CheckCircle size={16} /> Registered
                                    </div>
                                )}
                            </div>

                            <h3 className="text-xl font-bold text-slate-900 mb-2">{workshop.title}</h3>
                            <p className="text-slate-600 mb-6 leading-relaxed">{workshop.description}</p>

                            <div className="grid sm:grid-cols-2 gap-4 mb-6 text-sm text-slate-700">
                                <div className="flex items-center gap-2">
                                    <Calendar size={16} className="text-slate-400" />
                                    {new Date(workshop.date).toLocaleString()}
                                </div>
                                <div className="flex items-center gap-2">
                                    <Clock size={16} className="text-slate-400" />
                                    {workshop.duration}
                                </div>
                                <div className="flex items-center gap-2">
                                    <Video size={16} className="text-slate-400" />
                                    {workshop.platform}
                                </div>
                                <div className="flex items-center gap-2">
                                    <Users size={16} className="text-slate-400" />
                                    {workshop.instructor}
                                </div>
                            </div>

                            <div className="flex justify-between items-center pt-4 border-t border-slate-100">
                                <div className="text-sm text-slate-500">
                                    {workshop.registeredUserIds.length} / {workshop.maxParticipants} seats filled
                                </div>
                                
                                {workshop.status === 'live' ? (
                                    <Button onClick={() => window.open(workshop.meetingLink || '#', '_blank')} className="bg-red-600 hover:bg-red-700 text-white">
                                        Join Stream
                                    </Button>
                                ) : workshop.status === 'upcoming' ? (
                                    currentUser ? (
                                        <Button 
                                            onClick={() => handleRegister(workshop)} 
                                            disabled={isRegistered || isFull || registeringId === workshop.id}
                                            variant={isRegistered ? 'outline' : 'primary'}
                                        >
                                            {registeringId === workshop.id ? 'Processing...' : 
                                             isRegistered ? 'Unregister' : isFull ? 'Full' : 'Register Now'}
                                        </Button>
                                    ) : (
                                        <Button variant="outline" disabled>Login to Register</Button>
                                    )
                                ) : (
                                    <Button variant="ghost" disabled>View Recording (Soon)</Button>
                                )}
                            </div>
                        </Card>
                    );
                })}
            </div>
        )}
      </div>

      {/* Sidebar: External Campaigns */}
      <div className="space-y-6">
        <div className="bg-slate-900 text-white rounded-2xl p-6">
            <h3 className="text-xl font-bold mb-2 flex items-center gap-2">
                <Globe className="text-blue-400" /> Global Alliances
            </h3>
            <p className="text-slate-300 text-sm mb-6">
                We stand with the global right-to-repair movement. Connect with these major campaigns.
            </p>

            <div className="space-y-4">
                <a href="https://fixfest.org" target="_blank" rel="noreferrer" className="block bg-white/10 hover:bg-white/20 p-4 rounded-xl transition-colors group">
                    <div className="flex justify-between items-center mb-1">
                        <span className="font-bold">Fixfest</span>
                        <ExternalLink size={16} className="opacity-50 group-hover:opacity-100" />
                    </div>
                    <p className="text-xs text-slate-400">Global gathering of fixers and repair policy activists.</p>
                </a>

                <a href="https://therestartproject.org" target="_blank" rel="noreferrer" className="block bg-white/10 hover:bg-white/20 p-4 rounded-xl transition-colors group">
                    <div className="flex justify-between items-center mb-1">
                        <span className="font-bold">The Restart Project</span>
                        <ExternalLink size={16} className="opacity-50 group-hover:opacity-100" />
                    </div>
                    <p className="text-xs text-slate-400">People-powered electronics repair and waste reduction.</p>
                </a>

                <a href="https://openrepair.org" target="_blank" rel="noreferrer" className="block bg-white/10 hover:bg-white/20 p-4 rounded-xl transition-colors group">
                    <div className="flex justify-between items-center mb-1">
                        <span className="font-bold">Open Repair Alliance</span>
                        <ExternalLink size={16} className="opacity-50 group-hover:opacity-100" />
                    </div>
                    <p className="text-xs text-slate-400">Standardizing repair data to influence policy design.</p>
                </a>
            </div>
        </div>
      </div>
    </div>
  );
};
