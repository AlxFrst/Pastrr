'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';

const MonacoEditor = dynamic(() => import('@monaco-editor/react'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-[400px] bg-black/30 rounded-lg">
      <Loader2 className="h-8 w-8 animate-spin text-white/50" />
    </div>
  ),
});

const languageMap = {
  javascript: 'javascript',
  typescript: 'typescript',
  python: 'python',
  java: 'java',
  cpp: 'cpp',
  c: 'c',
  csharp: 'csharp',
  php: 'php',
  ruby: 'ruby',
  go: 'go',
  rust: 'rust',
  swift: 'swift',
  kotlin: 'kotlin',
  scala: 'scala',
  html: 'html',
  css: 'css',
  scss: 'scss',
  less: 'less',
  sql: 'sql',
  json: 'json',
  xml: 'xml',
  yaml: 'yaml',
  toml: 'toml',
  ini: 'ini',
  markdown: 'markdown',
  dockerfile: 'dockerfile',
  makefile: 'makefile',
  bash: 'shell',
  shell: 'shell',
  powershell: 'powershell',
  batch: 'bat',
  plaintext: 'plaintext'
};

export default function CodeEditor({ 
  value, 
  onChange, 
  language = 'plaintext', 
  height = '400px',
  darkMode = true,
  readOnly = false,
  minimap = true,
  lineNumbers = true,
  wordWrap = 'on'
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="flex items-center justify-center h-[400px] bg-black/30 rounded-lg">
        <Loader2 className="h-8 w-8 animate-spin text-white/50" />
      </div>
    );
  }

  const monacoLanguage = languageMap[language] || 'plaintext';

  return (
    <div className="rounded-lg overflow-hidden border border-white/10">
      <MonacoEditor
        height={height}
        language={monacoLanguage}
        value={value}
        onChange={onChange}
        theme={darkMode ? 'vs-dark' : 'light'}
        options={{
          readOnly,
          minimap: { enabled: minimap },
          fontSize: 14,
          fontFamily: 'Fira Code, Cascadia Code, monospace',
          fontLigatures: true,
          lineNumbers: lineNumbers ? 'on' : 'off',
          wordWrap,
          automaticLayout: true,
          scrollBeyondLastLine: false,
          smoothScrolling: true,
          cursorBlinking: 'smooth',
          cursorSmoothCaretAnimation: 'on',
          padding: { top: 16, bottom: 16 },
          renderWhitespace: 'selection',
          bracketPairColorization: { enabled: true },
          guides: {
            bracketPairs: true,
            indentation: true
          },
          suggest: {
            showKeywords: true,
            showSnippets: true,
            showClasses: true,
            showColors: true
          },
          quickSuggestions: {
            other: true,
            comments: false,
            strings: true
          },
          tabSize: 2,
          insertSpaces: true,
          formatOnType: true,
          formatOnPaste: true,
          autoClosingBrackets: 'always',
          autoClosingQuotes: 'always',
          autoSurround: 'languageDefined',
          selectOnLineNumbers: true,
          roundedSelection: false,
          mouseWheelZoom: true,
          contextmenu: true,
          columnSelection: false,
          folding: true,
          foldingStrategy: 'indentation',
          showFoldingControls: 'mouseover',
          scrollbar: {
            vertical: 'auto',
            horizontal: 'auto',
            useShadows: false,
            verticalScrollbarSize: 10,
            horizontalScrollbarSize: 10
          }
        }}
      />
    </div>
  );
}