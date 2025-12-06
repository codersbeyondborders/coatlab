
import React, { useEffect, useState, useRef } from 'react';
import { Send, X, Plus, Search, CheckCircle, Image as ImageIcon, Mic, FileText, ArrowRight, Bot, MessageSquare, Volume2, VolumeX, Sparkles, Settings, Volume1 } from 'lucide-react';
import { Button, Card, Badge, Loader, Input, TextArea } from '../components/UI';
import { MockBackend } from '../services/mockBackend';
import { User, CompetitionStatus, CompetitionStage, UserRole, PostType } from '../types';

interface AIAssistantProps {
  currentUser: User | null;
}

type MessageType = 'text' | 'carousel' | 'feedback' | 'challenge_prompt' | 'challenge_success' | 'challenge_form';

interface Message {
  id: string;
  role: 'user' | 'bot';
  type: MessageType;
  content: string;
  data?: any; // For carousel items or form state
}


export const AIAssistant: React.FC<AIAssistantProps> = ({ currentUser }) => {

  const [messages, setMessages] = useState<Message[]>([
    { 
      id: 'init', 
      role: 'bot', 
      type: 'text', 
      content: 'Hello! I\'m your CoAT Lab AI Assistant. I can help you find information across all our features:\n\n• User Manuals & Repair Guides\n• Active Competitions & Challenges\n• Toolkit Components & Solutions\n• Community Forum Discussions\n• Research Projects\n\nWhat would you like to know?' 
    }
  ]);
  
  // Speech State
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const speechSynthesisRef = useRef<SpeechSynthesisUtterance | null>(null);
  
  // Speech Recognition State
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);
  
  // Sound Controls State
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [soundVolume, setSoundVolume] = useState(1.0);
  const [showSoundSettings, setShowSoundSettings] = useState(false);
  
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Challenge Form State (Embedded)
  const [challengeTitle, setChallengeTitle] = useState('');
  const [challengeDesc, setChallengeDesc] = useState('');

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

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
        setInputText(transcript);
        setIsListening(false);
      };
      
      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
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
      stopSpeaking();
    };
  }, []);

  // Speech Functions
  const speakText = (text: string, messageId?: string) => {
    if (!soundEnabled) return; // Don't speak if sound is disabled
    
    if (speechSynthesisRef.current) {
      window.speechSynthesis.cancel();
    }

    if (!text.trim()) return;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.volume = soundVolume; // Use sound volume setting
    
    utterance.onstart = () => {
      setIsSpeaking(true);
      if (messageId) {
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

  const startListening = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported in your browser.');
      return;
    }
    
    try {
      if (isListening) {
        recognitionRef.current.stop();
      } else {
        recognitionRef.current.start();
      }
    } catch (error) {
      console.error('Error starting speech recognition:', error);
      setIsListening(false);
    }
  };

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputText.trim() || isTyping) return;

    // Stop listening if active
    if (isListening) {
      recognitionRef.current?.stop();
    }

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      type: 'text',
      content: inputText
    };

    setMessages(prev => [...prev, userMsg]);
    const query = inputText.trim();
    setInputText('');
    setIsTyping(true);

    // Search across all features
    setTimeout(async () => {
      try {
        const lowerQuery = query.toLowerCase();
        let foundResults: any[] = [];
        let responseText = '';
        let foundAnswer = false;

        // Search Manuals
        const manuals = await MockBackend.getManuals();
        const manualMatches = manuals.filter(m => 
          m.title.toLowerCase().includes(lowerQuery) ||
          m.deviceCategory.toLowerCase().includes(lowerQuery) ||
          m.description.toLowerCase().includes(lowerQuery) ||
          m.aiContext.summary.toLowerCase().includes(lowerQuery)
        );

        // Search Manual common issues
        for (const manual of manuals) {
          const issue = manual.aiContext.commonIssues.find(issue => 
            issue.keywords.some(k => lowerQuery.includes(k.toLowerCase()))
          );
          if (issue) {
            foundResults.push({ type: 'manual', manual, answer: issue.answer });
            foundAnswer = true;
            break;
          }
        }

        // Search Competitions
        const competitions = await MockBackend.getCompetitions();
        const compMatches = competitions.filter(c => 
          c.title.toLowerCase().includes(lowerQuery) ||
          c.theme.toLowerCase().includes(lowerQuery) ||
          c.description.toLowerCase().includes(lowerQuery) ||
          (c.problemStatement && c.problemStatement.toLowerCase().includes(lowerQuery))
        );

        // Search Forum Posts
        const forumPosts = await MockBackend.getPosts();
        const postMatches = forumPosts.filter(p => 
          p.title.toLowerCase().includes(lowerQuery) ||
          p.description.toLowerCase().includes(lowerQuery) ||
          p.tags.some(t => t.toLowerCase().includes(lowerQuery))
        );

        // Search Toolkit
        const toolkit = await MockBackend.getToolkit();
        const toolkitMatches = toolkit.filter(t => 
          t.name.toLowerCase().includes(lowerQuery) ||
          t.description.toLowerCase().includes(lowerQuery) ||
          t.keywords.some(k => k.toLowerCase().includes(lowerQuery))
        );

        // Build response
        if (foundAnswer && foundResults.length > 0) {
          const result = foundResults[0];
          responseText = `I found information in our ${result.type === 'manual' ? 'User Manual' : 'resources'}:\n\n${result.answer}\n\nSource: ${result.manual.title}`;
          
          const botResponse: Message = {
            id: (Date.now() + 1).toString(),
            role: 'bot',
            type: 'text',
            content: responseText
          };

          // Feedback Prompt
          const feedbackMsg: Message = {
            id: (Date.now() + 2).toString(),
            role: 'bot',
            type: 'feedback',
            content: 'Was this answer helpful?',
            data: { query, foundIn: result.type }
          };

          setMessages(prev => [...prev, botResponse, feedbackMsg]);
          
          // Auto-read the response
          setTimeout(() => {
            speakText(responseText, botResponse.id);
          }, 500);
        } else if (manualMatches.length > 0 || compMatches.length > 0 || postMatches.length > 0 || toolkitMatches.length > 0) {
          // Found related content but no direct answer
          responseText = `I found some related content:\n\n`;
          
          if (manualMatches.length > 0) {
            responseText += `📚 **User Manuals (${manualMatches.length}):**\n`;
            manualMatches.slice(0, 3).forEach(m => {
              responseText += `• ${m.title}\n`;
            });
            responseText += '\n';
          }
          
          if (compMatches.length > 0) {
            responseText += `🏆 **Competitions (${compMatches.length}):**\n`;
            compMatches.slice(0, 3).forEach(c => {
              responseText += `• ${c.title}\n`;
            });
            responseText += '\n';
          }
          
          if (postMatches.length > 0) {
            responseText += `💬 **Forum Discussions (${postMatches.length}):**\n`;
            postMatches.slice(0, 3).forEach(p => {
              responseText += `• ${p.title}\n`;
            });
            responseText += '\n';
          }
          
          if (toolkitMatches.length > 0) {
            responseText += `🔧 **Toolkit Components (${toolkitMatches.length}):**\n`;
            toolkitMatches.slice(0, 3).forEach(t => {
              responseText += `• ${t.name}\n`;
            });
          }
          
          responseText += '\nWould you like me to search for more specific information?';

          const botResponse: Message = {
            id: (Date.now() + 1).toString(),
            role: 'bot',
            type: 'text',
            content: responseText
          };

          setMessages(prev => [...prev, botResponse]);
          
          // Auto-read the response
          setTimeout(() => {
            speakText(responseText, botResponse.id);
          }, 500);
        } else {
          // No results found
          responseText = `I couldn't find specific information about "${query}" in our database.\n\nWould you like to:\n• Post this as a question to our community forum?\n• Search with different keywords?\n• Browse our user manuals or competitions?`;

          const botResponse: Message = {
            id: (Date.now() + 1).toString(),
            role: 'bot',
            type: 'text',
            content: responseText
          };

          // Offer to post to forum
          const forumPrompt: Message = {
            id: (Date.now() + 2).toString(),
            role: 'bot',
            type: 'challenge_prompt',
            content: `Would you like to post "${query}" as a question to our community forum? Other members might have the answer or similar experiences.`,
            data: { query, postToForum: true }
          };

          setMessages(prev => [...prev, botResponse, forumPrompt]);
          
          // Auto-read the response
          setTimeout(() => {
            speakText(responseText, botResponse.id);
          }, 500);
        }
      } catch (error) {
        const errorResponse: Message = {
          id: (Date.now() + 1).toString(),
          role: 'bot',
          type: 'text',
          content: "I encountered an error while searching. Please try again or rephrase your question."
        };
        setMessages(prev => [...prev, errorResponse]);
      }
      setIsTyping(false);
    }, 1500);
  };

  const handleFeedback = async (helpful: boolean, query?: string) => {
    if (!helpful) {
      const userFeedback: Message = {
        id: Date.now().toString(),
        role: 'user',
        type: 'text',
        content: "No, not quite what I needed"
      };

      setMessages(prev => [...prev, userFeedback]);
      setIsTyping(true);

      setTimeout(() => {
         const botAck: Message = {
            id: (Date.now() + 1).toString(),
            role: 'bot',
            type: 'text',
            content: "Thanks for the feedback. Let me help you get better answers from our community."
         };
         
         const botPitch: Message = {
            id: (Date.now() + 2).toString(),
            role: 'bot',
            type: 'challenge_prompt',
            content: `Would you like to post "${query || 'your question'}" as a question to our community forum? Other members might have the answer or similar experiences.`,
            data: { query: query || '', postToForum: true }
         };

         setMessages(prev => [...prev, botAck, botPitch]);
         setIsTyping(false);
      }, 1000);
    } else {
      // Handle Yes
      const userFeedback: Message = {
        id: Date.now().toString(),
        role: 'user',
        type: 'text',
        content: "Yes, that was helpful!"
      };
      setMessages(prev => [...prev, userFeedback]);
       setTimeout(() => {
          setMessages(prev => [...prev, { 
            id: 'end', 
            role: 'bot', 
            type: 'text', 
            content: 'Great! I\'m glad I could help. Feel free to ask me anything else about our resources, competitions, or community.' 
          }]);
       }, 500);
    }
  };

  const handleCreateChallenge = async (query?: string) => {
     const userAction: Message = {
        id: Date.now().toString(),
        role: 'user',
        type: 'text',
        content: "Yes, post to forum"
     };
     setMessages(prev => [...prev, userAction]);
     setIsTyping(true);

     setTimeout(async () => {
        try {
          // Post to forum
          if (currentUser && query) {
            await MockBackend.createPost({
              authorId: currentUser.id,
              type: PostType.PROBLEM,
              title: query.length > 50 ? query.substring(0, 50) + '...' : query,
              description: query,
              tags: ['AI Assistant', 'Question'],
              upvotes: 0,
              status: 'open',
              commentsCount: 0,
              createdAt: new Date().toISOString()
            });
          }

          const successMsg: Message = {
             id: (Date.now() + 1).toString(),
             role: 'bot',
             type: 'challenge_success',
             content: "Excellent! Your question has been posted to the community forum.\n\nWhat happens next?\n• Community members will see your question and can provide answers or share similar experiences.\n• You'll be notified when someone responds.\n• You can also browse other forum discussions for similar topics.\n\nIn the meantime, feel free to ask me anything else!"
          };

          setMessages(prev => [...prev, successMsg]);
          setIsTyping(false);
          
          // Pre-fill form state if needed
          if (query) {
            setChallengeTitle(query.length > 50 ? query.substring(0, 50) + '...' : query);
            setChallengeDesc(query);
          }

        } catch (error) {
          const errorMsg: Message = {
            id: (Date.now() + 1).toString(),
            role: 'bot',
            type: 'text',
            content: "I encountered an error posting to the forum. Please try again or post manually from the Forum page."
          };
          setMessages(prev => [...prev, errorMsg]);
          setIsTyping(false);
        }
     }, 1500);
  };

  const submitChallengeDetails = async () => {
     // Here we would actually call the backend
     if (currentUser) {
       await MockBackend.createCompetition({
         title: challengeTitle,
         description: challengeDesc,
         organizerId: currentUser.id,
         theme: 'Kitchen Accessibility',
         status: CompetitionStatus.UPCOMING,
         startDate: new Date().toISOString(),
         endDate: new Date(Date.now() + 86400000 * 30).toISOString(),
         participantsCount: 0
       });
     }
     alert("Challenge details updated successfully!");
  };

  // --- RENDER HELPERS ---

  const renderMessage = (msg: Message) => {
    return (
      <div key={msg.id} className={`mb-6 animate-fade-in flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
        <div className={`max-w-3xl ${msg.role === 'user' ? 'flex flex-col items-end' : 'flex flex-col items-start'}`}>
          {/* Label */}
          <div className="mb-2 flex items-center gap-2">
            {msg.role === 'user' ? (
              <>
                <span className="bg-slate-900 text-white px-3 py-1.5 text-xs font-bold uppercase tracking-wider rounded-lg shadow-sm">You</span>
                {isSpeaking && speakingMessageId === msg.id && (
                  <button
                    onClick={stopSpeaking}
                    className="p-1.5 text-slate-600 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                    aria-label="Stop reading"
                  >
                    <VolumeX size={14} />
                  </button>
                )}
              </>
            ) : (
              <>
                <div className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-3 py-1.5 rounded-lg shadow-sm">
                  <Bot size={14} />
                  <span className="text-xs font-bold uppercase tracking-wider">AI Assistant</span>
                </div>
                <button
                  onClick={() => {
                    if (speakingMessageId === msg.id && isSpeaking) {
                      stopSpeaking();
                    } else {
                      speakText(msg.content, msg.id);
                    }
                  }}
                  className={`p-1.5 rounded-lg transition-colors ${
                    speakingMessageId === msg.id && isSpeaking
                      ? 'text-red-600 hover:bg-red-50'
                      : 'text-slate-600 hover:text-blue-600 hover:bg-blue-50'
                  }`}
                  aria-label={speakingMessageId === msg.id && isSpeaking ? 'Stop reading' : 'Read message'}
                  title={speakingMessageId === msg.id && isSpeaking ? 'Stop reading' : 'Read message aloud'}
                >
                  {speakingMessageId === msg.id && isSpeaking ? (
                    <VolumeX size={14} />
                  ) : (
                    <Volume2 size={14} />
                  )}
                </button>
              </>
            )}
          </div>

          {/* Content */}
          {msg.type === 'text' && (
             <div className={`rounded-lg px-6 py-4 ${
               msg.role === 'user' 
                 ? 'bg-blue-600 text-white' 
                 : 'bg-white text-slate-800 border border-slate-200'
             } leading-relaxed whitespace-pre-line`}>
                {msg.content}
             </div>
          )}

        {msg.type === 'carousel' && (
           <div className="flex gap-4 overflow-x-auto py-4 pb-6 snap-x scrollbar-hide">
              {msg.data.map((item: any, idx: number) => (
                 <Card key={idx} className="bg-white p-5 rounded-lg border border-slate-200 min-w-[280px] w-[280px] flex-shrink-0 snap-center hover:border-blue-300 transition-colors">
                    <h4 className="text-blue-600 font-bold text-lg mb-3 flex items-center gap-2">
                      <Sparkles size={18} /> {item.title}
                    </h4>
                    {item.image && (
                      <div className="h-32 bg-slate-200 rounded-lg mb-3 bg-cover bg-center" style={{backgroundImage: `url(${item.image})`}}></div>
                    )}
                    <p className="text-sm text-slate-700 leading-relaxed">{item.desc}</p>
                    {item.link && (
                      <p className="text-xs text-blue-600 mt-2 font-semibold">{item.link}</p>
                    )}
                 </Card>
              ))}
           </div>
        )}

        {msg.type === 'feedback' && (
           <div className="mt-4 bg-blue-50 p-5 rounded-lg border border-blue-200 inline-block">
              <p className="text-sm font-bold text-slate-900 mb-4">{msg.content}</p>
              <div className="flex gap-3">
                 <button 
                   onClick={() => handleFeedback(true, msg.data?.query)} 
                   className="flex items-center gap-2 font-semibold text-green-700 bg-white hover:bg-green-50 px-4 py-2 rounded-lg border border-green-300 transition-colors"
                 >
                    <CheckCircle size={18} /> Yes, helpful!
                 </button>
                 <button 
                   onClick={() => handleFeedback(false, msg.data?.query)} 
                   className="flex items-center gap-2 font-semibold text-red-600 bg-white hover:bg-red-50 px-4 py-2 rounded-lg border border-red-300 transition-colors"
                 >
                    <X size={18} /> No, not quite
                 </button>
              </div>
           </div>
        )}

        {msg.type === 'challenge_prompt' && (
           <div className="space-y-4 max-w-3xl bg-purple-50 p-5 rounded-lg border border-purple-200">
              <div className="text-slate-800 leading-relaxed whitespace-pre-line mb-4">
                 {msg.content}
              </div>
              
              <div className="flex gap-3">
                 <Button 
                   onClick={() => handleCreateChallenge(msg.data?.query)} 
                   className="bg-blue-600 hover:bg-blue-700 text-white border-none flex items-center gap-2 px-6 py-3 transition-colors"
                 >
                    <MessageSquare size={18} /> Post to Forum
                    <ArrowRight size={16} />
                 </Button>
                 <Button 
                   variant="ghost" 
                   className="bg-white hover:bg-slate-50 text-slate-600 font-semibold border border-slate-300 px-6 py-3"
                 >
                    Maybe Later
                 </Button>
              </div>
           </div>
        )}

        {msg.type === 'challenge_success' && (
           <div className="space-y-4 max-w-3xl bg-green-50 p-5 rounded-lg border border-green-300">
              <div className="flex items-center gap-3 mb-4">
                <CheckCircle size={24} className="text-green-600" />
                <h4 className="font-bold text-green-900 text-lg">Posted Successfully!</h4>
              </div>
              <div className="text-slate-800 leading-relaxed whitespace-pre-line mb-4">
                 {msg.content}
              </div>
              <Button className="bg-blue-600 hover:bg-blue-700 text-white border-none transition-colors">
                <MessageSquare size={18} className="mr-2" /> Explore Forum
                <ArrowRight size={16} className="ml-2" />
              </Button>
           </div>
        )}

        {msg.type === 'challenge_form' && (
           <div className="bg-white rounded-xl shadow-lg border-2 border-slate-200 p-6 mt-4 max-w-2xl">
              <div className="flex gap-6">
                 <div className="flex-1 space-y-4">
                    <div className="space-y-1">
                       <input 
                         className="w-full text-xl font-bold border-b-2 border-slate-900 focus:outline-none focus:border-blue-500 py-1"
                         placeholder="Title..."
                         value={challengeTitle}
                         onChange={e => setChallengeTitle(e.target.value)}
                       />
                    </div>
                    <div className="space-y-1">
                       <textarea 
                         className="w-full text-sm text-slate-600 border-none focus:ring-0 resize-none p-0"
                         placeholder="Describe your problem in more detail here..."
                         rows={3}
                         value={challengeDesc}
                         onChange={e => setChallengeDesc(e.target.value)}
                       />
                    </div>
                    <Button 
                      onClick={submitChallengeDetails} 
                      className="bg-blue-600 hover:bg-blue-700 text-white border-none font-semibold px-8 py-2 shadow-md hover:shadow-lg transition-all"
                    >
                       Post to Forum
                    </Button>
                 </div>
                 <div className="w-32 h-32 bg-blue-100 rounded-lg flex flex-col items-center justify-center text-blue-600 cursor-pointer hover:bg-blue-200 border-2 border-blue-200 transition-colors">
                    <ImageIcon size={32} />
                    <span className="text-xs mt-1 font-bold">+ Media</span>
                 </div>
              </div>
           </div>
        )}
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col lg:flex-row min-h-[calc(100vh-80px)] bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50">
      
      {/* SIDEBAR */}
      <div className="w-full lg:w-80 bg-white border-r-2 border-slate-200 p-6 flex flex-col gap-6 shadow-lg">
         {/* Header */}
         <div className="bg-blue-600 rounded-lg p-6 text-white">
            <div className="flex items-center justify-between mb-3">
               <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/20 rounded-lg">
                     <Sparkles size={24} />
                  </div>
                  <h3 className="font-bold text-xl">AI Assistant</h3>
               </div>
               <button
                  onClick={() => setShowSoundSettings(!showSoundSettings)}
                  className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                  aria-label="Sound settings"
                  title="Sound settings"
               >
                  <Settings size={20} />
               </button>
            </div>
            <p className="text-sm text-blue-100">Get answers from all our features</p>
            
            {/* Sound Settings Panel */}
            {showSoundSettings && (
               <div className="mt-4 bg-white/10 rounded-lg p-4 border border-white/20">
                  <div className="flex items-center justify-between mb-3">
                     <div className="flex items-center gap-2">
                        {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
                        <span className="text-sm font-semibold">Sound Settings</span>
                     </div>
                     <button
                        onClick={() => setSoundEnabled(!soundEnabled)}
                        className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                           soundEnabled 
                              ? 'bg-green-500/20 text-green-200 hover:bg-green-500/30' 
                              : 'bg-red-500/20 text-red-200 hover:bg-red-500/30'
                        }`}
                     >
                        {soundEnabled ? 'Enabled' : 'Disabled'}
                     </button>
                  </div>
                  {soundEnabled && (
                     <div className="space-y-2">
                        <div className="flex items-center gap-3">
                           <Volume1 size={16} className="text-blue-200" />
                           <input
                              type="range"
                              min="0"
                              max="1"
                              step="0.1"
                              value={soundVolume}
                              onChange={(e) => setSoundVolume(parseFloat(e.target.value))}
                              className="flex-1 h-2 bg-white/20 rounded-lg appearance-none cursor-pointer"
                              style={{
                                 background: `linear-gradient(to right, white 0%, white ${soundVolume * 100}%, rgba(255,255,255,0.2) ${soundVolume * 100}%, rgba(255,255,255,0.2) 100%)`
                              }}
                           />
                           <span className="text-xs text-blue-200 font-semibold w-10 text-right">
                              {Math.round(soundVolume * 100)}%
                           </span>
                        </div>
                     </div>
                  )}
               </div>
            )}
         </div>

         {/* Example Prompts (replacing Recent Sessions) */}
         <div className="flex-1 overflow-y-auto">
            <h4 className="font-bold text-slate-900 text-sm uppercase tracking-wide mb-3">Examples</h4>
            <div className="space-y-3">
               <button 
                  onClick={() => {
                     setInputText("How do I fix a wheelchair battery issue?");
                  }}
                  className="w-full text-left p-4 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 hover:border-blue-300 transition-all flex items-center gap-3 group"
               >
                  <CheckCircle size={18} className="text-green-600 flex-shrink-0" />
                  <span className="text-sm font-medium text-slate-700 group-hover:text-blue-600">Successful Search</span>
               </button>
               <button 
                  onClick={() => {
                     setInputText("How to repair a custom 3D printed prosthetic hand with flexible joints?");
                  }}
                  className="w-full text-left p-4 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 hover:border-blue-300 transition-all flex items-center gap-3 group"
               >
                  <Search size={18} className="text-orange-600 flex-shrink-0" />
                  <span className="text-sm font-medium text-slate-700 group-hover:text-blue-600">No Results Found</span>
               </button>
            </div>
         </div>

         {/* New Chat Button */}
         <Button 
            onClick={() => {
              setMessages([{
                id: 'init',
                role: 'bot',
                type: 'text',
                content: 'Hello! I\'m your CoAT Lab AI Assistant. I can help you find information across all our features:\n\n• User Manuals & Repair Guides\n• Active Competitions & Challenges\n• Toolkit Components & Solutions\n• Community Forum Discussions\n• Research Projects\n\nWhat would you like to know?'
              }]);
            }}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white border-none flex justify-center items-center gap-2 px-6 py-4 text-base font-bold transition-colors"
         >
            <Plus size={20} /> New Chat
         </Button>
      </div>

      {/* CHAT AREA */}
      <div className="flex-1 bg-white flex flex-col relative">
         {/* Header */}
         <div className="bg-blue-600 p-6 md:p-8 text-white border-b border-blue-700">
            <div className="max-w-4xl mx-auto">
               <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                     <div className="p-3 bg-white/20 rounded-lg">
                        <Bot size={28} />
                     </div>
                     <div>
                        <h1 className="text-3xl md:text-4xl font-bold">AI Assistant</h1>
                        <p className="text-blue-100 text-sm md:text-base mt-1">Ask me anything about our resources, competitions, toolkit, or community</p>
                     </div>
                  </div>
               </div>
            </div>
         </div>

         {/* Messages Scroll Area */}
         <div className="flex-1 overflow-y-auto px-4 md:px-8 py-8 pb-36 bg-white">
            <div className="max-w-4xl mx-auto">
               {messages.map(msg => renderMessage(msg))}
               {isTyping && (
                  <div className="mb-6 flex justify-start animate-fade-in">
                     <div className="max-w-3xl">
                        <div className="mb-2 flex items-center gap-2">
                           <div className="flex items-center gap-2 bg-blue-600 text-white px-3 py-1.5 rounded-lg">
                              <Bot size={14} />
                              <span className="text-xs font-bold uppercase tracking-wider">AI Assistant</span>
                           </div>
                        </div>
                        <div className="flex gap-1.5 items-center bg-white w-fit px-6 py-4 rounded-lg border border-slate-200">
                           <span className="w-3 h-3 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms'}}></span>
                           <span className="w-3 h-3 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '150ms'}}></span>
                           <span className="w-3 h-3 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '300ms'}}></span>
                        </div>
                     </div>
                  </div>
               )}
               <div ref={chatEndRef} />
            </div>
         </div>

         {/* Input Area */}
         <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8 bg-white border-t border-slate-200">
            <form onSubmit={handleSend} className="relative max-w-4xl mx-auto">
               <div className="relative flex items-center bg-white rounded-lg border border-slate-200 focus-within:border-blue-500 transition-colors p-3">
                  <input 
                     value={inputText}
                     onChange={e => setInputText(e.target.value)}
                     disabled={isTyping || isListening}
                     className="flex-1 bg-transparent border-none focus:ring-0 px-4 py-3 text-slate-800 placeholder-slate-400 font-medium text-base"
                     placeholder={isListening ? "Listening..." : "Ask me anything about our resources..."}
                  />
                  {isListening && (
                     <div className="flex items-center gap-2 px-3 mr-2">
                        <span className="w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse"></span>
                        <span className="text-xs text-red-600 font-semibold">Listening...</span>
                     </div>
                  )}
                  <div className="flex items-center gap-2 pr-2">
                     <button 
                        type="button" 
                        onClick={startListening}
                        disabled={isTyping}
                        className={`p-2.5 rounded-lg transition-colors ${
                          isListening 
                            ? 'bg-red-100 text-red-600 hover:bg-red-200' 
                            : 'hover:bg-slate-100 text-slate-500 hover:text-blue-600'
                        }`}
                        aria-label={isListening ? 'Stop listening' : 'Start voice input'}
                        title={isListening ? 'Stop listening' : 'Voice input'}
                     >
                        {isListening ? <Mic size={20} className="text-red-600" /> : <Mic size={20} />}
                     </button>
                     {inputText.trim() && !isTyping && (
                        <button 
                           type="submit" 
                           className="p-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                           aria-label="Send message"
                        >
                           <Send size={20} />
                        </button>
                     )}
                  </div>
               </div>
               <div className="flex items-center justify-center gap-4 mt-3">
                  <p className="text-xs text-slate-500">
                     Press Enter to send
                  </p>
                  <span className="text-slate-300">•</span>
                  <p className="text-xs text-slate-500">
                     Click mic for voice input
                  </p>
                  <span className="text-slate-300">•</span>
                  <div className="flex items-center gap-1.5">
                     {soundEnabled ? (
                        <Volume2 size={14} className="text-green-600" />
                     ) : (
                        <VolumeX size={14} className="text-slate-400" />
                     )}
                     <span className="text-xs text-slate-500">
                        Sound {soundEnabled ? 'On' : 'Off'}
                     </span>
                  </div>
               </div>
            </form>
         </div>
      </div>

    </div>
  );
};

