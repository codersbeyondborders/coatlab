

import React, { useEffect, useState, useRef } from 'react';
import { Calendar, Users, Search, Plus, X, Trash2, CheckCircle, Info, Hand, MessageCircle, PenTool, Image as ImageIcon, Send, Edit2, Filter, ArrowLeft, Download, FileText, Mic, MicOff, Trophy, Clock, TrendingUp, Activity } from 'lucide-react';
import { Button, Card, Badge, Loader, Input, Select, TextArea } from '../components/UI';
import { MockBackend } from '../services/mockBackend';
import { Competition, CompetitionStatus, CompetitionStage, User, UserRole, Team, Comment } from '../types';
import { getAssetUrl } from '../utils/assets';

interface CompetitionsProps {
  currentUser: User | null;
  onUpdateUser: (user: User) => void;
}

type ViewState = 'LIST' | 'DETAILS' | 'TEAM_FINDER' | 'QA_BOARD' | 'CREATE';

const StageStepper: React.FC<{ stage: CompetitionStage }> = ({ stage }) => {
   const stages = Object.values(CompetitionStage);
   const currentIndex = stages.indexOf(stage);
 
   return (
     <div className="w-full py-4">
        {/* Main Flex Container */}
        <div className="flex items-center w-full">
          
          {stages.map((s, idx) => {
             const isLastStep = idx === stages.length - 1;
             const isCompleted = idx < currentIndex;
             const isActive = idx === currentIndex;
 
             // Logic for the Line Color:
             // The line connecting this dot to the next one should be blue
             // only if the current step is fully completed.
             const isLineBlue = idx < currentIndex;
 
             return (
                <React.Fragment key={s}>
                   
                   {/* 1. THE DOT */}
                   <div className="relative flex flex-col items-center flex-1">
                     <div 
                         className={`
                             w-4 h-4 rounded-full border-2 z-10 box-content
                             ${isActive 
                                 ? 'bg-blue-600 border-blue-600 ring-4 ring-blue-100' // Active
                                 : isCompleted 
                                     ? 'bg-blue-600 border-blue-600' // Done
                                     : 'bg-white border-slate-300'   // Upcoming
                             }
                         `}
                     ></div>
 
                     {/* Label - Always visible */}
                     <div className={`
                         mt-6 w-full text-center text-xs
                         ${isActive 
                             ? 'font-bold text-slate-900' 
                             : isCompleted
                                 ? 'font-semibold text-blue-600'
                                 : 'font-medium text-slate-500'
                         }
                     `}>
                         {s}
                     </div>
                   </div>
 
                   {/* 2. THE LINE (Rendered for every step except the last one) */}
                   {!isLastStep && (
                       <div className={`
                           flex-auto border-t-2 border-dotted h-0 mx-2
                           ${isLineBlue ? 'border-blue-600' : 'border-slate-300'}
                       `}></div>
                   )}
 
                </React.Fragment>
             )
          })}
        </div>
     </div>
   );
 };

export const Competitions: React.FC<CompetitionsProps> = ({ currentUser, onUpdateUser }) => {
  const [competitions, setCompetitions] = useState<Competition[]>([]);
  const [allCompetitions, setAllCompetitions] = useState<Competition[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<ViewState>('LIST');
  const [selectedComp, setSelectedComp] = useState<Competition | null>(null);
  
  // Search and Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<CompetitionStatus | 'all'>('all');
  const [filterStage, setFilterStage] = useState<CompetitionStage | 'all'>('all');
  const [filterTheme, setFilterTheme] = useState<string>('all');
  
  // Speech Recognition State
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);
  
  // Interaction Zone Data
  const [teams, setTeams] = useState<Team[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  
  // Forms
  const [newTitle, setNewTitle] = useState('');
  const [newTheme, setNewTheme] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newStartDate, setNewStartDate] = useState('');
  const [newEndDate, setNewEndDate] = useState('');
  const [newProblemStatement, setNewProblemStatement] = useState('');
  const [newEvaluationCriteria, setNewEvaluationCriteria] = useState('');

  // QA Logic
  const [newQuestion, setNewQuestion] = useState('');
  
  // Edit State
  const [editingCompetition, setEditingCompetition] = useState<Competition | null>(null);

  useEffect(() => {
    fetchCompetitions();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [searchQuery, filterStatus, filterStage, filterTheme, allCompetitions]);

  useEffect(() => {
    if (selectedComp && view === 'TEAM_FINDER') {
       fetchTeams(selectedComp.id);
    }
  }, [view, selectedComp]);

  useEffect(() => {
    if (selectedComp && view === 'QA_BOARD') {
        fetchQA(selectedComp.id);
    }
  }, [view, selectedComp]);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';
      
      recognition.onstart = () => {
        setIsListening(true);
      };
      
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setSearchQuery(transcript);
        setIsListening(false);
      };
      
      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        if (event.error === 'not-allowed') {
          alert('Microphone permission denied. Please enable microphone access in your browser settings.');
        }
      };
      
      recognition.onend = () => {
        setIsListening(false);
      };
      
      recognitionRef.current = recognition;
    }
    
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const fetchCompetitions = async () => {
    setLoading(true);
    try {
      const data = await MockBackend.getCompetitions();
      setAllCompetitions(data);
      setCompetitions(data);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...allCompetitions];

    // Apply search filter
    if (searchQuery.trim()) {
      const lowerQuery = searchQuery.toLowerCase();
      filtered = filtered.filter(c => 
        c.title.toLowerCase().includes(lowerQuery) || 
        c.theme.toLowerCase().includes(lowerQuery) ||
        c.description.toLowerCase().includes(lowerQuery) ||
        (c.problemStatement && c.problemStatement.toLowerCase().includes(lowerQuery))
      );
    }

    // Apply status filter
    if (filterStatus !== 'all') {
      filtered = filtered.filter(c => c.status === filterStatus);
    }

    // Apply stage filter
    if (filterStage !== 'all') {
      filtered = filtered.filter(c => c.stage === filterStage);
    }

    // Apply theme filter
    if (filterTheme !== 'all') {
      filtered = filtered.filter(c => c.theme.toLowerCase() === filterTheme.toLowerCase());
    }

    setCompetitions(filtered);
  };

  const getUniqueThemes = () => {
    const themes = new Set(allCompetitions.map(c => c.theme));
    return Array.from(themes).sort();
  };

  const fetchTeams = async (compId: string) => {
    const data = await MockBackend.getTeamsForCompetition(compId);
    setTeams(data);
  };

  const fetchQA = async (compId: string) => {
    // Reusing comments for Q&A board
    const data = await MockBackend.getComments(compId);
    setComments(data);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || currentUser.role !== UserRole.ORGANIZER) return;
    try {
      await MockBackend.createCompetition({
        title: newTitle,
        theme: newTheme,
        description: newDescription,
        organizerId: currentUser.id,
        status: CompetitionStatus.UPCOMING,
        startDate: newStartDate,
        endDate: newEndDate,
        participantsCount: 0,
        problemStatement: newProblemStatement,
        evaluationCriteria: newEvaluationCriteria
      });
      fetchCompetitions();
      setView('LIST');
      resetForm();
    } catch (error) {
      console.error(error);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !editingCompetition) return;
    try {
      const updated = await MockBackend.updateCompetition(editingCompetition.id, {
        title: newTitle,
        theme: newTheme,
        description: newDescription,
        startDate: newStartDate,
        endDate: newEndDate,
        problemStatement: newProblemStatement,
        evaluationCriteria: newEvaluationCriteria
      });
      setAllCompetitions(prev => prev.map(c => c.id === updated.id ? updated : c));
      setCompetitions(prev => prev.map(c => c.id === updated.id ? updated : c));
      if (selectedComp?.id === updated.id) {
        setSelectedComp(updated);
      }
      setView('LIST');
      setEditingCompetition(null);
      resetForm();
    } catch (error) {
      console.error("Failed to update competition", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this competition?")) return;
    try {
      await MockBackend.deleteCompetition(id);
      setAllCompetitions(prev => prev.filter(c => c.id !== id));
      setCompetitions(prev => prev.filter(c => c.id !== id));
      if (selectedComp?.id === id) {
        setSelectedComp(null);
        setView('LIST');
      }
    } catch (error) {
      console.error("Failed to delete competition", error);
    }
  };

  const handleEdit = (comp: Competition) => {
    setEditingCompetition(comp);
    setNewTitle(comp.title);
    setNewTheme(comp.theme);
    setNewDescription(comp.description);
    setNewStartDate(comp.startDate);
    setNewEndDate(comp.endDate);
    setNewProblemStatement(comp.problemStatement || '');
    setNewEvaluationCriteria(comp.evaluationCriteria || '');
    setView('CREATE');
  };

  const handlePostQuestion = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!currentUser || !selectedComp || !newQuestion.trim()) return;
      await MockBackend.createComment({
          postId: selectedComp.id,
          authorId: currentUser.id,
          authorName: currentUser.name,
          text: newQuestion
      });
      fetchQA(selectedComp.id);
      setNewQuestion('');
  };

  const resetForm = () => {
    setNewTitle('');
    setNewTheme('');
    setNewDescription('');
    setNewStartDate('');
    setNewEndDate('');
    setNewProblemStatement('');
    setNewEvaluationCriteria('');
    setEditingCompetition(null);
  };

  const activeChallenges = competitions.filter(c => c.status === CompetitionStatus.ACTIVE || c.status === CompetitionStatus.UPCOMING);
  const pastChallenges = competitions.filter(c => c.status === CompetitionStatus.COMPLETED || c.status === CompetitionStatus.DISCARDED);
  
  const getStatusColor = (status: CompetitionStatus) => {
    switch (status) {
      case CompetitionStatus.ACTIVE: return 'green';
      case CompetitionStatus.UPCOMING: return 'blue';
      case CompetitionStatus.COMPLETED: return 'gray';
      case CompetitionStatus.DISCARDED: return 'red';
      default: return 'gray';
    }
  };

  // Speech Recognition Functions
  const startListening = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported in your browser. Please use Chrome, Edge, or Safari.');
      return;
    }
    
    try {
      if (isListening) {
        stopListening();
      } else {
        recognitionRef.current.start();
      }
    } catch (error) {
      console.error('Error starting speech recognition:', error);
      setIsListening(false);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };

  // Calculate Stats
  const stats = {
    totalCompetitions: allCompetitions.length,
    activeCompetitions: allCompetitions.filter(c => c.status === CompetitionStatus.ACTIVE).length,
    totalParticipants: allCompetitions.reduce((sum, c) => sum + c.participantsCount, 0),
    completedCompetitions: allCompetitions.filter(c => c.status === CompetitionStatus.COMPLETED).length
  };

  // --- VIEWS ---

  // 1. CHALLENGE BOARD (LIST)
  if (view === 'LIST' || view === 'CREATE') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white pb-12">
        <div className="max-w-7xl mx-auto px-4 py-8">
          {/* Header with Stats */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 my-5">
            <div className="flex-1">
              <h1 className="text-4xl font-bold text-slate-900">Competitions</h1>
              <p className="text-slate-600 mt-2">Co-create inclusive solutions to daily-life challenges raised for people with disabilities.</p>
            </div>
            
            {/* Stats Section - Impact Data with Indicators */}
            <div className="grid grid-cols-4 gap-2">
              <div className="bg-white rounded-lg border border-slate-200 shadow-sm hover:shadow-md transition-all p-3 min-w-[80px]">
                <div className="flex items-start justify-between mb-1">
                  <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5"></div>
                 
                </div>
                <div className="text-2xl font-bold text-slate-900 mb-0.5">{stats.totalCompetitions}</div>
                <div className="text-[10px] text-slate-500 font-medium uppercase tracking-wide">Total</div>
              </div>
              <div className="bg-white rounded-lg border border-slate-200 shadow-sm hover:shadow-md transition-all p-3 min-w-[80px]">
                <div className="flex items-start justify-between mb-1">
                  <div className="w-2 h-2 rounded-full bg-green-500 mt-1.5 animate-pulse"></div>
                  <Clock size={12} className="text-green-500" aria-hidden="true" />
                </div>
                <div className="text-2xl font-bold text-slate-900 mb-0.5">{stats.totalCompetitions - stats.completedCompetitions}</div>
                <div className="text-[10px] text-slate-500 font-medium uppercase tracking-wide">Active</div>
              </div>
              
              <div className="bg-white rounded-lg border border-slate-200 shadow-sm hover:shadow-md transition-all p-3 min-w-[80px]">
                <div className="flex items-start justify-between mb-1">
                  <div className="w-2 h-2 rounded-full bg-orange-500 mt-1.5"></div>
                  <CheckCircle size={12} className="text-orange-500" aria-hidden="true" />
                </div>
                <div className="text-2xl font-bold text-slate-900 mb-0.5">{stats.completedCompetitions}</div>
                <div className="text-[10px] text-slate-500 font-medium uppercase tracking-wide">Completed</div>
              </div>

              <div className="bg-white rounded-lg border border-slate-200 shadow-sm hover:shadow-md transition-all p-3 min-w-[80px]">
                <div className="flex items-start justify-between mb-1">
                  <div className="w-2 h-2 rounded-full bg-purple-500 mt-1.5"></div>
                  <Users size={12} className="text-purple-500" aria-hidden="true" />
                </div>
                <div className="text-2xl font-bold text-slate-900 mb-0.5">{stats.totalParticipants}</div>
                <div className="text-[10px] text-slate-500 font-medium uppercase tracking-wide">Participants</div>
              </div>
              
            </div>
          </div>

          {/* Search and Filters */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 mb-8">
            <div className="grid md:grid-cols-4 gap-4">
              <div className="relative md:col-span-2">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <Input 
                  placeholder={isListening ? "Listening..." : "Search competitions by title, theme, or description..."} 
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className={`pl-10 ${isListening ? 'pr-24' : 'pr-12'}`}
                  disabled={isListening}
                  aria-label="Search competitions"
                />
                {isListening && (
                  <div className="absolute right-12 top-1/2 -translate-y-1/2 flex items-center gap-2">
                    <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                    <span className="text-xs text-red-600 font-medium">Listening...</span>
                  </div>
                )}
                <button
                  type="button"
                  onClick={startListening}
                  className={`absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg transition-colors ${
                    isListening 
                      ? 'bg-red-500 hover:bg-red-600 text-white' 
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                  }`}
                  aria-label={isListening ? 'Stop listening' : 'Start voice search'}
                  title={isListening ? 'Stop listening' : 'Start voice search'}
                >
                  {isListening ? <MicOff size={18} /> : <Mic size={18} />}
                </button>
              </div>
              <Select 
                value={filterStatus} 
                onChange={e => setFilterStatus(e.target.value as CompetitionStatus | 'all')}
                aria-label="Filter by status"
              >
                <option value="all">All Status</option>
                <option value={CompetitionStatus.ACTIVE}>Active</option>
                <option value={CompetitionStatus.UPCOMING}>Upcoming</option>
                <option value={CompetitionStatus.COMPLETED}>Completed</option>
              </Select>
              <Select 
                value={filterStage} 
                onChange={e => setFilterStage(e.target.value as CompetitionStage | 'all')}
                aria-label="Filter by stage"
              >
                <option value="all">All Stages</option>
                {Object.values(CompetitionStage).map(stage => (
                  <option key={stage} value={stage}>{stage}</option>
                ))}
              </Select>
            </div>
            {getUniqueThemes().length > 0 && (
              <div className="mt-4">
                <label className="block text-sm font-bold text-slate-700 mb-2">Filter by Theme:</label>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setFilterTheme('all')}
                    className={`px-3 py-1 rounded-full text-sm font-bold transition-colors ${
                      filterTheme === 'all' 
                        ? 'bg-blue-500 text-white' 
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    All
                  </button>
                  {getUniqueThemes().map(theme => (
                    <button
                      key={theme}
                      onClick={() => setFilterTheme(theme)}
                      className={`px-3 py-1 rounded-full text-sm font-bold transition-colors ${
                        filterTheme === theme 
                          ? 'bg-blue-500 text-white' 
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {theme}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Create/Edit Modal */}
          {view === 'CREATE' && (
             <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in">
               <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold">{editingCompetition ? 'Edit Competition' : 'Host New Challenge'}</h3>
                    <button 
                      onClick={() => {
                        setView('LIST');
                        resetForm();
                      }}
                      aria-label="Close dialog"
                    >
                      <X size={24} />
                    </button>
                  </div>
                  <form onSubmit={editingCompetition ? handleUpdate : handleCreate} className="space-y-4">
                      <Input 
                        placeholder="Title *" 
                        value={newTitle} 
                        onChange={e => setNewTitle(e.target.value)} 
                        required 
                        aria-label="Competition title"
                      />
                      <Input 
                        placeholder="Theme *" 
                        value={newTheme} 
                        onChange={e => setNewTheme(e.target.value)} 
                        required 
                        aria-label="Competition theme"
                      />
                      <TextArea 
                        placeholder="Description *" 
                        value={newDescription} 
                        onChange={e => setNewDescription(e.target.value)} 
                        required 
                        rows={4}
                        aria-label="Competition description"
                      />
                      <TextArea 
                        placeholder="Problem Statement (Optional)" 
                        value={newProblemStatement} 
                        onChange={e => setNewProblemStatement(e.target.value)} 
                        rows={3}
                        aria-label="Problem statement"
                      />
                      <TextArea 
                        placeholder="Evaluation Criteria (Optional)" 
                        value={newEvaluationCriteria} 
                        onChange={e => setNewEvaluationCriteria(e.target.value)} 
                        rows={3}
                        aria-label="Evaluation criteria"
                      />
                      <div className="grid grid-cols-2 gap-4">
                          <Input 
                            type="date" 
                            value={newStartDate} 
                            onChange={e => setNewStartDate(e.target.value)} 
                            required 
                            aria-label="Start date"
                          />
                          <Input 
                            type="date" 
                            value={newEndDate} 
                            onChange={e => setNewEndDate(e.target.value)} 
                            required 
                            aria-label="End date"
                          />
                      </div>
                      <div className="flex justify-end gap-3 pt-2">
                        <Button 
                          type="button"
                          variant="ghost"
                          onClick={() => {
                            setView('LIST');
                            resetForm();
                          }}
                        >
                          Cancel
                        </Button>
                        <Button type="submit" className="w-auto">
                          {editingCompetition ? 'Update Competition' : 'Create Competition'}
                        </Button>
                      </div>
                  </form>
               </Card>
             </div>
          )}

          {/* Challenge Board Section */}
          <section className="mb-12 bg-yellow-50 rounded-3xl p-6 md:p-8 border-2 border-yellow-200">
             <div className="flex justify-between items-center mb-8">
                <div>
                  <h2 className="text-1xl md:text-2xl font-bold text-slate-900 mb-2">Active Challenges</h2>
                  <p className="text-slate-600">Join ongoing competitions and make a difference</p>
                </div>
                {currentUser?.role === UserRole.ORGANIZER && (
                   <Button 
                      onClick={() => {
                        resetForm();
                        setView('CREATE');
                      }} 
                      className="bg-blue-600 hover:bg-blue-700 text-white border-none shadow-md hover:shadow-lg transition-all px-6 py-3"
                      aria-label="Create new competition"
                   >
                      <Plus size={20} className="mr-2" /> New Challenge
                   </Button>
                )}
             </div>

             <div className="space-y-6">
                {loading ? <Loader /> : (
                  activeChallenges.length === 0 ? (
                    <div className="text-center py-12 bg-white rounded-xl border border-slate-200 text-slate-500">
                      No active competitions found. {currentUser?.role === UserRole.ORGANIZER && 'Be the first to create one!'}
                    </div>
                  ) : (
                    activeChallenges.map(comp => (
                      <Card 
                        key={comp.id} 
                        className="group bg-white rounded-2xl p-0 overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 border-2 border-slate-200 hover:border-blue-400 mb-6"
                        role="article"
                        aria-label={`Competition: ${comp.title}`}
                      >
                        <div className="grid md:grid-cols-3 gap-0">
                          {/* Image */}
                          <div className="md:col-span-1 relative overflow-hidden">
                            <div 
                              className="bg-cover bg-center h-full min-h-[300px] relative cursor-pointer group-hover:scale-105 transition-transform duration-300"
                              style={{ backgroundImage: `url(${getAssetUrl(`/assets/images/competitions/${comp.imgPath}`)})` }}
                              onClick={() => { setSelectedComp(comp); setView('DETAILS'); }}
                              role="button"
                              tabIndex={0}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  setSelectedComp(comp);
                                  setView('DETAILS');
                                }
                              }}
                              aria-label={`View details for ${comp.title}`}
                            >
                              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent"></div>
                              <div className="absolute top-4 left-4">
                                <Badge color="white" className="bg-white/90 text-slate-700 shadow-md">
                                  <Users size={14} className="mr-1" aria-hidden="true" /> {comp.participantsCount} participants
                                </Badge>
                              </div>
                              <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                                <div className="flex flex-wrap gap-2 mb-2">
                                  <Badge color="blue" className="bg-blue-500/90 text-white text-xs">
                                    {comp.theme.split(' ')[0]}
                                  </Badge>
                                </div>
                                <h3 className="text-xl font-bold leading-tight line-clamp-2">{comp.title}</h3>
                              </div>
                            </div>
                          </div>
                          
                          {/* Content */}
                          <div className="md:col-span-2 p-6 md:p-8 flex flex-col">
                            <div className="flex justify-between items-start mb-4">
                              <div className="flex-1">
                                <div className="flex items-center gap-3 mb-3 flex-wrap">
                                  <Badge color={getStatusColor(comp.status)} className="text-xs font-semibold">
                                    {comp.status}
                                  </Badge>
                                  <Badge color="gray" className="text-xs">
                                    {comp.stage}
                                  </Badge>
                                </div>
                                <h3 className="text-2xl font-bold text-slate-900 mb-2">{comp.title}</h3>
                                <div className="text-sm text-slate-500 mb-3 flex items-center gap-2">
                                  <span>Posted by: <strong>{comp.organizerName || `User ${comp.organizerId}`}</strong></span>
                                  <span className="text-slate-300">•</span>
                                  <span className="flex items-center gap-1">
                                    <Calendar size={14} aria-hidden="true" />
                                    {new Date(comp.startDate).toLocaleDateString()} - {new Date(comp.endDate).toLocaleDateString()}
                                  </span>
                                </div>
                                <p className="text-slate-700 leading-relaxed mb-4 line-clamp-3">
                                  {comp.description}
                                </p>
                              </div>
                              {currentUser && (currentUser.id === comp.organizerId || currentUser.role === UserRole.ORGANIZER) && (
                                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                  <button 
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleEdit(comp);
                                    }}
                                    className="p-2 hover:bg-blue-50 rounded-lg text-blue-600 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-300"
                                    aria-label={`Edit ${comp.title}`}
                                  >
                                    <Edit2 size={18} />
                                  </button>
                                  <button 
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDelete(comp.id);
                                    }}
                                    className="p-2 hover:bg-red-50 rounded-lg text-red-600 transition-colors focus:outline-none focus:ring-2 focus:ring-red-300"
                                    aria-label={`Delete ${comp.title}`}
                                  >
                                    <Trash2 size={18} />
                                  </button>
                                </div>
                              )}
                            </div>
                            
                            <div className="py-4 mb-4 border-t border-slate-100">
                              <StageStepper stage={comp.stage} />
                            </div>

                            <div className="flex gap-3 justify-end mt-auto">
                              <Button 
                                onClick={() => { setSelectedComp(comp); setView('TEAM_FINDER'); }}
                                variant="outline"
                                className="border-blue-600 text-blue-600 hover:bg-blue-50 font-semibold"
                                aria-label={`Join or form a team for ${comp.title}`}
                              >
                                Join Team
                              </Button>
                              <Button 
                                onClick={() => { setSelectedComp(comp); setView('DETAILS'); }}
                                className="bg-blue-600 hover:bg-blue-700 text-white border-none font-semibold shadow-md hover:shadow-lg transition-all"
                                aria-label={`View details for ${comp.title}`}
                              >
                                View Details
                              </Button>
                            </div>
                          </div>
                        </div>
                      </Card>
                    ))
                  )
                )}
             </div>
          </section>

          {/* Past Competitions */}
          {pastChallenges.length > 0 && (
            <section className="mb-12">
               <div className="mb-8">
                 <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">Past Competitions</h2>
                 <p className="text-slate-600">Explore completed challenges and their outcomes</p>
               </div>
               <div className="grid md:grid-cols-3 gap-6">
                  {pastChallenges.map(comp => (
                     <Card 
                       key={comp.id} 
                       className="group bg-white rounded-xl shadow-md border-2 border-slate-200 overflow-hidden hover:shadow-xl hover:border-blue-400 transition-all duration-300 cursor-pointer"
                       onClick={() => { setSelectedComp(comp); setView('DETAILS'); }}
                       role="button"
                       tabIndex={0}
                       onKeyDown={(e) => {
                         if (e.key === 'Enter' || e.key === ' ') {
                           e.preventDefault();
                           setSelectedComp(comp);
                           setView('DETAILS');
                         }
                       }}
                       aria-label={`View past competition: ${comp.title}`}
                     >
                        <div 
                          className="h-40 bg-cover bg-center w-full relative group-hover:scale-105 transition-transform duration-300"
                          style={{ backgroundImage: `url(/assets/images/competitions/${comp.imgPath})` }}
                        >
                          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
                          <div className="absolute top-3 right-3">
                            <Badge color={getStatusColor(comp.status)} className="text-xs bg-white/90">
                              {comp.status}
                            </Badge>
                          </div>
                        </div>
                        <div className="p-5">
                           <h3 className="font-bold text-slate-900 text-base mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">{comp.title}</h3>
                           <p className="text-sm text-slate-500 mb-3">{comp.theme}</p>
                           <div className="flex items-center gap-2 text-xs text-slate-400">
                             <Calendar size={14} aria-hidden="true" />
                             <span>Ended {new Date(comp.endDate).toLocaleDateString()}</span>
                           </div>
                        </div>
                     </Card>
                  ))}
               </div>
            </section>
          )}

 {/* Quick Downloads Section */}
 <section className="max-w-7xl mx-auto px-4 mb-8">
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-3xl p-8 md:p-10 shadow-lg border-2 border-blue-200">
             <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-2 flex items-center gap-3">
                <Download size={28} className="text-blue-600" aria-hidden="true" />
                Quick Downloads
             </h2>
             <p className="text-slate-600 mb-6">Download helpful guides and resources for this competition</p>
             <div className="grid md:grid-cols-2 gap-4">
                <a
                   href={getAssetUrl('/assets/downloads/competitions/guide1.pdf')}
                   download
                   target="_blank"
                   rel="noopener noreferrer"
                   className="group bg-white rounded-xl p-6 border-2 border-slate-200 hover:border-blue-500 hover:shadow-xl transition-all duration-300 flex items-center gap-4"
                   aria-label="Download Competition Guide 1"
                >
                   <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                      <FileText size={24} className="text-blue-600" aria-hidden="true" />
                   </div>
                   <div className="flex-1">
                      <h3 className="font-bold text-slate-900 text-lg mb-1 group-hover:text-blue-600 transition-colors">
                        Accessible Hackathon Participation Guide
                      </h3>
                      <p className="text-sm text-slate-600">Essential information and guidelines</p>
                   </div>
                   <Download size={20} className="text-slate-400 group-hover:text-blue-600 transition-colors" aria-hidden="true" />
                </a>
                <a
                   href={getAssetUrl('/assets/downloads/competitions/guide2.pdf')}
                   download
                   target="_blank"
                   rel="noopener noreferrer"
                   className="group bg-white rounded-xl p-6 border-2 border-slate-200 hover:border-blue-500 hover:shadow-xl transition-all duration-300 flex items-center gap-4"
                   aria-label="Download Competition Guide 2"
                >
                   <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                      <FileText size={24} className="text-blue-600" aria-hidden="true" />
                   </div>
                   <div className="flex-1">
                      <h3 className="font-bold text-slate-900 text-lg mb-1 group-hover:text-blue-600 transition-colors">
                        How to Win an Online Hackathon
                      </h3>
                      <p className="text-sm text-slate-600">Additional resources and tips</p>
                   </div>
                   <Download size={20} className="text-slate-400 group-hover:text-blue-600 transition-colors" aria-hidden="true" />
                </a>
             </div>
          </div>
       </section>

          {/* CTAs */}
          <section className="grid md:grid-cols-2 gap-6 mb-8">
             <Card className="bg-yellow-400 rounded-2xl p-8 md:p-10 text-white shadow-xl hover:shadow-2xl transition-all duration-300 cursor-pointer group border-0">
                <div className="space-y-4">
                  <h3 className="text-2xl md:text-3xl font-bold text-gray-700">Want to raise your own challenge?</h3>
                  <p className="text-lg font-semibold opacity-90 group-hover:opacity-100 transition-opacity text-gray-700">Share your topic here and inspire the community.</p>
                  <div className="pt-2">
                    <span className="text-gray-700 inline-flex items-center gap-2 font-bold text-lg group-hover:translate-x-2 transition-transform">
                      Get Started <ArrowLeft className="rotate-180" size={20} aria-hidden="true" />
                    </span>
                  </div>
                </div>
             </Card>
             <Card className="bg-gradient-to-br from-indigo-600 to-indigo-700 rounded-2xl p-8 md:p-10 text-white shadow-xl hover:shadow-2xl transition-all duration-300 cursor-pointer group border-0">
                <div className="space-y-4">
                  <h3 className="text-2xl md:text-3xl font-bold">Want to help bring these ideas to life?</h3>
                  <p className="text-lg font-semibold opacity-90 group-hover:opacity-100 transition-opacity">Join us as a sponsor and support innovation.</p>
                  <div className="pt-2">
                    <span className="inline-flex items-center gap-2 font-bold text-lg group-hover:translate-x-2 transition-transform">
                      Become a Sponsor <ArrowLeft className="rotate-180" size={20} aria-hidden="true" />
                    </span>
                  </div>
                </div>
             </Card>
          </section>

          
        </div>
      </div>
    );
  }

  // 2. DETAILS VIEW (AND SUB-VIEWS)
  if (!selectedComp) return null;

  return (
    <div className="min-h-screen bg-slate-50 pb-12 animate-fade-in">
       {/* Breadcrumbs */}
       <div className="max-w-7xl mx-auto px-4 py-6">
         <button 
           onClick={() => {
             setSelectedComp(null);
             setView('LIST');
           }} 
           onKeyDown={(e) => {
             if (e.key === 'Enter' || e.key === ' ') {
               e.preventDefault();
               setSelectedComp(null);
               setView('LIST');
             }
           }}
           className="flex items-center gap-2 text-slate-600 hover:text-blue-600 font-semibold mb-4 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-300 rounded-lg px-2"
           aria-label="Back to competitions list"
         >
           <ArrowLeft size={20} aria-hidden="true" /> Back to Competitions
         </button>
       </div>

       <div className="max-w-7xl mx-auto px-4">
         {/* Header Info */}
         <div className="bg-white rounded-3xl p-8 md:p-10 mb-8 shadow-lg border-2 border-slate-200">
            <div className="flex justify-between items-start mb-8">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-4 flex-wrap">
                  <Badge color={getStatusColor(selectedComp.status)} className="text-sm font-semibold">
                    {selectedComp.status}
                  </Badge>
                  <Badge color="blue" className="text-sm">{selectedComp.stage}</Badge>
                </div>
                <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4 leading-tight">{selectedComp.title}</h1>
                <div className="flex items-center gap-4 text-slate-600 mb-3 flex-wrap">
                  <span className="flex items-center gap-2">
                    <strong>Raised by:</strong> {selectedComp.organizerName || `User ${selectedComp.organizerId}`}
                  </span>
                  <span className="text-slate-300">•</span>
                  <span className="flex items-center gap-2 text-slate-500">
                    <Calendar size={18} aria-hidden="true" />
                    {new Date(selectedComp.startDate).toLocaleDateString()} - {new Date(selectedComp.endDate).toLocaleDateString()}
                  </span>
                </div>
              </div>
              {currentUser && (currentUser.id === selectedComp.organizerId || currentUser.role === UserRole.ORGANIZER) && (
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => handleEdit(selectedComp)}
                  >
                    <Edit2 size={16} className="mr-2" /> Edit
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleDelete(selectedComp.id)}
                    className="text-red-600 border-red-200 hover:bg-red-50"
                  >
                    <Trash2 size={16} className="mr-2" /> Delete
                  </Button>
                </div>
              )}
            </div>

          <div className="grid md:grid-cols-2 gap-8 mb-12">
             <div className="space-y-8">
                <div className="bg-slate-50 rounded-xl p-6 border border-slate-200">
                   <h3 className="text-xl font-bold text-slate-900 mb-3 flex items-center gap-2">
                      <Info size={20} className="text-blue-600" aria-hidden="true" />
                      Problem Statement
                   </h3>
                   <p className="text-slate-700 leading-relaxed">
                      {selectedComp.problemStatement || selectedComp.description}
                   </p>
                </div>
                
                <div className="bg-slate-50 rounded-xl p-6 border border-slate-200">
                   <h3 className="text-xl font-bold text-slate-900 mb-3 flex items-center gap-2">
                      <CheckCircle size={20} className="text-green-600" aria-hidden="true" />
                      Evaluation Criteria
                   </h3>
                   <p className="text-slate-700 whitespace-pre-line leading-relaxed">
                      {selectedComp.evaluationCriteria || 'No specific evaluation criteria provided.'}
                   </p>
                </div>

                <div className="bg-slate-50 rounded-xl p-6 border border-slate-200">
                   <h3 className="text-xl font-bold text-slate-900 mb-3 flex items-center gap-2">
                      <Hand size={20} className="text-purple-600" aria-hidden="true" />
                      Resources Available
                   </h3>
                   <div className="flex flex-wrap gap-3">
                      <Badge color="blue" className="text-sm">Design Templates</Badge>
                      <Badge color="green" className="text-sm">Technical Docs</Badge>
                      <Badge color="orange" className="text-sm">Community Support</Badge>
                   </div>
                </div>
             </div>
             
             {/* Media */}
             <div className="relative">
                <div className="rounded-xl overflow-hidden shadow-lg border-2 border-slate-200">
                  <img 
                    className="w-full h-auto object-cover"
                    src={getAssetUrl(`/assets/images/competitions/${selectedComp.imgPath}`)} 
                    alt={selectedComp.description || selectedComp.title}
                    loading="lazy"
                  />
                </div>
                <div className="mt-4 bg-blue-50 rounded-xl p-4 border border-blue-200">
                  <div className="flex items-center gap-3">
                    <Users size={24} className="text-blue-600" aria-hidden="true" />
                    <div>
                      <div className="font-bold text-slate-900">{selectedComp.participantsCount}</div>
                      <div className="text-sm text-slate-600">Participants</div>
                    </div>
                  </div>
                </div>
             </div>
          </div>

          <div className="px-4">
             <StageStepper stage={selectedComp.stage} />
          </div>
       </div>

       {/* Quick Downloads Section */}
       <div className="max-w-7xl mx-auto px-4 mb-8">
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-3xl p-8 md:p-10 shadow-lg border-2 border-blue-200">
             <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-2 flex items-center gap-3">
                <Download size={28} className="text-blue-600" aria-hidden="true" />
                Quick Downloads
             </h2>
             <p className="text-slate-600 mb-6">Download helpful guides and resources for this competition</p>
             <div className="grid md:grid-cols-2 gap-4">
                <a
                   href={getAssetUrl('/assets/downloads/competitions/guide1.pdf')}
                   download
                   target="_blank"
                   rel="noopener noreferrer"
                   className="group bg-white rounded-xl p-6 border-2 border-slate-200 hover:border-blue-500 hover:shadow-xl transition-all duration-300 flex items-center gap-4"
                   aria-label="Download Competition Guide 1"
                >
                   <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                      <FileText size={24} className="text-blue-600" aria-hidden="true" />
                   </div>
                   <div className="flex-1">
                      <h3 className="font-bold text-slate-900 text-lg mb-1 group-hover:text-blue-600 transition-colors">
                        Accessible Hackathon Participation Guide
                      </h3>
                      <p className="text-sm text-slate-600">Essential information and guidelines</p>
                   </div>
                   <Download size={20} className="text-slate-400 group-hover:text-blue-600 transition-colors" aria-hidden="true" />
                </a>
                <a
                   href={getAssetUrl('/assets/downloads/competitions/guide2.pdf')}
                   download
                   target="_blank"
                   rel="noopener noreferrer"
                   className="group bg-white rounded-xl p-6 border-2 border-slate-200 hover:border-blue-500 hover:shadow-xl transition-all duration-300 flex items-center gap-4"
                   aria-label="Download Competition Guide 2"
                >
                   <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                      <FileText size={24} className="text-blue-600" aria-hidden="true" />
                   </div>
                   <div className="flex-1">
                      <h3 className="font-bold text-slate-900 text-lg mb-1 group-hover:text-blue-600 transition-colors">
                        How to Win an Online Hackathon
                      </h3>
                      <p className="text-sm text-slate-600">Additional resources and tips</p>
                   </div>
                   <Download size={20} className="text-slate-400 group-hover:text-blue-600 transition-colors" aria-hidden="true" />
                </a>
             </div>
          </div>
       </div>

       {/* Sub-View Content */}
       
         {/* A. INTERACTION ZONE (DEFAULT DETAILS BOTTOM) */}
         {view === 'DETAILS' && (
            <div className="bg-white rounded-3xl p-8 md:p-10 shadow-lg border-2 border-slate-200 mb-8">
               <h2 className="text-3xl md:text-4xl font-bold text-center mb-10 text-slate-900">Interaction Zone</h2>
               <div className="grid md:grid-cols-2 gap-6">
                  <Card 
                     className="group bg-gradient-to-br from-blue-50 to-blue-100 border-2 border-blue-200 hover:border-blue-400 hover:shadow-xl transition-all duration-300 cursor-pointer"
                     onClick={() => setView('QA_BOARD')}
                     onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                           e.preventDefault();
                           setView('QA_BOARD');
                        }
                     }}
                     role="button"
                     tabIndex={0}
                     aria-label="Open Q&A board"
                  >
                     <div className="p-6">
                        <div className="flex items-center gap-3 mb-3">
                           <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                              <MessageCircle size={24} className="text-white" aria-hidden="true" />
                           </div>
                           <h3 className="text-xl font-bold text-slate-900">Q&A Board</h3>
                        </div>
                        <p className="text-slate-700 mb-4 leading-relaxed">Ask questions directly to the challenge proposer and get answers from the community.</p>
                        <div className="flex items-center gap-2 text-blue-600 font-semibold group-hover:translate-x-2 transition-transform">
                           <span>Open Q&A</span>
                           <ArrowLeft className="rotate-180" size={18} aria-hidden="true" />
                        </div>
                     </div>
                  </Card>

                  <Card 
                     className="group bg-gradient-to-br from-green-50 to-green-100 border-2 border-green-200 hover:border-green-400 hover:shadow-xl transition-all duration-300 cursor-pointer"
                     onClick={() => setView('TEAM_FINDER')}
                     onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                           e.preventDefault();
                           setView('TEAM_FINDER');
                        }
                     }}
                     role="button"
                     tabIndex={0}
                     aria-label="Find or create a team"
                  >
                     <div className="p-6">
                        <div className="flex items-center gap-3 mb-3">
                           <div className="w-12 h-12 bg-green-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                              <Users size={24} className="text-white" aria-hidden="true" />
                           </div>
                           <h3 className="text-xl font-bold text-slate-900">Team Finder</h3>
                        </div>
                        <p className="text-slate-700 mb-4 leading-relaxed">Find collaborators or join existing teams to work together on solutions.</p>
                        <div className="flex items-center gap-2 text-green-600 font-semibold group-hover:translate-x-2 transition-transform">
                           <span>Find / Create Team</span>
                           <ArrowLeft className="rotate-180" size={18} aria-hidden="true" />
                        </div>
                     </div>
                  </Card>

                  <Card className="bg-slate-200 border-none hover:bg-slate-300 transition-colors">
                     <div className="flex items-center gap-2 mb-2 font-bold text-lg">
                        <PenTool size={20} aria-hidden="true" /> Idea Discussion Thread
                     </div>
                     <p className="text-sm text-slate-600 mb-4">Share early sketches, get feedback, and co-develop concepts.</p>
                     <button 
                        className="font-bold underline text-slate-900 hover:text-blue-600 transition-colors"
                        aria-label="Join the discussion"
                     >
                        → Join the Discussion
                     </button>
                  </Card>

                  <Card className="bg-slate-200 border-none hover:bg-slate-300 transition-colors">
                     <div className="flex items-center gap-2 mb-2 font-bold text-lg">
                        <ImageIcon size={20} aria-hidden="true" /> Prototype Gallery
                     </div>
                     <p className="text-sm text-slate-600 mb-4">Upload images, videos, or audio demos of your prototype.</p>
                     <button 
                        className="font-bold underline text-slate-900 hover:text-blue-600 transition-colors"
                        aria-label="View gallery or upload prototype"
                     >
                        → View Gallery / Upload Prototype
                     </button>
                  </Card>
               </div>
            </div>
         )}

         {/* B. Q&A BOARD */}
         {view === 'QA_BOARD' && (
            <div className="bg-slate-200 rounded-3xl p-8 shadow-sm">
               <div className="flex justify-between items-center mb-8">
                  <h2 className="text-3xl font-bold text-center w-full">Q&A board</h2>
                  <button 
                     onClick={() => setView('DETAILS')}
                     aria-label="Close Q&A board"
                  >
                     <X size={24}/>
                  </button>
               </div>

               <div className="space-y-4 max-w-3xl mx-auto">
                  <div className="bg-white rounded-2xl p-6 h-96 overflow-y-auto space-y-4" role="log" aria-label="Questions and answers">
                     {comments.length === 0 && (
                        <div className="text-center text-slate-400 mt-12">No questions yet. Be the first to ask!</div>
                     )}
                     {comments.map(c => (
                        <div key={c.id} className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                           <div className="text-xs font-bold text-slate-900 mb-1">{c.authorName}</div>
                           <div className="text-sm text-slate-700">{c.text}</div>
                           <div className="text-xs text-slate-400 mt-1">
                              {new Date(c.createdAt).toLocaleDateString()}
                           </div>
                        </div>
                     ))}
                  </div>

                  {currentUser ? (
                     <form onSubmit={handlePostQuestion} className="relative">
                        <Input 
                          value={newQuestion}
                          onChange={e => setNewQuestion(e.target.value)}
                          placeholder="Enter your questions......" 
                          className="rounded-full py-3 pr-12 shadow-sm border-none" 
                          aria-label="Question input"
                        />
                        <button 
                          type="submit"
                          className="absolute right-2 top-1/2 -translate-y-1/2 bg-slate-200 p-2 rounded-full hover:bg-slate-300 transition-colors"
                          aria-label="Submit question"
                        >
                          <Send size={16} />
                        </button>
                     </form>
                  ) : (
                     <div className="text-sm text-slate-500 bg-white p-3 rounded-full text-center">
                        Please log in to ask questions.
                     </div>
                  )}
               </div>
            </div>
         )}

         {/* C. TEAM FINDER */}
         {view === 'TEAM_FINDER' && (
            <div className="space-y-6">
               {teams.length === 0 ? (
                  <div className="text-center py-12 bg-white rounded-xl border border-slate-200 text-slate-500">
                     No active teams found. Be the first to form one!
                  </div>
               ) : (
                  teams.map(team => (
                     <Card key={team.id} className="bg-white rounded-2xl p-8 flex flex-col md:flex-row justify-between items-center shadow-sm gap-6">
                        <div className="flex-1 space-y-3">
                           <div className="grid grid-cols-[140px_1fr] gap-2 items-center">
                              <span className="font-bold text-slate-900 text-lg">Team Name:</span>
                              <span className="text-lg">{team.name}</span>
                           </div>
                           <div className="grid grid-cols-[140px_1fr] gap-2 items-center">
                              <span className="font-bold text-slate-900 text-lg">Goal:</span>
                              <span className="text-lg">{team.goal}</span>
                           </div>
                           <div className="grid grid-cols-[140px_1fr] gap-2 items-center">
                              <span className="font-bold text-slate-900 text-lg">Skills Needed:</span>
                              <div className="flex flex-wrap gap-2">
                                 {team.skillsNeeded.map((skill, idx) => (
                                    <Badge key={idx} color="gray" className="text-xs">{skill}</Badge>
                                 ))}
                              </div>
                           </div>
                           <div className="grid grid-cols-[140px_1fr] gap-2 items-center">
                              <span className="font-bold text-slate-900 text-lg">Members:</span>
                              <div className="flex items-center gap-2">
                                 <span className="text-lg font-bold">{team.members.length}/{team.maxMembers}</span>
                                 <span className="text-slate-500 italic">(Mixed-ability team)</span>
                                 <div className="flex -space-x-2 ml-2" aria-label={`Team members: ${team.members.map(m => m.name).join(', ')}`}>
                                    {team.members.map((m, i) => (
                                       <div 
                                          key={i} 
                                          className="w-8 h-8 rounded-full bg-slate-300 border-2 border-white flex items-center justify-center text-xs font-bold" 
                                          title={m.name}
                                          aria-label={m.name}
                                       >
                                          {m.name.charAt(0)}
                                       </div>
                                    ))}
                                    {team.members.length < team.maxMembers && (
                                       <div className="w-8 h-8 rounded-full bg-slate-200 border-2 border-white" aria-label="Available slot"></div>
                                    )}
                                 </div>
                              </div>
                           </div>
                        </div>

                        <div className="flex flex-col gap-3 min-w-[150px]">
                           <Button 
                              className="bg-blue-500 hover:bg-blue-600 text-white font-bold border-none rounded-full"
                              aria-label={`Join team ${team.name}`}
                           >
                              Join them
                           </Button>
                           <Button 
                              className="bg-slate-300 hover:bg-slate-400 text-slate-900 font-bold border-none rounded-full"
                              aria-label={`View details for team ${team.name}`}
                           >
                              View details
                           </Button>
                        </div>
                     </Card>
                  ))
               )}
            </div>
         )}
       </div>
    </div>
  );
};
