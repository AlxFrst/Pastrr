import hljs from 'highlight.js';

export function detectLanguage(code) {
  // First check for specific patterns
  const trimmedCode = code.trim();
  
  // Docker detection
  if (trimmedCode.match(/^FROM\s+[\w\/\-:]+/mi) || 
      trimmedCode.match(/^(RUN|CMD|EXPOSE|ENV|ADD|COPY|ENTRYPOINT|VOLUME|USER|WORKDIR|ONBUILD)\s+/mi)) {
    return 'dockerfile';
  }
  
  // Makefile detection
  if (trimmedCode.match(/^[\w\-]+\s*:\s*[\w\-\s]*$/m) && trimmedCode.includes('\t')) {
    return 'makefile';
  }
  
  // YAML detection
  if (trimmedCode.match(/^[\w\-]+:\s*[\w\-\s"']*$/m) && !trimmedCode.includes('{') && !trimmedCode.includes(';')) {
    return 'yaml';
  }
  
  // JSON detection
  if ((trimmedCode.startsWith('{') && trimmedCode.endsWith('}')) || 
      (trimmedCode.startsWith('[') && trimmedCode.endsWith(']'))) {
    try {
      JSON.parse(trimmedCode);
      return 'json';
    } catch {}
  }
  
  // HTML detection
  if (trimmedCode.match(/<(!DOCTYPE|html|head|body|div|span|p|a|img|script|style)/i)) {
    return 'html';
  }
  
  // Use highlight.js for other languages
  const result = hljs.highlightAuto(code, [
    'javascript',
    'typescript', 
    'python',
    'java',
    'cpp',
    'csharp',
    'php',
    'ruby',
    'go',
    'rust',
    'swift',
    'kotlin',
    'css',
    'scss',
    'sql',
    'xml',
    'markdown',
    'bash',
    'shell',
    'dockerfile',
    'makefile',
    'yaml',
    'json',
    'html'
  ]);
  
  // If confidence is too low, return plaintext
  if (result.relevance < 5) {
    return 'plaintext';
  }
  
  return result.language || 'plaintext';
}

export const languageMap = {
  javascript: { name: 'JavaScript', icon: '🟨', color: '#f7df1e' },
  typescript: { name: 'TypeScript', icon: '🔷', color: '#3178c6' },
  python: { name: 'Python', icon: '🐍', color: '#3776ab' },
  java: { name: 'Java', icon: '☕', color: '#007396' },
  cpp: { name: 'C++', icon: '⚙️', color: '#00599c' },
  c: { name: 'C', icon: '🔷', color: '#00599c' },
  csharp: { name: 'C#', icon: '🟦', color: '#239120' },
  php: { name: 'PHP', icon: '🐘', color: '#777bb4' },
  ruby: { name: 'Ruby', icon: '💎', color: '#cc342d' },
  go: { name: 'Go', icon: '🐹', color: '#00add8' },
  rust: { name: 'Rust', icon: '🦀', color: '#dea584' },
  swift: { name: 'Swift', icon: '🦜', color: '#fa7343' },
  kotlin: { name: 'Kotlin', icon: '🟪', color: '#7f52ff' },
  scala: { name: 'Scala', icon: '🔴', color: '#dc322f' },
  html: { name: 'HTML', icon: '🌐', color: '#e34c26' },
  css: { name: 'CSS', icon: '🎨', color: '#1572b6' },
  scss: { name: 'SCSS', icon: '🎨', color: '#cf649a' },
  less: { name: 'Less', icon: '🎨', color: '#1d365d' },
  sql: { name: 'SQL', icon: '🗄️', color: '#e38c00' },
  json: { name: 'JSON', icon: '📋', color: '#000000' },
  xml: { name: 'XML', icon: '📑', color: '#ff6600' },
  yaml: { name: 'YAML', icon: '📐', color: '#cb171e' },
  toml: { name: 'TOML', icon: '⚙️', color: '#9c4121' },
  ini: { name: 'INI', icon: '📝', color: '#d1dbe0' },
  markdown: { name: 'Markdown', icon: '📝', color: '#000000' },
  bash: { name: 'Bash', icon: '💻', color: '#4eaa25' },
  shell: { name: 'Shell', icon: '🐚', color: '#4eaa25' },
  powershell: { name: 'PowerShell', icon: '💠', color: '#012456' },
  batch: { name: 'Batch', icon: '📦', color: '#c1f12e' },
  dockerfile: { name: 'Docker', icon: '🐳', color: '#2496ed' },
  makefile: { name: 'Makefile', icon: '🔧', color: '#427819' },
  nginx: { name: 'Nginx', icon: '🌐', color: '#009639' },
  apache: { name: 'Apache', icon: '🪶', color: '#d22128' },
  vue: { name: 'Vue', icon: '💚', color: '#4fc08d' },
  svelte: { name: 'Svelte', icon: '🔥', color: '#ff3e00' },
  latex: { name: 'LaTeX', icon: '📐', color: '#008080' },
  elixir: { name: 'Elixir', icon: '💧', color: '#6e4a7e' },
  erlang: { name: 'Erlang', icon: '📡', color: '#a90533' },
  clojure: { name: 'Clojure', icon: '🟢', color: '#5881d8' },
  dart: { name: 'Dart', icon: '🎯', color: '#00b4ab' },
  lua: { name: 'Lua', icon: '🌙', color: '#000080' },
  perl: { name: 'Perl', icon: '🐪', color: '#39457e' },
  r: { name: 'R', icon: '📊', color: '#276dc3' },
  julia: { name: 'Julia', icon: '🟣', color: '#9558b2' },
  nim: { name: 'Nim', icon: '👑', color: '#ffc200' },
  zig: { name: 'Zig', icon: '⚡', color: '#f7a41d' },
  plaintext: { name: 'Plain Text', icon: '📄', color: '#666666' },
};