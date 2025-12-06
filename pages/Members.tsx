import React, { useEffect, useState } from 'react';
import { User, UserRole } from '../types';
import { Card, Badge, Input, Loader } from '../components/UI';
import { MockBackend } from '../services/mockBackend';
import { Search, MapPin, X, Award, BarChart } from 'lucide-react';

export const Members: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  // Member Detail State
  const [selectedMember, setSelectedMember] = useState<User | null>(null);
  const [memberStats, setMemberStats] = useState<{posts: number, competitions: number} | null>(null);
  const [statsLoading, setStatsLoading] = useState(false);

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      try {
        const data = await MockBackend.searchUsers(search);
        setUsers(data);
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(fetchUsers, 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    if (selectedMember) {
      const fetchStats = async () => {
        setStatsLoading(true);
        try {
          const stats = await MockBackend.getUserStats(selectedMember.id);
          setMemberStats(stats);
        } finally {
          setStatsLoading(false);
        }
      };
      fetchStats();
    }
  }, [selectedMember]);

  const getRoleColor = (role: UserRole) => {
    switch(role) {
      case UserRole.MAKER: return 'blue';
      case UserRole.ORGANIZER: return 'purple';
      case UserRole.SPONSOR: return 'orange';
      default: return 'green';
    }
  };

  return (
    <div className="space-y-8">
      <header className="space-y-4">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">Community Directory</h2>
          <p className="text-slate-600">Find makers, repairers, and organizers near you.</p>
        </div>
        
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <Input 
            placeholder="Search by name, role, or bio..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
      </header>

      {loading ? <Loader /> : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {users.length === 0 ? (
            <p className="col-span-full text-center text-slate-500 py-8">No members found matching "{search}".</p>
          ) : (
            users.map(user => (
              <Card 
                key={user.id} 
                onClick={() => setSelectedMember(user)}
                className="flex flex-col gap-4 hover:border-blue-300 transition-colors cursor-pointer"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 bg-slate-100 rounded-full flex items-center justify-center font-bold text-slate-600">
                      {user.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">{user.name}</h3>
                      <Badge color={getRoleColor(user.role)}>{user.role}</Badge>
                    </div>
                  </div>
                </div>

                <div className="text-sm text-slate-600 line-clamp-2 min-h-[2.5rem]">
                  {user.bio}
                </div>

                <div className="flex flex-wrap gap-2 mt-auto pt-4 border-t border-slate-100">
                  <span className="text-xs text-slate-500 flex items-center gap-1">
                    <MapPin size={12} /> {user.location.city}, {user.location.country}
                  </span>
                  {user.badges.slice(0, 2).map(badge => (
                    <span key={badge} className="text-xs bg-slate-100 px-2 py-1 rounded-full text-slate-600">
                      {badge}
                    </span>
                  ))}
                  {user.badges.length > 2 && (
                    <span className="text-xs text-slate-400">+{user.badges.length - 2}</span>
                  )}
                </div>
              </Card>
            ))
          )}
        </div>
      )}

      {/* Member Detail Modal */}
      {selectedMember && (
         <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in">
            <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col">
               <div className="p-6 relative border-b border-slate-100 flex flex-col items-center text-center bg-slate-50">
                  <button 
                    onClick={() => setSelectedMember(null)} 
                    className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-200 rounded-full"
                  >
                    <X size={24} />
                  </button>
                  
                  <div className="h-20 w-20 bg-blue-100 rounded-full flex items-center justify-center font-bold text-3xl text-blue-600 mb-4 shadow-sm">
                     {selectedMember.name.charAt(0)}
                  </div>
                  <h2 className="text-2xl font-bold text-slate-900">{selectedMember.name}</h2>
                  <Badge color={getRoleColor(selectedMember.role)}>{selectedMember.role}</Badge>
                  <div className="flex items-center gap-1 text-slate-500 text-sm mt-2">
                     <MapPin size={14} /> {selectedMember.location.city}, {selectedMember.location.country}
                  </div>
               </div>

               <div className="p-6 space-y-6">
                  <div>
                     <h4 className="font-bold text-slate-900 mb-2 uppercase text-xs tracking-wide">Bio</h4>
                     <p className="text-slate-600 leading-relaxed">{selectedMember.bio}</p>
                  </div>

                  <div>
                     <h4 className="font-bold text-slate-900 mb-2 uppercase text-xs tracking-wide flex items-center gap-2">
                       <Award size={16} /> Achievements
                     </h4>
                     <div className="flex flex-wrap gap-2">
                       {selectedMember.badges.length > 0 ? selectedMember.badges.map(b => (
                          <Badge key={b} color="orange">{b}</Badge>
                       )) : <span className="text-sm text-slate-400">No badges yet.</span>}
                     </div>
                  </div>
                  
                  <div>
                    <h4 className="font-bold text-slate-900 mb-2 uppercase text-xs tracking-wide flex items-center gap-2">
                       <BarChart size={16} /> Activity Stats
                    </h4>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-slate-50 p-3 rounded-lg text-center border border-slate-100">
                          <div className="text-2xl font-bold text-blue-600">
                            {statsLoading ? '-' : memberStats?.posts || 0}
                          </div>
                          <div className="text-xs text-slate-500 uppercase font-bold">Forum Posts</div>
                        </div>
                        <div className="bg-slate-50 p-3 rounded-lg text-center border border-slate-100">
                          <div className="text-2xl font-bold text-green-600">
                             {statsLoading ? '-' : memberStats?.competitions || 0}
                          </div>
                          <div className="text-xs text-slate-500 uppercase font-bold">Competitions</div>
                        </div>
                    </div>
                  </div>
               </div>
            </div>
         </div>
      )}
    </div>
  );
};