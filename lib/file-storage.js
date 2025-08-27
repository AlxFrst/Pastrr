import fs from 'fs';
import path from 'path';

const STORAGE_DIR = path.join(process.cwd(), '.pastes');

// Ensure storage directory exists
if (!fs.existsSync(STORAGE_DIR)) {
  fs.mkdirSync(STORAGE_DIR, { recursive: true });
}

export function savePaste(id, paste) {
  const filePath = path.join(STORAGE_DIR, `${id}.json`);
  fs.writeFileSync(filePath, JSON.stringify(paste, null, 2));
}

export function loadPaste(id) {
  const filePath = path.join(STORAGE_DIR, `${id}.json`);
  
  if (!fs.existsSync(filePath)) {
    return null;
  }
  
  try {
    const data = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading paste:', error);
    return null;
  }
}

export function deletePaste(id) {
  const filePath = path.join(STORAGE_DIR, `${id}.json`);
  
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
}

export function getAllPastesFromDisk() {
  if (!fs.existsSync(STORAGE_DIR)) {
    return [];
  }
  
  const files = fs.readdirSync(STORAGE_DIR);
  const pastes = [];
  
  for (const file of files) {
    if (file.endsWith('.json')) {
      const id = file.replace('.json', '');
      const paste = loadPaste(id);
      if (paste) {
        pastes.push(paste);
      }
    }
  }
  
  return pastes;
}