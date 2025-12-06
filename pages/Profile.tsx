import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { Button, Card, Input, TextArea, Badge, Loader } from '../components/UI';
import { MockBackend } from '../services/mockBackend';
import { MapPin, User as UserIcon, Shield, Award } from 'lucide-react';

interface ProfileProps {
  user: User | null;
  onUpdateUser: (user: User) => void;
}

export const Profile: React.FC<ProfileProps> = ({ user, onUpdateUser }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Form State
  const [bio, setBio] = useState(user?.bio || '');
  const [city, setCity] = useState(user?.location.city || '');
  const [country, setCountry] = useState(user?.location.country || '');

  if (!user) return <div>Please log in to view your profile.</div>;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const updated = await MockBackend.updateUser(user.id, {
        bio,
        location: {
          ...user.location,
          city,
          country
        }
      });
      onUpdateUser(updated);
      setIsEditing(false);
    } catch (err) {
      console.error("Failed to update profile", err);
      alert("Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  const getRoleColor = (role: UserRole) => {
    switch(role) {
      case UserRole.MAKER: return 'blue';
      case UserRole.ORGANIZER: return 'purple';
      case UserRole.SPONSOR: return 'orange';
      default: return 'green';
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <header className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-slate-900">My Profile</h2>
        {!isEditing && (
          <Button onClick={() => setIsEditing(true)} variant="outline">Edit Profile</Button>
        )}
      </header>

      <Card className="space-y-8">
        {loading ? <Loader /> : isEditing ? (
          <form onSubmit={handleSave} className="space-y-6">
             <div className="flex items-center gap-4 mb-6">
              <div className="h-20 w-20 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-2xl font-bold">
                {user.name.charAt(0)}
              </div>
              <div>
                <h3 className="text-2xl font-bold text-slate-900">{user.name}</h3>
                <div className="flex items-center gap-2 mt-1">
                  <Badge color={getRoleColor(user.role)}>{user.role.toUpperCase()}</Badge>
                  <span className="text-slate-500 text-sm">ID: {user.id}</span>
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="font-bold text-sm text-slate-700">City</label>
                <Input value={city} onChange={e => setCity(e.target.value)} />
              </div>
              <div className="space-y-2">
                <label className="font-bold text-sm text-slate-700">Country</label>
                <Input value={country} onChange={e => setCountry(e.target.value)} />
              </div>
            </div>

            <div className="space-y-2">
              <label className="font-bold text-sm text-slate-700">Bio</label>
              <TextArea 
                value={bio} 
                onChange={e => setBio(e.target.value)} 
                rows={4}
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button type="submit">Save Changes</Button>
              <Button type="button" variant="ghost" onClick={() => setIsEditing(false)}>Cancel</Button>
            </div>
          </form>
        ) : (
          <>
            <div className="flex flex-col md:flex-row gap-6 items-start">
              <div className="h-24 w-24 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 text-3xl font-bold border-2 border-slate-200">
                {user.name.charAt(0)}
              </div>
              
              <div className="flex-1 space-y-4">
                <div>
                  <h3 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
                    {user.name}
                    <Badge color={getRoleColor(user.role)}>{user.role}</Badge>
                  </h3>
                  <div className="flex items-center text-slate-600 gap-4 mt-2">
                    <span className="flex items-center gap-1"><MapPin size={16} /> {user.location.city}, {user.location.country}</span>
                    <span className="flex items-center gap-1"><Shield size={16} /> Member</span>
                  </div>
                </div>

                <div className="p-4 bg-slate-50 rounded-lg border border-slate-100">
                  <h4 className="font-bold text-sm text-slate-900 mb-2 uppercase tracking-wide">About</h4>
                  <p className="text-slate-700 leading-relaxed">
                    {user.bio || "No bio provided yet."}
                  </p>
                </div>

                <div>
                  <h4 className="font-bold text-sm text-slate-900 mb-2 flex items-center gap-2">
                    <Award size={16} /> Badges
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {user.badges.length > 0 ? user.badges.map(badge => (
                      <Badge key={badge} color="orange">{badge}</Badge>
                    )) : <span className="text-slate-500 text-sm">No badges earned yet.</span>}
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t pt-6">
              <h4 className="font-bold text-lg mb-4">Accessibility Preferences</h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className={`p-3 rounded-lg border ${user.accessibilityPrefs.highContrast ? 'bg-blue-50 border-blue-200 text-blue-800' : 'bg-white border-slate-200 text-slate-500'}`}>
                  High Contrast
                </div>
                <div className={`p-3 rounded-lg border ${user.accessibilityPrefs.screenReaderOptimized ? 'bg-blue-50 border-blue-200 text-blue-800' : 'bg-white border-slate-200 text-slate-500'}`}>
                  Screen Reader Opt.
                </div>
                <div className={`p-3 rounded-lg border ${user.accessibilityPrefs.dyslexiaFont ? 'bg-blue-50 border-blue-200 text-blue-800' : 'bg-white border-slate-200 text-slate-500'}`}>
                  Dyslexia Font
                </div>
              </div>
            </div>
          </>
        )}
      </Card>
    </div>
  );
};