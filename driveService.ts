
import { AppData } from './types';

// Placeholder service for future implementation or to prevent errors
export const initDriveApi = (callback: () => void) => {
  // No-op to avoid initialization errors with missing client_id
  setTimeout(callback, 0);
};

export const syncToDrive = async (data: AppData): Promise<boolean> => {
  return false;
};

export const loadFromDrive = async (): Promise<AppData | null> => {
  return null;
};

export const requestAuthToken = (): Promise<boolean> => {
  return Promise.resolve(false);
};
