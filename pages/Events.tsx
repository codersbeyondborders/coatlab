
import React, { useEffect, useState } from 'react';
import { Video, Calendar, Users, ExternalLink, Clock, CheckCircle, Globe, MapPin, Search, Plus, X, Trash2, Edit2, Filter } from 'lucide-react';
import { Button, Card, Badge, Loader, Input, Select, TextArea } from '../components/UI';
import { MockBackend } from '../services/mockBackend';
import { Workshop, LocalEvent, User, UserRole } from '../types';

interface EventsProps {
  currentUser: User | null;
}

type EventType = 'workshops' | 'local';

export const Events: React.FC<EventsProps> = ({ currentUser }) => {
  const [activeTab, setActiveTab] = useState<EventType>('workshops');
  const [workshops, setWorkshops] = useState<Workshop[]>([]);
  const [localEvents, setLocalEvents] = useState<LocalEvent[]>([]);
  const [allWorkshops, setAllWorkshops] = useState<Workshop[]>([]);
  const [allLocalEvents, setAllLocalEvents] = useState<LocalEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [registeringId, setRegisteringId] = useState<string | null>(null);
  
  // Search and Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'live' | 'upcoming' | 'completed'>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterEventType, setFilterEventType] = useState<'all' | 'Repair Cafe' | 'Hackathon' | 'Meetup' | 'Exhibition'>('all');
  const [filterLocation, setFilterLocation] = useState<string>('all');
  
  // Create/Edit State
  const [isCreating, setIsCreating] = useState(false);
  const [editingWorkshop, setEditingWorkshop] = useState<Workshop | null>(null);
  const [editingEvent, setEditingEvent] = useState<LocalEvent | null>(null);
  
  // Workshop Form Fields
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newDate, setNewDate] = useState('');
  const [newDuration, setNewDuration] = useState('');
  const [newPlatform, setNewPlatform] = useState('');
  const [newInstructor, setNewInstructor] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [newMaxParticipants, setNewMaxParticipants] = useState(30);
  const [newStatus, setNewStatus] = useState<'upcoming' | 'live' | 'completed'>('upcoming');
  const [newMeetingLink, setNewMeetingLink] = useState('');
  
  // Local Event Form Fields
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventDescription, setNewEventDescription] = useState('');
  const [newEventDate, setNewEventDate] = useState('');
  const [newEventCity, setNewEventCity] = useState('');
  const [newEventCountry, setNewEventCountry] = useState('');
  const [newEventAddress, setNewEventAddress] = useState('');
  const [newEventType, setNewEventType] = useState<'Repair Cafe' | 'Hackathon' | 'Meetup' | 'Exhibition'>('Repair Cafe');
  const [newEventOrganizer, setNewEventOrganizer] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [searchQuery, filterStatus, filterCategory, filterEventType, filterLocation, allWorkshops, allLocalEvents, activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [workshopsData, eventsData] = await Promise.all([
        MockBackend.getWorkshops(),
        MockBackend.getLocalEvents()
      ]);
      setAllWorkshops(workshopsData);
      setAllLocalEvents(eventsData);
      setWorkshops(workshopsData);
      setLocalEvents(eventsData);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    if (activeTab === 'workshops') {
      let filtered = [...allWorkshops];

      if (searchQuery.trim()) {
        const lowerQuery = searchQuery.toLowerCase();
        filtered = filtered.filter(w => 
          w.title.toLowerCase().includes(lowerQuery) ||
          w.description.toLowerCase().includes(lowerQuery) ||
          w.category.toLowerCase().includes(lowerQuery) ||
          w.instructor.toLowerCase().includes(lowerQuery)
        );
      }

      if (filterStatus !== 'all') {
        filtered = filtered.filter(w => w.status === filterStatus);
      }

      if (filterCategory !== 'all') {
        filtered = filtered.filter(w => w.category.toLowerCase() === filterCategory.toLowerCase());
      }

      setWorkshops(filtered);
    } else {
      let filtered = [...allLocalEvents];

      if (searchQuery.trim()) {
        const lowerQuery = searchQuery.toLowerCase();
        filtered = filtered.filter(e => 
          e.title.toLowerCase().includes(lowerQuery) ||
          e.description.toLowerCase().includes(lowerQuery) ||
          e.location.city.toLowerCase().includes(lowerQuery) ||
          e.location.country.toLowerCase().includes(lowerQuery) ||
          e.type.toLowerCase().includes(lowerQuery) ||
          e.organizer.toLowerCase().includes(lowerQuery)
        );
      }

      if (filterEventType !== 'all') {
        filtered = filtered.filter(e => e.type === filterEventType);
      }

      if (filterLocation !== 'all') {
        filtered = filtered.filter(e => 
          e.location.city.toLowerCase() === filterLocation.toLowerCase() ||
          e.location.country.toLowerCase() === filterLocation.toLowerCase()
        );
      }

      setLocalEvents(filtered);
    }
  };

  const getUniqueCategories = () => {
    const categories = new Set(allWorkshops.map(w => w.category));
    return Array.from(categories).sort();
  };

  const getUniqueLocations = () => {
    const locations = new Set(allLocalEvents.map(e => `${e.location.city}, ${e.location.country}`));
    return Array.from(locations).sort();
  };

  const handleRegister = async (workshop: Workshop) => {
    if (!currentUser) return;
    setRegisteringId(workshop.id);
    try {
      const updated = await MockBackend.registerForWorkshop(workshop.id, currentUser.id);
      setAllWorkshops(prev => prev.map(w => w.id === updated.id ? updated : w));
      setWorkshops(prev => prev.map(w => w.id === updated.id ? updated : w));
    } catch (error) {
      console.error("Registration failed", error);
    } finally {
      setRegisteringId(null);
    }
  };

  const handleCreateWorkshop = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    
    try {
      const newWorkshop = await MockBackend.createWorkshop({
        title: newTitle,
        description: newDescription,
        date: newDate,
        duration: newDuration,
        platform: newPlatform,
        instructor: newInstructor,
        category: newCategory,
        registeredUserIds: [],
        maxParticipants: newMaxParticipants,
        status: newStatus,
        meetingLink: newMeetingLink || undefined
      });

      setAllWorkshops(prev => [newWorkshop, ...prev]);
      setWorkshops(prev => [newWorkshop, ...prev]);
      setIsCreating(false);
      resetWorkshopForm();
    } catch (error) {
      console.error("Failed to create workshop", error);
    }
  };

  const handleUpdateWorkshop = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !editingWorkshop) return;
    
    try {
      const updated = await MockBackend.updateWorkshop(editingWorkshop.id, {
        title: newTitle,
        description: newDescription,
        date: newDate,
        duration: newDuration,
        platform: newPlatform,
        instructor: newInstructor,
        category: newCategory,
        maxParticipants: newMaxParticipants,
        status: newStatus,
        meetingLink: newMeetingLink || undefined
      });

      setAllWorkshops(prev => prev.map(w => w.id === updated.id ? updated : w));
      setWorkshops(prev => prev.map(w => w.id === updated.id ? updated : w));
      setIsCreating(false);
      setEditingWorkshop(null);
      resetWorkshopForm();
    } catch (error) {
      console.error("Failed to update workshop", error);
    }
  };

  const handleDeleteWorkshop = async (id: string) => {
    if (!confirm("Are you sure you want to delete this workshop?")) return;
    try {
      await MockBackend.deleteWorkshop(id);
      setAllWorkshops(prev => prev.filter(w => w.id !== id));
      setWorkshops(prev => prev.filter(w => w.id !== id));
    } catch (error) {
      console.error("Failed to delete workshop", error);
    }
  };

  const handleEditWorkshop = (workshop: Workshop) => {
    setEditingWorkshop(workshop);
    setNewTitle(workshop.title);
    setNewDescription(workshop.description);
    setNewDate(workshop.date);
    setNewDuration(workshop.duration);
    setNewPlatform(workshop.platform);
    setNewInstructor(workshop.instructor);
    setNewCategory(workshop.category);
    setNewMaxParticipants(workshop.maxParticipants);
    setNewStatus(workshop.status);
    setNewMeetingLink(workshop.meetingLink || '');
    setIsCreating(true);
  };

  const handleCreateLocalEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    
    try {
      const newEvent = await MockBackend.createLocalEvent({
        title: newEventTitle,
        description: newEventDescription,
        date: newEventDate,
        location: {
          city: newEventCity,
          country: newEventCountry,
          address: newEventAddress,
          coordinates: [0, 0] // Mock coordinates
        },
        organizer: newEventOrganizer,
        type: newEventType,
        attendeesCount: 0
      });

      setAllLocalEvents(prev => [newEvent, ...prev]);
      setLocalEvents(prev => [newEvent, ...prev]);
      setIsCreating(false);
      resetEventForm();
    } catch (error) {
      console.error("Failed to create event", error);
    }
  };

  const handleUpdateLocalEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !editingEvent) return;
    
    try {
      const updated = await MockBackend.updateLocalEvent(editingEvent.id, {
        title: newEventTitle,
        description: newEventDescription,
        date: newEventDate,
        location: {
          city: newEventCity,
          country: newEventCountry,
          address: newEventAddress,
          coordinates: editingEvent.location.coordinates
        },
        organizer: newEventOrganizer,
        type: newEventType
      });

      setAllLocalEvents(prev => prev.map(e => e.id === updated.id ? updated : e));
      setLocalEvents(prev => prev.map(e => e.id === updated.id ? updated : e));
      setIsCreating(false);
      setEditingEvent(null);
      resetEventForm();
    } catch (error) {
      console.error("Failed to update event", error);
    }
  };

  const handleDeleteLocalEvent = async (id: string) => {
    if (!confirm("Are you sure you want to delete this event?")) return;
    try {
      await MockBackend.deleteLocalEvent(id);
      setAllLocalEvents(prev => prev.filter(e => e.id !== id));
      setLocalEvents(prev => prev.filter(e => e.id !== id));
    } catch (error) {
      console.error("Failed to delete event", error);
    }
  };

  const handleEditLocalEvent = (event: LocalEvent) => {
    setEditingEvent(event);
    setNewEventTitle(event.title);
    setNewEventDescription(event.description);
    setNewEventDate(event.date);
    setNewEventCity(event.location.city);
    setNewEventCountry(event.location.country);
    setNewEventAddress(event.location.address);
    setNewEventType(event.type);
    setNewEventOrganizer(event.organizer);
    setIsCreating(true);
  };

  const resetWorkshopForm = () => {
    setNewTitle('');
    setNewDescription('');
    setNewDate('');
    setNewDuration('');
    setNewPlatform('');
    setNewInstructor('');
    setNewCategory('');
    setNewMaxParticipants(30);
    setNewStatus('upcoming');
    setNewMeetingLink('');
    setEditingWorkshop(null);
  };

  const resetEventForm = () => {
    setNewEventTitle('');
    setNewEventDescription('');
    setNewEventDate('');
    setNewEventCity('');
    setNewEventCountry('');
    setNewEventAddress('');
    setNewEventType('Repair Cafe');
    setNewEventOrganizer('');
    setEditingEvent(null);
  };

  const getStatusBadge = (status: Workshop['status']) => {
    switch(status) {
      case 'live': return <Badge color="red" className="animate-pulse">LIVE NOW</Badge>;
      case 'upcoming': return <Badge color="green">Upcoming</Badge>;
      case 'completed': return <Badge color="gray">Completed</Badge>;
    }
  };

  const canManageEvents = currentUser && (currentUser.role === UserRole.ORGANIZER || currentUser.role === UserRole.SPONSOR);

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Events</h1>
          <p className="text-slate-600">Online workshops and local repair events in your community.</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-slate-200">
          <button
            onClick={() => {
              setActiveTab('workshops');
              setSearchQuery('');
              setFilterStatus('all');
              setFilterCategory('all');
            }}
            className={`px-6 py-3 font-bold transition-colors border-b-2 ${
              activeTab === 'workshops'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
            aria-label="View Online Workshops"
          >
            Online Workshops
          </button>
          <button
            onClick={() => {
              setActiveTab('local');
              setSearchQuery('');
              setFilterEventType('all');
              setFilterLocation('all');
            }}
            className={`px-6 py-3 font-bold transition-colors border-b-2 ${
              activeTab === 'local'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
            aria-label="View Local Events"
          >
            Local Events
          </button>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 mb-8">
          <div className="grid md:grid-cols-3 gap-4 mb-4">
            <div className="relative md:col-span-2">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
              <Input 
                placeholder={activeTab === 'workshops' ? "Search workshops by title, description, category..." : "Search events by title, location, organizer..."}
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="pl-10"
                aria-label="Search events"
              />
            </div>
            {activeTab === 'workshops' ? (
              <Select 
                value={filterStatus} 
                onChange={e => setFilterStatus(e.target.value as any)}
                aria-label="Filter by status"
              >
                <option value="all">All Status</option>
                <option value="live">Live</option>
                <option value="upcoming">Upcoming</option>
                <option value="completed">Completed</option>
              </Select>
            ) : (
              <Select 
                value={filterEventType} 
                onChange={e => setFilterEventType(e.target.value as any)}
                aria-label="Filter by event type"
              >
                <option value="all">All Types</option>
                <option value="Repair Cafe">Repair Cafe</option>
                <option value="Hackathon">Hackathon</option>
                <option value="Meetup">Meetup</option>
                <option value="Exhibition">Exhibition</option>
              </Select>
            )}
          </div>
          
          {activeTab === 'workshops' && getUniqueCategories().length > 0 && (
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Filter by Category:</label>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setFilterCategory('all')}
                  className={`px-3 py-1 rounded-full text-sm font-bold transition-colors ${
                    filterCategory === 'all' 
                      ? 'bg-blue-500 text-white' 
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  All
                </button>
                {getUniqueCategories().map(cat => (
                  <button
                    key={cat}
                    onClick={() => setFilterCategory(cat)}
                    className={`px-3 py-1 rounded-full text-sm font-bold transition-colors ${
                      filterCategory === cat 
                        ? 'bg-blue-500 text-white' 
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'local' && getUniqueLocations().length > 0 && (
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Filter by Location:</label>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setFilterLocation('all')}
                  className={`px-3 py-1 rounded-full text-sm font-bold transition-colors ${
                    filterLocation === 'all' 
                      ? 'bg-blue-500 text-white' 
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  All
                </button>
                {getUniqueLocations().map(loc => (
                  <button
                    key={loc}
                    onClick={() => setFilterLocation(loc)}
                    className={`px-3 py-1 rounded-full text-sm font-bold transition-colors ${
                      filterLocation === loc 
                        ? 'bg-blue-500 text-white' 
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {loc}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Create Button */}
        {canManageEvents && !isCreating && (
          <div className="mb-6">
            <Button 
              onClick={() => {
                if (activeTab === 'workshops') {
                  resetWorkshopForm();
                } else {
                  resetEventForm();
                }
                setIsCreating(true);
              }}
              className="flex items-center gap-2"
              aria-label={`Create new ${activeTab === 'workshops' ? 'workshop' : 'event'}`}
            >
              <Plus size={20} /> Create {activeTab === 'workshops' ? 'Workshop' : 'Event'}
            </Button>
          </div>
        )}

        {/* Create/Edit Form */}
        {isCreating && (
          <Card className="border-2 border-blue-100 animate-fade-in mb-8">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-slate-900">
                {activeTab === 'workshops' 
                  ? (editingWorkshop ? 'Edit Workshop' : 'Create New Workshop')
                  : (editingEvent ? 'Edit Event' : 'Create New Event')
                }
              </h3>
              <button 
                onClick={() => {
                  setIsCreating(false);
                  if (activeTab === 'workshops') resetWorkshopForm();
                  else resetEventForm();
                }}
                className="text-slate-400 hover:text-slate-600"
                aria-label="Close form"
              >
                <X size={24} />
              </button>
            </div>
            
            {activeTab === 'workshops' ? (
              <form onSubmit={editingWorkshop ? handleUpdateWorkshop : handleCreateWorkshop} className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="font-bold text-sm text-slate-700">Title *</label>
                    <Input required value={newTitle} onChange={e => setNewTitle(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <label className="font-bold text-sm text-slate-700">Category *</label>
                    <Input required value={newCategory} onChange={e => setNewCategory(e.target.value)} placeholder="e.g. CAD & Design" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="font-bold text-sm text-slate-700">Description *</label>
                  <TextArea required rows={3} value={newDescription} onChange={e => setNewDescription(e.target.value)} />
                </div>
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <label className="font-bold text-sm text-slate-700">Date & Time *</label>
                    <Input type="datetime-local" required value={newDate} onChange={e => setNewDate(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <label className="font-bold text-sm text-slate-700">Duration *</label>
                    <Input required value={newDuration} onChange={e => setNewDuration(e.target.value)} placeholder="e.g. 2 hours" />
                  </div>
                  <div className="space-y-2">
                    <label className="font-bold text-sm text-slate-700">Status *</label>
                    <Select value={newStatus} onChange={e => setNewStatus(e.target.value as any)}>
                      <option value="upcoming">Upcoming</option>
                      <option value="live">Live</option>
                      <option value="completed">Completed</option>
                    </Select>
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="font-bold text-sm text-slate-700">Platform *</label>
                    <Input required value={newPlatform} onChange={e => setNewPlatform(e.target.value)} placeholder="e.g. Zoom" />
                  </div>
                  <div className="space-y-2">
                    <label className="font-bold text-sm text-slate-700">Instructor *</label>
                    <Input required value={newInstructor} onChange={e => setNewInstructor(e.target.value)} />
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="font-bold text-sm text-slate-700">Max Participants *</label>
                    <Input type="number" required value={newMaxParticipants} onChange={e => setNewMaxParticipants(parseInt(e.target.value))} min={1} />
                  </div>
                  <div className="space-y-2">
                    <label className="font-bold text-sm text-slate-700">Meeting Link (Optional)</label>
                    <Input value={newMeetingLink} onChange={e => setNewMeetingLink(e.target.value)} placeholder="https://..." />
                  </div>
                </div>
                <div className="pt-2 flex justify-end gap-3">
                  <Button type="button" variant="ghost" onClick={() => {
                    setIsCreating(false);
                    resetWorkshopForm();
                  }}>Cancel</Button>
                  <Button type="submit">{editingWorkshop ? 'Update Workshop' : 'Create Workshop'}</Button>
                </div>
              </form>
            ) : (
              <form onSubmit={editingEvent ? handleUpdateLocalEvent : handleCreateLocalEvent} className="space-y-4">
                <div className="space-y-2">
                  <label className="font-bold text-sm text-slate-700">Title *</label>
                  <Input required value={newEventTitle} onChange={e => setNewEventTitle(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <label className="font-bold text-sm text-slate-700">Description *</label>
                  <TextArea required rows={3} value={newEventDescription} onChange={e => setNewEventDescription(e.target.value)} />
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="font-bold text-sm text-slate-700">Date & Time *</label>
                    <Input type="datetime-local" required value={newEventDate} onChange={e => setNewEventDate(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <label className="font-bold text-sm text-slate-700">Event Type *</label>
                    <Select value={newEventType} onChange={e => setNewEventType(e.target.value as any)}>
                      <option value="Repair Cafe">Repair Cafe</option>
                      <option value="Hackathon">Hackathon</option>
                      <option value="Meetup">Meetup</option>
                      <option value="Exhibition">Exhibition</option>
                    </Select>
                  </div>
                </div>
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <label className="font-bold text-sm text-slate-700">City *</label>
                    <Input required value={newEventCity} onChange={e => setNewEventCity(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <label className="font-bold text-sm text-slate-700">Country *</label>
                    <Input required value={newEventCountry} onChange={e => setNewEventCountry(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <label className="font-bold text-sm text-slate-700">Organizer *</label>
                    <Input required value={newEventOrganizer} onChange={e => setNewEventOrganizer(e.target.value)} />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="font-bold text-sm text-slate-700">Address *</label>
                  <Input required value={newEventAddress} onChange={e => setNewEventAddress(e.target.value)} />
                </div>
                <div className="pt-2 flex justify-end gap-3">
                  <Button type="button" variant="ghost" onClick={() => {
                    setIsCreating(false);
                    resetEventForm();
                  }}>Cancel</Button>
                  <Button type="submit">{editingEvent ? 'Update Event' : 'Create Event'}</Button>
                </div>
              </form>
            )}
          </Card>
        )}

        {/* Content Grid */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {loading ? (
              <Loader />
            ) : activeTab === 'workshops' ? (
              workshops.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-xl border border-slate-200 text-slate-500">
                  No workshops found matching your search and filters.
                </div>
              ) : (
                workshops.map(workshop => {
                  const isRegistered = currentUser && workshop.registeredUserIds.includes(currentUser.id);
                  const isFull = workshop.registeredUserIds.length >= workshop.maxParticipants;

                  return (
                    <Card key={workshop.id} className={`border-l-4 ${workshop.status === 'live' ? 'border-l-red-500' : 'border-l-blue-500'} hover:shadow-md transition-shadow group relative`}>
                      {canManageEvents && (
                        <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={() => handleEditWorkshop(workshop)}
                            className="p-2 bg-white rounded-lg shadow-sm text-blue-600 hover:bg-blue-50"
                            aria-label={`Edit ${workshop.title}`}
                          >
                            <Edit2 size={16} />
                          </button>
                          <button 
                            onClick={() => handleDeleteWorkshop(workshop.id)}
                            className="p-2 bg-white rounded-lg shadow-sm text-red-600 hover:bg-red-50"
                            aria-label={`Delete ${workshop.title}`}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      )}
                      
                      <div className="flex justify-between items-start mb-4 pr-20">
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
                })
              )
            ) : (
              localEvents.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-xl border border-slate-200 text-slate-500">
                  No events found matching your search and filters.
                </div>
              ) : (
                localEvents.map(event => (
                  <Card key={event.id} className="flex flex-col sm:flex-row gap-6 hover:shadow-md transition-shadow group relative">
                    {canManageEvents && (
                      <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                        <button 
                          onClick={() => handleEditLocalEvent(event)}
                          className="p-2 bg-white rounded-lg shadow-sm text-blue-600 hover:bg-blue-50"
                          aria-label={`Edit ${event.title}`}
                        >
                          <Edit2 size={16} />
                        </button>
                        <button 
                          onClick={() => handleDeleteLocalEvent(event.id)}
                          className="p-2 bg-white rounded-lg shadow-sm text-red-600 hover:bg-red-50"
                          aria-label={`Delete ${event.title}`}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    )}
                    
                    <div className="flex-shrink-0 flex flex-col items-center justify-center bg-blue-50 text-blue-600 rounded-xl w-20 h-20 border border-blue-100">
                      <span className="text-xs font-bold uppercase">{new Date(event.date).toLocaleString('default', { month: 'short' })}</span>
                      <span className="text-2xl font-bold">{new Date(event.date).getDate()}</span>
                    </div>

                    <div className="flex-1 pr-20">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-xl font-bold text-slate-900">{event.title}</h3>
                        <Badge color={event.type === 'Hackathon' ? 'purple' : event.type === 'Exhibition' ? 'blue' : 'green'}>{event.type}</Badge>
                      </div>
                      
                      <p className="text-slate-600 text-sm mb-4">{event.description}</p>
                      
                      <div className="flex flex-wrap gap-4 text-sm text-slate-500">
                        <div className="flex items-center gap-1">
                          <MapPin size={14} /> {event.location.address}, {event.location.city}
                        </div>
                        <div className="flex items-center gap-1">
                          <Users size={14} /> {event.attendeesCount} Going
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar size={14} /> {new Date(event.date).toLocaleString()}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col justify-center min-w-[120px]">
                      <Button variant="outline" className="w-full">RSVP</Button>
                    </div>
                  </Card>
                ))
              )
            )}
          </div>

          {/* Sidebar: Global Alliances */}
          <div className="space-y-6">
            <div className="bg-slate-900 text-white rounded-2xl p-6">
              <h3 className="text-xl font-bold mb-2 flex items-center gap-2">
                <Globe className="text-blue-400" /> Global Alliances
              </h3>
              <p className="text-slate-300 text-sm mb-6">
                We stand with the global right-to-repair movement. Connect with these major campaigns.
              </p>

              <div className="space-y-4">
                <a href="https://fixfest.org" target="_blank" rel="noreferrer" className="block bg-white/10 hover:bg-white/20 p-4 rounded-xl transition-colors group" aria-label="Visit Fixfest">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold">Fixfest</span>
                    <ExternalLink size={16} className="opacity-50 group-hover:opacity-100" />
                  </div>
                  <p className="text-xs text-slate-400">Global gathering of fixers and repair policy activists.</p>
                </a>

                <a href="https://therestartproject.org" target="_blank" rel="noreferrer" className="block bg-white/10 hover:bg-white/20 p-4 rounded-xl transition-colors group" aria-label="Visit The Restart Project">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold">The Restart Project</span>
                    <ExternalLink size={16} className="opacity-50 group-hover:opacity-100" />
                  </div>
                  <p className="text-xs text-slate-400">People-powered electronics repair and waste reduction.</p>
                </a>

                <a href="https://openrepair.org" target="_blank" rel="noreferrer" className="block bg-white/10 hover:bg-white/20 p-4 rounded-xl transition-colors group" aria-label="Visit Open Repair Alliance">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold">Open Repair Alliance</span>
                    <ExternalLink size={16} className="opacity-50 group-hover:opacity-100" />
                  </div>
                  <p className="text-xs text-slate-400">Standardizing repair data to influence policy design.</p>
                </a>
              </div>
            </div>

            {activeTab === 'local' && (
              <Card className="bg-blue-50 border-blue-100">
                <h4 className="font-bold text-slate-900 mb-2">Start a Local Chapter</h4>
                <p className="text-sm text-slate-600 mb-4">
                  Want to organize a repair event in your city? We provide kits, insurance guides, and funding.
                </p>
                <Button className="w-full">Apply as Organizer</Button>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

