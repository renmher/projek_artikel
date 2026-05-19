import React, { createContext, useContext, useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../utils/firebase';
import { getUsers } from '../utils/storage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        // Fetch role from Firestore
        try {
          const users = await getUsers();
          const profile = users.find(u => u.id === user.uid);
          if (profile) {
            setUserRole(profile.role || 'viewer');
            setUserProfile(profile);
          } else {
            // User exists in Auth but not in Firestore (legacy user)
            setUserRole('editor');
            setUserProfile({ id: user.uid, email: user.email, displayName: user.displayName || user.email, role: 'editor' });
          }
        } catch {
          setUserRole('editor');
        }
      } else {
        setUserRole(null);
        setUserProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const isAdmin = userRole === 'admin';
  const isEditor = userRole === 'editor';
  const isViewer = userRole === 'viewer';

  // Refresh profile (call after role changes)
  const refreshProfile = async () => {
    if (!currentUser) return;
    try {
      const users = await getUsers();
      const profile = users.find(u => u.id === currentUser.uid);
      if (profile) {
        setUserRole(profile.role || 'viewer');
        setUserProfile(profile);
      }
    } catch (e) {
      console.error('Error refreshing profile:', e);
    }
  };

  return (
    <AuthContext.Provider value={{
      currentUser,
      userRole,
      userProfile,
      isAdmin,
      isEditor,
      isViewer,
      loading,
      refreshProfile,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
