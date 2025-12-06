
import React, { useEffect, useState } from 'react';
import { MapPin, Calendar, ExternalLink, Users, Globe } from 'lucide-react';
import { Button, Card, Badge, Loader, Input } from '../components/UI';
import { MockBackend } from '../services/mockBackend';
import { LocalEvent } from '../types';

export const LocalEvents: React.FC = () => {
  const [events, setEvents] = useState<LocalEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchCity, setSearchCity] = useState('');

  useEffect(() => {
    const fetchEvents = async () => {
      setLoading(true);
      try {
        const data = await MockBackend.getLocalEvents();
        setEvents(data);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  // Simple filtering logic
  const filteredEvents = events.filter(e => 
    !searchCity || e.location.city.toLowerCase().includes(searchCity.toLowerCase()) || e.location.country.toLowerCase().includes(searchCity.toLowerCase())
  );

  return (
    <div className="grid lg:grid-cols-3 gap-8">
      {/* Main Content: Events & Map */}
      <div className="lg:col-span-2 space-y-8">
        <header>
            <h2 className="text-3xl font-bold text-slate-900">Local Repair Events</h2>
            <p className="text-slate-600 mt-2">Find makerspaces, repair cafés, and hackathons near you.</p>
        </header>

        {/* Mock Map Section */}
        <div className="bg-slate-200 rounded-2xl h-64 flex flex-col items-center justify-center relative overflow-hidden border border-slate-300">
            <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
            <MapPin size={48} className="text-slate-400 mb-2 relative z-10" />
            <p className="text-slate-500 font-bold relative z-10">Interactive Map Loading...</p>
            <p className="text-xs text-slate-400 relative z-10">(Geolocation mocked for demo)</p>
            
            {/* Search Overlay */}
            <div className="absolute bottom-4 left-4 right-4 max-w-md mx-auto bg-white p-2 rounded-lg shadow-lg flex gap-2">
                <Input 
                    placeholder="Search city or country..." 
                    className="border-none focus:ring-0 bg-transparent"
                    value={searchCity}
                    onChange={(e) => setSearchCity(e.target.value)}
                />
                <Button size="sm">Find</Button>
            </div>
        </div>

        {loading ? <Loader /> : (
            <div className="space-y-6">
                {filteredEvents.length === 0 ? (
                    <div className="text-center py-12 bg-white rounded-xl border border-slate-200 border-dashed text-slate-500">
                        No events found in this location.
                    </div>
                ) : (
                    filteredEvents.map(event => (
                        <Card key={event.id} className="flex flex-col sm:flex-row gap-6 hover:shadow-md transition-shadow">
                            {/* Date Badge */}
                            <div className="flex-shrink-0 flex flex-col items-center justify-center bg-blue-50 text-blue-600 rounded-xl w-20 h-20 border border-blue-100">
                                <span className="text-xs font-bold uppercase">{new Date(event.date).toLocaleString('default', { month: 'short' })}</span>
                                <span className="text-2xl font-bold">{new Date(event.date).getDate()}</span>
                            </div>

                            <div className="flex-1">
                                <div className="flex justify-between items-start mb-2">
                                    <h3 className="text-xl font-bold text-slate-900">{event.title}</h3>
                                    <Badge color={event.type === 'Hackathon' ? 'purple' : 'green'}>{event.type}</Badge>
                                </div>
                                
                                <p className="text-slate-600 text-sm mb-4">{event.description}</p>
                                
                                <div className="flex flex-wrap gap-4 text-sm text-slate-500">
                                    <div className="flex items-center gap-1">
                                        <MapPin size={14} /> {event.location.address}, {event.location.city}
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <Users size={14} /> {event.attendeesCount} Going
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-col justify-center min-w-[120px]">
                                <Button variant="outline" className="w-full">RSVP</Button>
                            </div>
                        </Card>
                    ))
                )}
            </div>
        )}
      </div>

      {/* Sidebar: Campaigns (Reused from Workshops for consistency) */}
      <div className="space-y-6">
        <div className="bg-slate-900 text-white rounded-2xl p-6">
            <h3 className="text-xl font-bold mb-2 flex items-center gap-2">
                <Globe className="text-green-400" /> Global Networks
            </h3>
            <p className="text-slate-300 text-sm mb-6">
                Connect with major repair movements.
            </p>

            <div className="space-y-4">
                <a href="https://repaircafe.org" target="_blank" rel="noreferrer" className="block bg-white/10 hover:bg-white/20 p-4 rounded-xl transition-colors group">
                    <div className="flex justify-between items-center mb-1">
                        <span className="font-bold">Repair Café Int.</span>
                        <ExternalLink size={16} className="opacity-50 group-hover:opacity-100" />
                    </div>
                    <p className="text-xs text-slate-400">Find one of 2,500+ local groups worldwide.</p>
                </a>

                <a href="https://www.makerspaces.com" target="_blank" rel="noreferrer" className="block bg-white/10 hover:bg-white/20 p-4 rounded-xl transition-colors group">
                    <div className="flex justify-between items-center mb-1">
                        <span className="font-bold">Makerspaces.com</span>
                        <ExternalLink size={16} className="opacity-50 group-hover:opacity-100" />
                    </div>
                    <p className="text-xs text-slate-400">Directory of open workshops and labs.</p>
                </a>
            </div>
        </div>

        <Card className="bg-blue-50 border-blue-100">
            <h4 className="font-bold text-slate-900 mb-2">Start a Local Chapter</h4>
            <p className="text-sm text-slate-600 mb-4">
                Want to organize a repair event in your city? We provide kits, insurance guides, and funding.
            </p>
            <Button className="w-full">Apply as Organizer</Button>
        </Card>
      </div>
    </div>
  );
};
