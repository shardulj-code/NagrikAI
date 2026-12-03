import React, { createContext, useContext, useEffect, useState } from 'react';
import { PUNE_WARDS } from '../utils/puneData.js';
import {
  isFirebaseClientConfigured,
  signInAdminWithGoogle,
  signOutAdmin,
  subscribeAdminAuth,
} from '../services/firebase.js';
import { adminGetMe } from '../services/api.js';

const AppContext = createContext(null);

const STORAGE_KEYS = {
  lang: 'nagrik_lang',
  ward: 'nagrik_ward',
  myReports: 'nagrik_my_reports',
  followedReports: 'nagrik_followed_reports',
  appearance: 'nagrik_appearance',
};

export function AppProvider({ children }) {
  const [language, setLanguage] = useState(() => localStorage.getItem(STORAGE_KEYS.lang) || 'en');
  const [selectedWardId, setSelectedWardId] = useState(
    () => localStorage.getItem(STORAGE_KEYS.ward) || 'ward-12'
  );
  const [myReportIds, setMyReportIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.myReports) || '[]');
    } catch {
      return [];
    }
  });
  const [followedReportIds, setFollowedReportIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.followedReports) || '["#PN-2481"]');
    } catch {
      return ['#PN-2481'];
    }
  });

  const [adminUser, setAdminUser] = useState(null);
  const [adminLoading, setAdminLoading] = useState(true);
  const [adminError, setAdminError] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.lang, language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ward, selectedWardId);
  }, [selectedWardId]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.myReports, JSON.stringify(myReportIds));
  }, [myReportIds]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.followedReports, JSON.stringify(followedReportIds));
  }, [followedReportIds]);

  useEffect(() => {
    if (!isFirebaseClientConfigured) {
      const devToken = sessionStorage.getItem('nagrik_dev_admin_token');
      if (devToken) {
        adminGetMe()
          .then((res) => setAdminUser(res.admin))
          .catch(() => {
            sessionStorage.removeItem('nagrik_dev_admin_token');
            setAdminUser(null);
          })
          .finally(() => setAdminLoading(false));
      } else {
        setAdminLoading(false);
      }
      return () => {};
    }

    const unsub = subscribeAdminAuth(async (fbUser) => {
      if (!fbUser) {
        setAdminUser(null);
        setAdminLoading(false);
        return;
      }
      try {
        const res = await adminGetMe();
        setAdminUser(res.admin);
        setAdminError('');
      } catch (err) {
        setAdminUser(null);
        setAdminError(err.response?.data?.error || 'Account is not authorized as an administrator.');
      } finally {
        setAdminLoading(false);
      }
    });
    return unsub;
  }, []);

  const selectedWard = PUNE_WARDS.find((w) => w.id === selectedWardId) || PUNE_WARDS[0];

  const addMyReportId = (reportId) => {
    setMyReportIds((prev) => (prev.includes(reportId) ? prev : [reportId, ...prev]));
    setFollowedReportIds((prev) => (prev.includes(reportId) ? prev : [reportId, ...prev]));
  };

  const toggleFollowReport = (reportId) => {
    setFollowedReportIds((prev) =>
      prev.includes(reportId) ? prev.filter((id) => id !== reportId) : [reportId, ...prev]
    );
  };

  const loginWithGoogle = async () => {
    setAdminError('');
    setAdminLoading(true);
    try {
      await signInAdminWithGoogle();
      const res = await adminGetMe();
      setAdminUser(res.admin);
    } catch (err) {
      setAdminUser(null);
      setAdminError(err.response?.data?.error || err.message || 'Sign-in failed.');
      throw err;
    } finally {
      setAdminLoading(false);
    }
  };

  const loginDevPreview = async (email = 'admin@nagrikai.local') => {
    setAdminError('');
    setAdminLoading(true);
    try {
      sessionStorage.setItem('nagrik_dev_admin_token', `dev-admin:${email}`);
      const res = await adminGetMe();
      setAdminUser(res.admin);
    } catch (err) {
      sessionStorage.removeItem('nagrik_dev_admin_token');
      setAdminUser(null);
      setAdminError(err.response?.data?.error || 'Local dev admin sign-in is disabled on server.');
      throw err;
    } finally {
      setAdminLoading(false);
    }
  };

  const logoutAdmin = async () => {
    sessionStorage.removeItem('nagrik_dev_admin_token');
    await signOutAdmin();
    setAdminUser(null);
    setAdminError('');
  };

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        selectedWardId,
        setSelectedWardId,
        selectedWard,
        myReportIds,
        addMyReportId,
        followedReportIds,
        toggleFollowReport,
        adminUser,
        adminLoading,
        adminError,
        isFirebaseClientConfigured,
        loginWithGoogle,
        loginDevPreview,
        logoutAdmin,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
