
import React, { useEffect, useState } from 'react';
import { MessageSquare, ThumbsUp, Search, Plus, X, Send, User as UserIcon, Edit2, Trash2, Upload, ArrowLeft } from 'lucide-react';
import { Button, Card, Badge, Loader, Input, TextArea, Select } from '../components/UI';
import { MockBackend } from '../services/mockBackend';
import { ForumPost, PostType, User, Comment } from '../types';

interface ForumProps {
  currentUser: User | null;
}

export const Forum: React.FC<ForumProps> = ({ currentUser }) => {
  const [loading, setLoading] = useState(true);
  
  // Data State
  const [posts, setPosts] = useState<ForumPost[]>([]);

  // Filter/Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [forumFilter, setForumFilter] = useState<PostType | 'all'>('all');

  // Interaction State
  const [selectedPost, setSelectedPost] = useState<ForumPost | null>(null);
  const [isCreatingPost, setIsCreatingPost] = useState(false);
  const [editingPost, setEditingPost] = useState<ForumPost | null>(null);
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostDesc, setNewPostDesc] = useState('');
  const [newPostTags, setNewPostTags] = useState('');
  const [newPostType, setNewPostType] = useState<PostType>(PostType.PROBLEM);
  const [postMedia, setPostMedia] = useState<File | null>(null);
  const [postMediaPreview, setPostMediaPreview] = useState<string | null>(null);
  
  // Comments State
  const [postComments, setPostComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [commenting, setCommenting] = useState(false);
  const [upvoting, setUpvoting] = useState<string | null>(null);

  useEffect(() => {
    fetchPosts();
  }, []);

  useEffect(() => {
    if (selectedPost) {
      fetchComments(selectedPost.id);
    }
  }, [selectedPost]);

  useEffect(() => {
    fetchPosts();
  }, [searchQuery, forumFilter]);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      let postsData;
      if (searchQuery.trim()) {
        postsData = await MockBackend.searchPosts(searchQuery);
      } else {
        postsData = await MockBackend.getPosts();
      }
      setPosts(postsData);
    } finally {
      setLoading(false);
    }
  };

  const fetchComments = async (postId: string) => {
    try {
      const comments = await MockBackend.getComments(postId);
      setPostComments(comments);
    } catch (error) {
      console.error("Failed to fetch comments", error);
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    try {
        const created = await MockBackend.createPost({
            authorId: currentUser.id,
            title: newPostTitle,
            description: newPostDesc,
            type: newPostType,
            tags: newPostTags.split(',').map(t => t.trim()).filter(t => t),
            status: 'open'
        });
        setPosts(prev => [created, ...prev]);
        setIsCreatingPost(false);
        resetPostForm();
    } catch (error) {
        console.error(error);
    }
  };

  const handleUpdatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !editingPost) return;
    try {
        const updated = await MockBackend.updatePost(editingPost.id, {
            title: newPostTitle,
            description: newPostDesc,
            type: newPostType,
            tags: newPostTags.split(',').map(t => t.trim()).filter(t => t)
        });
        setPosts(prev => prev.map(p => p.id === updated.id ? updated : p));
        setIsCreatingPost(false);
        setEditingPost(null);
        resetPostForm();
    } catch (error) {
        console.error(error);
    }
  };

  const handleDeletePost = async (postId: string) => {
    if (!confirm("Are you sure you want to delete this post?")) return;
    try {
        await MockBackend.deletePost(postId);
        setPosts(prev => prev.filter(p => p.id !== postId));
        if (selectedPost?.id === postId) {
            setSelectedPost(null);
        }
    } catch (error) {
        console.error("Failed to delete post", error);
    }
  };

  const handleUpvote = async (postId: string) => {
    if (!currentUser || upvoting) return;
    setUpvoting(postId);
    try {
        const post = posts.find(p => p.id === postId);
        if (post) {
            const updated = await MockBackend.updatePost(postId, {
                upvotes: post.upvotes + 1
            });
            setPosts(prev => prev.map(p => p.id === updated.id ? updated : p));
            if (selectedPost?.id === postId) {
                setSelectedPost(updated);
            }
        }
    } catch (error) {
        console.error("Failed to upvote", error);
    } finally {
        setUpvoting(null);
    }
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !selectedPost || !newComment.trim()) return;
    setCommenting(true);
    try {
        const created = await MockBackend.createComment({
            postId: selectedPost.id,
            authorId: currentUser.id,
            authorName: currentUser.name,
            text: newComment
        });
        setPostComments(prev => [...prev, created]);
        setNewComment('');
        
        // Update post comment count
        const updated = await MockBackend.updatePost(selectedPost.id, {
            commentsCount: selectedPost.commentsCount + 1
        });
        setPosts(prev => prev.map(p => p.id === updated.id ? updated : p));
        setSelectedPost(updated);
    } catch (error) {
        console.error("Failed to submit comment", error);
    } finally {
        setCommenting(false);
    }
  };

  const resetPostForm = () => {
    setNewPostTitle('');
    setNewPostDesc('');
    setNewPostTags('');
    setNewPostType(PostType.PROBLEM);
    setPostMedia(null);
    setPostMediaPreview(null);
  };

  const handleEditPost = (post: ForumPost) => {
    setEditingPost(post);
    setNewPostTitle(post.title);
    setNewPostDesc(post.description);
    setNewPostTags(post.tags.join(', '));
    setNewPostType(post.type);
    setIsCreatingPost(true);
  };

  const handleMediaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPostMedia(file);
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setPostMediaPreview(reader.result as string);
        };
        reader.readAsDataURL(file);
      } else {
        setPostMediaPreview(null);
      }
    }
  };

  const getFilteredPosts = () => {
    let filtered = posts;
    if (searchQuery) {
        filtered = filtered.filter(p => p.title.toLowerCase().includes(searchQuery.toLowerCase()) || p.description.toLowerCase().includes(searchQuery.toLowerCase()));
    }
    if (forumFilter !== 'all') {
        filtered = filtered.filter(p => p.type === forumFilter);
    }
    return filtered;
  };


  // If a post is selected, show full-screen post detail view
  if (selectedPost) {
    return (
      <div className="pb-12 bg-slate-50 min-h-screen">
        {/* Full Screen Post Detail */}
        <div className="bg-white border-b border-slate-200 sticky top-20 z-30">
          <div className="max-w-7xl mx-auto px-4 py-4">
            <button
              onClick={() => setSelectedPost(null)}
              className="flex items-center gap-2 text-slate-600 hover:text-blue-500 transition-colors font-medium"
              aria-label="Back to forum"
            >
              <ArrowLeft size={20} />
              Back to Forum
            </button>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            {/* Header */}
            <div className="p-6 border-b border-slate-100 bg-slate-50">
              <div className="flex items-center gap-2 mb-4">
                <Badge color={selectedPost.type === 'problem_statement' ? 'orange' : selectedPost.type === 'solution_showcase' ? 'green' : 'blue'}>
                  {selectedPost.type.replace('_', ' ')}
                </Badge>
                {selectedPost.needsWorkshop && <Badge color="accent">Needs Workshop</Badge>}
              </div>
              <h1 className="text-3xl font-bold text-slate-900 mb-4">{selectedPost.title}</h1>
              <div className="flex items-center gap-4 text-sm text-slate-500">
                <span>By User {selectedPost.authorId}</span>
                <span>•</span>
                <span>{new Date(selectedPost.createdAt).toLocaleDateString()}</span>
              </div>
            </div>

            {/* Content */}
            <div className="p-6">
              <p className="text-slate-700 leading-relaxed mb-6 whitespace-pre-wrap text-lg">{selectedPost.description}</p>
              
              <div className="flex gap-2 mb-6 flex-wrap">
                {selectedPost.tags.map(tag => (
                  <Badge key={tag} color="gray">#{tag}</Badge>
                ))}
              </div>

              {/* Comments Section */}
              <div className="border-t border-slate-200 pt-6">
                <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <MessageSquare size={24} /> Comments ({selectedPost.commentsCount})
                </h3>
                
                <div className="space-y-4 mb-6">
                  {postComments.length === 0 ? (
                    <p className="text-slate-500 italic text-sm">No comments yet. Be the first to comment!</p>
                  ) : (
                    postComments.map(comment => (
                      <div key={comment.id} className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                        <div className="flex justify-between mb-2">
                          <span className="font-bold text-sm text-slate-900">{comment.authorName}</span>
                          <span className="text-xs text-slate-400">{new Date(comment.createdAt).toLocaleDateString()}</span>
                        </div>
                        <p className="text-slate-700 text-sm">{comment.text}</p>
                      </div>
                    ))
                  )}
                </div>

                {currentUser ? (
                  <form onSubmit={handleSubmitComment} className="flex gap-2">
                    <Input 
                      value={newComment} 
                      onChange={e => setNewComment(e.target.value)}
                      placeholder="Write a comment..."
                      className="flex-1"
                      disabled={commenting}
                      aria-label="Comment input"
                    />
                    <Button type="submit" disabled={commenting || !newComment.trim()}>
                      <Send size={18} />
                    </Button>
                  </form>
                ) : (
                  <div className="text-sm text-slate-500 bg-slate-50 p-3 rounded text-center">
                    Please log in to comment on posts.
                  </div>
                )}
              </div>
            </div>

            {/* Footer Actions */}
            <div className="p-6 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
              <button
                onClick={() => handleUpvote(selectedPost.id)}
                disabled={upvoting === selectedPost.id || !currentUser}
                className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg border border-slate-200 hover:bg-blue-50 hover:border-blue-300 transition-colors disabled:opacity-50"
                aria-label={`Upvote ${selectedPost.title}`}
              >
                <ThumbsUp size={20} />
                <span className="font-bold">{selectedPost.upvotes}</span>
              </button>
              
              {currentUser && (currentUser.id === selectedPost.authorId || currentUser.role === 'organizer') && (
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSelectedPost(null);
                      handleEditPost(selectedPost);
                    }}
                  >
                    <Edit2 size={16} className="mr-2" /> Edit
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSelectedPost(null);
                      handleDeletePost(selectedPost.id);
                    }}
                    className="text-red-600 border-red-200 hover:bg-red-50"
                  >
                    <Trash2 size={16} className="mr-2" /> Delete
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-12 bg-slate-50 min-h-screen">
       {/* Context Header */}
       <div className="bg-white border-b border-slate-200 sticky top-20 z-30">
           <div className="max-w-7xl mx-auto px-4 py-6">
               <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                   <Badge color="accent" className="text-lg px-4 py-1 self-start md:self-auto"># Mobility</Badge>
                   <div className="flex-1 max-w-2xl">
                       <div className="relative">
                           <input 
                              type="text" 
                              placeholder="You can search topics, problems, or keywords..." 
                              value={searchQuery}
                              onChange={(e) => setSearchQuery(e.target.value)}
                              className="w-full pl-4 pr-10 py-3 rounded-full border border-slate-300 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 shadow-sm"
                           />
                           <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                       </div>
                   </div>
                   <Button onClick={() => setIsCreatingPost(true)} className="rounded-full shadow-lg flex items-center gap-2 px-6">
                       <Plus size={20} /> Ask For Help
                   </Button>
               </div>

               {/* Filter Tabs */}
               <div className="flex items-center justify-center md:justify-start gap-2 overflow-x-auto pb-2 scrollbar-hide mt-4">
                   {[
                       { id: 'all', label: 'All' },
                       { id: PostType.PROBLEM, label: 'Problem Statement' },
                       { id: PostType.SOLUTION, label: 'Solution Showcase' },
                       { id: PostType.DISCUSSION, label: 'Discussion' },
                       { id: PostType.ANNOUNCEMENT, label: 'Announcement' }
                   ].map(tab => (
                       <button
                           key={tab.id}
                           onClick={() => setForumFilter(tab.id as PostType | 'all')}
                           className={`px-8 py-3 rounded-full font-bold whitespace-nowrap transition-all ${
                               forumFilter === tab.id 
                               ? 'bg-blue-500 text-white shadow-md' 
                               : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                           }`}
                       >
                           {tab.label}
                       </button>
                   ))}
               </div>
           </div>
       </div>

       {/* Main Content Area - Post List */}
       <div className="max-w-7xl mx-auto px-4 py-8">
           <div className="animate-fade-in space-y-4">
               {loading ? <Loader /> : (
                   getFilteredPosts().length === 0 ? (
                       <div className="text-center py-12 bg-white rounded-xl border border-slate-200 text-slate-500">
                           No posts found. Be the first to start a discussion!
                       </div>
                   ) : (
                       getFilteredPosts().map(post => (
                           <div 
                               key={post.id} 
                               className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex gap-4 group hover:border-blue-200 transition-colors cursor-pointer"
                               role="article"
                               aria-label={`Post: ${post.title}`}
                               onClick={() => setSelectedPost(post)}
                           >
                               <div className="flex flex-col items-center gap-1 min-w-[3rem]">
                                   <button 
                                       onClick={(e) => { e.stopPropagation(); handleUpvote(post.id); }}
                                       disabled={upvoting === post.id || !currentUser}
                                       className="p-2 hover:bg-slate-50 rounded-lg text-slate-400 hover:text-blue-500 transition-colors disabled:opacity-50"
                                       aria-label={`Upvote ${post.title}`}
                                   >
                                       <ThumbsUp size={24} />
                                   </button>
                                   <span className="font-bold text-slate-700">{post.upvotes}</span>
                               </div>
                               <div className="flex-1">
                                   <div className="flex items-center gap-2 mb-2">
                                       <Badge color={post.type === 'problem_statement' ? 'orange' : post.type === 'solution_showcase' ? 'green' : 'blue'}>
                                           {post.type.replace('_', ' ')}
                                       </Badge>
                                       {post.needsWorkshop && <Badge color="accent">Needs Workshop</Badge>}
                                       <span className="text-xs text-slate-400 ml-auto">{new Date(post.createdAt).toLocaleDateString()}</span>
                                   </div>
                                   <h3 className="text-xl font-bold text-slate-900 mb-2">{post.title}</h3>
                                   <p className="text-slate-600 text-sm line-clamp-2">{post.description}</p>
                                   <div className="mt-4 flex gap-2 flex-wrap">
                                       {post.tags.map(tag => (
                                           <span key={tag} className="bg-slate-100 text-slate-500 text-xs px-2 py-1 rounded border border-slate-200">#{tag}</span>
                                       ))}
                                   </div>
                               </div>
                               <div className="hidden md:flex flex-col justify-between items-end text-xs text-slate-400">
                                   <div className="flex items-center gap-1 mb-1"><UserIcon size={12}/> User {post.authorId}</div>
                                   <div className="flex items-center gap-1"><MessageSquare size={12}/> {post.commentsCount} comments</div>
                                   {currentUser && (currentUser.id === post.authorId || currentUser.role === 'organizer') && (
                                       <div className="flex gap-2 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                           <button 
                                               onClick={(e) => { e.stopPropagation(); handleEditPost(post); }}
                                               className="p-1 hover:bg-blue-50 rounded text-blue-600"
                                               aria-label={`Edit ${post.title}`}
                                           >
                                               <Edit2 size={14} />
                                           </button>
                                           <button 
                                               onClick={(e) => { e.stopPropagation(); handleDeletePost(post.id); }}
                                               className="p-1 hover:bg-red-50 rounded text-red-600"
                                               aria-label={`Delete ${post.title}`}
                                           >
                                               <Trash2 size={14} />
                                           </button>
                                       </div>
                                   )}
                               </div>
                           </div>
                       ))
                   )
               )}
           </div>
       </div>

       {/* Create/Edit Post Modal */}
       {isCreatingPost && (
         <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in">
            <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold">{editingPost ? 'Edit Post' : 'New Post'}</h3>
                    <button 
                        onClick={() => {
                            setIsCreatingPost(false);
                            setEditingPost(null);
                            resetPostForm();
                        }}
                        aria-label="Close dialog"
                    >
                        <X size={24}/>
                    </button>
                </div>
                <form onSubmit={editingPost ? handleUpdatePost : handleCreatePost} className="space-y-4">
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Post Type *</label>
                        <Select 
                            value={newPostType} 
                            onChange={e => setNewPostType(e.target.value as PostType)}
                            required
                        >
                            <option value={PostType.PROBLEM}>Problem Statement</option>
                            <option value={PostType.SOLUTION}>Solution Showcase</option>
                            <option value={PostType.DISCUSSION}>Discussion</option>
                            <option value={PostType.ANNOUNCEMENT}>Announcement</option>
                        </Select>
                    </div>
                    <Input 
                        placeholder="Title *" 
                        value={newPostTitle} 
                        onChange={e => setNewPostTitle(e.target.value)} 
                        required 
                        aria-label="Post title"
                    />
                    <TextArea 
                        placeholder="Description *" 
                        value={newPostDesc} 
                        onChange={e => setNewPostDesc(e.target.value)} 
                        required 
                        rows={6}
                        aria-label="Post description"
                    />
                    <Input 
                        placeholder="Tags (comma separated)" 
                        value={newPostTags} 
                        onChange={e => setNewPostTags(e.target.value)}
                        aria-label="Post tags"
                    />
                    
                    {/* Media Upload */}
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Add Image or Video (Optional)</label>
                        <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center">
                            <input
                                type="file"
                                id="post-media"
                                accept="image/*,video/*"
                                onChange={handleMediaChange}
                                className="hidden"
                                aria-label="Upload image or video"
                            />
                            <label htmlFor="post-media" className="cursor-pointer">
                                {postMediaPreview ? (
                                    <div className="space-y-2">
                                        <img src={postMediaPreview} alt="Preview" className="max-h-48 mx-auto rounded-lg" />
                                        <p className="text-sm text-slate-600">{postMedia?.name}</p>
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                setPostMedia(null);
                                                setPostMediaPreview(null);
                                            }}
                                            className="text-red-600 text-sm hover:underline"
                                        >
                                            Remove
                                        </button>
                                    </div>
                                ) : (
                                    <div className="space-y-2">
                                        <Upload className="mx-auto text-slate-400" size={32} />
                                        <p className="text-sm text-slate-600">Click to upload image or video</p>
                                        <p className="text-xs text-slate-400">Supports: JPG, PNG, GIF, MP4, MOV</p>
                                    </div>
                                )}
                            </label>
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                        <Button 
                            type="button"
                            variant="ghost"
                            onClick={() => {
                                setIsCreatingPost(false);
                                setEditingPost(null);
                                resetPostForm();
                            }}
                        >
                            Cancel
                        </Button>
                        <Button type="submit">{editingPost ? 'Update' : 'Publish'}</Button>
                    </div>
                </form>
            </Card>
         </div>
       )}

    </div>
  );
};
