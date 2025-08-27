export function detectLanguageFromFilename(filename) {
  if (!filename) return null;
  
  const name = filename.toLowerCase();
  
  // Exact filename matches
  const exactMatches = {
    'dockerfile': 'dockerfile',
    'docker-compose.yml': 'yaml',
    'docker-compose.yaml': 'yaml',
    'makefile': 'makefile',
    'gemfile': 'ruby',
    'rakefile': 'ruby',
    'package.json': 'json',
    'package-lock.json': 'json',
    'yarn.lock': 'yaml',
    'poetry.lock': 'toml',
    'pipfile': 'toml',
    'pipfile.lock': 'json',
    'cargo.toml': 'toml',
    'cargo.lock': 'toml',
    'go.mod': 'go',
    'go.sum': 'go',
    'requirements.txt': 'plaintext',
    'readme.md': 'markdown',
    'license': 'plaintext',
    '.gitignore': 'plaintext',
    '.dockerignore': 'plaintext',
    '.env': 'bash',
    '.env.example': 'bash',
    '.eslintrc': 'json',
    '.prettierrc': 'json',
    'tsconfig.json': 'json',
    'jsconfig.json': 'json',
    '.babelrc': 'json',
    'composer.json': 'json',
    'composer.lock': 'json',
    '.travis.yml': 'yaml',
    '.github/workflows': 'yaml',
    'nginx.conf': 'nginx',
    'apache.conf': 'apache',
    '.htaccess': 'apache',
  };
  
  // Check exact matches
  if (exactMatches[name]) {
    return exactMatches[name];
  }
  
  // Extension-based detection
  const extensionMap = {
    // Programming languages
    '.js': 'javascript',
    '.jsx': 'javascript',
    '.ts': 'typescript',
    '.tsx': 'typescript',
    '.py': 'python',
    '.java': 'java',
    '.kt': 'kotlin',
    '.kts': 'kotlin',
    '.scala': 'scala',
    '.go': 'go',
    '.rs': 'rust',
    '.c': 'c',
    '.cpp': 'cpp',
    '.cc': 'cpp',
    '.cxx': 'cpp',
    '.h': 'cpp',
    '.hpp': 'cpp',
    '.cs': 'csharp',
    '.php': 'php',
    '.rb': 'ruby',
    '.swift': 'swift',
    '.m': 'objectivec',
    '.mm': 'objectivec',
    '.r': 'r',
    '.R': 'r',
    '.jl': 'julia',
    '.lua': 'lua',
    '.pl': 'perl',
    '.dart': 'dart',
    '.elm': 'elm',
    '.ex': 'elixir',
    '.exs': 'elixir',
    '.erl': 'erlang',
    '.hrl': 'erlang',
    '.fs': 'fsharp',
    '.fsx': 'fsharp',
    '.clj': 'clojure',
    '.cljs': 'clojure',
    '.zig': 'zig',
    '.v': 'v',
    '.nim': 'nim',
    
    // Web technologies
    '.html': 'html',
    '.htm': 'html',
    '.xml': 'xml',
    '.xhtml': 'xml',
    '.css': 'css',
    '.scss': 'scss',
    '.sass': 'scss',
    '.less': 'less',
    '.vue': 'vue',
    '.svelte': 'svelte',
    
    // Data formats
    '.json': 'json',
    '.json5': 'json',
    '.yaml': 'yaml',
    '.yml': 'yaml',
    '.toml': 'toml',
    '.ini': 'ini',
    '.cfg': 'ini',
    '.conf': 'nginx',
    '.properties': 'properties',
    
    // Shell and scripts
    '.sh': 'bash',
    '.bash': 'bash',
    '.zsh': 'bash',
    '.fish': 'bash',
    '.ps1': 'powershell',
    '.psm1': 'powershell',
    '.bat': 'batch',
    '.cmd': 'batch',
    
    // Documentation
    '.md': 'markdown',
    '.markdown': 'markdown',
    '.rst': 'restructuredtext',
    '.adoc': 'asciidoc',
    '.tex': 'latex',
    
    // Database
    '.sql': 'sql',
    '.pgsql': 'sql',
    '.mysql': 'sql',
    '.sqlite': 'sql',
    
    // Config files
    '.env': 'bash',
    '.gitignore': 'plaintext',
    '.dockerignore': 'plaintext',
    '.editorconfig': 'ini',
    
    // Other
    '.lock': 'plaintext',
    '.txt': 'plaintext',
    '.log': 'plaintext',
    '.csv': 'plaintext',
  };
  
  // Check extensions
  for (const [ext, lang] of Object.entries(extensionMap)) {
    if (name.endsWith(ext)) {
      return lang;
    }
  }
  
  // Special cases with patterns
  if (name.includes('dockerfile')) return 'dockerfile';
  if (name.includes('docker-compose')) return 'yaml';
  if (name.includes('makefile')) return 'makefile';
  if (name.endsWith('.config.js')) return 'javascript';
  if (name.endsWith('.config.ts')) return 'typescript';
  if (name.endsWith('.test.js')) return 'javascript';
  if (name.endsWith('.test.ts')) return 'typescript';
  if (name.endsWith('.spec.js')) return 'javascript';
  if (name.endsWith('.spec.ts')) return 'typescript';
  
  return null;
}

export function getFileExtension(filename, language) {
  if (!filename) {
    // Default extensions for languages
    const defaultExtensions = {
      javascript: 'js',
      typescript: 'ts',
      python: 'py',
      java: 'java',
      cpp: 'cpp',
      csharp: 'cs',
      php: 'php',
      ruby: 'rb',
      go: 'go',
      rust: 'rs',
      swift: 'swift',
      kotlin: 'kt',
      html: 'html',
      css: 'css',
      scss: 'scss',
      sql: 'sql',
      json: 'json',
      xml: 'xml',
      yaml: 'yml',
      toml: 'toml',
      markdown: 'md',
      bash: 'sh',
      dockerfile: 'dockerfile',
      makefile: 'makefile',
      plaintext: 'txt',
    };
    
    return defaultExtensions[language] || 'txt';
  }
  
  // If filename already has an extension, preserve it
  const lastDot = filename.lastIndexOf('.');
  if (lastDot > 0 && lastDot < filename.length - 1) {
    return filename.substring(lastDot + 1);
  }
  
  // Special cases for known filenames
  const specialFiles = {
    'dockerfile': '',
    'makefile': '',
    'readme': 'md',
    'license': '',
    'gemfile': '',
    'rakefile': 'rb',
    'pipfile': '',
  };
  
  const lowerName = filename.toLowerCase();
  if (specialFiles.hasOwnProperty(lowerName)) {
    return specialFiles[lowerName];
  }
  
  return getFileExtension(null, language);
}