import React, { useEffect, useState, useRef } from 'react';
import { Download, Box, Code, Layout, FileText, Search, Plus, X, Trash2, Star, MessageSquare, Users, BookOpen, Send, Edit2, ArrowLeft, Filter } from 'lucide-react';
import { Button, Card, Badge, Loader, Input, Select, TextArea } from '../components/UI';
import { MockBackend } from '../services/mockBackend';
import { ToolkitComponent, ToolkitCategory, User, Comment } from '../types';
import { getAssetUrl } from '../utils/assets';

interface ToolkitProps {
  currentUser: User | null;
}

export const Toolkit: React.FC<ToolkitProps> = ({ currentUser }) => {
  const [tools, setTools] = useState<ToolkitComponent[]>([]);
  const [allTools, setAllTools] = useState<ToolkitComponent[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Filter State
  const [filterCategory, setFilterCategory] = useState<ToolkitCategory | 'all'>('all');
  const [filterStandard, setFilterStandard] = useState<string>('all');
  
  // Create/Edit State
  const [isCreating, setIsCreating] = useState(false);
  const [editingTool, setEditingTool] = useState<ToolkitComponent | null>(null);
  const [createLoading, setCreateLoading] = useState(false);
  
  // Detail View State (Full Screen)
  const [selectedTool, setSelectedTool] = useState<ToolkitComponent | null>(null);
  const [toolComments, setToolComments] = useState<Comment[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [commenting, setCommenting] = useState(false);
  const commentEndRef = useRef<HTMLDivElement>(null);

  // Interaction Loading States
  const [ratingLoading, setRatingLoading] = useState(false);
  const [collabLoading, setCollabLoading] = useState(false);

  // Form Fields
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<ToolkitCategory>(ToolkitCategory.HARDWARE);
  const [newDesc, setNewDesc] = useState('');
  const [newStandard, setNewStandard] = useState('');
  const [newLink, setNewLink] = useState('');
  const [newGuide, setNewGuide] = useState('');

  useEffect(() => {
    fetchTools();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [searchQuery, filterCategory, filterStandard, allTools]);

  // Fetch comments when tool is selected
  useEffect(() => {
    if (selectedTool) {
      const fetchComments = async () => {
        setCommentsLoading(true);
        try {
          const data = await MockBackend.getComments(selectedTool.id);
          setToolComments(data);
        } finally {
          setCommentsLoading(false);
        }
      };
      fetchComments();
    }
  }, [selectedTool]);

  // Scroll to bottom of comments when new comment is added
  useEffect(() => {
    if (commentEndRef.current) {
      commentEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [toolComments]);

  const fetchTools = async () => {
    setLoading(true);
    try {
      const data = await MockBackend.getToolkit();
      setAllTools(data);
      setTools(data);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...allTools];

    // Apply search filter
    if (searchQuery.trim()) {
      const lowerQuery = searchQuery.toLowerCase();
      filtered = filtered.filter(t => 
        t.name.toLowerCase().includes(lowerQuery) || 
        t.description.toLowerCase().includes(lowerQuery) ||
        t.accessibilityStandard.toLowerCase().includes(lowerQuery) ||
        t.category.toLowerCase().includes(lowerQuery) ||
        (t.keywords && t.keywords.some(k => k.toLowerCase().includes(lowerQuery)))
      );
    }

    // Apply category filter
    if (filterCategory !== 'all') {
      filtered = filtered.filter(t => t.category === filterCategory);
    }

    // Apply standard filter
    if (filterStandard !== 'all') {
      filtered = filtered.filter(t => t.accessibilityStandard.toLowerCase() === filterStandard.toLowerCase());
    }

    setTools(filtered);
  };

  const getUniqueStandards = () => {
    const standards = new Set(allTools.map(t => t.accessibilityStandard));
    return Array.from(standards).sort();
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    
    setCreateLoading(true);
    try {
      const newTool = await MockBackend.createToolkitComponent({
        name: newName,
        category: newCategory,
        description: newDesc,
        accessibilityStandard: newStandard,
        downloadLink: newLink || '#',
        guide: newGuide || ''
      });

      setAllTools(prev => [newTool, ...prev]);
      setTools(prev => [newTool, ...prev]);
      setIsCreating(false);
      resetForm();
    } catch (error) {
      console.error("Failed to create tool", error);
    } finally {
      setCreateLoading(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !editingTool) return;
    
    setCreateLoading(true);
    try {
      const updated = await MockBackend.updateToolkitComponent(editingTool.id, {
        name: newName,
        category: newCategory,
        description: newDesc,
        accessibilityStandard: newStandard,
        downloadLink: newLink || '#',
        guide: newGuide || ''
      });

      setAllTools(prev => prev.map(t => t.id === updated.id ? updated : t));
      setTools(prev => prev.map(t => t.id === updated.id ? updated : t));
      if (selectedTool?.id === updated.id) {
        setSelectedTool(updated);
      }
      setIsCreating(false);
      setEditingTool(null);
      resetForm();
    } catch (error) {
      console.error("Failed to update tool", error);
    } finally {
      setCreateLoading(false);
    }
  };

  const handleEdit = (tool: ToolkitComponent) => {
    setEditingTool(tool);
    setNewName(tool.name);
    setNewCategory(tool.category);
    setNewDesc(tool.description);
    setNewStandard(tool.accessibilityStandard);
    setNewLink(tool.downloadLink);
    setNewGuide(tool.guide || '');
    setIsCreating(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this resource?")) return;
    try {
      await MockBackend.deleteToolkitComponent(id);
      setAllTools(prev => prev.filter(t => t.id !== id));
      setTools(prev => prev.filter(t => t.id !== id));
      if (selectedTool?.id === id) {
        setSelectedTool(null);
      }
    } catch (error) {
      console.error("Failed to delete", error);
    }
  };

  const resetForm = () => {
    setNewName('');
    setNewCategory(ToolkitCategory.HARDWARE);
    setNewDesc('');
    setNewStandard('');
    setNewLink('');
    setNewGuide('');
    setEditingTool(null);
  };

  const handleOpenToolDetail = (tool: ToolkitComponent) => {
    setSelectedTool(tool);
  };

  const handleCloseToolDetail = () => {
    setSelectedTool(null);
    setToolComments([]);
    setNewComment('');
  };

  const handleRate = async (rating: number) => {
    if (!currentUser || !selectedTool) return;
    setRatingLoading(true);
    try {
        const updatedTool = await MockBackend.rateToolkitComponent(selectedTool.id, currentUser.id, rating);
        setSelectedTool(updatedTool);
        setAllTools(prev => prev.map(t => t.id === updatedTool.id ? updatedTool : t));
        setTools(prev => prev.map(t => t.id === updatedTool.id ? updatedTool : t));
    } catch (error) {
        console.error("Rating failed", error);
    } finally {
        setRatingLoading(false);
    }
  };

  const handleCollab = async () => {
    if (!currentUser || !selectedTool) return;
    setCollabLoading(true);
    try {
        const isCollab = selectedTool.collaboratorIds.includes(currentUser.id);
        let updatedTool;
        if (isCollab) {
             updatedTool = await MockBackend.leaveToolkitCollaboration(selectedTool.id, currentUser.id);
        } else {
             updatedTool = await MockBackend.joinToolkitCollaboration(selectedTool.id, currentUser.id);
        }
        setSelectedTool(updatedTool);
        setAllTools(prev => prev.map(t => t.id === updatedTool.id ? updatedTool : t));
        setTools(prev => prev.map(t => t.id === updatedTool.id ? updatedTool : t));
    } catch (error) {
        console.error("Collab toggle failed", error);
    } finally {
        setCollabLoading(false);
    }
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!currentUser || !selectedTool || !newComment.trim()) return;
      setCommenting(true);
      try {
          const created = await MockBackend.createComment({
              postId: selectedTool.id,
              authorId: currentUser.id,
              authorName: currentUser.name,
              text: newComment
          });
          setToolComments(prev => [...prev, created]);
          setNewComment('');
          
          // Update local state for comment count
          const updatedTool = { ...selectedTool, commentsCount: selectedTool.commentsCount + 1 };
          setSelectedTool(updatedTool);
          setAllTools(prev => prev.map(t => t.id === updatedTool.id ? updatedTool : t));
          setTools(prev => prev.map(t => t.id === updatedTool.id ? updatedTool : t));
      } finally {
          setCommenting(false);
      }
  };

  const getIcon = (cat: ToolkitCategory) => {
    switch (cat) {
      case ToolkitCategory.HARDWARE: return <Box className="text-orange-500" />;
      case ToolkitCategory.SOFTWARE: return <Code className="text-blue-500" />;
      case ToolkitCategory.UI_DESIGN: return <Layout className="text-purple-500" />;
      case ToolkitCategory.GUIDELINE: return <FileText className="text-green-500" />;
      case ToolkitCategory.PRODUCT_DESIGN: return <Layout className="text-green-500" />;
    }
  };

  const calculateAverageRating = (tool: ToolkitComponent) => {
      if (tool.ratings.length === 0) return 0;
      const sum = tool.ratings.reduce((acc, curr) => acc + curr.value, 0);
      return (sum / tool.ratings.length).toFixed(1);
  };

  const getUserRating = (tool: ToolkitComponent) => {
      if (!currentUser) return 0;
      return tool.ratings.find(r => r.userId === currentUser.id)?.value || 0;
  };

  // Full-screen Tool Detail View Component
  const ToolDetailView: React.FC<{
    tool: ToolkitComponent;
    onClose: () => void;
    comments: Comment[];
    commentInput: string;
    onCommentSend: (e: React.FormEvent) => void;
    onCommentInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    isCommenting: boolean;
    commentEndRef: React.RefObject<HTMLDivElement>;
  }> = ({ tool, onClose, comments, commentInput, onCommentSend, onCommentInputChange, isCommenting, commentEndRef }) => {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 py-6">
          {/* Back Button */}
          <button 
            onClick={onClose} 
            className="flex items-center gap-2 text-slate-600 hover:text-slate-900 font-bold mb-6 transition-colors"
            aria-label="Back to toolkit list"
          >
            <ArrowLeft size={20} /> Back to Toolkit
          </button>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Left Column - Tool Details */}
            <div className="lg:col-span-2 space-y-6">
              {/* Header */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <Badge color="blue">{tool.accessibilityStandard}</Badge>
                      <span className="text-sm bg-slate-100 px-3 py-1 rounded-full text-slate-600 font-medium capitalize">
                        {tool.category.replace('_', ' ')}
                      </span>
                    </div>
                    <h1 className="text-3xl font-bold text-slate-900 mb-2">{tool.name}</h1>
                    {tool.keywords && tool.keywords.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-3">
                        {tool.keywords.map((tag, idx) => (
                          <Badge key={idx} color="gray">{tag}</Badge>
                        ))}
                      </div>
                    )}
                  </div>
                  {currentUser && (
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        onClick={() => handleEdit(tool)}
                        aria-label={`Edit ${tool.name}`}
                      >
                        <Edit2 size={16} className="mr-2" /> Edit
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => handleDelete(tool.id)}
                        className="text-red-600 border-red-200 hover:bg-red-50"
                        aria-label={`Delete ${tool.name}`}
                      >
                        <Trash2 size={16} className="mr-2" /> Delete
                      </Button>
                    </div>
                  )}
                </div>

                {/* Image */}
                <div className="mb-6">
                  <img 
                    className="w-full h-64 object-cover rounded-lg"
                    src={getAssetUrl(`/assets/images/toolkits/${tool.imgPath}`)} 
                    alt={tool.description}
                  />
                </div>

                {/* Stats Bar */}
                <div className="flex flex-wrap gap-6 p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <div>
                    <div className="text-xs text-slate-500 uppercase font-bold mb-1">Rating</div>
                    <div className="flex items-center gap-2">
                      <span className="text-xl font-bold text-slate-900">{calculateAverageRating(tool)}</span>
                      <div className="flex text-orange-400">
                        {[1, 2, 3, 4, 5].map(star => (
                          <button 
                            key={star}
                            onClick={() => handleRate(star)}
                            disabled={ratingLoading || !currentUser}
                            className={`hover:scale-110 transition-transform ${getUserRating(tool) >= star ? 'fill-current' : 'text-slate-300'}`}
                            aria-label={`Rate ${star} stars`}
                          >
                            <Star size={16} fill={getUserRating(tool) >= star ? "currentColor" : "none"} />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="h-10 w-px bg-slate-200"></div>
                  <div>
                    <div className="text-xs text-slate-500 uppercase font-bold mb-1">Collaborators</div>
                    <div className="flex items-center gap-2">
                      <Users size={18} className="text-slate-400" />
                      <span className="font-bold text-slate-900">{tool.collaboratorIds.length}</span>
                    </div>
                  </div>
                  <div className="h-10 w-px bg-slate-200"></div>
                  <div>
                    <div className="text-xs text-slate-500 uppercase font-bold mb-1">Downloads</div>
                    <div className="flex items-center gap-2">
                      <Download size={18} className="text-slate-400" />
                      <span className="font-bold text-slate-900">{tool.downloadCount}</span>
                    </div>
                  </div>
                  <div className="h-10 w-px bg-slate-200"></div>
                  <div>
                    <div className="text-xs text-slate-500 uppercase font-bold mb-1">Comments</div>
                    <div className="flex items-center gap-2">
                      <MessageSquare size={18} className="text-slate-400" />
                      <span className="font-bold text-slate-900">{tool.commentsCount}</span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3 mt-6">
                  <Button 
                    onClick={handleCollab}
                    disabled={collabLoading || !currentUser}
                    variant={currentUser?.id && tool.collaboratorIds.includes(currentUser.id) ? 'outline' : 'primary'}
                    className="flex-1"
                    aria-label={currentUser?.id && tool.collaboratorIds.includes(currentUser.id) ? 'Leave collaboration' : 'Join collaboration'}
                  >
                    {collabLoading ? '...' : currentUser?.id && tool.collaboratorIds.includes(currentUser.id) ? 'Leave Collab' : 'Join Collab'}
                  </Button>
                  <a 
                    href={`/assets/downloads/toolkits/${tool.downloadPath}`} 
                    className="flex items-center justify-center rounded-md px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white transition-colors"
                    aria-label={`Download ${tool.name}`}
                  >
                    <Download size={18} className="mr-2" /> Download
                  </a>
                </div>
              </div>

              {/* Description & Guide */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
                <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <FileText size={20} className="text-blue-600" /> About this Tool
                </h2>
                <p className="text-slate-700 leading-relaxed mb-6">{tool.description}</p>
                
                <div className="bg-slate-50 border border-slate-200 rounded-xl overflow-hidden">
                  <div className="bg-slate-100 border-b border-slate-200 px-4 py-3 text-sm font-bold text-slate-600 uppercase flex items-center gap-2">
                    <BookOpen size={16} /> Documentation / Guide
                  </div>
                  <div className="p-6 prose prose-slate max-w-none text-sm">
                    <div className="whitespace-pre-line">{tool.guide || "No detailed documentation provided."}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Comments */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 sticky top-6">
                <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <MessageSquare size={20} className="text-blue-600" /> Discussion ({tool.commentsCount})
                </h3>

                <div className="h-[600px] overflow-y-auto space-y-4 mb-4 pr-2">
                  {commentsLoading ? (
                    <div className="py-8 text-center">
                      <Loader />
                    </div>
                  ) : comments.length === 0 ? (
                    <p className="text-slate-500 italic text-sm text-center py-8">No comments yet. Be the first to comment!</p>
                  ) : (
                    comments.map(c => (
                      <div key={c.id} className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                        <div className="flex justify-between mb-1">
                          <span className="font-bold text-sm text-slate-900">{c.authorName}</span>
                          <span className="text-xs text-slate-400">{new Date(c.createdAt).toLocaleDateString()}</span>
                        </div>
                        <p className="text-slate-700 text-sm">{c.text}</p>
                      </div>
                    ))
                  )}
                  <div ref={commentEndRef} />
                </div>

                {currentUser ? (
                  <form onSubmit={onCommentSend} className="flex gap-2">
                    <Input 
                      value={commentInput} 
                      onChange={onCommentInputChange}
                      placeholder="Add a comment..." 
                      className="flex-1"
                      aria-label="Comment input"
                    />
                    <Button type="submit" disabled={isCommenting || !commentInput.trim()} aria-label="Send comment">
                      <Send size={18} />
                    </Button>
                  </form>
                ) : (
                  <div className="text-sm text-slate-500 bg-slate-50 p-3 rounded text-center">
                    Log in to comment on tools.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {selectedTool ? (
        <ToolDetailView
          tool={selectedTool}
          onClose={handleCloseToolDetail}
          comments={toolComments}
          commentInput={newComment}
          onCommentSend={handleSubmitComment}
          onCommentInputChange={(e) => setNewComment(e.target.value)}
          isCommenting={commenting}
          commentEndRef={commentEndRef}
        />
      ) : (
        <div className="max-w-7xl mx-auto px-4 py-8">
          {/* Header & Controls */}
          <div className="flex flex-col gap-6 mb-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
              <div>
                <h2 className="text-3xl font-bold text-slate-900">Inclusive Maker Toolkit</h2>
                <p className="text-slate-600 mt-2">Curated resources for building accessible hardware and software.</p>
              </div>
              
              {currentUser && !isCreating && (
                <Button 
                  onClick={() => {
                    resetForm();
                    setIsCreating(true);
                  }} 
                  className="flex items-center gap-2"
                  aria-label="Submit new resource"
                >
                  <Plus size={20} /> Submit Resource
                </Button>
              )}
            </div>

            {/* Search and Filters */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
              <div className="grid md:grid-cols-3 gap-4">
                <div className="relative md:col-span-2">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                  <Input 
                    placeholder="Search for tools, standards, or file types..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                    aria-label="Search toolkit"
                  />
                </div>
                <Select 
                  value={filterCategory} 
                  onChange={e => setFilterCategory(e.target.value as ToolkitCategory | 'all')}
                  aria-label="Filter by category"
                >
                  <option value="all">All Categories</option>
                  {Object.values(ToolkitCategory).map(cat => (
                    <option key={cat} value={cat}>{cat.replace('_', ' ')}</option>
                  ))}
                </Select>
              </div>
              {getUniqueStandards().length > 0 && (
                <div className="mt-4">
                  <label className="block text-sm font-bold text-slate-700 mb-2">Filter by Accessibility Standard:</label>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => setFilterStandard('all')}
                      className={`px-3 py-1 rounded-full text-sm font-bold transition-colors ${
                        filterStandard === 'all' 
                          ? 'bg-blue-500 text-white' 
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      All
                    </button>
                    {getUniqueStandards().map(standard => (
                      <button
                        key={standard}
                        onClick={() => setFilterStandard(standard)}
                        className={`px-3 py-1 rounded-full text-sm font-bold transition-colors ${
                          filterStandard === standard 
                            ? 'bg-blue-500 text-white' 
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {standard}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Create/Edit Form */}
          {isCreating && (
            <Card className="border-2 border-blue-100 animate-fade-in mb-8">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-slate-900">{editingTool ? 'Edit Resource' : 'Submit New Resource'}</h3>
                <button 
                  onClick={() => {
                    setIsCreating(false);
                    resetForm();
                  }} 
                  className="text-slate-400 hover:text-slate-600"
                  aria-label="Close form"
                >
                  <X size={24} />
                </button>
              </div>
              
              <form onSubmit={editingTool ? handleUpdate : handleCreate} className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="font-bold text-sm text-slate-700">Resource Name *</label>
                    <Input 
                      required 
                      value={newName} 
                      onChange={e => setNewName(e.target.value)} 
                      placeholder="e.g. Accessible Color Palette"
                      aria-label="Resource name"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="font-bold text-sm text-slate-700">Category *</label>
                    <Select 
                      value={newCategory} 
                      onChange={e => setNewCategory(e.target.value as ToolkitCategory)}
                      aria-label="Category"
                    >
                      <option value={ToolkitCategory.HARDWARE}>Hardware (Models, PCBs)</option>
                      <option value={ToolkitCategory.SOFTWARE}>Software (Libraries, APIs)</option>
                      <option value={ToolkitCategory.UI_DESIGN}>UI Design (Icons, Palettes)</option>
                      <option value={ToolkitCategory.GUIDELINE}>Guidelines & Docs</option>
                      <option value={ToolkitCategory.PRODUCT_DESIGN}>Product Design</option>
                    </Select>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="font-bold text-sm text-slate-700">Accessibility Standard *</label>
                    <Input 
                      required 
                      value={newStandard} 
                      onChange={e => setNewStandard(e.target.value)} 
                      placeholder="e.g. WCAG 2.1, OSHW"
                      aria-label="Accessibility standard"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="font-bold text-sm text-slate-700">Download URL *</label>
                    <Input 
                      required 
                      value={newLink} 
                      onChange={e => setNewLink(e.target.value)} 
                      placeholder="https://..."
                      aria-label="Download URL"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="font-bold text-sm text-slate-700">Description *</label>
                  <TextArea 
                    required 
                    rows={3} 
                    value={newDesc} 
                    onChange={e => setNewDesc(e.target.value)} 
                    placeholder="Describe what this tool helps achieve..."
                    aria-label="Description"
                  />
                </div>

                <div className="space-y-2">
                  <label className="font-bold text-sm text-slate-700">Documentation / Guide (Optional)</label>
                  <TextArea 
                    rows={5} 
                    value={newGuide} 
                    onChange={e => setNewGuide(e.target.value)} 
                    placeholder="Add detailed documentation or usage guide..."
                    aria-label="Documentation guide"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-3">
                  <Button 
                    type="button" 
                    variant="ghost" 
                    onClick={() => {
                      setIsCreating(false);
                      resetForm();
                    }}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createLoading}>
                    {createLoading ? 'Saving...' : editingTool ? 'Update Resource' : 'Submit Resource'}
                  </Button>
                </div>
              </form>
            </Card>
          )}

          {/* List Grid */}
          {loading ? (
            <Loader />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {tools.length === 0 ? (
                <div className="col-span-full text-center py-12 bg-white rounded-xl border border-slate-200 border-dashed text-slate-500">
                  No tools found matching your search and filters.
                </div>
              ) : (
                tools.map(tool => (
                  <Card 
                    key={tool.id} 
                    onClick={() => handleOpenToolDetail(tool)} 
                    className="flex flex-col h-full group relative cursor-pointer hover:border-blue-300 transition-all hover:-translate-y-1 hover:shadow-md"
                    role="article"
                    aria-label={`Toolkit: ${tool.name}`}
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleOpenToolDetail(tool);
                      }
                    }}
                  >
                    {currentUser && (
                      <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 z-10 transition-opacity">
                        <button 
                          onClick={(e) => { 
                            e.stopPropagation(); 
                            handleEdit(tool);
                          }}
                          className="p-2 bg-white rounded-lg shadow-sm text-blue-600 hover:bg-blue-50 transition-colors"
                          aria-label={`Edit ${tool.name}`}
                        >
                          <Edit2 size={16} />
                        </button>
                        <button 
                          onClick={(e) => { 
                            e.stopPropagation(); 
                            handleDelete(tool.id);
                          }}
                          className="p-2 bg-white rounded-lg shadow-sm text-red-600 hover:bg-red-50 transition-colors"
                          aria-label={`Delete ${tool.name}`}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    )}
                    
                    <div className="flex justify-between items-start mb-4 pr-8">
                      <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                        {getIcon(tool.category)}
                      </div>
                      <Badge color="blue">{tool.accessibilityStandard}</Badge>
                    </div>

                    <div className="mb-4">
                      <img 
                        className="w-full h-48 object-cover rounded-lg"
                        src={getAssetUrl(`/assets/images/toolkits/${tool.imgPath}`)} 
                        alt={tool.description}
                      />
                    </div>
                    
                    <h3 className="text-lg font-bold text-slate-900 mb-2">{tool.name}</h3>
                    <p className="text-slate-600 mb-6 flex-1 text-sm leading-relaxed line-clamp-3">{tool.description}</p>
                    
                    <div className="flex justify-between items-center border-t border-slate-100 pt-4 text-sm text-slate-500">
                      <div className="flex items-center gap-1 text-orange-500 font-bold">
                        <Star size={14} fill="currentColor" /> {calculateAverageRating(tool)}
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1" aria-label={`${tool.commentsCount} comments`}>
                          <MessageSquare size={14} /> {tool.commentsCount}
                        </span>
                        <span className="flex items-center gap-1" aria-label={`${tool.collaboratorIds.length} collaborators`}>
                          <Users size={14} /> {tool.collaboratorIds.length}
                        </span>
                      </div>
                    </div>
                  </Card>
                ))
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};