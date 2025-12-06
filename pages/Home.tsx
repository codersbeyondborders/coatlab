
import React, { useEffect, useState } from 'react';
import { FileQuestionMark, ArrowRight,Calendar, BotIcon, Layout, Star, Users, Wrench, Heart, MessageSquare, MapPin, Flame, BookOpen, MousePointer2,Handshake, Globe, Accessibility , TextSearch, MessagesSquare, BookText, Trophy, Box, Code, FileText, ThumbsUp} from 'lucide-react';
import { Button, Card, Loader, Badge } from '../components/UI';
import { MockBackend } from '../services/mockBackend';
import { getAssetUrl } from '../utils/assets';
import { Competition, ForumPost, CompetitionStatus, ToolkitComponent, LocalEvent, Workshop, ToolkitCategory, Manual } from '../types';

interface HomeProps {
  onChangeView: (view: string) => void;
}

export const Home: React.FC<HomeProps> = ({ onChangeView }) => {
  const [data, setData] = useState<{
    competitions: Competition[];
    posts: ForumPost[];
    toolkits: ToolkitComponent[];
    manuals: Manual[];
    localEvents: LocalEvent[];
    workshops: Workshop[];
  }>({ competitions: [], posts: [], toolkits: [], manuals: [], localEvents: [], workshops: [] });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [comps, posts, tkits, manuals, localEvents, workshops] = await Promise.all([
          MockBackend.getCompetitions(),
          MockBackend.getPosts(),
          MockBackend.getToolkit(),
          MockBackend.getManuals(),
          MockBackend.getLocalEvents(),
          MockBackend.getWorkshops()
        ]);
        
        // Active/Recruiting Competitions
        const activeComps = comps
          .filter(c => c.status === CompetitionStatus.ACTIVE || c.status === CompetitionStatus.UPCOMING)
          .slice(0, 4); // Fetch 4 for cards
        
        const recentPosts = posts.slice(0, 3);

        const keyToolKits = tkits
          .filter(c => c.downloadLink !== '')
          .slice(0, 3); 
        

        setData({
          competitions: activeComps,
          posts: recentPosts,
          toolkits: keyToolKits,
          manuals: manuals,
          localEvents: localEvents,
          workshops: workshops
        });

      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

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

  return (
    <div className="pb-12 animate-fade-in font-sans">
      
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-yellow-300 via-white to-slate-50 rounded-3xl overflow-hidden shadow-2xl mx-4 md:mx-8 my-8 md:my-12 border border-slate-200">
        {/* Decorative Background Elements */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-100/30 rounded-full blur-3xl -mr-48 -mt-48" aria-hidden="true"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-200/20 rounded-full blur-3xl -ml-48 -mb-48" aria-hidden="true"></div>
        
        <div className="relative px-6 md:px-12 py-16 md:py-24 text-center max-w-5xl mx-auto">
          <div className="inline-block mb-6">
            <span className="inline-flex items-center px-4 py-2 bg-blue-100 text-blue-800 text-sm font-semibold rounded-full border border-blue-200">
              Global Community with Local Impact
            </span>
          </div>
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-black text-slate-900 tracking-tight mb-4 leading-tight">
            Innovate for{' '}
            <span className="text-blue-600 relative">
              Accessibility
              <span className="absolute bottom-0 left-0 right-0 h-3 bg-blue-200/40 -z-10 transform -skew-x-12" aria-hidden="true"></span>
            </span>
          </h1>
          <h2 className="text-4xl md:text-6xl lg:text-7xl font-black text-slate-900 tracking-tight mb-8 leading-tight">
            Build for{' '}
            <span className="text-blue-600 relative">
              Everyone
              <span className="absolute bottom-0 left-0 right-0 h-3 bg-blue-200/40 -z-10 transform -skew-x-12" aria-hidden="true"></span>
            </span>
          </h2>
          <p className="text-lg md:text-xl lg:text-2xl text-slate-700 font-medium leading-relaxed max-w-3xl mx-auto">
            Join makers, engineers, and users co-creating open-source assistive technology solutions.
          </p>
          <div className="flex justify-center mt-4 gap-4">
            <Button variant="primary" className="bg-yellow-500 hover:bg-blue-800 text-gray-800 hover:text-white" onClick={() => onChangeView('signup')}>Join Now</Button>
            <Button variant="secondary" className="bg-blue-800 hover:bg-yellow-500 text-white hover:text-gray-800" onClick={() => onChangeView('login')}>Sign in</Button>
          </div>
        </div>
      </section>

      {/* Feature Navigation Cards */}
      <section className="mx-auto px-2 md:px-6 py-12 md:py-16" aria-label="Main navigation features">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mx-4">
          {/* Forums Card */}
          <Card
            onClick={() => onChangeView('forum')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onChangeView('forum');
              }
            }}
            className="group cursor-pointer h-full flex flex-col items-center text-center p-6 bg-white hover:shadow-xl transition-all duration-300 border-2 border-slate-200 hover:border-blue-400 hover:-translate-y-1 focus-within:ring-4 focus-within:ring-blue-300 focus-within:outline-none"
            role="button"
            tabIndex={0}
            aria-label="Navigate to Forums"
          >
            <div className="w-20 h-20 bg-blue-50 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-blue-100 group-hover:scale-110 transition-all duration-300">
              <MessagesSquare size={40} className="text-blue-600" aria-hidden="true" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-blue-600 transition-colors">Forums</h3>
            <p className="text-sm text-slate-600 leading-relaxed">A space to ask questions, share ideas, and collaborate on assistive technology.</p>
          </Card>

{/* Competitions Card */}
<Card
            onClick={() => onChangeView('competitions')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onChangeView('competitions');
              }
            }}
            className="group cursor-pointer h-full flex flex-col items-center text-center p-6 bg-white hover:shadow-xl transition-all duration-300 border-2 border-slate-200 hover:border-blue-400 hover:-translate-y-1 focus-within:ring-4 focus-within:ring-blue-300 focus-within:outline-none"
            role="button"
            tabIndex={0}
            aria-label="Navigate to Competitions"
          >
            <div className="w-20 h-20 bg-yellow-50 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-yellow-100 group-hover:scale-110 transition-all duration-300">
              <Trophy size={40} className="text-yellow-600" aria-hidden="true" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-yellow-600 transition-colors">Competitions</h3>
            <p className="text-sm text-slate-600 leading-relaxed">Co-create inclusive solutions to daily-life challenges raised for people with disabilities.</p>
          </Card>

          {/* User Manuals Card */}
          <Card
            onClick={() => onChangeView('manuals')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onChangeView('manuals');
              }
            }}
            className="group cursor-pointer h-full flex flex-col items-center text-center p-6 bg-white hover:shadow-xl transition-all duration-300 border-2 border-slate-200 hover:border-blue-400 hover:-translate-y-1 focus-within:ring-4 focus-within:ring-blue-300 focus-within:outline-none"
            role="button"
            tabIndex={0}
            aria-label="Navigate to User Manuals"
          >
            <div className="w-20 h-20 bg-green-50 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-green-100 group-hover:scale-110 transition-all duration-300">
              <BookText size={40} className="text-green-600" aria-hidden="true" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-green-600 transition-colors">User Manuals</h3>
            <p className="text-sm text-slate-600 leading-relaxed">Accessible guides for maintaining or repairing assistive technologies.</p>
          </Card>

          {/* Toolkit Card */}
          <Card
            onClick={() => onChangeView('toolkit')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onChangeView('toolkit');
              }
            }}
            className="group cursor-pointer h-full flex flex-col items-center text-center p-6 bg-white hover:shadow-xl transition-all duration-300 border-2 border-slate-200 hover:border-blue-400 hover:-translate-y-1 focus-within:ring-4 focus-within:ring-blue-300 focus-within:outline-none"
            role="button"
            tabIndex={0}
            aria-label="Navigate to Toolkit"
          >
            <div className="w-20 h-20 bg-purple-50 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-purple-100 group-hover:scale-110 transition-all duration-300">
              <Wrench size={40} className="text-purple-600" aria-hidden="true" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-purple-600 transition-colors">Toolkit</h3>
            <p className="text-sm text-slate-600 leading-relaxed">Practical templates and resources to support AT creation and repair.</p>
          </Card>

          {/* Data Card */}
          <Card
            onClick={() => onChangeView('data')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onChangeView('data');
              }
            }}
            className="group cursor-pointer h-full flex flex-col items-center text-center p-6 bg-white hover:shadow-xl transition-all duration-300 border-2 border-slate-200 hover:border-blue-400 hover:-translate-y-1 focus-within:ring-4 focus-within:ring-blue-300 focus-within:outline-none"
            role="button"
            tabIndex={0}
            aria-label="Navigate to Data"
          >
            <div className="w-20 h-20 bg-indigo-50 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-indigo-100 group-hover:scale-110 transition-all duration-300">
              <TextSearch size={40} className="text-indigo-600" aria-hidden="true" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-indigo-600 transition-colors">Data</h3>
            <p className="text-sm text-slate-600 leading-relaxed">Visualizing the local and global effort to repair assistive technology.</p>
          </Card>

          	{/* ai-assistant Card */}
            <Card
            onClick={() => onChangeView('ai-assistant')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onChangeView('ai-assistant');
              }
            }}
            className="group cursor-pointer h-full flex flex-col items-center text-center p-6 bg-white hover:shadow-xl transition-all duration-300 border-2 border-slate-200 hover:border-blue-400 hover:-translate-y-1 focus-within:ring-4 focus-within:ring-blue-300 focus-within:outline-none"
            role="button"
            tabIndex={0}
            aria-label="Navigate to ai-assistant"
          >
            <div className="w-20 h-20 bg-indigo-50 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-indigo-100 group-hover:scale-110 transition-all duration-300">
              <BotIcon size={40} className="text-indigo-600" aria-hidden="true" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-indigo-600 transition-colors">Ai Assistant</h3>
            <p className="text-sm text-slate-600 leading-relaxed">Ask AI for support to build your own assistive technology solution.</p>
          </Card>

          	{/* events Card */}
            <Card
            onClick={() => onChangeView('events')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onChangeView('events');
              }
            }}
            className="group cursor-pointer h-full flex flex-col items-center text-center p-6 bg-white hover:shadow-xl transition-all duration-300 border-2 border-slate-200 hover:border-blue-400 hover:-translate-y-1 focus-within:ring-4 focus-within:ring-blue-300 focus-within:outline-none"
            role="button"
            tabIndex={0}
            aria-label="Navigate to Events"
          >
            <div className="w-20 h-20 bg-indigo-50 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-indigo-100 group-hover:scale-110 transition-all duration-300">
              <Calendar size={40} className="text-indigo-600" aria-hidden="true" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-indigo-600 transition-colors">Events</h3>
            <p className="text-sm text-slate-600 leading-relaxed">Online workshops and local repair events in your community.</p>
          </Card>

          	{/* contact Card */}
            <Card
            onClick={() => onChangeView('contact')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onChangeView('contact');
              }
            }}
            className="group cursor-pointer h-full flex flex-col items-center text-center p-6 bg-gray-800 hover:shadow-xl transition-all duration-300 border-2 border-slate-200 hover:border-blue-400 hover:-translate-y-1 focus-within:ring-4 focus-within:ring-blue-300 focus-within:outline-none"
            role="button"
            tabIndex={0}
            aria-label="Navigate to Contact"
          >
            <div className="w-20 h-20 bg-gray-900 rounded-2xl flex items-center justify-center mb-4  group-hover:scale-110 transition-all duration-300">
              <FileQuestionMark size={40} className="text-gray-100" aria-hidden="true" />
            </div>
            <h3 className="text-lg font-bold text-gray-100 mb-2 group-hover:text-yellow-400 transition-colors">Request New Feature</h3>
            <p className="text-sm text-gray-100 leading-relaxed">Please let us know if you have any suggestions.</p>
          </Card>

        </div>
      </section>

   

      {/* Featured Competitions */}
      <section className="my-16 px-4 max-w-7xl mx-auto" aria-labelledby="competitions-heading">
        <div className="mb-12 text-center">
          <div className="inline-flex items-center justify-center mb-4">
            <Trophy className="text-blue-600 mr-3" size={40} aria-hidden="true" />
            <h2 id="competitions-heading" className="text-4xl md:text-5xl font-bold text-slate-900">
              Competitions
            </h2>
          </div>
          <p className="text-lg md:text-xl text-slate-700 max-w-4xl mx-auto leading-relaxed mt-6">
            Studies suggest that <strong>hackathons</strong> are a great way for students to learn about <strong>assistive technology</strong> and the <strong>user-centric design process</strong>, while fostering collaboration and <strong>community-building</strong>.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <Loader />
          </div>
        ) : (
          <>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
              {data.competitions.slice(0, 3).map((comp: Competition) => (
                <Card
                  key={comp.id}
                  onClick={() => onChangeView('competitions')}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onChangeView('competitions');
                    }
                  }}
                  className="group cursor-pointer overflow-hidden hover:shadow-xl transition-all duration-300 border-2 border-slate-200 hover:border-blue-400 focus-within:ring-4 focus-within:ring-blue-300 focus-within:outline-none"
                  role="button"
                  tabIndex={0}
                  aria-label={`View competition: ${comp.title}`}
                >
                  <div className="relative overflow-hidden">
                    <img
                      className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-300"
                      src={getAssetUrl(`/assets/images/competitions/${comp.imgPath}`)}
                      alt={comp.description || comp.title}
                      loading="lazy"
                    />
                    <div className="absolute top-4 right-4">
                      <Badge color="white" className="bg-white/90 text-slate-700 shadow-md">
                        <Users size={14} className="mr-1" aria-hidden="true" />
                        {comp.participantsCount} participants
                      </Badge>
                    </div>
                  </div>
                  <div className="p-6 bg-white">
                    <div className="flex flex-wrap gap-2 mb-3">
                      <Badge color="blue" className="text-xs">
                        {comp.theme.split(' ')[0]}
                      </Badge>
                      <Badge color="gray" className="text-xs">
                        Design Challenge
                      </Badge>
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-3 leading-tight group-hover:text-blue-600 transition-colors">
                      {comp.title}
                    </h3>
                    <p className="text-sm text-slate-600 my-2">{comp.description}</p>
                    <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                      <span className="text-sm font-semibold text-blue-600 group-hover:text-blue-700 flex items-center gap-2">
                        View Details
                        <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
            <div className="flex justify-center">
              <Button
                onClick={() => onChangeView('competitions')}
                aria-label="Explore all competitions"
                variant="primary"
              >
                Explore More Competitions
                <ArrowRight size={20} className="ml-2" aria-hidden="true" />
              </Button>
            </div>
          </>
        )}
      </section>

      {/* Featured User Manuals */}
      <section className="bg-gradient-to-b from-slate-50 to-white py-16 my-20" aria-labelledby="manuals-heading">
        <div className="max-w-7xl mx-auto px-4">
          <div className="mb-12 text-center">
            <div className="inline-flex items-center justify-center mb-4">
              <BookText className="text-blue-600 mr-3" size={40} aria-hidden="true" />
              <h2 id="manuals-heading" className="text-4xl md:text-5xl font-bold text-slate-900">
                User Manuals
              </h2>
            </div>
            <p className="text-lg md:text-xl text-slate-700 max-w-4xl mx-auto leading-relaxed mt-6">
              User Manuals are often ignored by users because they are too complex and hard to access. We've <strong>reimagined</strong> them to be <strong>simple</strong>, <strong>accessible</strong>, and <strong>easy to understand</strong>.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {data.manuals.slice(0, 4).map((manual: Manual) => (
              <Card
                key={manual.id}
                onClick={() => onChangeView('manuals')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onChangeView('manuals');
                  }
                }}
                className="group cursor-pointer h-full flex flex-col bg-white hover:shadow-xl transition-all duration-300 border-2 border-slate-200 hover:border-blue-400 focus-within:ring-4 focus-within:ring-blue-300 focus-within:outline-none"
                role="button"
                tabIndex={0}
                aria-label={`View manual: ${manual.title}`}
              >
                <div className="p-6 flex flex-col flex-1">
                  <div className="mb-4">
                    <div className="w-16 h-16 bg-blue-50 rounded-xl flex items-center justify-center mb-4 group-hover:bg-blue-100 transition-colors">
                      <BookText size={32} className="text-blue-600" aria-hidden="true" />
                    </div>
                    <Badge color="blue" className="text-xs mb-3">
                      {manual.deviceCategory}
                    </Badge>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2 leading-tight group-hover:text-blue-600 transition-colors line-clamp-2">
                    {manual.title}
                  </h3>
                  <p className="text-sm text-slate-600 mb-4 line-clamp-3 flex-1">
                    {manual.description}
                  </p>
                  <div className="mt-auto pt-4 border-t border-slate-100">
                    <span className="text-sm font-semibold text-blue-600 group-hover:text-blue-700 flex items-center gap-2">
                      View Manual
                      <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          <div className="flex justify-center">
            <Button
              onClick={() => onChangeView('manuals')}
              aria-label="Browse all user manuals"
              variant="primary"
            >
              Find All User Manuals
              <ArrowRight size={20} className="ml-2" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </section>

      {/* Our Commitment */}
      <section className="my-20 md:my-32 px-4 max-w-7xl mx-auto" aria-labelledby="commitment-heading">
        <div className="text-center mb-16">
          <h2 id="commitment-heading" className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
            Our Commitment
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            We are dedicated to creating an inclusive, accessible, and collaborative environment for assistive technology innovation.
          </p>
        </div>
        
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          {/* Inclusiveness */}
          <Card className="group text-center p-8 bg-white hover:shadow-xl transition-all duration-300 border-2 border-slate-200">
            <div className="w-20 h-20 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-blue-100 group-hover:scale-110 transition-all duration-300">
              <Handshake size={40} className="text-blue-600" aria-hidden="true" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-blue-600 transition-colors">
              Inclusiveness
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Anyone can raise a challenge. We ensure disabled participants shape solutions.
            </p>
          </Card>

          {/* Support */}
          <Card className="group text-center p-8 bg-white hover:shadow-xl transition-all duration-300 border-2 border-slate-200">
            <div className="w-20 h-20 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-red-100 group-hover:scale-110 transition-all duration-300">
              <Heart size={40} className="text-red-600" aria-hidden="true" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-red-600 transition-colors">
              Support
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              We support text, voice, images, and video for describing problems.
            </p>
          </Card>

          {/* Accessibility */}
          <Card className="group text-center p-8 bg-white hover:shadow-xl transition-all duration-300 border-2 border-slate-200">
            <div className="w-20 h-20 bg-green-50 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-green-100 group-hover:scale-110 transition-all duration-300">
              <Accessibility size={40} className="text-green-600" aria-hidden="true" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-green-600 transition-colors">
              Accessibility
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Supports screen readers, keyboard nav, high-contrast, and simplified views.
            </p>
          </Card>

          {/* Collaboration */}
          <Card className="group text-center p-8 bg-white hover:shadow-xl transition-all duration-300 border-2 border-slate-200">
            <div className="w-20 h-20 bg-purple-50 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-purple-100 group-hover:scale-110 transition-all duration-300">
              <Globe size={40} className="text-purple-600" aria-hidden="true" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-purple-600 transition-colors">
              Collaboration
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Bringing together worldwide creators and real on-the-ground repair spaces.
            </p>
          </Card>
        </div>
      </section>

      {/* Split Layout: Events & Discussions */}
      <section className="mb-20 px-4 max-w-7xl mx-auto">
         <div className="grid lg:grid-cols-12 gap-8">
            {/* Local Events & Workshops (Left Col) */}
            <div className="lg:col-span-4 space-y-8">
               {/* Local Events Section */}
               <div>
                  <div className="flex items-center gap-3 mb-6">
                     <MapPin className="text-blue-600" size={28} aria-hidden="true" />
                     <h2 className="text-2xl font-bold text-slate-900">Local Events</h2>
                  </div>
                  
                  <div className="space-y-4">
                     {data.localEvents.slice(0, 3).map((localEvent: LocalEvent) => (
                        <Card
                           key={localEvent.id}
                           onClick={() => onChangeView('events')}
                           onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                 e.preventDefault();
                                 onChangeView('events');
                              }
                           }}
                           className="group cursor-pointer h-full bg-white hover:shadow-xl transition-all duration-300 border-2 border-slate-200 hover:border-blue-400 hover:-translate-y-1 focus-within:ring-4 focus-within:ring-blue-300 focus-within:outline-none"
                           role="button"
                           tabIndex={0}
                           aria-label={`View event: ${localEvent.title}`}
                        >
                           <div className="p-5">
                              <div className="flex items-center justify-between mb-3">
                                 <Badge color={localEvent.type === 'Repair Cafe' ? 'orange' : 'green'} className="text-xs">
                                    {localEvent.type}
                                 </Badge>
                                 <span className="text-xs text-slate-500 flex items-center gap-1">
                                    <Calendar size={14} aria-hidden="true" />
                                    {new Date(localEvent.date).toLocaleDateString()}
                                 </span>
                              </div>
                              <h3 className="text-base font-bold text-slate-900 mb-2 group-hover:text-blue-600 transition-colors line-clamp-2">
                                 {localEvent.title}
                              </h3>
                              <p className="text-sm text-slate-600 mb-3 line-clamp-2 leading-relaxed">
                                 {localEvent.description}
                              </p>
                              <div className="flex items-center gap-1.5 text-sm text-blue-600 font-medium">
                                 <MapPin size={16} aria-hidden="true" />
                                 <span>{localEvent.location.city}, {localEvent.location.country}</span>
                              </div>
                           </div>
                        </Card>
                     ))}
                  </div>
               </div>
               
               {/* Workshops Section */}
               <div>
                  <div className="flex items-center gap-3 mb-6">
                     <Calendar className="text-purple-600" size={28} aria-hidden="true" />
                     <h2 className="text-2xl font-bold text-slate-900">Workshops</h2>
                  </div>
                  
                  <div className="space-y-4">
                     {data.workshops.slice(0, 3).map((workshop: Workshop) => (
                        <Card
                           key={workshop.id}
                           onClick={() => onChangeView('events')}
                           onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                 e.preventDefault();
                                 onChangeView('events');
                              }
                           }}
                           className="group cursor-pointer h-full bg-white hover:shadow-xl transition-all duration-300 border-2 border-slate-200 hover:border-purple-400 hover:-translate-y-1 focus-within:ring-4 focus-within:ring-purple-300 focus-within:outline-none"
                           role="button"
                           tabIndex={0}
                           aria-label={`View workshop: ${workshop.title}`}
                        >
                           <div className="p-5">
                              <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                                 <div className="flex items-center gap-2">
                                    <Calendar size={14} className="text-slate-500" aria-hidden="true" />
                                    <span className="text-xs text-slate-500">
                                       {new Date(workshop.date).toLocaleDateString()}
                                    </span>
                                    <Badge color="gray" className="text-xs">
                                       {workshop.duration}
                                    </Badge>
                                 </div>
                                 <Badge color="green" className="text-xs">
                                    {workshop.platform}
                                 </Badge>
                              </div>
                              <h3 className="text-base font-bold text-slate-900 mb-2 group-hover:text-purple-600 transition-colors line-clamp-2">
                                 {workshop.title}
                              </h3>
                              <p className="text-sm text-slate-600 mb-3 line-clamp-2 leading-relaxed">
                                 {workshop.description}
                              </p>
                              <div className="pt-3 border-t border-slate-100">
                                 <Badge color="orange" className="text-xs">
                                    {workshop.category}
                                 </Badge>
                              </div>
                           </div>
                        </Card>
                     ))}
                  </div>
               </div>
            </div>

            {/* Popular Discussions & Toolkit (Right Col) */}
            <div className="lg:col-span-8 space-y-8">
               {/* Popular Discussions Section */}
               <div>
                  <div className="flex items-center gap-3 mb-6">
                     <MessageSquare className="text-blue-600" size={28} aria-hidden="true" />
                     <h2 className="text-2xl font-bold text-slate-900">Popular Discussions</h2>
                  </div>
                  
                  <div className="space-y-4">
                     {data.posts.map((post: ForumPost) => (
                        <Card
                           key={post.id}
                           onClick={() => onChangeView('forum')}
                           onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                 e.preventDefault();
                                 onChangeView('forum');
                              }
                           }}
                           className="group cursor-pointer bg-white hover:shadow-xl transition-all duration-300 border-2 border-slate-200 hover:border-blue-400 hover:-translate-y-1 focus-within:ring-4 focus-within:ring-blue-300 focus-within:outline-none"
                           role="button"
                           tabIndex={0}
                           aria-label={`View discussion: ${post.title}`}
                        >
                           <div className="p-5">
                              <div className="flex gap-4">
                                 
                                 <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                                       <Badge color={post.type === 'problem_statement' ? 'orange' : 'green'} className="text-xs">
                                          {post.type === 'problem_statement' ? 'Problem' : 'Solution'}
                                       </Badge>
                                       <span className="text-xs text-slate-500">
                                          {new Date(post.createdAt).toLocaleDateString()}
                                       </span>
                                    </div>
                                    <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-blue-600 transition-colors line-clamp-1">
                                       {post.title}
                                    </h3>
                                    <p className="text-sm text-slate-600 mb-3 line-clamp-2 leading-relaxed">
                                       {post.description}
                                    </p>
                                    <div className="flex flex-wrap gap-2 mb-3">
                                       {post.tags.map((tag: any) => (
                                          <span key={tag} className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded-md font-medium">
                                             #{tag}
                                          </span>
                                       ))}
                                    </div>
                                    <div className="flex items-center gap-4 pt-3 border-t border-slate-100 text-xs text-slate-500">
                                       <span className="flex items-center gap-1.5">
                                          <Users size={14} aria-hidden="true" />
                                          User {post.authorId}
                                       </span>
                                       <span className="flex items-center gap-1.5">
                                          <MessageSquare size={14} aria-hidden="true" />
                                          {post.commentsCount} comments
                                       </span>
                                    </div>
                                 </div>
                              </div>
                           </div>
                        </Card>
                     ))}
                  </div>
               </div>

               {/* From the Toolkit Section */}
               <div>
                  <div className="flex items-center gap-3 mb-6">
                     <Wrench className="text-indigo-600" size={28} aria-hidden="true" />
                     <h2 className="text-2xl font-bold text-slate-900">From the Toolkit</h2>
                  </div>
                  
                  <div className="space-y-4">
                     {data.toolkits.slice(0, 3).map(tool => (
                        <Card
                           key={tool.id}
                           onClick={() => onChangeView('toolkit')}
                           onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                 e.preventDefault();
                                 onChangeView('toolkit');
                              }
                           }}
                           className="group cursor-pointer bg-white hover:shadow-xl transition-all duration-300 border-2 border-slate-200 hover:border-indigo-400 hover:-translate-y-1 focus-within:ring-4 focus-within:ring-indigo-300 focus-within:outline-none"
                           role="button"
                           tabIndex={0}
                           aria-label={`View toolkit: ${tool.name}`}
                        >
                           <div className="p-5">
                              <div className="flex gap-5">
                                 <div className="flex-shrink-0">
                                    <img
                                       className="h-24 w-24 object-cover rounded-lg border border-slate-200 group-hover:border-indigo-300 transition-colors"
                                       src={getAssetUrl(`/assets/images/toolkits/${tool.imgPath}`)}
                                       alt={tool.description || tool.name}
                                       loading="lazy"
                                    />
                                 </div>
                                 <div className="flex-1 min-w-0">
                                    <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-indigo-600 transition-colors line-clamp-1">
                                       {tool.name}
                                    </h3>
                                    <div className="flex flex-wrap gap-2 mb-2">
                                       {tool.keywords.map((tag: any) => (
                                          <Badge key={tag} color="blue" className="text-xs">
                                             {tag}
                                          </Badge>
                                       ))}
                                    </div>
                                    <p className="text-sm text-slate-600 mb-4 line-clamp-2 leading-relaxed">
                                       {tool.description}
                                    </p>
                                    <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                                       <div className="flex items-center gap-1 text-orange-500 font-semibold text-sm">
                                          <Star size={16} fill="currentColor" aria-hidden="true" />
                                          {calculateAverageRating(tool)}
                                       </div>
                                       <div className="flex items-center gap-4 text-xs text-slate-500">
                                          <span className="flex items-center gap-1.5">
                                             <MessageSquare size={14} aria-hidden="true" />
                                             {tool.commentsCount}
                                          </span>
                                          <span className="flex items-center gap-1.5">
                                             <Users size={14} aria-hidden="true" />
                                             {tool.collaboratorIds.length}
                                          </span>
                                       </div>
                                    </div>
                                 </div>
                              </div>
                           </div>
                        </Card>
                     ))}
                  </div>
               </div>
            </div>
         </div>
      </section>

      
    </div>
  );
};
