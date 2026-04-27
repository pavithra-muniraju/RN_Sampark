
export const db = {
  execSync: (query: string) => {
    // Silently ignore or log for debugging
    // console.log(`[Web DB Mock] execSync: ${query}`);
  },

  runSync: (query: string, params?: any[]) => {
    // Silently ignore
  },

  // Generic method to return a single item or null
  getFirstSync: <T>(query: string, params?: any[]): T | null => {
    return null; 
  },

  // Generic method to return an array
  getAllSync: <T>(query: string, params?: any[]): T[] => {
    return [];
  },

  // prepareSync returns a statement object with executeSync and finalizeSync
  prepareSync: (query: string) => {
    return {
      executeSync: (params?: any[]) => {
        // Silently ignore
      },
      finalizeSync: () => {
        // Silently ignore
      }
    };
  }
};