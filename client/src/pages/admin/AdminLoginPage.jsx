import React, { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Shield, LogIn, ArrowLeft, AlertTriangle } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';

export function AdminLoginPage() {
  const {
    adminUser,
    adminLoading,
    adminError,
    isFirebaseClientConfigured,
    loginWithGoogle,
    loginDevPreview,
  } = useApp();
  const [submitting, setSubmitting] = useState(false);
  const [localErr, setLocalErr] = useState('');

  if (adminUser) {
    return <Navigate to="/admin" replace />;
  }

  const handleGoogle = async () => {
    setLocalErr('');
    setSubmitting(true);
    try {
      await loginWithGoogle();
    } catch (err) {
      setLocalErr(err.response?.data?.error || err.message || 'Sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDevLogin = async () => {
    setLocalErr('');
    setSubmitting(true);
    try {
      await loginDevPreview();
    } catch (err) {
      setLocalErr(err.response?.data?.error || 'Local dev preview login is disabled.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md rounded-xl border border-border bg-card p-7 shadow-sm space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Pune Field Desk
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground">
              Administrator Sign-In
            </h1>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sidebar text-primary">
            <Shield className="h-5 w-5" />
          </div>
        </div>

        <p className="text-sm text-muted-foreground leading-relaxed">
          Sign in with an authorized Google account to review community reports, update status
          histories, and manage Pune ward verification queues.
        </p>

        {(adminError || localErr) && (
          <div className="flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{localErr || adminError}</span>
          </div>
        )}

        <div className="space-y-3">
          <button
            type="button"
            disabled={!isFirebaseClientConfigured || submitting || adminLoading}
            onClick={handleGoogle}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white shadow-xs hover:opacity-95 disabled:opacity-50"
          >
            <LogIn className="h-4 w-4" />
            <span>Continue with Google</span>
          </button>

          {!isFirebaseClientConfigured && (
            <div className="space-y-2 rounded-lg border border-border bg-secondary/70 p-3.5 text-xs text-muted-foreground">
              <p>
                Firebase Web SDK environment variables (<code className="font-mono">VITE_FIREBASE_*</code>) are not configured in this local environment.
              </p>
              <button
                type="button"
                disabled={submitting}
                onClick={handleDevLogin}
                className="w-full rounded-md border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground hover:bg-secondary"
              >
                Enter Local Dev Preview Desk
              </button>
            </div>
          )}
        </div>

        <div className="border-t border-border pt-4 flex items-center justify-between text-xs">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Citizen Portal</span>
          </Link>
          <span className="text-muted-foreground">Server-verified RBAC</span>
        </div>
      </div>
    </div>
  );
}
