'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import CodeEditor from './code-editor';
import { Textarea } from '@/components/ui/textarea';
import { 
  Plus, X, FileText, Code, Type, Settings2, 
  FolderPlus, Save, Copy, Trash2 
} from 'lucide-react';
import { detectLanguageFromFilename } from '@/lib/filename-detector';
import { detectLanguage, languageMap } from '@/lib/language-detector';

export default function MultiFileEditor({ 
  files, 
  onChange, 
  useAdvancedEditor,
  darkMode = true
}) {
  const [activeFileIndex, setActiveFileIndex] = useState(0);
  const [showNewFileDialog, setShowNewFileDialog] = useState(false);
  const [newFileName, setNewFileName] = useState('');

  const handleFileChange = (index, field, value) => {
    const newFiles = [...files];
    newFiles[index] = {
      ...newFiles[index],
      [field]: value
    };
    
    // Auto-detect language when filename changes
    if (field === 'name') {
      const detectedLang = detectLanguageFromFilename(value);
      if (detectedLang) {
        newFiles[index].language = detectedLang;
      }
    }
    
    // Auto-detect language when content changes (only if not already detected from filename)
    if (field === 'content' && !detectLanguageFromFilename(newFiles[index].name)) {
      const detectedLang = detectLanguage(value);
      if (detectedLang) {
        newFiles[index].language = detectedLang;
      }
    }
    
    onChange(newFiles);
  };

  const addFile = () => {
    const fileName = newFileName.trim() || `file${files.length + 1}.txt`;
    const detectedLang = detectLanguageFromFilename(fileName) || 'plaintext';
    
    const newFile = {
      id: `file-${Date.now()}`,
      name: fileName,
      content: '',
      language: detectedLang
    };
    
    onChange([...files, newFile]);
    setActiveFileIndex(files.length);
    setNewFileName('');
    setShowNewFileDialog(false);
  };

  const removeFile = (index) => {
    if (files.length === 1) {
      // Don't remove the last file, just clear it
      handleFileChange(0, 'content', '');
      handleFileChange(0, 'name', 'untitled.txt');
      return;
    }
    
    const newFiles = files.filter((_, i) => i !== index);
    onChange(newFiles);
    
    if (activeFileIndex >= newFiles.length) {
      setActiveFileIndex(newFiles.length - 1);
    }
  };

  const duplicateFile = (index) => {
    const fileToDuplicate = files[index];
    const newFile = {
      ...fileToDuplicate,
      id: `file-${Date.now()}`,
      name: `${fileToDuplicate.name} (copy)`
    };
    
    const newFiles = [...files, newFile];
    onChange(newFiles);
    setActiveFileIndex(newFiles.length - 1);
  };

  const activeFile = files[activeFileIndex] || files[0];
  const langInfo = languageMap[activeFile?.language] || languageMap.plaintext;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Badge className="bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200">
            {files.length} {files.length === 1 ? 'file' : 'files'}
          </Badge>
          {activeFile && (
            <Badge 
              className="text-gray-900 dark:text-gray-100"
              style={{ 
                backgroundColor: darkMode ? `${langInfo.color}20` : `${langInfo.color}10`, 
                borderColor: langInfo.color 
              }}
            >
              {langInfo.icon} {langInfo.name}
            </Badge>
          )}
        </div>
        
        {showNewFileDialog ? (
          <div className="flex items-center gap-2">
            <Input
              placeholder="filename.ext"
              value={newFileName}
              onChange={(e) => setNewFileName(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addFile()}
              className="w-48 bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 placeholder:text-gray-500 dark:placeholder:text-gray-400"
              autoFocus
            />
            <Button 
              onClick={addFile}
              size="sm"
              className="bg-green-500 hover:bg-green-600 text-white"
            >
              <Save className="h-4 w-4" />
            </Button>
            <Button 
              onClick={() => {
                setShowNewFileDialog(false);
                setNewFileName('');
              }}
              size="sm"
              variant="ghost"
              className="text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <Button
            onClick={() => setShowNewFileDialog(true)}
            size="sm"
            className="bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-900 dark:text-gray-100 border border-gray-200 dark:border-gray-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add File
          </Button>
        )}
      </div>

      {files.length > 1 && (
        <Tabs value={activeFileIndex.toString()} onValueChange={(v) => setActiveFileIndex(parseInt(v))}>
          <TabsList className="w-full justify-start bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-1 h-auto flex-wrap">
            {files.map((file, index) => {
              const fileLangInfo = languageMap[file.language] || languageMap.plaintext;
              return (
                <TabsTrigger 
                  key={file.id} 
                  value={index.toString()}
                  className="text-gray-700 dark:text-gray-300 data-[state=active]:bg-white dark:data-[state=active]:bg-gray-900 data-[state=active]:text-gray-900 dark:data-[state=active]:text-gray-100 group relative pr-8"
                >
                  <span className="mr-2">{fileLangInfo.icon}</span>
                  {file.name || `File ${index + 1}`}
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFile(index);
                    }}
                    size="sm"
                    variant="ghost"
                    className="absolute right-0 p-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </TabsTrigger>
              );
            })}
          </TabsList>
        </Tabs>
      )}

      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Input
            value={activeFile?.name || ''}
            onChange={(e) => handleFileChange(activeFileIndex, 'name', e.target.value)}
            placeholder="Enter filename..."
            className="bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 placeholder:text-gray-500 dark:placeholder:text-gray-400"
          />
          <div className="flex gap-1">
            <Button
              onClick={() => duplicateFile(activeFileIndex)}
              size="sm"
              variant="ghost"
              className="text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
              title="Duplicate file"
            >
              <Copy className="h-4 w-4" />
            </Button>
            {files.length > 1 && (
              <Button
                onClick={() => removeFile(activeFileIndex)}
                size="sm"
                variant="ghost"
                className="text-red-400 hover:bg-red-500/20"
                title="Remove file"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>

        {useAdvancedEditor ? (
          <CodeEditor
            value={activeFile?.content || ''}
            onChange={(value) => handleFileChange(activeFileIndex, 'content', value)}
            language={activeFile?.language || 'plaintext'}
            height="400px"
            darkMode={darkMode}
            minimap={files.length === 1}
            lineNumbers={true}
          />
        ) : (
          <Textarea
            value={activeFile?.content || ''}
            onChange={(e) => handleFileChange(activeFileIndex, 'content', e.target.value)}
            placeholder="Paste your code or text here..."
            className="min-h-[400px] font-mono bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 placeholder:text-gray-500 dark:placeholder:text-gray-400"
          />
        )}
      </div>
    </div>
  );
}