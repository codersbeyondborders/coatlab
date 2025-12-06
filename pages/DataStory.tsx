
import React, { useEffect, useState } from 'react';
import { BarChart, PieChart, UploadCloud, Filter, CheckCircle, AlertTriangle, XCircle, Plus, X, Search, Edit2, Trash2, Users, FlaskConical, Calendar, ArrowRight, TrendingUp, Globe, Heart, Lightbulb, Target } from 'lucide-react';
import { Button, Card, Badge, Loader, Input, Select, ProgressBar, TextArea } from '../components/UI';
import { MockBackend } from '../services/mockBackend';
import { RepairSession, RepairStatus, User, UserRole, ResearchProject } from '../types';

interface DataStoryProps {
  currentUser: User | null;
}

type TabType = 'data' | 'research';

export const DataStory: React.FC<DataStoryProps> = ({ currentUser }) => {
  const [activeTab, setActiveTab] = useState<TabType>('data');
  
  // Repair Data State
  const [data, setData] = useState<RepairSession[]>([]);
  const [allData, setAllData] = useState<RepairSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<RepairStatus | 'all'>('all');
  const [filterBarrier, setFilterBarrier] = useState<string>('all');
  const [filterProductType, setFilterProductType] = useState<string>('all');
  
  // Research Projects State
  const [researchProjects, setResearchProjects] = useState<ResearchProject[]>([]);
  const [allResearchProjects, setAllResearchProjects] = useState<ResearchProject[]>([]);
  const [researchLoading, setResearchLoading] = useState(true);
  const [researchSearchQuery, setResearchSearchQuery] = useState('');
  const [filterResearchStatus, setFilterResearchStatus] = useState<'all' | 'active' | 'recruiting' | 'completed'>('all');
  
  // Upload/Edit State
  const [isUploading, setIsUploading] = useState(false);
  const [editingSession, setEditingSession] = useState<RepairSession | null>(null);
  const [uploadLoading, setUploadLoading] = useState(false);
  
  // Research Project Create/Edit State
  const [isCreatingProject, setIsCreatingProject] = useState(false);
  const [editingProject, setEditingProject] = useState<ResearchProject | null>(null);
  
  // Form Fields
  const [groupName, setGroupName] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [productType, setProductType] = useState('');
  const [brand, setBrand] = useState('');
  const [year, setYear] = useState<number>(2020);
  const [problem, setProblem] = useState('');
  const [status, setStatus] = useState<RepairStatus>(RepairStatus.FIXED);
  const [barrier, setBarrier] = useState('None');
  
  // Research Project Form Fields
  const [projectTitle, setProjectTitle] = useState('');
  const [projectDescription, setProjectDescription] = useState('');
  const [researchInstitution, setResearchInstitution] = useState('');
  const [leadResearcher, setLeadResearcher] = useState('');
  const [projectObjectives, setProjectObjectives] = useState('');
  const [dataNeeded, setDataNeeded] = useState('');
  const [projectStatus, setProjectStatus] = useState<'active' | 'recruiting' | 'completed'>('recruiting');
  const [projectStartDate, setProjectStartDate] = useState('');
  const [projectEndDate, setProjectEndDate] = useState('');

  useEffect(() => {
    fetchData();
    fetchResearchProjects();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [searchQuery, filterStatus, filterBarrier, filterProductType, allData]);

  useEffect(() => {
    applyResearchFilters();
  }, [researchSearchQuery, filterResearchStatus, allResearchProjects]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const result = await MockBackend.getRepairData();
      setAllData(result);
      setData(result);
    } finally {
      setLoading(false);
    }
  };

  const fetchResearchProjects = async () => {
    setResearchLoading(true);
    try {
      const result = await MockBackend.getResearchProjects();
      setAllResearchProjects(result);
      setResearchProjects(result);
    } finally {
      setResearchLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...allData];

    if (searchQuery.trim()) {
      const lowerQuery = searchQuery.toLowerCase();
      filtered = filtered.filter(d => 
        d.groupName.toLowerCase().includes(lowerQuery) ||
        d.productType.toLowerCase().includes(lowerQuery) ||
        d.brand.toLowerCase().includes(lowerQuery) ||
        d.problem.toLowerCase().includes(lowerQuery) ||
        d.barrier.toLowerCase().includes(lowerQuery)
      );
    }

    if (filterStatus !== 'all') {
      filtered = filtered.filter(d => d.status === filterStatus);
    }

    if (filterBarrier !== 'all') {
      filtered = filtered.filter(d => d.barrier === filterBarrier);
    }

    if (filterProductType !== 'all') {
      filtered = filtered.filter(d => d.productType.toLowerCase() === filterProductType.toLowerCase());
    }

    setData(filtered);
  };

  const applyResearchFilters = () => {
    let filtered = [...allResearchProjects];

    if (researchSearchQuery.trim()) {
      const lowerQuery = researchSearchQuery.toLowerCase();
      filtered = filtered.filter(p => 
        p.title.toLowerCase().includes(lowerQuery) ||
        p.description.toLowerCase().includes(lowerQuery) ||
        p.researchInstitution.toLowerCase().includes(lowerQuery) ||
        p.leadResearcher.toLowerCase().includes(lowerQuery)
      );
    }

    if (filterResearchStatus !== 'all') {
      filtered = filtered.filter(p => p.status === filterResearchStatus);
    }

    setResearchProjects(filtered);
  };

  const getUniqueBarriers = () => {
    const barriers = new Set(allData.map(d => d.barrier).filter(b => b !== 'None'));
    return Array.from(barriers).sort();
  };

  const getUniqueProductTypes = () => {
    const types = new Set(allData.map(d => d.productType));
    return Array.from(types).sort();
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    setUploadLoading(true);
    try {
      if (editingSession) {
        const updated = await MockBackend.updateRepairData(editingSession.id, {
          groupName,
          date: eventDate,
          productType,
          brand,
          yearOfManufacture: year,
          problem,
          status,
          barrier
        });
        setAllData(prev => prev.map(d => d.id === updated.id ? updated : d));
        setData(prev => prev.map(d => d.id === updated.id ? updated : d));
      } else {
        const newSession = await MockBackend.submitRepairData({
          submittedBy: currentUser.id,
          groupName,
          date: eventDate,
          productType,
          brand,
          yearOfManufacture: year,
          problem,
          status,
          barrier
        });
        setAllData(prev => [newSession, ...prev]);
        setData(prev => [newSession, ...prev]);
      }
      setIsUploading(false);
      setEditingSession(null);
      resetForm();
    } catch (error) {
      console.error("Upload failed", error);
    } finally {
      setUploadLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this repair record?")) return;
    try {
      await MockBackend.deleteRepairData(id);
      setAllData(prev => prev.filter(d => d.id !== id));
      setData(prev => prev.filter(d => d.id !== id));
    } catch (error) {
      console.error("Delete failed", error);
    }
  };

  const handleEdit = (session: RepairSession) => {
    setEditingSession(session);
    setGroupName(session.groupName);
    setEventDate(session.date);
    setProductType(session.productType);
    setBrand(session.brand);
    setYear(session.yearOfManufacture);
    setProblem(session.problem);
    setStatus(session.status);
    setBarrier(session.barrier);
    setIsUploading(true);
  };

  const handleJoinResearch = async (projectId: string) => {
    if (!currentUser) return;
    try {
      const updated = await MockBackend.joinResearchProject(projectId, currentUser.id);
      setAllResearchProjects(prev => prev.map(p => p.id === updated.id ? updated : p));
      setResearchProjects(prev => prev.map(p => p.id === updated.id ? updated : p));
    } catch (error) {
      console.error("Failed to join research project", error);
    }
  };

  const handleLeaveResearch = async (projectId: string) => {
    if (!currentUser) return;
    try {
      const updated = await MockBackend.leaveResearchProject(projectId, currentUser.id);
      setAllResearchProjects(prev => prev.map(p => p.id === updated.id ? updated : p));
      setResearchProjects(prev => prev.map(p => p.id === updated.id ? updated : p));
    } catch (error) {
      console.error("Failed to leave research project", error);
    }
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    try {
      const objectives = projectObjectives.split('\n').filter(o => o.trim());
      const newProject = await MockBackend.createResearchProject({
        title: projectTitle,
        description: projectDescription,
        researchInstitution,
        leadResearcher,
        objectives,
        dataNeeded,
        participantCount: 0,
        status: projectStatus,
        startDate: projectStartDate,
        endDate: projectEndDate || undefined,
        participantIds: []
      });
      setAllResearchProjects(prev => [newProject, ...prev]);
      setResearchProjects(prev => [newProject, ...prev]);
      setIsCreatingProject(false);
      resetProjectForm();
    } catch (error) {
      console.error("Failed to create project", error);
    }
  };

  const handleUpdateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !editingProject) return;
    try {
      const objectives = projectObjectives.split('\n').filter(o => o.trim());
      const updated = await MockBackend.updateResearchProject(editingProject.id, {
        title: projectTitle,
        description: projectDescription,
        researchInstitution,
        leadResearcher,
        objectives,
        dataNeeded,
        status: projectStatus,
        startDate: projectStartDate,
        endDate: projectEndDate || undefined
      });
      setAllResearchProjects(prev => prev.map(p => p.id === updated.id ? updated : p));
      setResearchProjects(prev => prev.map(p => p.id === updated.id ? updated : p));
      setIsCreatingProject(false);
      setEditingProject(null);
      resetProjectForm();
    } catch (error) {
      console.error("Failed to update project", error);
    }
  };

  const handleDeleteProject = async (id: string) => {
    if (!confirm("Are you sure you want to delete this research project?")) return;
    try {
      await MockBackend.deleteResearchProject(id);
      setAllResearchProjects(prev => prev.filter(p => p.id !== id));
      setResearchProjects(prev => prev.filter(p => p.id !== id));
    } catch (error) {
      console.error("Failed to delete project", error);
    }
  };

  const handleEditProject = (project: ResearchProject) => {
    setEditingProject(project);
    setProjectTitle(project.title);
    setProjectDescription(project.description);
    setResearchInstitution(project.researchInstitution);
    setLeadResearcher(project.leadResearcher);
    setProjectObjectives(project.objectives.join('\n'));
    setDataNeeded(project.dataNeeded);
    setProjectStatus(project.status);
    setProjectStartDate(project.startDate);
    setProjectEndDate(project.endDate || '');
    setIsCreatingProject(true);
  };

  const resetForm = () => {
    setGroupName('');
    setEventDate('');
    setProductType('');
    setBrand('');
    setYear(2020);
    setProblem('');
    setStatus(RepairStatus.FIXED);
    setBarrier('None');
    setEditingSession(null);
  };

  const resetProjectForm = () => {
    setProjectTitle('');
    setProjectDescription('');
    setResearchInstitution('');
    setLeadResearcher('');
    setProjectObjectives('');
    setDataNeeded('');
    setProjectStatus('recruiting');
    setProjectStartDate('');
    setProjectEndDate('');
    setEditingProject(null);
  };

  // --- Stats Calculation ---
  const statsData = data;
  const totalRepairs = statsData.length;
  const fixedCount = statsData.filter(d => d.status === RepairStatus.FIXED).length;
  const successRate = totalRepairs ? Math.round((fixedCount / totalRepairs) * 100) : 0;
  
  // Group by Product
  const productCounts: {[key: string]: number} = {};
  statsData.forEach(d => { productCounts[d.productType] = (productCounts[d.productType] || 0) + 1 });
  const topProducts = Object.entries(productCounts).sort((a,b) => b[1] - a[1]).slice(0, 5);

  // Group by Barrier
  const barrierCounts: {[key: string]: number} = {};
  statsData.forEach(d => { 
    if(d.barrier !== 'None') barrierCounts[d.barrier] = (barrierCounts[d.barrier] || 0) + 1 
  });
  const topBarriers = Object.entries(barrierCounts).sort((a,b) => b[1] - a[1]);

  const StatCard: React.FC<{ label: string, value: string | number, icon: React.ReactNode, color: string }> = ({ label, value, icon, color }) => (
    <Card className="group hover:shadow-xl transition-all duration-300 border-2 border-slate-100 hover:border-slate-300 bg-gradient-to-br from-white to-slate-50">
      <div className="flex items-center gap-4 p-2">
        <div className={`p-4 rounded-xl ${color} text-white shadow-lg group-hover:scale-110 transition-transform duration-300`}>
          {icon}
        </div>
        <div className="flex-1">
          <div className="text-3xl font-bold text-slate-900 mb-1">{value}</div>
          <div className="text-xs font-semibold text-slate-600 uppercase tracking-wider">{label}</div>
        </div>
      </div>
    </Card>
  );

  const canManageData = currentUser && (currentUser.role === UserRole.ORGANIZER || currentUser.role === UserRole.SPONSOR);

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header - Impact Story */}
        <div className="mb-12">
          <div className="bg-blue-800 rounded-3xl p-8 md:p-12 text-white shadow-2xl mb-8">
            <div className="max-w-6xl">
              <div className="flex items-center gap-3 mb-4">
                <h1 className="text-4xl md:text-5xl font-bold">Impact Data</h1>
              </div>
              <p className="text-xl md:text-2xl text-gray-100 mb-6 leading-relaxed">
                Transforming open data into real-world impact for assistive technology communities
              </p>
              <div className="grid md:grid-cols-3 gap-4 mt-8">
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                  <Globe size={24} className="mb-2 text-yellow-300" />
                  <div className="text-4xl font-bold">{totalRepairs}</div>
                  <div className="text-sm text-blue-100">Repairs Logged</div>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                  <Heart size={24} className="mb-2 text-yellow-300" />
                  <div className="text-4xl font-bold">{successRate}%</div>
                  <div className="text-sm text-blue-100">Success Rate</div>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                  <TrendingUp size={24} className="mb-2 text-yellow-300" />
                  <div className="text-4xl font-bold">{(totalRepairs * 8.5).toFixed(0)} kg</div>
                  <div className="text-sm text-blue-100">Waste Diverted</div>
                </div>
              </div>
            </div>
          </div>

          
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-8 bg-white rounded-xl p-2 shadow-sm border border-slate-200 max-w-fit">
          <button
            onClick={() => {
              setActiveTab('data');
              setSearchQuery('');
              setFilterStatus('all');
              setFilterBarrier('all');
              setFilterProductType('all');
            }}
            className={`px-6 py-3 font-bold transition-all duration-200 rounded-lg ${
              activeTab === 'data'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
            aria-label="View Repair Data"
          >
            Repair Data
          </button>
          <button
            onClick={() => {
              setActiveTab('research');
              setResearchSearchQuery('');
              setFilterResearchStatus('all');
            }}
            className={`px-6 py-3 font-bold transition-all duration-200 rounded-lg ${
              activeTab === 'research'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
            aria-label="View Citizen Science Research"
          >
            Citizen Science
          </button>
        </div>

        {activeTab === 'data' ? (
          <>
            {/* Search and Filters */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border-2 border-slate-200 mb-8">
              <div className="flex items-center gap-2 mb-4">
                <Filter size={20} className="text-blue-600" />
                <h3 className="text-lg font-bold text-slate-900">Search & Filter</h3>
              </div>
              <div className="grid md:grid-cols-4 gap-4 mb-4">
                <div className="relative md:col-span-2">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                  <Input 
                    placeholder="Search repair data by group, product, brand, problem..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="pl-10 border-2 border-slate-200 focus:border-blue-500"
                    aria-label="Search repair data"
                  />
                </div>
                <Select 
                  value={filterStatus} 
                  onChange={e => setFilterStatus(e.target.value as RepairStatus | 'all')}
                  className="border-2 border-slate-200 focus:border-blue-500"
                  aria-label="Filter by status"
                >
                  <option value="all">All Status</option>
                  <option value={RepairStatus.FIXED}>Fixed</option>
                  <option value={RepairStatus.REPAIRABLE}>Repairable</option>
                  <option value={RepairStatus.END_OF_LIFE}>End of Life</option>
                </Select>
                <Select 
                  value={filterBarrier} 
                  onChange={e => setFilterBarrier(e.target.value)}
                  className="border-2 border-slate-200 focus:border-blue-500"
                  aria-label="Filter by barrier"
                >
                  <option value="all">All Barriers</option>
                  {getUniqueBarriers().map(b => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </Select>
              </div>
              {getUniqueProductTypes().length > 0 && (
                <div className="pt-4 border-t border-slate-200">
                  <label className="block text-sm font-bold text-slate-700 mb-3">Filter by Product Type:</label>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => setFilterProductType('all')}
                      className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
                        filterProductType === 'all' 
                          ? 'bg-blue-600 text-white shadow-md' 
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200 hover:shadow-sm'
                      }`}
                    >
                      All
                    </button>
                    {getUniqueProductTypes().map(type => (
                      <button
                        key={type}
                        onClick={() => setFilterProductType(type)}
                        className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
                          filterProductType === type 
                            ? 'bg-blue-600 text-white shadow-md' 
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200 hover:shadow-sm'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Create Button */}
            {currentUser && !isUploading && (
              <div className="mb-8">
                <Button 
                  onClick={() => {
                    resetForm();
                    setIsUploading(true);
                  }}
                  className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 px-6 py-3"
                  aria-label="Contribute repair data"
                >
                  <Plus size={20} /> Contribute Data
                </Button>
              </div>
            )}

            {loading ? <Loader /> : (
              <div className="space-y-8 animate-fade-in">
                {/* Impact Metrics Section */}
                <div className="bg-gradient-to-br from-slate-50 to-white rounded-2xl p-8 border-2 border-slate-200 shadow-lg">
                  <h3 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                    <Target size={24} className="text-blue-600" /> Impact Metrics
                  </h3>
                  <div className="grid md:grid-cols-3 gap-6">
                    <StatCard 
                      label="Total Repairs Logged" 
                      value={totalRepairs} 
                      icon={<BarChart size={24} />} 
                      color="bg-blue-500" 
                    />
                    <StatCard 
                      label="Success Rate" 
                      value={`${successRate}%`} 
                      icon={<CheckCircle size={24} />} 
                      color="bg-green-500" 
                    />
                    <StatCard 
                      label="Est. Waste Diverted" 
                      value={`${(totalRepairs * 8.5).toFixed(0)} kg`}
                      icon={<PieChart size={24} />} 
                      color="bg-orange-500" 
                    />
                  </div>
                  <div className="mt-6 p-4 bg-blue-50 rounded-xl border border-blue-200">
                    <p className="text-sm text-slate-700">
                      <strong className="text-blue-900">Impact Calculation:</strong> Based on average device weight of 8.5kg per assistive technology device, we estimate the environmental impact of successful repairs.
                    </p>
                  </div>
                </div>

                {/* Impact Insights */}
                <div className="bg-white rounded-2xl p-8 border-2 border-slate-200 shadow-lg">
                  <h3 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                    <Lightbulb size={24} className="text-yellow-500" /> Impact Insights
                  </h3>
                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Top Products Chart */}
                    <Card className="border-2 border-blue-100">
                      <h4 className="font-bold text-lg text-slate-900 mb-4 flex items-center gap-2">
                        <UploadCloud size={20} className="text-blue-600" /> Top Devices Repaired
                      </h4>
                      <p className="text-sm text-slate-600 mb-4">Understanding which devices need the most repair helps prioritize resources and design improvements.</p>
                      <div className="space-y-4">
                        {topProducts.length > 0 ? topProducts.map(([prod, count]) => (
                          <ProgressBar 
                            key={prod} 
                            label={prod} 
                            value={count} 
                            max={totalRepairs}
                            color="bg-blue-500"
                          />
                        )) : <p className="text-slate-500 italic">No data available.</p>}
                      </div>
                    </Card>

                    {/* Barriers Chart */}
                    <Card className="border-2 border-red-100">
                      <h4 className="font-bold text-lg text-slate-900 mb-4 flex items-center gap-2">
                        <AlertTriangle size={20} className="text-red-500" /> Repair Barriers
                      </h4>
                      <p className="text-sm text-slate-600 mb-4">Identifying common barriers enables targeted solutions and policy advocacy for better repairability.</p>
                      <div className="space-y-4">
                        {topBarriers.length > 0 ? topBarriers.map(([barrier, count]) => (
                          <ProgressBar 
                            key={barrier} 
                            label={barrier} 
                            value={count} 
                            max={totalRepairs} 
                            color="bg-red-400"
                          />
                        )) : <p className="text-slate-500 italic">No reported barriers.</p>}
                      </div>
                    </Card>
                  </div>
                </div>

                {/* Data Table */}
                <Card className="overflow-hidden border-2 border-slate-200 shadow-lg">
                  <div className="bg-gradient-to-r from-slate-50 to-white p-6 border-b border-slate-200">
                    <h3 className="font-bold text-xl text-slate-900 flex items-center gap-2">
                      <BarChart size={24} className="text-blue-600" /> Repair Sessions
                    </h3>
                    <p className="text-sm text-slate-600 mt-1">Complete database of repair sessions and outcomes</p>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-slate-600" role="table">
                      <thead className="text-xs text-slate-700 uppercase bg-gradient-to-r from-slate-100 to-slate-50 font-bold border-b-2 border-slate-200">
                        <tr>
                          <th className="px-6 py-4">Date</th>
                          <th className="px-6 py-4">Group</th>
                          <th className="px-6 py-4">Device</th>
                          <th className="px-6 py-4">Problem</th>
                          <th className="px-6 py-4">Status</th>
                          <th className="px-6 py-4">Barrier</th>
                          {canManageData && <th className="px-6 py-4">Actions</th>}
                        </tr>
                      </thead>
                      <tbody>
                        {statsData.length === 0 ? (
                          <tr>
                            <td colSpan={canManageData ? 7 : 6} className="px-6 py-12 text-center text-slate-500">
                              <div className="flex flex-col items-center gap-2">
                                <Search size={32} className="text-slate-300" />
                                <p className="font-medium">No repair records found matching your filters.</p>
                              </div>
                            </td>
                          </tr>
                        ) : (
                          statsData.map((d, idx) => (
                            <tr key={d.id} className={`border-b border-slate-100 hover:bg-blue-50 transition-colors duration-150 ${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}`}>
                              <td className="px-6 py-4 font-medium">{new Date(d.date).toLocaleDateString()}</td>
                              <td className="px-6 py-4 font-semibold text-slate-900">{d.groupName}</td>
                              <td className="px-6 py-4">{d.brand} {d.productType}</td>
                              <td className="px-6 py-4 truncate max-w-[200px]" title={d.problem}>{d.problem}</td>
                              <td className="px-6 py-4">
                                <Badge color={d.status === RepairStatus.FIXED ? 'green' : d.status === RepairStatus.END_OF_LIFE ? 'gray' : 'orange'}>
                                  {d.status}
                                </Badge>
                              </td>
                              <td className="px-6 py-4">{d.barrier === 'None' ? <span className="text-slate-400 italic">None</span> : d.barrier}</td>
                              {canManageData && (
                                <td className="px-6 py-4">
                                  <div className="flex gap-2">
                                    <button
                                      onClick={() => handleEdit(d)}
                                      className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                                      aria-label={`Edit repair record ${d.id}`}
                                      title="Edit"
                                    >
                                      <Edit2 size={16} />
                                    </button>
                                    <button
                                      onClick={() => handleDelete(d.id)}
                                      className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                                      aria-label={`Delete repair record ${d.id}`}
                                      title="Delete"
                                    >
                                      <Trash2 size={16} />
                                    </button>
                                  </div>
                                </td>
                              )}
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </Card>
              </div>
            )}
          </>
        ) : (
          <>
            {/* Research Projects Search and Filters */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border-2 border-slate-200 mb-8">
              <div className="flex items-center gap-2 mb-4">
                <Filter size={20} className="text-blue-600" />
                <h3 className="text-lg font-bold text-slate-900">Search & Filter</h3>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                  <Input 
                    placeholder="Search research projects..."
                    value={researchSearchQuery}
                    onChange={e => setResearchSearchQuery(e.target.value)}
                    className="pl-10 border-2 border-slate-200 focus:border-blue-500"
                    aria-label="Search research projects"
                  />
                </div>
                <Select 
                  value={filterResearchStatus} 
                  onChange={e => setFilterResearchStatus(e.target.value as any)}
                  className="border-2 border-slate-200 focus:border-blue-500"
                  aria-label="Filter by status"
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="recruiting">Recruiting</option>
                  <option value="completed">Completed</option>
                </Select>
              </div>
            </div>

            {/* Create Project Button */}
            {canManageData && !isCreatingProject && (
              <div className="mb-8">
                <Button 
                  onClick={() => {
                    resetProjectForm();
                    setIsCreatingProject(true);
                  }}
                  className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 px-6 py-3"
                  aria-label="Create research project"
                >
                  <Plus size={20} /> Create Research Project
                </Button>
              </div>
            )}

            {researchLoading ? <Loader /> : (
              <div className="space-y-6">
                {researchProjects.length === 0 ? (
                  <Card className="text-center py-16 border-2 border-slate-200 shadow-lg">
                    <div className="flex flex-col items-center gap-4">
                      <div className="p-4 bg-slate-100 rounded-full">
                        <FlaskConical size={48} className="text-slate-400" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-slate-900 mb-2">No Research Projects Found</h3>
                        <p className="text-slate-600">No research projects match your search criteria.</p>
                      </div>
                    </div>
                  </Card>
                ) : (
                  researchProjects.map(project => {
                    const isParticipant = currentUser && project.participantIds.includes(currentUser.id);
                    const canEdit = canManageData;

                    return (
                      <Card key={project.id} className="group relative border-2 border-slate-200 hover:border-blue-300 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden">
                        {canEdit && (
                          <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                            <button
                              onClick={() => handleEditProject(project)}
                              className="p-2 bg-white rounded-lg shadow-md text-blue-600 hover:bg-blue-50 border border-blue-200"
                              aria-label={`Edit ${project.title}`}
                              title="Edit Project"
                            >
                              <Edit2 size={16} />
                            </button>
                            <button
                              onClick={() => handleDeleteProject(project.id)}
                              className="p-2 bg-white rounded-lg shadow-md text-red-600 hover:bg-red-50 border border-red-200"
                              aria-label={`Delete ${project.title}`}
                              title="Delete Project"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        )}
                        
                        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 border-b border-slate-200">
                          <div className="flex items-start gap-4 pr-20">
                            <div className="p-4 bg-blue-600 rounded-xl shadow-lg">
                              <FlaskConical size={28} className="text-white" />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-3 flex-wrap">
                                <h3 className="text-2xl font-bold text-slate-900">{project.title}</h3>
                                <Badge color={project.status === 'active' ? 'green' : project.status === 'recruiting' ? 'blue' : 'gray'} className="text-sm font-semibold">
                                  {project.status}
                                </Badge>
                              </div>
                              <p className="text-slate-700 mb-4 leading-relaxed">{project.description}</p>
                              <div className="flex flex-wrap gap-4 text-sm">
                                <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg shadow-sm">
                                  <Users size={16} className="text-blue-600" /> 
                                  <span className="font-semibold text-slate-900">{project.participantCount}</span>
                                  <span className="text-slate-600">Participants</span>
                                </div>
                                <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg shadow-sm">
                                  <Calendar size={16} className="text-blue-600" /> 
                                  <span className="text-slate-600">Started</span>
                                  <span className="font-semibold text-slate-900">{new Date(project.startDate).toLocaleDateString()}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        <div className="p-6">
                          <div className="space-y-4">
                            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                              <p className="text-sm font-bold text-slate-900 mb-2 flex items-center gap-2">
                                <Users size={16} className="text-blue-600" /> Research Institution
                              </p>
                              <p className="text-sm text-slate-700 font-medium">{project.researchInstitution}</p>
                              <p className="text-xs text-slate-600 mt-1">Lead Researcher: <span className="font-semibold">{project.leadResearcher}</span></p>
                            </div>
                            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                              <p className="text-sm font-bold text-slate-900 mb-2 flex items-center gap-2">
                                <Target size={16} className="text-blue-600" /> Objectives
                              </p>
                              <ul className="list-disc list-inside text-sm text-slate-700 space-y-1.5">
                                {project.objectives.map((obj, idx) => (
                                  <li key={idx} className="leading-relaxed">{obj}</li>
                                ))}
                              </ul>
                            </div>
                            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                              <p className="text-sm font-bold text-slate-900 mb-2 flex items-center gap-2">
                                <BarChart size={16} className="text-blue-600" /> Data Needed
                              </p>
                              <p className="text-sm text-slate-700 leading-relaxed">{project.dataNeeded}</p>
                            </div>
                            {project.findings && (
                              <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-4 border-2 border-green-200">
                                <p className="text-sm font-bold text-green-800 mb-2 flex items-center gap-2">
                                  <CheckCircle size={16} className="text-green-600" /> Findings
                                </p>
                                <p className="text-sm text-green-700 leading-relaxed">{project.findings}</p>
                              </div>
                            )}
                            {currentUser && project.status !== 'completed' && (
                              <div className="pt-4 border-t border-slate-200">
                                <Button
                                  onClick={() => isParticipant ? handleLeaveResearch(project.id) : handleJoinResearch(project.id)}
                                  variant={isParticipant ? 'outline' : 'primary'}
                                  className={`mt-2 ${isParticipant ? 'border-2 border-slate-300 hover:bg-slate-50' : 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-xl'} transition-all duration-300`}
                                >
                                  {isParticipant ? 'Leave Project' : 'Join Research Project'}
                                  <ArrowRight size={16} className="ml-2" />
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>
                      </Card>
                    );
                  })
                )}
              </div>
            )}
          </>
        )}

        {/* Upload/Edit Modal for Repair Data */}
        {isUploading && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in">
            <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
              <div className="p-6 border-b border-slate-100 flex justify-between items-start bg-slate-50">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">{editingSession ? 'Edit Repair Session' : 'Log Repair Session'}</h2>
                  <p className="text-slate-500 text-sm mt-1">Contribute to the open repair database.</p>
                </div>
                <button 
                  onClick={() => {
                    setIsUploading(false);
                    resetForm();
                  }} 
                  className="p-2 text-slate-400 hover:bg-slate-200 rounded-full"
                  aria-label="Close form"
                >
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleUpload} className="flex-1 overflow-y-auto p-6 space-y-6">
                <div className="bg-slate-50 p-4 rounded-xl space-y-4 border border-slate-100">
                  <h4 className="font-bold text-sm text-slate-900 uppercase tracking-wide">Session Details</h4>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">Repair Group Name *</label>
                      <Input required placeholder="e.g. Berlin Repair Café" value={groupName} onChange={e => setGroupName(e.target.value)} />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">Date *</label>
                      <Input required type="date" value={eventDate} onChange={e => setEventDate(e.target.value)} />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-bold text-sm text-slate-900 uppercase tracking-wide">Product Information</h4>
                  <div className="grid md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">Type *</label>
                      <Input required placeholder="e.g. Wheelchair" value={productType} onChange={e => setProductType(e.target.value)} />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">Brand *</label>
                      <Input required placeholder="e.g. Invacare" value={brand} onChange={e => setBrand(e.target.value)} />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">Year (Approx)</label>
                      <Input type="number" value={year} onChange={e => setYear(parseInt(e.target.value))} />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-bold text-sm text-slate-900 uppercase tracking-wide">Repair Outcome</h4>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Problem Description *</label>
                    <Input required placeholder="e.g. Brake cable snapped" value={problem} onChange={e => setProblem(e.target.value)} />
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">Status *</label>
                      <Select value={status} onChange={e => setStatus(e.target.value as RepairStatus)}>
                        <option value={RepairStatus.FIXED}>Fixed</option>
                        <option value={RepairStatus.REPAIRABLE}>Repairable (Needs Parts/Time)</option>
                        <option value={RepairStatus.END_OF_LIFE}>End of Life / Unrepairable</option>
                      </Select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">Main Barrier</label>
                      <Select value={barrier} onChange={e => setBarrier(e.target.value)}>
                        <option value="None">None (Success)</option>
                        <option value="Spare Parts">Spare Parts Unavailable</option>
                        <option value="Information">No Manual/Info</option>
                        <option value="Design">Design Flaw / Not Openable</option>
                        <option value="Cost">Too Expensive</option>
                        <option value="Tools">Lack of Specialized Tools</option>
                      </Select>
                    </div>
                  </div>
                </div>

                <div className="pt-4 flex justify-end gap-3">
                  <Button type="button" variant="ghost" onClick={() => {
                    setIsUploading(false);
                    resetForm();
                  }}>Cancel</Button>
                  <Button type="submit" disabled={uploadLoading}>
                    {uploadLoading ? 'Saving...' : editingSession ? 'Update Record' : 'Submit Record'}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Create/Edit Research Project Modal */}
        {isCreatingProject && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in">
            <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
              <div className="p-6 border-b border-slate-100 flex justify-between items-start bg-slate-50">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">{editingProject ? 'Edit Research Project' : 'Create Research Project'}</h2>
                  <p className="text-slate-500 text-sm mt-1">Start a citizen science research project.</p>
                </div>
                <button 
                  onClick={() => {
                    setIsCreatingProject(false);
                    resetProjectForm();
                  }} 
                  className="p-2 text-slate-400 hover:bg-slate-200 rounded-full"
                  aria-label="Close form"
                >
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={editingProject ? handleUpdateProject : handleCreateProject} className="flex-1 overflow-y-auto p-6 space-y-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Project Title *</label>
                    <Input required value={projectTitle} onChange={e => setProjectTitle(e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Description *</label>
                    <TextArea required rows={3} value={projectDescription} onChange={e => setProjectDescription(e.target.value)} />
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-1">Research Institution *</label>
                      <Input required value={researchInstitution} onChange={e => setResearchInstitution(e.target.value)} />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-1">Lead Researcher *</label>
                      <Input required value={leadResearcher} onChange={e => setLeadResearcher(e.target.value)} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Objectives (one per line) *</label>
                    <TextArea required rows={4} value={projectObjectives} onChange={e => setProjectObjectives(e.target.value)} placeholder="Enter each objective on a new line" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Data Needed *</label>
                    <TextArea required rows={3} value={dataNeeded} onChange={e => setDataNeeded(e.target.value)} />
                  </div>
                  <div className="grid md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-1">Status *</label>
                      <Select value={projectStatus} onChange={e => setProjectStatus(e.target.value as any)}>
                        <option value="recruiting">Recruiting</option>
                        <option value="active">Active</option>
                        <option value="completed">Completed</option>
                      </Select>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-1">Start Date *</label>
                      <Input type="date" required value={projectStartDate} onChange={e => setProjectStartDate(e.target.value)} />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-1">End Date (Optional)</label>
                      <Input type="date" value={projectEndDate} onChange={e => setProjectEndDate(e.target.value)} />
                    </div>
                  </div>
                </div>

                <div className="pt-4 flex justify-end gap-3">
                  <Button type="button" variant="ghost" onClick={() => {
                    setIsCreatingProject(false);
                    resetProjectForm();
                  }}>Cancel</Button>
                  <Button type="submit">
                    {editingProject ? 'Update Project' : 'Create Project'}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
