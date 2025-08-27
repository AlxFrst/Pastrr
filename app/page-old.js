'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Copy, FileText, Clock, Eye, Lock, Flame, Code2, 
  Sparkles, Shield, History, TrendingUp, Moon, Sun,
  GitBranch, AlertCircle, CheckCircle, FileCode, X
} from 'lucide-react';
import { detectLanguage, languageMap } from '@/lib/language-detector';
import { detectLanguageFromFilename } from '@/lib/filename-detector';
import dynamic from 'next/dynamic';

const MultiFileEditor = dynamic(() => import('@/components/multi-file-editor'), {
  ssr: false
});

const CodeEditor = dynamic(() => import('@/components/code-editor'), {
  ssr: false
});

export default function Home() {
  const router = useRouter();
  const [content, setContent] = useState('');
  const [title, setTitle] = useState('');
  const [language, setLanguage] = useState('plaintext');
  const [expiresIn, setExpiresIn] = useState('never');
  const [loading, setLoading] = useState(false);
  const [burnAfterReading, setBurnAfterReading] = useState(false);
  const [password, setPassword] = useState('');
  const [autoDetectLanguage, setAutoDetectLanguage] = useState(true);
  const [detectedLanguage, setDetectedLanguage] = useState('plaintext');
  const [darkMode, setDarkMode] = useState(false);
  const [parentId, setParentId] = useState(null);
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [stats, setStats] = useState({
    totalPastes: 0,
    activeToday: 0,
    burnedPastes: 0,
    protectedPastes: 0
  });
  const [recentPastes, setRecentPastes] = useState([]);
  const [useAdvancedEditor, setUseAdvancedEditor] = useState(false);
  const [enableMultiFile, setEnableMultiFile] = useState(false);
  const [files, setFiles] = useState([{
    id: 'file-1',
    name: '',
    content: '',
    language: 'plaintext'
  }]);

  useEffect(() => {
    const isDark = localStorage.getItem('theme') === 'dark' || 
      (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
    setDarkMode(isDark);
    if (isDark) {
      document.documentElement.classList.add('dark');
    }

    const urlParams = new URLSearchParams(window.location.search);
    const cloneId = urlParams.get('clone');
    if (cloneId) {
      setParentId(cloneId);
      setAlertMessage(`Loading paste #${cloneId} for cloning...`);
      setShowAlert(true);
      // Fetch the parent paste data
      fetchParentPaste(cloneId);
    }
    
    // Fetch stats
    fetchStats();
    const interval = setInterval(fetchStats, 30000); // Update every 30 seconds
    return () => clearInterval(interval);
  }, []);
  
  const fetchParentPaste = async (pasteId, password = null) => {
    try {
      const url = password 
        ? `/api/pastes/${pasteId}?password=${encodeURIComponent(password)}`
        : `/api/pastes/${pasteId}`;
      const response = await fetch(url);
      
      if (response.status === 401) {
        // Password required
        const userPassword = prompt('This paste is password protected. Enter password:');
        if (userPassword) {
          fetchParentPaste(pasteId, userPassword);
        } else {
          setAlertMessage('Password required to clone this paste');
          setShowAlert(true);
          setParentId(null);
        }
        return;
      }
      
      if (response.ok) {
        const parentPaste = await response.json();
        
        // Set the content and title from parent paste
        if (parentPaste.files && parentPaste.files.length > 0) {
          // Multi-file paste
          if (parentPaste.files.length > 1) {
            setEnableMultiFile(true);
            setFiles(parentPaste.files.map(f => ({
              ...f,
              id: `file-${Date.now()}-${Math.random()}`
            })));
          } else {
            // Single file in files array
            const mainFile = parentPaste.files[0];
            setContent(mainFile.content);
            setTitle(`${parentPaste.title || mainFile.name} (v${(parentPaste.version || 1) + 1})`);
            setLanguage(mainFile.language);
          }
        } else {
          // Legacy single content paste
          setContent(parentPaste.content);
          setTitle(`${parentPaste.title} (v${(parentPaste.version || 1) + 1})`);
          setLanguage(parentPaste.language);
        }
        
        setAlertMessage(`Creating version ${(parentPaste.version || 1) + 1} of paste #${pasteId}`);
        setShowAlert(true);
      } else {
        setAlertMessage(`Failed to load paste #${pasteId}`);
        setShowAlert(true);
        setParentId(null);
      }
    } catch (error) {
      console.error('Failed to fetch parent paste:', error);
      setAlertMessage(`Error loading paste #${pasteId}`);
      setShowAlert(true);
      setParentId(null);
    }
  };
  
  const fetchStats = async () => {
    try {
      const response = await fetch('/api/stats');
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
      
      const pastesResponse = await fetch('/api/pastes');
      if (pastesResponse.ok) {
        const pastes = await pastesResponse.json();
        setRecentPastes(pastes.slice(0, 5)); // Show last 5 pastes
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  useEffect(() => {
    // Skip auto-detection if we're cloning (language already set from parent)
    if (parentId && language !== 'plaintext') {
      setDetectedLanguage(language);
      return;
    }
    
    if (autoDetectLanguage) {
      // First try to detect from filename
      const filenameDetection = detectLanguageFromFilename(title);
      if (filenameDetection) {
        setDetectedLanguage(filenameDetection);
        setLanguage(filenameDetection);
      } else if (content) {
        // Otherwise detect from content
        const detected = detectLanguage(content);
        setDetectedLanguage(detected);
        setLanguage(detected);
      }
    }
  }, [content, title, autoDetectLanguage]);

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

  const languages = Object.entries(languageMap).map(([value, info]) => ({
    value,
    label: info.name,
    icon: info.icon
  }));

  const expirationOptions = [
    { value: 'never', label: 'Never', icon: '∞' },
    { value: '10m', label: '10 Minutes', icon: '⏱️' },
    { value: '1h', label: '1 Hour', icon: '⏰' },
    { value: '1d', label: '1 Day', icon: '📅' },
    { value: '1w', label: '1 Week', icon: '📆' },
    { value: '1m', label: '1 Month', icon: '🗓️' },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Check if we have content based on mode
    if (enableMultiFile) {
      const hasContent = files.some(f => f.content && f.content.trim());
      if (!hasContent) {
        setAlertMessage('Please enter content in at least one file');
        setShowAlert(true);
        return;
      }
    } else {
      if (!content.trim()) {
        setAlertMessage('Please enter some content');
        setShowAlert(true);
        return;
      }
    }

    setLoading(true);

    try {
      const requestBody = {
        expiresIn: expiresIn === 'never' ? null : expiresIn,
        burnAfterReading,
        password: password || null,
        parentId,
        autoDetectLanguage
      };

      if (enableMultiFile) {
        // Multi-file mode
        requestBody.files = files.filter(f => f.content && f.content.trim());
        requestBody.title = title || files[0]?.name || 'Multi-file paste';
      } else {
        // Single file mode
        requestBody.content = content;
        requestBody.title = title || 'Untitled';
        requestBody.language = autoDetectLanguage ? detectedLanguage : language;
      }

      const response = await fetch('/api/pastes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if (response.ok) {
        const paste = await response.json();
        // Refresh stats after creating a paste
        setTimeout(fetchStats, 500);
        router.push(`/paste/${paste.id}`);
      }
    } catch (error) {
      console.error('Failed to create paste:', error);
      setAlertMessage('Failed to create paste. Please try again.');
      setShowAlert(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen gradient-bg">
      <div className="container mx-auto py-6 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-3">
              <div className="p-3 rounded-xl glass-effect glow-effect">
                <FileText className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold text-white">PasteBin Pro</h1>
                <p className="text-white/70 text-sm">Share code with style</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleDarkMode}
              className="text-white hover:bg-white/20"
            >
              {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
          </div>

          {showAlert && (
            <Alert className="mb-4 glass-effect border-white/20">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-white">
                {alertMessage}
              </AlertDescription>
            </Alert>
          )}

          {parentId && (
            <div className="mb-4 p-4 rounded-lg glass-effect border border-purple-500/30 bg-purple-500/10">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 text-white">
                  <GitBranch className="h-5 w-5 text-purple-400" />
                  <div>
                    <span className="font-medium">Cloning from paste #{parentId}</span>
                    <p className="text-xs text-white/70 mt-1">
                      The original content has been loaded. Make your changes and save as a new version.
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setParentId(null);
                    // Clear the cloned content
                    setContent('');
                    setTitle('');
                    setFiles([{
                      id: 'file-1',
                      name: '',
                      content: '',
                      language: 'plaintext'
                    }]);
                    setEnableMultiFile(false);
                  }}
                  className="text-white hover:bg-white/20"
                >
                  <X className="h-4 w-4 mr-1" />
                  Cancel Clone
                </Button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Card className="glass-effect backdrop-blur-xl border-white/20">
                <CardContent className="pt-6">
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                      <Label htmlFor="title" className="text-white">Title</Label>
                      <Input
                        id="title"
                        placeholder="Give your paste a memorable name..."
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="bg-white/10 border-white/20 text-white placeholder:text-white/50"
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="content" className="text-white">Content</Label>
                        <div className="flex items-center gap-4">
                          {!enableMultiFile && autoDetectLanguage && detectedLanguage !== 'plaintext' && (
                            <Badge variant="outline" className="border-white/20 text-white">
                              {detectLanguageFromFilename(title) ? (
                                <>
                                  <FileText className="h-3 w-3 mr-1" />
                                  From filename: {languageMap[detectedLanguage]?.name}
                                </>
                              ) : (
                                <>
                                  <Sparkles className="h-3 w-3 mr-1" />
                                  Auto-detected: {languageMap[detectedLanguage]?.name}
                                </>
                              )}
                            </Badge>
                          )}
                          <div className="flex items-center gap-2">
                            <Switch
                              checked={enableMultiFile}
                              onCheckedChange={setEnableMultiFile}
                              className="data-[state=checked]:bg-purple-500"
                            />
                            <Label className="text-white/70 text-sm">Multi-file</Label>
                          </div>
                          {!enableMultiFile && (
                            <div className="flex items-center gap-2">
                              <Switch
                                checked={useAdvancedEditor}
                                onCheckedChange={setUseAdvancedEditor}
                                className="data-[state=checked]:bg-blue-500"
                              />
                              <Label className="text-white/70 text-sm">
                                <FileCode className="inline h-3 w-3 mr-1" />
                                Code Editor
                              </Label>
                            </div>
                          )}
                        </div>
                      </div>
                      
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
                            language={autoDetectLanguage ? detectedLanguage : language}
                            height="400px"
                            darkMode={darkMode}
                          />
                        ) : (
                          <Textarea
                            id="content"
                            placeholder="Paste your code or text here..."
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            className="min-h-[400px] font-mono bg-white/10 border-white/20 text-white placeholder:text-white/50"
                            required
                          />
                        )
                      )}
                    </div>

                    <Tabs defaultValue="settings" className="w-full">
                      <TabsList className="grid w-full grid-cols-2 bg-white/10">
                        <TabsTrigger value="settings" className="text-white data-[state=active]:bg-white/20">
                          Settings
                        </TabsTrigger>
                        <TabsTrigger value="security" className="text-white data-[state=active]:bg-white/20">
                          Security
                        </TabsTrigger>
                      </TabsList>
                      
                      <TabsContent value="settings" className="space-y-4 mt-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label className="text-white">Syntax Highlighting</Label>
                            <div className="flex items-center space-x-2">
                              <Switch
                                checked={autoDetectLanguage}
                                onCheckedChange={setAutoDetectLanguage}
                              />
                              <Label className="text-white/70 text-sm">Auto-detect language</Label>
                            </div>
                            {!autoDetectLanguage && (
                              <Select value={language} onValueChange={setLanguage}>
                                <SelectTrigger className="bg-white/10 border-white/20 text-white">
                                  <SelectValue placeholder="Select language" />
                                </SelectTrigger>
                                <SelectContent>
                                  {languages.map((lang) => (
                                    <SelectItem key={lang.value} value={lang.value}>
                                      <span className="flex items-center gap-2">
                                        {lang.icon} {lang.label}
                                      </span>
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            )}
                          </div>

                          <div className="space-y-2">
                            <Label className="text-white">Expiration</Label>
                            <Select value={expiresIn} onValueChange={setExpiresIn}>
                              <SelectTrigger className="bg-white/10 border-white/20 text-white">
                                <SelectValue placeholder="Select expiration" />
                              </SelectTrigger>
                              <SelectContent>
                                {expirationOptions.map((option) => (
                                  <SelectItem key={option.value} value={option.value}>
                                    <span className="flex items-center gap-2">
                                      {option.icon} {option.label}
                                    </span>
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      </TabsContent>
                      
                      <TabsContent value="security" className="space-y-4 mt-4">
                        <div className="space-y-4">
                          <div className="flex items-center justify-between p-3 rounded-lg bg-white/5">
                            <div className="flex items-center space-x-3">
                              <Flame className="h-5 w-5 text-orange-400" />
                              <div>
                                <Label className="text-white">Burn After Reading</Label>
                                <p className="text-xs text-white/60">Paste will self-destruct after first view</p>
                              </div>
                            </div>
                            <Switch
                              checked={burnAfterReading}
                              onCheckedChange={setBurnAfterReading}
                            />
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="password" className="text-white flex items-center gap-2">
                              <Lock className="h-4 w-4" />
                              Password Protection (Optional)
                            </Label>
                            <Input
                              id="password"
                              type="password"
                              placeholder="Enter a password to protect your paste..."
                              value={password}
                              onChange={(e) => setPassword(e.target.value)}
                              className="bg-white/10 border-white/20 text-white placeholder:text-white/50"
                            />
                          </div>
                        </div>
                      </TabsContent>
                    </Tabs>

                    <Button 
                      type="submit" 
                      disabled={loading} 
                      className="w-full bg-white/20 hover:bg-white/30 text-white border border-white/20"
                      size="lg"
                    >
                      {loading ? (
                        <>Creating your paste...</>
                      ) : (
                        <>
                          <CheckCircle className="mr-2 h-5 w-5" />
                          Create Paste
                        </>
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card className="glass-effect backdrop-blur-xl border-white/20">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Statistics
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-white/70">Total Pastes</span>
                    <Badge className="bg-white/20 text-white">{stats.totalPastes}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-white/70">Active Today</span>
                    <Badge className="bg-green-500/20 text-green-300">{stats.activeToday}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-white/70">Protected</span>
                    <Badge className="bg-blue-500/20 text-blue-300">{stats.protectedPastes}</Badge>
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-effect backdrop-blur-xl border-white/20">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Sparkles className="h-5 w-5" />
                    Features
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-start space-x-3">
                    <Code2 className="h-5 w-5 text-blue-400 mt-0.5" />
                    <div>
                      <p className="text-white font-medium text-sm">Smart Detection</p>
                      <p className="text-white/60 text-xs">Auto-detects programming languages</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <Shield className="h-5 w-5 text-green-400 mt-0.5" />
                    <div>
                      <p className="text-white font-medium text-sm">Secure Sharing</p>
                      <p className="text-white/60 text-xs">Password protection available</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <Flame className="h-5 w-5 text-orange-400 mt-0.5" />
                    <div>
                      <p className="text-white font-medium text-sm">Burn After Reading</p>
                      <p className="text-white/60 text-xs">Self-destruct after first view</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <GitBranch className="h-5 w-5 text-purple-400 mt-0.5" />
                    <div>
                      <p className="text-white font-medium text-sm">Version Control</p>
                      <p className="text-white/60 text-xs">Fork and version your pastes</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-effect backdrop-blur-xl border-white/20">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <History className="h-5 w-5" />
                    Recent Activity
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {recentPastes.length === 0 ? (
                    <p className="text-white/60 text-sm">No recent pastes</p>
                  ) : (
                    <div className="space-y-2">
                      {recentPastes.map((paste) => {
                        const langInfo = languageMap[paste.language] || languageMap.plaintext;
                        return (
                          <div
                            key={paste.id}
                            className="flex items-center justify-between p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors cursor-pointer"
                            onClick={() => router.push(`/paste/${paste.id}`)}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="text-sm">{langInfo.icon}</span>
                              <span className="text-white text-sm truncate">
                                {paste.title || 'Untitled'}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              {paste.burnAfterReading && (
                                <Flame className="h-3 w-3 text-orange-400" />
                              )}
                              {paste.password && (
                                <Lock className="h-3 w-3 text-green-400" />
                              )}
                              <Badge className="text-xs bg-white/10 text-white">
                                {paste.views} views
                              </Badge>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}