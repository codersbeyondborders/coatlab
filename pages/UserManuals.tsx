import React, { useEffect, useState, useRef } from 'react';
import { BookOpen, Search, Plus, X, Trash2, Edit2, Download, FileText, MessageCircle, Send, Filter, ArrowLeft, ChevronRight, Volume2, VolumeX, Mic, MicOff, Settings, Check, Play, Image, Type, Film, Headphones, Zap, Palette } from 'lucide-react';
import { Button, Card, Badge, Loader, Input, Select, TextArea } from '../components/UI';
import { MockBackend } from '../services/mockBackend';
import { Manual, User, DifficultyRating } from '../types';

interface UserManualsProps {
  currentUser: User | null;
}

export const UserManuals: React.FC<UserManualsProps> = ({ currentUser }) => {
  const [manuals, setManuals] = useState<Manual[]>([]);
  const [allManuals, setAllManuals] = useState<Manual[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDifficulty, setFilterDifficulty] = useState<DifficultyRating | 'all'>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  
  // View State
  const [selectedManual, setSelectedManual] = useState<Manual | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'detail'>('list');
  
  // Create State
  const [isCreating, setIsCreating] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  
  // Edit State
  const [editingManual, setEditingManual] = useState<Manual | null>(null);
  const [editLoading, setEditLoading] = useState(false);

  // Chat State
  const [chatMessages, setChatMessages] = useState<Array<{ role: 'user' | 'bot'; content: string }>>([]);
  const [chatInput, setChatInput] = useState('');
  const [isChatting, setIsChatting] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  
  // Speech State
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingMessageId, setSpeakingMessageId] = useState<number | null>(null);
  const speechSynthesisRef = useRef<SpeechSynthesisUtterance | null>(null);
  
  // Speech Recognition State
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);
  
  // Accessibility Download State
  const [showAccessibilityModal, setShowAccessibilityModal] = useState(false);
  const [accessibilityPrefs, setAccessibilityPrefs] = useState({
    fontSize: 'medium', // small, medium, large, extra-large
    contrast: 'standard', // standard, high
    spacing: 'standard', // compact, standard, expanded
    lineHeight: 'standard', // tight, standard, relaxed
    pageSize: 'a4', // a4, letter
    includeImages: true,
    includeTableOfContents: true
  });
  const modalRef = useRef<HTMLDivElement>(null);
  
  // View Mode State
  const [viewModeType, setViewModeType] = useState<'plain-text' | 'visual-text' | 'static-pictures' | 'illustrations' | 'animation' | 'video' | 'audio'>('visual-text');

  // Form Fields
  const [newTitle, setNewTitle] = useState('');
  const [newDeviceCategory, setNewDeviceCategory] = useState('');
  const [newDifficulty, setNewDifficulty] = useState<DifficultyRating>(DifficultyRating.EASY);
  const [newDownloadUrl, setNewDownloadUrl] = useState('');
  const [newSummary, setNewSummary] = useState('');
  const [newCommonIssues, setNewCommonIssues] = useState('');

  useEffect(() => {
    fetchManuals();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [searchQuery, filterDifficulty, filterCategory, allManuals]);

  useEffect(() => {
    if (selectedManual) {
      // Initialize chat with welcome message
      setChatMessages([{
        role: 'bot',
        content: `Hello! I can help you with questions about "${selectedManual.title}". What would you like to know?`
      }]);
    }
  }, [selectedManual]);

  useEffect(() => {
    // Auto-scroll to bottom of chat
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, isChatting]);

  // Handle ESC key to close accessibility modal
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && showAccessibilityModal) {
        setShowAccessibilityModal(false);
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [showAccessibilityModal]);

  // Focus management for accessibility modal
  useEffect(() => {
    if (showAccessibilityModal && modalRef.current) {
      const firstButton = modalRef.current.querySelector('button');
      firstButton?.focus();
    }
  }, [showAccessibilityModal]);

  const fetchManuals = async () => {
    setLoading(true);
    try {
      const data = await MockBackend.getManuals();
      setAllManuals(data);
      setManuals(data);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...allManuals];

    // Apply search filter
    if (searchQuery.trim()) {
      const lowerQuery = searchQuery.toLowerCase();
      filtered = filtered.filter(m => 
        m.title.toLowerCase().includes(lowerQuery) || 
        m.deviceCategory.toLowerCase().includes(lowerQuery) ||
        m.aiContext.summary.toLowerCase().includes(lowerQuery)
      );
    }

    // Apply difficulty filter
    if (filterDifficulty !== 'all') {
      filtered = filtered.filter(m => m.difficultyRating === filterDifficulty);
    }

    // Apply category filter
    if (filterCategory !== 'all') {
      filtered = filtered.filter(m => m.deviceCategory.toLowerCase() === filterCategory.toLowerCase());
    }

    setManuals(filtered);
  };

  const getUniqueCategories = () => {
    const categories = new Set(allManuals.map(m => m.deviceCategory));
    return Array.from(categories).sort();
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    
    setCreateLoading(true);
    try {
      // Parse common issues from text input (format: "keyword1,keyword2: answer text")
      const issues = newCommonIssues.split('\n').filter(line => line.trim()).map(line => {
        const [keywordsPart, ...answerParts] = line.split(':');
        const keywords = keywordsPart.split(',').map(k => k.trim()).filter(k => k);
        const answer = answerParts.join(':').trim() || 'No answer provided.';
        return { keywords, answer };
      });

      const newManual = await MockBackend.createManual({
        title: newTitle,
        deviceCategory: newDeviceCategory,
        authorId: currentUser.id,
        downloadUrl: newDownloadUrl || '#',
        difficultyRating: newDifficulty,
        description: newSummary, // Use summary as description
        aiContext: {
          summary: newSummary,
          commonIssues: issues.length > 0 ? issues : [
            { keywords: ['help', 'support'], answer: 'Please refer to the manual for detailed instructions.' }
          ]
        }
      });

      setAllManuals(prev => [newManual, ...prev]);
      setManuals(prev => [newManual, ...prev]);
      setIsCreating(false);
      
      // Reset form
      setNewTitle('');
      setNewDeviceCategory('');
      setNewDifficulty(DifficultyRating.EASY);
      setNewDownloadUrl('');
      setNewSummary('');
      setNewCommonIssues('');
    } catch (error) {
      console.error("Failed to create manual", error);
    } finally {
      setCreateLoading(false);
    }
  };

  const handleEdit = (manual: Manual) => {
    setEditingManual(manual);
    setNewTitle(manual.title);
    setNewDeviceCategory(manual.deviceCategory);
    setNewDifficulty(manual.difficultyRating);
    setNewDownloadUrl(manual.downloadUrl);
    setNewSummary(manual.aiContext.summary);
    setNewCommonIssues(manual.aiContext.commonIssues.map(issue => 
      `${issue.keywords.join(', ')}: ${issue.answer}`
    ).join('\n'));
    setIsCreating(true);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !editingManual) return;
    
    setEditLoading(true);
    try {
      // Parse common issues
      const issues = newCommonIssues.split('\n').filter(line => line.trim()).map(line => {
        const [keywordsPart, ...answerParts] = line.split(':');
        const keywords = keywordsPart.split(',').map(k => k.trim()).filter(k => k);
        const answer = answerParts.join(':').trim() || 'No answer provided.';
        return { keywords, answer };
      });

      const updated = await MockBackend.updateManual(editingManual.id, {
        title: newTitle,
        deviceCategory: newDeviceCategory,
        downloadUrl: newDownloadUrl,
        difficultyRating: newDifficulty,
        description: newSummary, // Use summary as description
        aiContext: {
          summary: newSummary,
          commonIssues: issues.length > 0 ? issues : [
            { keywords: ['help', 'support'], answer: 'Please refer to the manual for detailed instructions.' }
          ]
        }
      });

      setAllManuals(prev => prev.map(m => m.id === updated.id ? updated : m));
      setManuals(prev => prev.map(m => m.id === updated.id ? updated : m));
      if (selectedManual?.id === updated.id) {
        setSelectedManual(updated);
      }
      setIsCreating(false);
      setEditingManual(null);
      
      // Reset form
      setNewTitle('');
      setNewDeviceCategory('');
      setNewDifficulty(DifficultyRating.EASY);
      setNewDownloadUrl('');
      setNewSummary('');
      setNewCommonIssues('');
    } catch (error) {
      console.error("Failed to update manual", error);
    } finally {
      setEditLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this manual?")) return;
    try {
      await MockBackend.deleteManual(id);
      setAllManuals(prev => prev.filter(m => m.id !== id));
      setManuals(prev => prev.filter(m => m.id !== id));
      if (selectedManual?.id === id) {
        setSelectedManual(null);
        setViewMode('list');
      }
      if (editingManual?.id === id) {
        setIsCreating(false);
        setEditingManual(null);
      }
    } catch (error) {
      console.error("Failed to delete", error);
    }
  };

  const getDifficultyColor = (difficulty: DifficultyRating) => {
    switch (difficulty) {
      case DifficultyRating.EASY: return 'green';
      case DifficultyRating.INTERMEDIATE: return 'yellow';
      case DifficultyRating.ADVANCED: return 'red';
      default: return 'gray';
    }
  };

  const getDifficultyLabel = (difficulty: DifficultyRating) => {
    switch (difficulty) {
      case DifficultyRating.EASY: return 'Beginner';
      case DifficultyRating.INTERMEDIATE: return 'Intermediate';
      case DifficultyRating.ADVANCED: return 'Advanced';
      default: return difficulty;
    }
  };

  const handleOpenManual = (manual: Manual) => {
    setSelectedManual(manual);
    setViewMode('detail');
  };

  const handleCloseManual = () => {
    stopSpeaking(); // Stop any ongoing speech when closing
    setSelectedManual(null);
    setViewMode('list');
    setChatMessages([]);
    setChatInput('');
  };

  // Initialize Speech Recognition
  useEffect(() => {
    // Check if browser supports speech recognition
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
        setChatInput(prev => prev + (prev ? ' ' : '') + transcript);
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
    
    // Cleanup
    return () => {
      stopSpeaking();
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const handleChatSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !selectedManual || isChatting) return;

    // Stop listening if active
    if (isListening) {
      stopListening();
    }

    const userMessage = chatInput.trim();
    setChatInput('');
    setChatMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsChatting(true);

    try {
      const response = await MockBackend.chatWithManual(selectedManual.id, userMessage);
      const newMessage = { role: 'bot' as const, content: response };
      setChatMessages(prev => [...prev, newMessage]);
      
      // Automatically read the bot's response aloud
      setTimeout(() => {
        speakText(response);
      }, 500); // Small delay to ensure message is rendered
    } catch (error) {
      const errorMessage = 'Sorry, I encountered an error. Please try again.';
      setChatMessages(prev => [...prev, { 
        role: 'bot', 
        content: errorMessage
      }]);
    } finally {
      setIsChatting(false);
    }
  };

  // Speech Functions
  const speakText = (text: string, messageId?: number) => {
    // Stop any ongoing speech
    if (speechSynthesisRef.current) {
      window.speechSynthesis.cancel();
    }

    if (!text.trim()) return;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;
    
    utterance.onstart = () => {
      setIsSpeaking(true);
      if (messageId !== undefined) {
        setSpeakingMessageId(messageId);
      }
    };
    
    utterance.onend = () => {
      setIsSpeaking(false);
      setSpeakingMessageId(null);
      speechSynthesisRef.current = null;
    };
    
    utterance.onerror = () => {
      setIsSpeaking(false);
      setSpeakingMessageId(null);
      speechSynthesisRef.current = null;
    };

    speechSynthesisRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
    setSpeakingMessageId(null);
    speechSynthesisRef.current = null;
  };

  const handleReadSummary = () => {
    if (!selectedManual) return;
    const summaryText = `${selectedManual.title}. ${selectedManual.aiContext.summary}`;
    speakText(summaryText);
  };

  const handleReadMessage = (messageId: number, content: string) => {
    if (speakingMessageId === messageId && isSpeaking) {
      stopSpeaking();
    } else {
      speakText(content, messageId);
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

  // Accessibility Download Functions
  const handleDownloadAccessiblePDF = () => {
    if (!selectedManual) return;
    
    // In a real application, this would generate a PDF with the selected accessibility preferences
    // For now, we'll simulate this by creating a download link with preferences as query params
    const params = new URLSearchParams({
      fontSize: accessibilityPrefs.fontSize,
      contrast: accessibilityPrefs.contrast,
      spacing: accessibilityPrefs.spacing,
      lineHeight: accessibilityPrefs.lineHeight,
      pageSize: accessibilityPrefs.pageSize,
      includeImages: accessibilityPrefs.includeImages.toString(),
      includeTableOfContents: accessibilityPrefs.includeTableOfContents.toString(),
      manualId: selectedManual.id
    });
    
    // Create a download link (in production, this would call a backend API to generate the PDF)
    const downloadUrl = `${selectedManual.downloadUrl}?${params.toString()}`;
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = `${selectedManual.title.replace(/\s+/g, '_')}_accessible.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Close modal after download
    setShowAccessibilityModal(false);
    
    // Show success message (optional)
    alert(`Downloading accessible PDF with your preferences:\n- Font Size: ${accessibilityPrefs.fontSize}\n- Contrast: ${accessibilityPrefs.contrast}\n- Spacing: ${accessibilityPrefs.spacing}`);
  };

  // Detail View (Full Screen)
  if (viewMode === 'detail' && selectedManual) {
    return (
      <div className="min-h-screen bg-slate-50">
        {/* Header */}
        <div className="bg-white border-b border-slate-200 sticky top-20 z-30">
          <div className="max-w-7xl mx-auto px-4 py-4">
            <button
              onClick={handleCloseManual}
              className="flex items-center gap-2 text-slate-600 hover:text-slate-900 font-bold mb-4 transition-colors"
              aria-label="Back to manuals list"
            >
              <ArrowLeft size={20} /> Back to Manuals
            </button>
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-3xl font-bold text-slate-900 mb-2">{selectedManual.title}</h1>
                <div className="flex items-center gap-3">
                  <Badge color={getDifficultyColor(selectedManual.difficultyRating)}>
                    {getDifficultyLabel(selectedManual.difficultyRating)}
                  </Badge>
                  <span className="text-slate-600">Category: {selectedManual.deviceCategory}</span>
                </div>
              </div>
              {currentUser && (
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      handleCloseManual();
                      handleEdit(selectedManual);
                    }}
                  >
                    <Edit2 size={16} className="mr-2" /> Edit
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleDelete(selectedManual.id)}
                    className="text-red-600 border-red-200 hover:bg-red-50"
                  >
                    <Trash2 size={16} className="mr-2" /> Delete
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Main Content - Split View */}
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Left: Manual Details */}
            <div className="space-y-6">
              {/* View Mode Selector */}
              <Card className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200">
                <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <Palette size={20} className="text-blue-600" /> View Options
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
                    onClick={() => setViewModeType('plain-text')}
                    className={`p-3 rounded-lg border-2 transition-all flex flex-col items-center gap-2 ${
                      viewModeType === 'plain-text'
                        ? 'border-blue-600 bg-blue-100 text-blue-700'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50'
                    }`}
                    aria-pressed={viewModeType === 'plain-text'}
                    title="Plain Text View"
                  >
                    <Type size={20} />
                    <span className="text-xs font-medium">Plain Text</span>
                  </button>
                  <button
                    onClick={() => setViewModeType('visual-text')}
                    className={`p-3 rounded-lg border-2 transition-all flex flex-col items-center gap-2 ${
                      viewModeType === 'visual-text'
                        ? 'border-blue-600 bg-blue-100 text-blue-700'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50'
                    }`}
                    aria-pressed={viewModeType === 'visual-text'}
                    title="Visual Text with Pictures"
                  >
                    <FileText size={20} />
                    <span className="text-xs font-medium">Text + Images</span>
                  </button>
                  <button
                    onClick={() => setViewModeType('static-pictures')}
                    className={`p-3 rounded-lg border-2 transition-all flex flex-col items-center gap-2 ${
                      viewModeType === 'static-pictures'
                        ? 'border-blue-600 bg-blue-100 text-blue-700'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50'
                    }`}
                    aria-pressed={viewModeType === 'static-pictures'}
                    title="Static Pictures"
                  >
                    <Image size={20} />
                    <span className="text-xs font-medium">Pictures</span>
                  </button>
                  <button
                    onClick={() => setViewModeType('illustrations')}
                    className={`p-3 rounded-lg border-2 transition-all flex flex-col items-center gap-2 ${
                      viewModeType === 'illustrations'
                        ? 'border-blue-600 bg-blue-100 text-blue-700'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50'
                    }`}
                    aria-pressed={viewModeType === 'illustrations'}
                    title="Illustrations"
                  >
                    <Palette size={20} />
                    <span className="text-xs font-medium">Illustrations</span>
                  </button>
                  <button
                    onClick={() => setViewModeType('animation')}
                    className={`p-3 rounded-lg border-2 transition-all flex flex-col items-center gap-2 ${
                      viewModeType === 'animation'
                        ? 'border-blue-600 bg-blue-100 text-blue-700'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50'
                    }`}
                    aria-pressed={viewModeType === 'animation'}
                    title="Animation"
                  >
                    <Zap size={20} />
                    <span className="text-xs font-medium">Animation</span>
                  </button>
                  <button
                    onClick={() => setViewModeType('video')}
                    className={`p-3 rounded-lg border-2 transition-all flex flex-col items-center gap-2 ${
                      viewModeType === 'video'
                        ? 'border-blue-600 bg-blue-100 text-blue-700'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50'
                    }`}
                    aria-pressed={viewModeType === 'video'}
                    title="Video"
                  >
                    <Film size={20} />
                    <span className="text-xs font-medium">Video</span>
                  </button>
                  <button
                    onClick={() => setViewModeType('audio')}
                    className={`p-3 rounded-lg border-2 transition-all flex flex-col items-center gap-2 ${
                      viewModeType === 'audio'
                        ? 'border-blue-600 bg-blue-100 text-blue-700'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50'
                    }`}
                    aria-pressed={viewModeType === 'audio'}
                    title="Audio"
                  >
                    <Headphones size={20} />
                    <span className="text-xs font-medium">Audio</span>
                  </button>
                </div>
              </Card>

              {/* Content based on view mode */}
              {viewModeType === 'plain-text' && (
                <Card className="p-6">
                  <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <Type size={24} className="text-blue-600" /> Plain Text View
                  </h2>
                  <div className="prose prose-slate max-w-none">
                    <div className="text-slate-700 leading-relaxed whitespace-pre-wrap space-y-4">
                      <h3 className="text-lg font-bold text-slate-900">{selectedManual.title}</h3>
                      <p className="text-base">{selectedManual.aiContext.summary}</p>
                      <div className="border-t border-slate-200 pt-4">
                        <h4 className="font-bold text-slate-900 mb-2">Device Category:</h4>
                        <p>{selectedManual.deviceCategory}</p>
                        <h4 className="font-bold text-slate-900 mb-2 mt-4">Difficulty Level:</h4>
                        <p>{getDifficultyLabel(selectedManual.difficultyRating)}</p>
                      </div>
                      <div className="border-t border-slate-200 pt-4">
                        <h4 className="font-bold text-slate-900 mb-2">Common Issues:</h4>
                        {selectedManual.aiContext.commonIssues.map((issue, idx) => (
                          <div key={idx} className="mb-4">
                            <p className="font-semibold">Keywords: {issue.keywords.join(', ')}</p>
                            <p className="ml-4">{issue.answer}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </Card>
              )}

              {viewModeType === 'visual-text' && (
                <Card className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                      <FileText size={24} className="text-blue-600" /> Overview
                    </h2>
                    <Button
                      onClick={isSpeaking && speakingMessageId === null ? stopSpeaking : handleReadSummary}
                      variant="outline"
                      className="flex items-center gap-2"
                      aria-label="Read summary aloud"
                    >
                      {isSpeaking && speakingMessageId === null ? (
                        <>
                          <VolumeX size={18} /> Stop
                        </>
                      ) : (
                        <>
                          <Volume2 size={18} /> Read Summary
                        </>
                      )}
                    </Button>
                  </div>
                  <div className="space-y-4">
                    <div className="bg-slate-100 rounded-lg p-4 mb-4 flex items-center justify-center min-h-[200px]">
                      <Image size={48} className="text-slate-400" />
                      <span className="ml-3 text-slate-500">Manual Image Placeholder</span>
                    </div>
                    <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">
                      {selectedManual.aiContext.summary}
                    </p>
                  </div>
                </Card>
              )}

              {viewModeType === 'static-pictures' && (
                <Card className="p-6">
                  <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <Image size={24} className="text-blue-600" /> Static Pictures View
                  </h2>
                  <div className="space-y-4">
                    <div className="bg-slate-100 rounded-lg p-8 flex flex-col items-center justify-center min-h-[300px]">
                      <Image size={64} className="text-slate-400 mb-4" />
                      <p className="text-slate-500 text-center">Step-by-step visual guide with static images</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      {[1, 2, 3, 4].map((num) => (
                        <div key={num} className="bg-slate-100 rounded-lg p-6 flex items-center justify-center min-h-[150px]">
                          <span className="text-slate-400">Image {num}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </Card>
              )}

              {viewModeType === 'illustrations' && (
                <Card className="p-6">
                  <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <Palette size={24} className="text-blue-600" /> Illustrations View
                  </h2>
                  <div className="space-y-4">
                    <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg p-8 flex flex-col items-center justify-center min-h-[300px] border-2 border-purple-200">
                      <Palette size={64} className="text-purple-400 mb-4" />
                      <p className="text-slate-600 text-center font-medium">Illustrated diagrams and drawings</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      {[1, 2].map((num) => (
                        <div key={num} className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-6 flex items-center justify-center min-h-[200px] border-2 border-blue-200">
                          <span className="text-blue-400">Illustration {num}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </Card>
              )}

              {viewModeType === 'animation' && (
                <Card className="p-6">
                  <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <Zap size={24} className="text-blue-600" /> Animation View
                  </h2>
                  <div className="space-y-4">
                    <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-lg p-8 flex flex-col items-center justify-center min-h-[400px] border-2 border-yellow-200">
                      <Zap size={64} className="text-yellow-500 mb-4 animate-pulse" />
                      <p className="text-slate-600 text-center font-medium mb-4">Animated step-by-step instructions</p>
                      <Button className="flex items-center gap-2">
                        <Play size={18} /> Play Animation
                      </Button>
                    </div>
                    <div className="bg-slate-50 rounded-lg p-4">
                      <p className="text-sm text-slate-600">
                        <strong>Note:</strong> Animations provide visual demonstrations of assembly, maintenance, or operation procedures.
                      </p>
                    </div>
                  </div>
                </Card>
              )}

              {viewModeType === 'video' && (
                <Card className="p-6">
                  <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <Film size={24} className="text-blue-600" /> Video View
                  </h2>
                  <div className="space-y-4">
                    <div className="bg-slate-900 rounded-lg p-8 flex flex-col items-center justify-center min-h-[400px] relative overflow-hidden">
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-20 h-20 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
                      </div>
                      <Film size={64} className="text-white mb-4 relative z-10" />
                      <p className="text-white text-center font-medium mb-4 relative z-10">Video Tutorial</p>
                      <Button className="flex items-center gap-2 bg-white text-slate-900 hover:bg-slate-100 relative z-10">
                        <Play size={18} /> Play Video
                      </Button>
                    </div>
                    <div className="bg-slate-50 rounded-lg p-4">
                      <p className="text-sm text-slate-600">
                        <strong>Video Content:</strong> Step-by-step video instructions with audio narration and captions.
                      </p>
                    </div>
                  </div>
                </Card>
              )}

              {viewModeType === 'audio' && (
                <Card className="p-6">
                  <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <Headphones size={24} className="text-blue-600" /> Audio View
                  </h2>
                  <div className="space-y-4">
                    <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg p-8 flex flex-col items-center justify-center min-h-[300px] border-2 border-green-200">
                      <Headphones size={64} className="text-green-500 mb-4" />
                      <p className="text-slate-600 text-center font-medium mb-6">Audio narration of manual content</p>
                      <div className="flex gap-3">
                        <Button 
                          onClick={isSpeaking && speakingMessageId === null ? stopSpeaking : handleReadSummary}
                          className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white"
                        >
                          {isSpeaking && speakingMessageId === null ? (
                            <>
                              <VolumeX size={18} /> Stop
                            </>
                          ) : (
                            <>
                              <Play size={18} /> Play Audio
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                    <div className="bg-slate-50 rounded-lg p-4">
                      <p className="text-sm text-slate-600 mb-2">
                        <strong>Audio Content:</strong> Full manual narration with clear pronunciation and pacing.
                      </p>
                      <div className="mt-3 space-y-2">
                        <div className="flex items-center justify-between text-xs text-slate-500">
                          <span>Duration: ~15 minutes</span>
                          <span>Language: English</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              )}

              <Card className="p-6">
                <h2 className="text-xl font-bold text-slate-900 mb-4">Specifications</h2>
                <dl className="space-y-3">
                  <div>
                    <dt className="font-bold text-slate-700">Device Category</dt>
                    <dd className="text-slate-600">{selectedManual.deviceCategory}</dd>
                  </div>
                  <div>
                    <dt className="font-bold text-slate-700">Difficulty Level</dt>
                    <dd>
                      <Badge color={getDifficultyColor(selectedManual.difficultyRating)}>
                        {getDifficultyLabel(selectedManual.difficultyRating)}
                      </Badge>
                    </dd>
                  </div>
                </dl>
              </Card>

              {/* Download Section - Outside Specifications */}
              {selectedManual.downloadUrl && selectedManual.downloadUrl !== '#' && (
                <Card className="p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Button
                      onClick={() => window.open(selectedManual.downloadUrl, '_blank')}
                      variant="primary"
                      href={selectedManual.downloadUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Download manual PDF"
                      className="flex items-center justify-center gap-2 flex-1"
                    >
                      <Download size={20} /> Download Standard PDF
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => setShowAccessibilityModal(true)}
                      className="flex items-center justify-center gap-3 flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors shadow-md hover:shadow-lg"
                      aria-label="Customize accessible PDF download"
                    >
                      <Settings size={20} /> Get Accessible PDF
                    </Button>
                  </div>
                  <p className="text-xs text-slate-500 text-center">
                    Choose standard PDF or customize accessibility options (font size, contrast, spacing, etc.)
                  </p>
                </Card>
              )}

              {/* Accessibility Customization Modal */}
              {showAccessibilityModal && (
                <div 
                  className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in"
                  onClick={() => setShowAccessibilityModal(false)}
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="accessibility-modal-title"
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      setShowAccessibilityModal(false);
                    }
                  }}
                >
                  <Card 
                    ref={modalRef}
                    className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="p-6">
                      <div className="flex justify-between items-center mb-6">
                        <h2 id="accessibility-modal-title" className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                          <Settings size={24} className="text-blue-600" /> Customize Accessible PDF
                        </h2>
                        <button
                          onClick={() => setShowAccessibilityModal(false)}
                          className="text-slate-400 hover:text-slate-600 transition-colors"
                          aria-label="Close accessibility settings"
                        >
                          <X size={24} />
                        </button>
                      </div>

                      <div className="space-y-6">
                        {/* Font Size */}
                        <div>
                          <label className="block text-sm font-bold text-slate-700 mb-3">
                            Font Size
                          </label>
                          <div className="grid grid-cols-4 gap-2">
                            {['small', 'medium', 'large', 'extra-large'].map((size) => (
                              <button
                                key={size}
                                onClick={() => setAccessibilityPrefs(prev => ({ ...prev, fontSize: size }))}
                                className={`px-4 py-3 rounded-lg border-2 transition-all font-medium ${
                                  accessibilityPrefs.fontSize === size
                                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                                    : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50'
                                }`}
                                aria-pressed={accessibilityPrefs.fontSize === size}
                              >
                                {size === 'small' ? 'Small (12pt)' : 
                                 size === 'medium' ? 'Medium (14pt)' :
                                 size === 'large' ? 'Large (18pt)' : 'Extra Large (24pt)'}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Contrast */}
                        <div>
                          <label className="block text-sm font-bold text-slate-700 mb-3">
                            Color Contrast
                          </label>
                          <div className="grid grid-cols-2 gap-2">
                            {['standard', 'high'].map((contrast) => (
                              <button
                                key={contrast}
                                onClick={() => setAccessibilityPrefs(prev => ({ ...prev, contrast }))}
                                className={`px-4 py-3 rounded-lg border-2 transition-all font-medium ${
                                  accessibilityPrefs.contrast === contrast
                                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                                    : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50'
                                }`}
                                aria-pressed={accessibilityPrefs.contrast === contrast}
                              >
                                {contrast === 'standard' ? 'Standard Contrast' : 'High Contrast'}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Spacing */}
                        <div>
                          <label className="block text-sm font-bold text-slate-700 mb-3">
                            Text Spacing
                          </label>
                          <div className="grid grid-cols-3 gap-2">
                            {['compact', 'standard', 'expanded'].map((spacing) => (
                              <button
                                key={spacing}
                                onClick={() => setAccessibilityPrefs(prev => ({ ...prev, spacing }))}
                                className={`px-4 py-3 rounded-lg border-2 transition-all font-medium capitalize ${
                                  accessibilityPrefs.spacing === spacing
                                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                                    : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50'
                                }`}
                                aria-pressed={accessibilityPrefs.spacing === spacing}
                              >
                                {spacing}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Line Height */}
                        <div>
                          <label className="block text-sm font-bold text-slate-700 mb-3">
                            Line Height
                          </label>
                          <div className="grid grid-cols-3 gap-2">
                            {['tight', 'standard', 'relaxed'].map((lineHeight) => (
                              <button
                                key={lineHeight}
                                onClick={() => setAccessibilityPrefs(prev => ({ ...prev, lineHeight }))}
                                className={`px-4 py-3 rounded-lg border-2 transition-all font-medium capitalize ${
                                  accessibilityPrefs.lineHeight === lineHeight
                                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                                    : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50'
                                }`}
                                aria-pressed={accessibilityPrefs.lineHeight === lineHeight}
                              >
                                {lineHeight}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Page Size */}
                        <div>
                          <label className="block text-sm font-bold text-slate-700 mb-3">
                            Page Size
                          </label>
                          <div className="grid grid-cols-2 gap-2">
                            {['a4', 'letter'].map((pageSize) => (
                              <button
                                key={pageSize}
                                onClick={() => setAccessibilityPrefs(prev => ({ ...prev, pageSize }))}
                                className={`px-4 py-3 rounded-lg border-2 transition-all font-medium uppercase ${
                                  accessibilityPrefs.pageSize === pageSize
                                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                                    : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50'
                                }`}
                                aria-pressed={accessibilityPrefs.pageSize === pageSize}
                              >
                                {pageSize}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Additional Options */}
                        <div className="space-y-3">
                          <label className="block text-sm font-bold text-slate-700 mb-3">
                            Additional Options
                          </label>
                          <label className="flex items-center gap-3 p-3 rounded-lg border-2 border-slate-200 hover:border-blue-300 cursor-pointer transition-colors">
                            <input
                              type="checkbox"
                              checked={accessibilityPrefs.includeImages}
                              onChange={(e) => setAccessibilityPrefs(prev => ({ ...prev, includeImages: e.target.checked }))}
                              className="w-5 h-5 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                            />
                            <span className="text-slate-700">Include Images</span>
                          </label>
                          <label className="flex items-center gap-3 p-3 rounded-lg border-2 border-slate-200 hover:border-blue-300 cursor-pointer transition-colors">
                            <input
                              type="checkbox"
                              checked={accessibilityPrefs.includeTableOfContents}
                              onChange={(e) => setAccessibilityPrefs(prev => ({ ...prev, includeTableOfContents: e.target.checked }))}
                              className="w-5 h-5 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                            />
                            <span className="text-slate-700">Include Table of Contents</span>
                          </label>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-3 pt-4 border-t border-slate-200">
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setShowAccessibilityModal(false)}
                            className="flex-1"
                          >
                            Cancel
                          </Button>
                          <Button
                            onClick={handleDownloadAccessiblePDF}
                            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center gap-2"
                            aria-label="Download accessible PDF with selected preferences"
                          >
                            <Download size={20} /> Download Accessible PDF
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Card>
                </div>
              )}

              <Card className="p-6">
                <h2 className="text-xl font-bold text-slate-900 mb-4">Common Issues</h2>
                <div className="space-y-4">
                  {selectedManual.aiContext.commonIssues.map((issue, idx) => (
                    <div key={idx} className="border-l-4 border-blue-500 pl-4 py-2">
                      <div className="flex gap-2 mb-2 flex-wrap">
                        {issue.keywords.map((keyword, kIdx) => (
                          <Badge key={kIdx} color="gray" className="text-xs">#{keyword}</Badge>
                        ))}
                      </div>
                      <p className="text-slate-700">{issue.answer}</p>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            {/* Right: Chat Interface */}
            <div className="lg:sticky lg:top-24 lg:h-[calc(100vh-8rem)]">
              <Card className="h-full flex flex-col p-0">
                <div className="p-6 border-b border-blue-800 bg-blue-800">
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <MessageCircle size={24} className="text-white" /> Chat with Manual
                  </h2>
                  <p className="text-sm text-white mt-1">Ask questions about this manual</p>
                </div>

                {/* Chat Messages */}
                <div className="flex-1 overflow-y-auto p-6 bg-gray-300 space-y-4 min-h-[300px]">
                  {chatMessages.map((msg, idx) => (
                    <div 
                      key={idx} 
                      className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div 
                        className={`max-w-[80%] rounded-xl p-4 ${
                          msg.role === 'user' 
                            ? 'bg-blue-500 text-white' 
                            : 'bg-white text-slate-800 border border-slate-200'
                        }`}
                        role={msg.role === 'user' ? 'user message' : 'assistant message'}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <div className="text-xs font-bold opacity-70">
                            {msg.role === 'user' ? 'You' : 'AI Assistant'}
                          </div>
                          <button
                            onClick={() => handleReadMessage(idx, msg.content)}
                            className={`p-1.5 rounded-lg transition-colors ${
                              msg.role === 'user'
                                ? 'hover:bg-blue-400 text-white'
                                : 'hover:bg-slate-100 text-slate-600'
                            }`}
                            aria-label={speakingMessageId === idx && isSpeaking ? 'Stop reading' : 'Read message aloud'}
                            title={speakingMessageId === idx && isSpeaking ? 'Stop reading' : 'Read message aloud'}
                          >
                            {speakingMessageId === idx && isSpeaking ? (
                              <VolumeX size={14} />
                            ) : (
                              <Volume2 size={14} />
                            )}
                          </button>
                        </div>
                        <div className="whitespace-pre-wrap">{msg.content}</div>
                      </div>
                    </div>
                  ))}
                  
                  {isChatting && (
                    <div className="flex justify-start">
                      <div className="bg-white rounded-xl p-4 border border-slate-200">
                        <div className="flex gap-1 items-center">
                          <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms'}}></span>
                          <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms'}}></span>
                          <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms'}}></span>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  <div ref={chatEndRef} />
                </div>

                {/* Chat Input */}
                <div className="p-6 border-t border-slate-200 bg-white">
                  {currentUser ? (
                    <form onSubmit={handleChatSend} className="flex gap-3">
                      <div className="flex-1 relative">
                        <Input
                          value={chatInput}
                          onChange={(e) => setChatInput(e.target.value)}
                          placeholder={isListening ? "Listening..." : "Ask a question about this manual..."}
                          className="w-full pr-12"
                          disabled={isChatting || isListening}
                          aria-label="Chat input"
                        />
                        {isListening && (
                          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                            <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                            <span className="text-xs text-red-600 font-medium">Listening...</span>
                          </div>
                        )}
                      </div>
                      <Button
                        type="button"
                        onClick={startListening}
                        disabled={isChatting}
                        className={`flex items-center gap-2 ${
                          isListening 
                            ? 'bg-red-500 hover:bg-red-600 text-white' 
                            : 'bg-slate-600 hover:bg-slate-700 text-white'
                        }`}
                        aria-label={isListening ? 'Stop listening' : 'Start voice input'}
                        title={isListening ? 'Stop listening' : 'Start voice input (speech-to-text)'}
                      >
                        {isListening ? <MicOff size={18} /> : <Mic size={18} />}
                      </Button>
                      <Button 
                        type="submit" 
                        disabled={!chatInput.trim() || isChatting || isListening}
                        className="flex items-center gap-2"
                        aria-label="Send message"
                      >
                        <Send size={18} />
                      </Button>
                    </form>
                  ) : (
                    <div className="text-sm text-slate-500 bg-slate-50 p-3 rounded text-center">
                      Please log in to chat with manuals.
                    </div>
                  )}
                  <div className="flex items-center justify-between mt-2">
                    <p className="text-xs text-slate-500">
                      Tip: Try asking about common issues like "battery", "error", or "calibration"
                    </p>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <Mic size={12} />
                      <span>Click mic to speak</span>
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // List View
  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header & Controls */}
        <div className="flex flex-col gap-6 mb-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
            <div>
              <h1 className="text-4xl font-bold text-slate-900">User Manuals</h1>
              <p className="text-slate-600 mt-2">Browse and manage repair guides and device manuals.</p>
            </div>
            
            {currentUser && !isCreating && (
              <Button 
                onClick={() => {
                  setIsCreating(true);
                  setEditingManual(null);
                  setNewTitle('');
                  setNewDeviceCategory('');
                  setNewDifficulty(DifficultyRating.EASY);
                  setNewDownloadUrl('');
                  setNewSummary('');
                  setNewCommonIssues('');
                }} 
                className="flex items-center gap-2"
                aria-label="Add new manual"
              >
                <Plus size={20} /> Add Manual
              </Button>
            )}
          </div>

          {/* Search and Filters */}
          <div className="grid md:grid-cols-3 gap-4">
            <div className="relative md:col-span-2">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
              <Input 
                placeholder="Search manuals by title, device category, or content..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                aria-label="Search manuals"
              />
            </div>
            <div className="flex gap-2">
              <div className="flex-1">
                <Select 
                  value={filterDifficulty} 
                  onChange={e => setFilterDifficulty(e.target.value as DifficultyRating | 'all')}
                  aria-label="Filter by difficulty"
                >
                  <option value="all">All Difficulties</option>
                  <option value={DifficultyRating.EASY}>Beginner</option>
                  <option value={DifficultyRating.INTERMEDIATE}>Intermediate</option>
                  <option value={DifficultyRating.ADVANCED}>Advanced</option>
                </Select>
              </div>
              <div className="flex-1">
                <Select 
                  value={filterCategory} 
                  onChange={e => setFilterCategory(e.target.value)}
                  aria-label="Filter by category"
                >
                  <option value="all">All Categories</option>
                  {getUniqueCategories().map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </Select>
              </div>
            </div>
          </div>
        </div>

      {/* Create/Edit Form */}
      {isCreating && (
        <Card className="border-2 border-blue-100 animate-fade-in">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-slate-900">
              {editingManual ? 'Edit Manual' : 'Add New Manual'}
            </h3>
            <button onClick={() => {
              setIsCreating(false);
              setEditingManual(null);
            }} className="text-slate-400 hover:text-slate-600">
              <X size={24} />
            </button>
          </div>
          
          <form onSubmit={editingManual ? handleUpdate : handleCreate} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="font-bold text-sm text-slate-700">Manual Title *</label>
                <Input 
                  required 
                  value={newTitle} 
                  onChange={e => setNewTitle(e.target.value)} 
                  placeholder="e.g. Whill Model C2 - Maintenance Guide" 
                />
              </div>
              <div className="space-y-2">
                <label className="font-bold text-sm text-slate-700">Device Category *</label>
                <Input 
                  required 
                  value={newDeviceCategory} 
                  onChange={e => setNewDeviceCategory(e.target.value)} 
                  placeholder="e.g. Powerchair, Vision Aid, AAC Device" 
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="font-bold text-sm text-slate-700">Difficulty Rating *</label>
                <Select 
                  value={newDifficulty} 
                  onChange={e => setNewDifficulty(e.target.value as DifficultyRating)}
                >
                  <option value={DifficultyRating.EASY}>Beginner</option>
                  <option value={DifficultyRating.INTERMEDIATE}>Intermediate</option>
                  <option value={DifficultyRating.ADVANCED}>Advanced</option>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="font-bold text-sm text-slate-700">Download URL</label>
                <Input 
                  value={newDownloadUrl} 
                  onChange={e => setNewDownloadUrl(e.target.value)} 
                  placeholder="https://..." 
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="font-bold text-sm text-slate-700">Summary *</label>
              <TextArea 
                required 
                rows={3} 
                value={newSummary} 
                onChange={e => setNewSummary(e.target.value)} 
                placeholder="Brief summary of what this manual covers..." 
              />
            </div>

            <div className="space-y-2">
              <label className="font-bold text-sm text-slate-700">Common Issues (Optional)</label>
              <TextArea 
                rows={4} 
                value={newCommonIssues} 
                onChange={e => setNewCommonIssues(e.target.value)} 
                placeholder="Format: keyword1, keyword2: answer text&#10;Example:&#10;battery, charge, power: The battery is located under the seat...&#10;beep, noise, error: A continuous beeping usually indicates..." 
              />
              <p className="text-xs text-slate-500">
                Enter one issue per line. Format: keywords (comma-separated): answer text
              </p>
            </div>

            <div className="pt-2 flex justify-end gap-3">
              <Button 
                type="button" 
                variant="ghost" 
                onClick={() => {
                  setIsCreating(false);
                  setEditingManual(null);
                }}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={createLoading || editLoading}>
                {editLoading ? 'Updating...' : createLoading ? 'Creating...' : editingManual ? 'Update Manual' : 'Create Manual'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* List Grid */}
      {loading ? <Loader /> : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {manuals.length === 0 ? (
            <div className="col-span-full text-center py-12 bg-white rounded-xl border border-slate-200 border-dashed text-slate-500">
              No manuals found matching your search.
            </div>
          ) : (
            manuals.map(manual => (
              <Card 
                key={manual.id} 
                className="flex flex-col h-full group relative hover:border-blue-300 transition-all hover:-translate-y-1 cursor-pointer"
                onClick={() => handleOpenManual(manual)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleOpenManual(manual);
                  }
                }}
                aria-label={`Open ${manual.title} manual`}
              >
                {currentUser && (
                  <div 
                    className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 z-10"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEdit(manual);
                      }}
                      className="p-2 text-slate-300 hover:text-blue-500 transition-colors bg-white rounded-full shadow-sm"
                      title="Edit Manual"
                      aria-label={`Edit ${manual.title}`}
                    >
                      <Edit2 size={16} />
                    </button>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(manual.id);
                      }}
                      className="p-2 text-slate-300 hover:text-red-500 transition-colors bg-white rounded-full shadow-sm"
                      title="Delete Manual"
                      aria-label={`Delete ${manual.title}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                )}
                
                <div className="flex justify-between items-start mb-4 pr-16">
                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                    <BookOpen className="text-blue-500" size={24} />
                  </div>
                  <Badge color={getDifficultyColor(manual.difficultyRating)}>
                    {getDifficultyLabel(manual.difficultyRating)}
                  </Badge>
                </div>
                
                <h3 className="text-lg font-bold text-slate-900 mb-2">{manual.title}</h3>
                <p className="text-slate-600 mb-2 text-sm">
                  <span className="font-semibold">Category:</span> {manual.deviceCategory}
                </p>
                <p className="text-slate-600 mb-6 flex-1 text-sm leading-relaxed line-clamp-3">
                  {manual.aiContext.summary}
                </p>
                
                <div className="flex justify-between items-center border-t border-slate-100 pt-4 text-sm">
                  <div className="flex items-center gap-2 text-blue-600 font-bold">
                    <span>View Details</span>
                    <ChevronRight size={16} />
                  </div>
                  <div className="text-slate-500">
                    {manual.aiContext.commonIssues.length} common issues
                  </div>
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

