import { getAllPastesFromDisk } from './file-storage.js';

export function getStats() {
  const pastes = getAllPastesFromDisk();
  const now = new Date();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  let totalPastes = pastes.length;
  let activeToday = 0;
  let burnedPastes = 0;
  let protectedPastes = 0;
  let languageStats = {};
  
  for (const paste of pastes) {
    // Count pastes created today
    const createdDate = new Date(paste.createdAt);
    if (createdDate >= today) {
      activeToday++;
    }
    
    // Count burned pastes (those with burnAfterReading that have been viewed)
    if (paste.burnAfterReading && paste.views > 0) {
      burnedPastes++;
    }
    
    // Count protected pastes
    if (paste.password) {
      protectedPastes++;
    }
    
    // Language statistics
    if (paste.language) {
      languageStats[paste.language] = (languageStats[paste.language] || 0) + 1;
    }
  }
  
  return {
    totalPastes,
    activeToday,
    burnedPastes,
    protectedPastes,
    languageStats,
    mostUsedLanguage: Object.keys(languageStats).reduce((a, b) => 
      languageStats[a] > languageStats[b] ? a : b, 'plaintext'
    )
  };
}