import { nanoid } from 'nanoid';
import { savePaste, loadPaste, deletePaste, getAllPastesFromDisk } from './file-storage.js';

const pastes = new Map();

export function createPaste(content, title = '', language = 'plaintext', expiresIn = null, options = {}) {
  const id = nanoid(8);
  const createdAt = new Date().toISOString();
  let expiresAt = null;

  if (expiresIn) {
    const expirationDate = new Date();
    switch (expiresIn) {
      case '10m':
        expirationDate.setMinutes(expirationDate.getMinutes() + 10);
        break;
      case '1h':
        expirationDate.setHours(expirationDate.getHours() + 1);
        break;
      case '1d':
        expirationDate.setDate(expirationDate.getDate() + 1);
        break;
      case '1w':
        expirationDate.setDate(expirationDate.getDate() + 7);
        break;
      case '1m':
        expirationDate.setMonth(expirationDate.getMonth() + 1);
        break;
    }
    expiresAt = expirationDate.toISOString();
  }

  // Support both single content and multi-file format
  let files = options.files;
  if (!files) {
    // Convert single content to multi-file format
    files = [{
      id: 'main',
      name: title || 'untitled.txt',
      content: content,
      language: language
    }];
  }

  const paste = {
    id,
    title,
    content, // Keep for backward compatibility
    language, // Keep for backward compatibility
    files, // New multi-file support
    isMultiFile: files.length > 1,
    createdAt,
    expiresAt,
    views: 0,
    burnAfterReading: options.burnAfterReading || false,
    password: options.password || null,
    parentId: options.parentId || null,
    version: options.parentId ? (getVersionNumber(options.parentId) + 1) : 1,
    isPrivate: options.isPrivate || false,
    stats: {
      copies: 0,
      uniqueVisitors: new Set(),
    }
  };

  pastes.set(id, paste);
  savePaste(id, paste);
  console.log('Created paste:', id, 'Total pastes:', pastes.size);
  return paste;
}

function getVersionNumber(parentId) {
  const parent = pastes.get(parentId);
  return parent ? parent.version || 1 : 1;
}

export function getPaste(id, password = null) {
  console.log('Getting paste:', id, 'Total pastes:', pastes.size);
  let paste = pastes.get(id);
  
  if (!paste) {
    // Try loading from disk
    paste = loadPaste(id);
    if (paste) {
      pastes.set(id, paste); // Cache it
    }
  }
  
  if (!paste) {
    console.log('Paste not found:', id);
    return null;
  }

  if (paste.expiresAt && new Date(paste.expiresAt) < new Date()) {
    pastes.delete(id);
    deletePaste(id);
    return null;
  }

  if (paste.password && paste.password !== password) {
    return { requiresPassword: true };
  }

  paste.views++;
  savePaste(id, paste); // Update view count on disk

  if (paste.burnAfterReading) {
    const pasteCopy = { ...paste };
    pastes.delete(id);
    deletePaste(id); // Remove from disk
    return { ...pasteCopy, burned: true };
  }

  return paste;
}

export function getAllPastes(includePrivate = false) {
  const now = new Date();
  const validPastes = [];
  
  // Load all pastes from disk
  const diskPastes = getAllPastesFromDisk();
  
  // Add to cache and filter
  for (const paste of diskPastes) {
    if (!pastes.has(paste.id)) {
      pastes.set(paste.id, paste);
    }
    
    // Filter out expired pastes
    if (paste.expiresAt && new Date(paste.expiresAt) < now) {
      pastes.delete(paste.id);
      deletePaste(paste.id);
      continue;
    }
    
    // Filter out private/protected pastes unless specifically requested
    if (!includePrivate && (paste.password || paste.isPrivate)) {
      continue;
    }
    
    validPastes.push(paste);
  }

  return validPastes.sort((a, b) => 
    new Date(b.createdAt) - new Date(a.createdAt)
  );
}