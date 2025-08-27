'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus, vs } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Copy, FileText, Clock, Eye, Home, Share2, Lock, Flame,
  Moon, Sun, GitBranch, AlertTriangle, CheckCircle, Download,
  RefreshCw, Shield, Code2
} from 'lucide-react';
import { languageMap } from '@/lib/language-detector';
import { getFileExtension } from '@/lib/filename-detector';

export default function PastePage() {
  const params = useParams();
  const router = useRouter();
  const [paste, setPaste] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState(null);
  const [darkMode, setDarkMode] = useState(false);
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [password, setPassword] = useState('');
  const [burnWarning, setBurnWarning] = useState(false);
  const [lineNumbers, setLineNumbers] = useState(true);

  useEffect(() => {
    const isDark = localStorage.getItem('theme') === 'dark' || 
      (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
    setDarkMode(isDark);
    if (isDark) {
      document.documentElement.classList.add('dark');
    }
    fetchPaste();
  }, [params.id]);

  const fetchPaste = async (passwordAttempt = null) => {
    try {
      const url = `/api/pastes/${params.id}${passwordAttempt ? `?password=${encodeURIComponent(passwordAttempt)}` : ''}`;
      const response = await fetch(url);
      
      if (!response.ok) {
        if (response.status === 401) {
          const data = await response.json();
          if (data.requiresPassword) {
            setShowPasswordDialog(true);
            setLoading(false);
            return;
          }
        } else if (response.status === 404) {
          setError('Paste not found or has expired');
        } else {
          setError('Failed to load paste');
        }
        setLoading(false);
        return;
      }

      const data = await response.json();
      
      if (data.burned) {
        setBurnWarning(true);
      }
      
      setPaste(data);
      setShowPasswordDialog(false);
    } catch (err) {
      setError('Failed to load paste');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    fetchPaste(password);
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

  const copyToClipboard = async () => {
    if (!paste) return;
    
    try {
      await navigator.clipboard.writeText(paste.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const shareLink = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy link:', err);
    }
  };

  const clonePaste = () => {
    // Pass the paste ID for cloning
    router.push(`/?clone=${paste.id}`);
  };

  const downloadPaste = () => {
    if (!paste) return;
    
    if (paste.files && paste.files.length > 1) {
      // For multi-file pastes, download as a ZIP would be ideal
      // For now, we'll download each file separately
      paste.files.forEach((file, index) => {
        setTimeout(() => {
          const blob = new Blob([file.content], { type: 'text/plain' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          
          const extension = getFileExtension(file.name, file.language);
          const filename = file.name && file.name.includes('.') 
            ? file.name 
            : `${file.name || `file${index + 1}`}${extension ? '.' + extension : ''}`;
          
          a.download = filename;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        }, index * 100); // Stagger downloads
      });
    } else {
      // Single file download
      const content = paste.content || (paste.files && paste.files[0]?.content);
      const blob = new Blob([content], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      
      const extension = getFileExtension(paste.title, paste.language);
      const filename = paste.title && paste.title.includes('.') 
        ? paste.title 
        : `${paste.title || 'paste'}${extension ? '.' + extension : ''}`;
      
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  const getExpirationText = (expiresAt) => {
    if (!expiresAt) return 'Never';
    
    const now = new Date();
    const expiration = new Date(expiresAt);
    const diff = expiration - now;
    
    if (diff < 0) return 'Expired';
    
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    
    if (days > 0) return `${days} day${days > 1 ? 's' : ''} remaining`;
    if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} remaining`;
    return `${minutes} minute${minutes > 1 ? 's' : ''} remaining`;
  };

  if (loading && !showPasswordDialog) {
    return (
      <div className="min-h-screen gradient-bg flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 text-white animate-spin mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Loading paste...</p>
        </div>
      </div>
    );
  }

  if (showPasswordDialog) {
    return (
      <div className="min-h-screen gradient-bg flex items-center justify-center p-4">
        <Card className="glass-effect backdrop-blur-xl border-gray-200 dark:border-gray-700 w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Lock className="h-5 w-5" />
              Password Required
            </CardTitle>
            <CardDescription className="text-gray-600 dark:text-gray-400">
              This paste is protected. Please enter the password to view it.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="password" className="text-white">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password..."
                  className="bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 placeholder:text-gray-500 dark:placeholder:text-gray-400"
                  required
                  autoFocus
                />
              </div>
              <div className="flex gap-2">
                <Button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white border border-blue-600"
                >
                  {loading ? 'Verifying...' : 'Unlock Paste'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push('/')}
                  className="bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-900 dark:text-gray-100 border-gray-200 dark:border-gray-700"
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen gradient-bg flex items-center justify-center p-4">
        <Card className="glass-effect backdrop-blur-xl border-gray-200 dark:border-gray-700 w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <AlertTriangle className="mx-auto h-12 w-12 text-orange-400" />
              <h2 className="text-2xl font-semibold text-white">{error}</h2>
              <p className="text-gray-600 dark:text-gray-400">
                The paste you\'re looking for doesn\'t exist or has expired.
              </p>
              <Button 
                onClick={() => router.push('/')}
                className="bg-blue-600 hover:bg-blue-700 text-white border border-blue-600"
              >
                <Home className="mr-2 h-4 w-4" />
                Create New Paste
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const languageInfo = languageMap[paste.language] || languageMap.plaintext;

  return (
    <div className="min-h-screen gradient-bg">
      <div className="container mx-auto py-6 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="p-3 rounded-xl glass-effect glow-effect">
                <FileText className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">PasteBin Pro</h1>
                <p className="text-gray-600 dark:text-gray-400 text-sm">Viewing paste #{paste.id}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleDarkMode}
                className="text-gray-900 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </Button>
              <Button 
                variant="outline" 
                onClick={() => router.push('/')}
                className="bg-white/10 hover:bg-white/20 text-white border-white/20"
              >
                <Home className="mr-2 h-4 w-4" />
                New Paste
              </Button>
            </div>
          </div>

          {burnWarning && (
            <Alert className="mb-4 glass-effect border-orange-500/50 text-white">
              <Flame className="h-4 w-4 text-orange-400" />
              <AlertDescription>
                <strong>Warning:</strong> This paste has been burned after reading and is no longer accessible.
                Make sure to save it if needed!
              </AlertDescription>
            </Alert>
          )}

          {paste.parentId && (
            <div className="mb-4 p-4 rounded-lg glass-effect">
              <div className="flex items-center space-x-2 text-white">
                <GitBranch className="h-5 w-5" />
                <span>This is version {paste.version} of paste #{paste.parentId}</span>
              </div>
            </div>
          )}

          <Card className="glass-effect backdrop-blur-xl border-gray-200 dark:border-gray-700 mb-6">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <CardTitle className="text-2xl text-white">
                      {paste.title || 'Untitled Paste'}
                    </CardTitle>
                    {paste.version > 1 && (
                      <Badge className="bg-purple-500/20 text-purple-300">
                        v{paste.version}
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatDate(paste.createdAt)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Eye className="h-3 w-3" />
                      {paste.views} views
                    </span>
                    {paste.burnAfterReading && (
                      <Badge className="bg-orange-500/20 text-orange-300 text-xs">
                        <Flame className="h-3 w-3 mr-1" />
                        Burn After Reading
                      </Badge>
                    )}
                    {paste.password && (
                      <Badge className="bg-green-500/20 text-green-300 text-xs">
                        <Shield className="h-3 w-3 mr-1" />
                        Protected
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setLineNumbers(!lineNumbers)}
                    className="bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-900 dark:text-gray-100 border-gray-200 dark:border-gray-700"
                  >
                    <Code2 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={downloadPaste}
                    className="bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-900 dark:text-gray-100 border-gray-200 dark:border-gray-700"
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={copyToClipboard}
                    className="bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-900 dark:text-gray-100 border-gray-200 dark:border-gray-700"
                  >
                    <Copy className="mr-2 h-4 w-4" />
                    {copied ? 'Copied!' : 'Copy'}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={shareLink}
                    className="bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-900 dark:text-gray-100 border-gray-200 dark:border-gray-700"
                  >
                    <Share2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge 
                    className="text-white"
                    style={{ backgroundColor: `${languageInfo.color}30`, borderColor: languageInfo.color }}
                  >
                    {languageInfo.icon} {languageInfo.name}
                  </Badge>
                  {paste.expiresAt && (
                    <Badge className="bg-yellow-500/20 text-yellow-300">
                      <Clock className="h-3 w-3 mr-1" />
                      {getExpirationText(paste.expiresAt)}
                    </Badge>
                  )}
                </div>
              </div>

              {paste.files && paste.files.length > 1 ? (
                // Multi-file display
                <Tabs defaultValue="0" className="w-full">
                  <TabsList className="w-full justify-start bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-1 h-auto flex-wrap mb-4">
                    {paste.files.map((file, index) => {
                      const fileLangInfo = languageMap[file.language] || languageMap.plaintext;
                      return (
                        <TabsTrigger 
                          key={index} 
                          value={index.toString()}
                          className="text-gray-700 dark:text-gray-300 data-[state=active]:bg-white dark:data-[state=active]:bg-gray-900 data-[state=active]:text-gray-900 dark:data-[state=active]:text-gray-100"
                        >
                          <span className="mr-2">{fileLangInfo.icon}</span>
                          {file.name || `File ${index + 1}`}
                        </TabsTrigger>
                      );
                    })}
                  </TabsList>
                  {paste.files.map((file, index) => (
                    <TabsContent key={index} value={index.toString()} className="mt-0">
                      <div className="rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
                        {file.language === 'plaintext' ? (
                          <pre className="p-4 overflow-x-auto bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
                            <code>{file.content}</code>
                          </pre>
                        ) : (
                          <SyntaxHighlighter
                            language={file.language === 'dockerfile' ? 'docker' : file.language}
                            style={darkMode ? vscDarkPlus : vs}
                            customStyle={{
                              margin: 0,
                              fontSize: '14px',
                              lineHeight: '1.5',
                              background: 'rgba(0, 0, 0, 0.3)',
                            }}
                            showLineNumbers={lineNumbers}
                          >
                            {file.content}
                          </SyntaxHighlighter>
                        )}
                      </div>
                    </TabsContent>
                  ))}
                </Tabs>
              ) : (
                // Single file display
                <div className="rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
                  {paste.language === 'plaintext' ? (
                    <pre className="p-4 overflow-x-auto bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
                      <code>{paste.content || (paste.files && paste.files[0]?.content)}</code>
                    </pre>
                  ) : (
                    <SyntaxHighlighter
                      language={paste.language === 'dockerfile' ? 'docker' : paste.language}
                      style={darkMode ? vscDarkPlus : vs}
                      customStyle={{
                        margin: 0,
                        fontSize: '14px',
                        lineHeight: '1.5',
                        background: 'rgba(0, 0, 0, 0.3)',
                      }}
                      showLineNumbers={lineNumbers}
                    >
                      {paste.content || (paste.files && paste.files[0]?.content)}
                    </SyntaxHighlighter>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          <div className="flex justify-center gap-4">
            <Button 
              onClick={clonePaste}
              className="bg-blue-600 hover:bg-blue-700 text-white border border-blue-600"
            >
              <GitBranch className="mr-2 h-4 w-4" />
              Clone & Edit (v{paste.version + 1})
            </Button>
            <Button 
              variant="outline" 
              onClick={() => router.push('/')}
              className="bg-white/10 hover:bg-white/20 text-white border-white/20"
            >
              <FileText className="mr-2 h-4 w-4" />
              Create New Paste
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}