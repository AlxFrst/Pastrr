'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Copy, Lock, Flame, Code2, FileCode, Plus, 
  ArrowRight, Zap, Shield, Clock, Eye, GitBranch,
  ChevronRight, Sparkles, Terminal, FileText
} from 'lucide-react';
import Navbar from '@/components/navbar';
import dynamic from 'next/dynamic';
import { detectLanguage, languageMap } from '@/lib/language-detector';
import { detectLanguageFromFilename } from '@/lib/filename-detector';

const MultiFileEditor = dynamic(() => import('@/components/multi-file-editor'), {
  ssr: false
});

const CodeEditor = dynamic(() => import('@/components/code-editor'), {
  ssr: false
});

export default function HomePage() {
  const router = useRouter();
  const [darkMode, setDarkMode] = useState(false);
  const [content, setContent] = useState('');
  const [title, setTitle] = useState('');
  const [language, setLanguage] = useState('plaintext');
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({ totalPastes: 0, activeToday: 0 });
  const [recentPastes, setRecentPastes] = useState([]);
  
  // Advanced options
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [burnAfterReading, setBurnAfterReading] = useState(false);
  const [password, setPassword] = useState('');
  const [expiresIn, setExpiresIn] = useState('never');
  const [autoDetectLanguage, setAutoDetectLanguage] = useState(true);
  const [useAdvancedEditor, setUseAdvancedEditor] = useState(false);
  const [enableMultiFile, setEnableMultiFile] = useState(false);
  const [files, setFiles] = useState([{
    id: 'file-1',
    name: '',
    content: '',
    language: 'plaintext'
  }]);
  const [parentId, setParentId] = useState(null);

  useEffect(() => {
    const isDark = localStorage.getItem('theme') === 'dark' || 
      (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
    setDarkMode(isDark);
    if (isDark) {
      document.documentElement.classList.add('dark');
    }
    
    // Check for clone parameter
    const urlParams = new URLSearchParams(window.location.search);
    const cloneId = urlParams.get('clone');
    if (cloneId) {
      setParentId(cloneId);
      fetchParentPaste(cloneId);
    }
    
    fetchStats();
    const interval = setInterval(fetchStats, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchParentPaste = async (pasteId, password = null) => {
    try {
      const url = password 
        ? `/api/pastes/${pasteId}?password=${encodeURIComponent(password)}`
        : `/api/pastes/${pasteId}`;
      const response = await fetch(url);
      
      if (response.status === 401) {
        const userPassword = prompt('This paste is password protected. Enter password:');
        if (userPassword) {
          fetchParentPaste(pasteId, userPassword);
        } else {
          setParentId(null);
        }
        return;
      }
      
      if (response.ok) {
        const parentPaste = await response.json();
        
        if (parentPaste.files && parentPaste.files.length > 0) {
          if (parentPaste.files.length > 1) {
            setEnableMultiFile(true);
            setFiles(parentPaste.files.map(f => ({
              ...f,
              id: `file-${Date.now()}-${Math.random()}`
            })));
          } else {
            const mainFile = parentPaste.files[0];
            setContent(mainFile.content);
            setTitle(`${parentPaste.title || mainFile.name} (v${(parentPaste.version || 1) + 1})`);
            setLanguage(mainFile.language);
          }
        } else {
          setContent(parentPaste.content);
          setTitle(`${parentPaste.title} (v${(parentPaste.version || 1) + 1})`);
          setLanguage(parentPaste.language);
        }
      }
    } catch (error) {
      console.error('Failed to fetch parent paste:', error);
      setParentId(null);
    }
  };

  const toggleDarkMode = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    if (newDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  const fetchStats = async () => {
    try {
      const [statsRes, pastesRes] = await Promise.all([
        fetch('/api/stats'),
        fetch('/api/pastes')
      ]);
      
      if (statsRes.ok) {
        const data = await statsRes.json();
        setStats(data);
      }
      
      if (pastesRes.ok) {
        const pastes = await pastesRes.json();
        setRecentPastes(pastes.slice(0, 3));
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (enableMultiFile) {
      const hasContent = files.some(f => f.content && f.content.trim());
      if (!hasContent) return;
    } else {
      if (!content.trim()) return;
    }

    setLoading(true);

    try {
      const requestBody = {
        expiresIn: expiresIn === 'never' ? null : expiresIn,
        burnAfterReading,
        password: password || null,
        autoDetectLanguage,
        parentId
      };

      if (enableMultiFile) {
        requestBody.files = files.filter(f => f.content && f.content.trim());
        requestBody.title = title || files[0]?.name || 'Multi-file paste';
      } else {
        requestBody.content = content;
        requestBody.title = title || 'Untitled';
        requestBody.language = language;
      }

      const response = await fetch('/api/pastes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      });

      if (response.ok) {
        const paste = await response.json();
        router.push(`/paste/${paste.id}`);
      }
    } catch (error) {
      console.error('Failed to create paste:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen gradient-bg">
      <Navbar darkMode={darkMode} toggleDarkMode={toggleDarkMode} />
      
      {/* Hero Section */}
      <div className="pt-32 pb-20 px-4 relative">
        <div className="absolute inset-0 gradient-radial"></div>
        <div className="max-w-6xl mx-auto text-center relative">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 text-sm font-medium mb-4">
            <Zap className="h-3 w-3" />
            <span>Fast, secure, and modern</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold mb-6">
            <span className="text-gradient">Share Code</span>
            <br />
            <span className="text-gradient-blue">Beautifully</span>
          </h1>
          
          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto mb-8">
            The modern way to share code snippets. With syntax highlighting and
            multi-file support
          </p>

          {/* Stats */}
          <div className="flex items-center justify-center space-x-8 mb-12">
            <div className="text-center">
              <div className="text-3xl font-bold text-gradient">{stats.totalPastes}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Total Pastes</div>
            </div>
            <div className="w-px h-12 bg-gray-300 dark:bg-gray-700"></div>
            <div className="text-center">
              <div className="text-3xl font-bold text-gradient">{stats.activeToday}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Today</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Editor Section */}
          <div className="lg:col-span-2">
            <Card className="border border-gray-200 dark:border-gray-800 bg-white dark:bg-black shadow-xl">
              {parentId && (
                <div className="p-4 bg-purple-50 dark:bg-purple-950/30 border-b border-purple-200 dark:border-purple-800">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <GitBranch className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                      <span className="text-sm font-medium text-purple-900 dark:text-purple-100">
                        Cloning from paste #{parentId}
                      </span>
                    </div>
                    <button
                      onClick={() => {
                        setParentId(null);
                        setContent('');
                        setTitle('');
                        setFiles([{ id: 'file-1', name: '', content: '', language: 'plaintext' }]);
                        setEnableMultiFile(false);
                      }}
                      className="text-purple-600 dark:text-purple-400 hover:text-purple-800 dark:hover:text-purple-200"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
              <div className="p-6 border-b border-gray-200 dark:border-gray-800">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold">{parentId ? 'Edit Clone' : 'New Paste'}</h2>
                  <div className="flex items-center space-x-4">
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <Switch
                        checked={enableMultiFile}
                        onCheckedChange={setEnableMultiFile}
                      />
                      <span className="text-sm text-gray-600 dark:text-gray-400">Multi-file</span>
                    </label>
                    {!enableMultiFile && (
                      <label className="flex items-center space-x-2 cursor-pointer">
                        <Switch
                          checked={useAdvancedEditor}
                          onCheckedChange={setUseAdvancedEditor}
                        />
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          <Terminal className="inline h-3 w-3 mr-1" />
                          Code Editor
                        </span>
                      </label>
                    )}
                  </div>
                </div>

                <Input
                  placeholder="Untitled"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mb-4 bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-800"
                />

                {enableMultiFile ? (
                  <MultiFileEditor
                    files={files}
                    onChange={setFiles}
                    useAdvancedEditor={useAdvancedEditor}
                    darkMode={darkMode}
                  />
                ) : (
                  useAdvancedEditor ? (
                    <CodeEditor
                      value={content}
                      onChange={setContent}
                      language={language}
                      height="400px"
                      darkMode={darkMode}
                    />
                  ) : (
                    <Textarea
                      placeholder="Paste your code here..."
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      className="min-h-[400px] font-mono bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-800"
                    />
                  )
                )}
              </div>

              {/* Options */}
              <div className="p-6">
                <button
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="flex items-center text-sm text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white transition-colors mb-4"
                >
                  <ChevronRight className={`h-4 w-4 mr-1 transition-transform ${showAdvanced ? 'rotate-90' : ''}`} />
                  Advanced Options
                </button>

                {showAdvanced && (
                  <div className="space-y-4 animate-fade-in">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm text-gray-600 dark:text-gray-400">Expiration</Label>
                        <Select value={expiresIn} onValueChange={setExpiresIn}>
                          <SelectTrigger className="bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-800">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="never">Never</SelectItem>
                            <SelectItem value="10m">10 Minutes</SelectItem>
                            <SelectItem value="1h">1 Hour</SelectItem>
                            <SelectItem value="1d">1 Day</SelectItem>
                            <SelectItem value="1w">1 Week</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label className="text-sm text-gray-600 dark:text-gray-400">Syntax</Label>
                        <Select value={language} onValueChange={setLanguage} disabled={autoDetectLanguage}>
                          <SelectTrigger className="bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-800">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {Object.entries(languageMap).map(([key, value]) => (
                              <SelectItem key={key} value={key}>
                                {value.icon} {value.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <label className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-900 cursor-pointer">
                        <div className="flex items-center space-x-3">
                          <Flame className="h-4 w-4 text-orange-500" />
                          <div>
                            <div className="text-sm font-medium">Burn After Reading</div>
                            <div className="text-xs text-gray-500">Delete after first view</div>
                          </div>
                        </div>
                        <Switch checked={burnAfterReading} onCheckedChange={setBurnAfterReading} />
                      </label>

                      <label className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-900 cursor-pointer">
                        <div className="flex items-center space-x-3">
                          <Sparkles className="h-4 w-4 text-blue-500" />
                          <div>
                            <div className="text-sm font-medium">Auto-detect Language</div>
                            <div className="text-xs text-gray-500">Automatically detect syntax</div>
                          </div>
                        </div>
                        <Switch checked={autoDetectLanguage} onCheckedChange={setAutoDetectLanguage} />
                      </label>

                      <div className="p-3 rounded-lg bg-gray-50 dark:bg-gray-900">
                        <Label className="text-sm font-medium flex items-center gap-2">
                          <Lock className="h-4 w-4" />
                          Password Protection
                        </Label>
                        <Input
                          type="password"
                          placeholder="Optional password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="mt-2 bg-white dark:bg-black border-gray-200 dark:border-gray-800"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <Button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="w-full btn-primary rounded-lg py-3 font-medium"
                >
                  {loading ? 'Creating...' : 'Create Paste'}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Features */}
            <Card className="border border-gray-200 dark:border-gray-800 bg-white dark:bg-black">
              <div className="p-6">
                <h3 className="font-semibold mb-4">Features</h3>
                <div className="space-y-3">
                  <div className="flex items-start space-x-3">
                    <Code2 className="h-5 w-5 text-blue-500 mt-0.5" />
                    <div>
                      <div className="text-sm font-medium">Syntax Highlighting</div>
                      <div className="text-xs text-gray-500">40+ languages supported</div>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <Shield className="h-5 w-5 text-green-500 mt-0.5" />
                    <div>
                      <div className="text-sm font-medium">Secure</div>
                      <div className="text-xs text-gray-500">Password protection available</div>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <GitBranch className="h-5 w-5 text-purple-500 mt-0.5" />
                    <div>
                      <div className="text-sm font-medium">Version Control</div>
                      <div className="text-xs text-gray-500">Fork and track changes</div>
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            {/* Recent Pastes */}
            {recentPastes.length > 0 && (
              <Card className="border border-gray-200 dark:border-gray-800 bg-white dark:bg-black">
                <div className="p-6">
                  <h3 className="font-semibold mb-4">Recent Public Pastes</h3>
                  <div className="space-y-2">
                    {recentPastes.map((paste) => {
                      const langInfo = languageMap[paste.language] || languageMap.plaintext;
                      return (
                        <button
                          key={paste.id}
                          onClick={() => router.push(`/paste/${paste.id}`)}
                          className="w-full text-left p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              <span className="text-sm">{langInfo.icon}</span>
                              <span className="text-sm font-medium truncate">
                                {paste.title || 'Untitled'}
                              </span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Badge variant="secondary" className="text-xs">
                                <Eye className="h-3 w-3 mr-1" />
                                {paste.views}
                              </Badge>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}