import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Camera,
  ImagePlus,
  MapPin,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  ArrowLeft,
  RefreshCw,
} from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { useT } from '../../utils/i18n.js';
import { CATEGORIES, PUNE_WARDS, SEVERITIES } from '../../utils/puneData.js';
import {
  analyzeIssueImage,
  createReport,
  generateMultilingualComplaint,
} from '../../services/api.js';

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export function ReportIssuePage() {
  const { language, selectedWard, addMyReportId } = useApp();
  const t = useT(language);
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const [step, setStep] = useState(1);

  // Step 1 state
  const [category, setCategory] = useState('ROADS');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [locality, setLocality] = useState(`${selectedWard.name}, ${selectedWard.city}`);
  const [editingLocation, setEditingLocation] = useState(false);
  const [coordinates, setCoordinates] = useState({ lat: selectedWard.lat, lng: selectedWard.lng });
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');

  // Step 2 AI state
  const [analyzing, setAnalyzing] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [analyzedFileKey, setAnalyzedFileKey] = useState('');
  const [overrideNonCivic, setOverrideNonCivic] = useState(false);
  const [severity, setSeverity] = useState('MEDIUM');

  // Step 3 Complaint & verification state
  const [complaintLang, setComplaintLang] = useState(language || 'en');
  const [generatingComplaint, setGeneratingComplaint] = useState(false);
  const [complaintText, setComplaintText] = useState('');
  const [draftCache, setDraftCache] = useState({});
  const [citizenConfirmed, setCitizenConfirmed] = useState(false);
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState('');

  const getFileKey = (file) => (file ? `${file.name}:${file.size}:${file.lastModified}` : '');

  const handleFileChange = (e) => {
    setError('');
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Please upload a JPEG, PNG, or WebP photograph.');
      return;
    }
    if (file.size > MAX_BYTES) {
      setError('Photograph must be 5 MB or smaller.');
      return;
    }
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
    setAiAnalysis(null);
    setAnalyzedFileKey('');
    setOverrideNonCivic(false);
    setDraftCache({});
  };

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported in this browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoordinates({
          lat: Number(pos.coords.latitude.toFixed(5)),
          lng: Number(pos.coords.longitude.toFixed(5)),
        });
      },
      () => {
        setError('Unable to fetch GPS location. You can type the locality manually.');
      }
    );
  };

  const handleStep1Continue = async () => {
    setError('');
    if (!photoFile) {
      setError('Please attach a photograph of the civic issue for Gemini analysis.');
      return;
    }
    if (!locality.trim()) {
      setError('Please provide the street or locality in Pune.');
      return;
    }

    const fileKey = getFileKey(photoFile);
    if (aiAnalysis && analyzedFileKey === fileKey) {
      setStep(2);
      return;
    }

    setAnalyzing(true);
    setStep(2);
    try {
      const res = await analyzeIssueImage(photoFile, language);
      const analysis = res.analysis;
      setAiAnalysis(analysis);
      setAnalyzedFileKey(fileKey);
      setOverrideNonCivic(false);
      if (analysis.category && CATEGORIES.some((c) => c.value === analysis.category)) {
        setCategory(analysis.category);
      }
      if (analysis.severity && SEVERITIES.some((s) => s.value === analysis.severity)) {
        setSeverity(analysis.severity);
      }
      if (!description.trim() && analysis.description) {
        setDescription(analysis.description);
      }
      if (!title.trim()) {
        const catLabel = CATEGORIES.find((c) => c.value === analysis.category)?.label || 'Civic issue';
        setTitle(`${catLabel} at ${locality.split(',')[0]}`);
      }
    } catch (err) {
      setError(
        err.response?.data?.error ||
          'Gemini analysis could not complete. You can still review and edit the issue details below.'
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const handleGenerateComplaint = async (targetLang = complaintLang, { force = false } = {}) => {
    setError('');
    const verifiedDesc = description.trim() || aiAnalysis?.description || 'Civic issue reported by resident.';
    const cacheKey = `${targetLang}|${category}|${severity}|${locality.trim()}|${verifiedDesc}`;
    if (!force && draftCache[cacheKey]) {
      setComplaintText(draftCache[cacheKey]);
      return;
    }

    setGeneratingComplaint(true);
    try {
      const res = await generateMultilingualComplaint({
        category,
        severity,
        city: 'Pune',
        locality: locality.trim(),
        description: verifiedDesc,
        safetyObservations: aiAnalysis?.safety_observations || [],
        language: targetLang,
      });
      const text = res.complaintText || '';
      setComplaintText(text);
      setDraftCache((prev) => ({ ...prev, [cacheKey]: text }));
    } catch (err) {
      setError(err.response?.data?.error || 'Could not generate complaint draft. You may write or edit it directly.');
    } finally {
      setGeneratingComplaint(false);
    }
  };

  const handleStep2Continue = async () => {
    setError('');
    if (aiAnalysis && !aiAnalysis.is_civic_issue && !overrideNonCivic) {
      setError('Please upload a clearer civic issue photograph or confirm manual override below.');
      return;
    }
    if (!description.trim() || description.trim().length < 10) {
      setError('Please provide a clear description (at least 10 characters).');
      return;
    }
    setStep(3);
    await handleGenerateComplaint(complaintLang);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!citizenConfirmed || !privacyConsent) {
      setError('Please confirm accuracy and privacy consent before submitting.');
      return;
    }
    if (!complaintText.trim()) {
      setError('Please generate or enter the formal complaint text.');
      return;
    }

    setSubmitting(true);
    try {
      const wardMatch =
        PUNE_WARDS.find((w) => locality.toLowerCase().includes(w.name.toLowerCase())) || selectedWard;

      const res = await createReport({
        title: title.trim() || `${CATEGORIES.find((c) => c.value === category)?.label || 'Issue'} at ${locality}`,
        city: 'Pune',
        ward: wardMatch.code,
        locality: locality.trim(),
        coordinates,
        category,
        severity,
        aiDescription: aiAnalysis?.description || '',
        citizenDescription: description.trim(),
        complaintText: complaintText.trim(),
        language: complaintLang,
        aiConfidence: aiAnalysis?.confidence ?? null,
        safetyObservations: aiAnalysis?.safety_observations || [],
        isDemo: false,
      });

      const reportId = res.report.reportId;
      addMyReportId(reportId);
      navigate(`/report/submitted/${encodeURIComponent(reportId)}`, {
        state: { report: res.report },
      });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit report.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground">{t.reportTitle}</h1>
          <p className="text-xs text-muted-foreground">{t.stepOf(step, 3)}</p>
        </div>
        {step > 1 && (
          <button
            type="button"
            onClick={() => setStep((s) => s - 1)}
            className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-secondary"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{t.back}</span>
          </button>
        )}
      </div>

      {/* Step progress bar */}
      <div className="grid grid-cols-3 gap-1.5">
        {[1, 2, 3].map((n) => (
          <div
            key={n}
            className={`h-1.5 rounded-full transition-colors ${
              n <= step ? 'bg-primary' : 'bg-secondary'
            }`}
          />
        ))}
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* STEP 1 — Matches 22-report-issue.png */}
      {step === 1 && (
        <div className="space-y-4">
          <h2 className="text-sm font-bold text-foreground">Issue details</h2>

          <div className="space-y-1.5">
            <label htmlFor="issue-category" className="block text-xs font-medium text-foreground">
              Category
            </label>
            <select
              id="issue-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border border-border bg-card px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="issue-desc" className="block text-xs font-medium text-foreground">
              Short description
            </label>
            <textarea
              id="issue-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Deep pothole near the bus stop; cyclists are swerving into traffic."
              className="w-full rounded-lg border border-border bg-card px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
            />
            <p className="text-[11px] text-muted-foreground">
              Describe the issue, not the people involved. Avoid sharing personal details.
            </p>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-foreground">Location</span>
            {!editingLocation ? (
              <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-card px-3 py-2.5">
                <div className="flex items-center gap-2 min-w-0">
                  <MapPin className="h-4 w-4 shrink-0 text-primary" />
                  <span className="truncate text-sm text-foreground">{locality}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingLocation(true)}
                  className="text-xs font-semibold text-foreground hover:text-primary"
                >
                  Edit
                </button>
              </div>
            ) : (
              <div className="space-y-2 rounded-lg border border-border bg-card p-3">
                <input
                  type="text"
                  value={locality}
                  onChange={(e) => setLocality(e.target.value)}
                  placeholder="e.g. FC Road, near Deccan Gymkhana, Pune"
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
                />
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={handleLocateMe}
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    Use GPS coordinates ({coordinates.lat}, {coordinates.lng})
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingLocation(false)}
                    className="rounded bg-secondary px-2.5 py-1 text-xs font-medium text-foreground"
                  >
                    Done
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-foreground">Photo evidence</span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              capture="environment"
              onChange={handleFileChange}
              className="hidden"
            />
            {photoPreview ? (
              <div className="overflow-hidden rounded-lg border border-border bg-card">
                <img
                  src={photoPreview}
                  alt="Selected civic issue"
                  className="h-48 w-full object-cover"
                />
                <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5">
                  <span className="text-xs font-medium text-foreground">
                    Photo selected ({(photoFile.size / 1024).toFixed(0)} KB)
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => cameraInputRef.current?.click()}
                      className="rounded-md border border-border bg-secondary px-2.5 py-1 text-xs font-medium text-foreground hover:bg-secondary/70"
                    >
                      Retake
                    </button>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="rounded-md border border-border bg-secondary px-2.5 py-1 text-xs font-medium text-foreground hover:bg-secondary/70"
                    >
                      Choose file
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-lg border border-dashed border-border bg-card p-5 text-center space-y-3">
                <div className="flex justify-center">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-secondary text-primary">
                    <Camera className="h-5 w-5" />
                  </div>
                </div>
                <div className="text-sm font-semibold text-foreground">
                  Upload or capture issue photograph
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="flex items-center justify-center gap-1.5 rounded-lg border border-border bg-secondary px-3 py-2.5 text-xs font-semibold text-foreground hover:bg-secondary/70"
                  >
                    <Camera className="h-4 w-4 text-primary" />
                    <span>Take photo</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center justify-center gap-1.5 rounded-lg border border-border bg-secondary px-3 py-2.5 text-xs font-semibold text-foreground hover:bg-secondary/70"
                  >
                    <ImagePlus className="h-4 w-4 text-primary" />
                    <span>From gallery</span>
                  </button>
                </div>
                <div className="text-xs text-muted-foreground">
                  JPEG, PNG, or WebP up to 5 MB · Metadata stripped for privacy
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleStep1Continue}
            className="w-full rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white shadow-xs hover:opacity-95"
          >
            {t.continue}
          </button>
        </div>
      )}

      {/* STEP 2 — Gemini Vision Inspection & Citizen Correction */}
      {step === 2 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-foreground">
            <Sparkles className="h-4 w-4 text-primary" />
            <span>AI issue assessment & citizen review</span>
          </div>

          {analyzing ? (
            <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-border bg-card p-8 text-center">
              <Loader2 className="h-7 w-7 animate-spin text-primary" />
              <div className="text-sm font-semibold text-foreground">{t.analyzingPhoto}</div>
              <p className="text-xs text-muted-foreground">
                Validating photograph in memory and detecting civic category & severity.
              </p>
            </div>
          ) : (
            <>
              {aiAnalysis && (
                <div
                  className={`rounded-lg border p-3.5 text-xs ${
                    aiAnalysis.is_civic_issue
                      ? 'border-chart-1/40 bg-chart-1/10 text-foreground'
                      : 'border-destructive/40 bg-destructive/10 text-destructive'
                  }`}
                >
                  <div className="flex items-center justify-between font-semibold">
                    <span className="inline-flex items-center gap-1.5">
                      {aiAnalysis.is_civic_issue ? (
                        <CheckCircle2 className="h-4 w-4 text-chart-1" />
                      ) : (
                        <AlertTriangle className="h-4 w-4 text-destructive" />
                      )}
                      {aiAnalysis.is_civic_issue
                        ? 'Civic issue detected by Gemini'
                        : 'Unclear or non-civic photograph'}
                    </span>
                    {typeof aiAnalysis.confidence === 'number' && (
                      <span className="font-mono">
                        {Math.round(aiAnalysis.confidence * 100)}% confidence
                      </span>
                    )}
                  </div>
                  {aiAnalysis.reason && <p className="mt-1.5 text-muted-foreground">{aiAnalysis.reason}</p>}
                  {aiAnalysis.safety_observations?.length > 0 && (
                    <ul className="mt-2 list-disc pl-4 text-foreground/90">
                      {aiAnalysis.safety_observations.map((obs, idx) => (
                        <li key={idx}>{obs}</li>
                      ))}
                    </ul>
                  )}
                  {!aiAnalysis.is_civic_issue && (
                    <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-destructive/20 pt-2.5">
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="rounded bg-card px-2.5 py-1 text-[11px] font-semibold text-foreground border border-border hover:bg-secondary"
                      >
                        Upload a different photo
                      </button>
                      <label className="inline-flex items-center gap-1.5 text-[11px] text-foreground cursor-pointer">
                        <input
                          type="checkbox"
                          checked={overrideNonCivic}
                          onChange={(e) => setOverrideNonCivic(e.target.checked)}
                          className="accent-primary"
                        />
                        <span>Proceed anyway with my manual description</span>
                      </label>
                    </div>
                  )}
                </div>
              )}

              <div className="space-y-3 rounded-lg border border-border bg-card p-4">
                <div>
                  <label className="block text-xs font-medium text-foreground">Report headline</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Pothole at FC Road"
                    className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-foreground">
                      Confirmed category
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="mt-1 w-full rounded-md border border-border bg-background px-2.5 py-2 text-sm text-foreground"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-foreground">Severity</label>
                    <select
                      value={severity}
                      onChange={(e) => setSeverity(e.target.value)}
                      className="mt-1 w-full rounded-md border border-border bg-background px-2.5 py-2 text-sm text-foreground"
                    >
                      {SEVERITIES.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-foreground">
                    Verified description
                  </label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={handleStep2Continue}
                className="w-full rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white shadow-xs hover:opacity-95"
              >
                Draft multilingual complaint
              </button>
            </>
          )}
        </div>
      )}

      {/* STEP 3 — Multilingual Complaint Generation & Submission */}
      {step === 3 && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-foreground">Formal civic complaint</h2>
            <div className="inline-flex rounded-md border border-border bg-secondary p-0.5 text-xs">
              {[
                { code: 'en', label: 'English' },
                { code: 'mr', label: 'मराठी' },
                { code: 'hi', label: 'हिन्दी' },
              ].map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => {
                    setComplaintLang(l.code);
                    handleGenerateComplaint(l.code);
                  }}
                  className={`rounded px-2.5 py-1 font-medium transition-colors ${
                    complaintLang === l.code
                      ? 'bg-card text-foreground shadow-xs'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                Editable complaint text ({complaintLang.toUpperCase()})
              </span>
              <button
                type="button"
                disabled={generatingComplaint}
                onClick={() => handleGenerateComplaint(complaintLang, { force: true })}
                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline disabled:opacity-50"
              >
                <RefreshCw className={`h-3 w-3 ${generatingComplaint ? 'animate-spin' : ''}`} />
                <span>Regenerate</span>
              </button>
            </div>

            {generatingComplaint ? (
              <div className="flex items-center gap-2 py-8 justify-center text-xs text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                <span>{t.generatingComplaint}</span>
              </div>
            ) : (
              <textarea
                rows={7}
                value={complaintText}
                onChange={(e) => setComplaintText(e.target.value)}
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground leading-relaxed"
              />
            )}
          </div>

          <div className="space-y-2.5 rounded-lg border border-border bg-card p-3.5 text-xs">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={citizenConfirmed}
                onChange={(e) => setCitizenConfirmed(e.target.checked)}
                className="mt-0.5 accent-primary"
              />
              <span className="text-foreground">
                I have reviewed and verified the category, severity, locality, and complaint text.
              </span>
            </label>
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={privacyConsent}
                onChange={(e) => setPrivacyConsent(e.target.checked)}
                className="mt-0.5 accent-primary"
              />
              <span className="text-muted-foreground">
                I understand my photograph is analyzed in memory and not stored permanently, and that
                NagrikAI is an independent community platform (not an official municipal filing).
              </span>
            </label>
          </div>

          <button
            type="submit"
            disabled={submitting || generatingComplaint}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white shadow-xs hover:opacity-95 disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{t.submitReport}</span>
          </button>
        </form>
      )}
    </div>
  );
}
