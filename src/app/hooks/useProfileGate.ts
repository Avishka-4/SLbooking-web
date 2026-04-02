import { useAuth } from '../contexts/AuthContext';

export const useProfileGate = () => {
  const { user, isLoggedIn } = useAuth();

  const isProfileComplete = () => {
    if (!isLoggedIn || !user) return false;
    return !!(user.name && user.phone);
  };

  const getMissingFields = () => {
    const missing: string[] = [];
    if (!user?.name) missing.push('Name');
    if (!user?.phone) missing.push('Phone Number');
    return missing;
  };

  return {
    isProfileComplete: isProfileComplete(),
    canMakeTransaction: isProfileComplete(),
    missingFields: getMissingFields(),
  };
};
