import { useState, useEffect, useRef, useCallback } from 'react';
import {
  STORAGE_KEY,
  PROCTOR_AUTH_KEY,
  normalizeGoogleFormUrl,
} from './utils/examHelpers';
import useExternalScript from './hooks/useExternalScript';
import ToastContainer from './components/ToastContainer';
import Navbar from './components/Navbar';
import StudentLobby from './components/StudentLobby';
import ProctorAuthGate from './components/ProctorAuthGate';
import ProctorGenerator from './components/ProctorGenerator';
import ExamWorkspace from './components/ExamWorkspace';
import LockOverlay from './components/LockOverlay';
import FinishExamModal from './components/FinishExamModal';

function getInitialExamParams() {
  const hash = window.location.hash;
  if (hash && hash.startsWith('#exam=')) {
    try {
      const encoded = hash.replace('#exam=', '');
      const data = JSON.parse(decodeURIComponent(atob(encoded)));
      return {
        hasHash: true,
        url: data.url || '',
        token: data.token || '',
        pin: data.pin || '123456',
      };
    } catch (err) {
      console.error('Gagal membaca parameter link ujian:', err);
    }
  }
  return { hasHash: false, url: '', token: '', pin: '123456' };
}

function getInitialExamState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.isActive) {
        if (!parsed.isLocked) {
          const timeStr = new Date().toTimeString().split(' ')[0];
          const lockedState = {
            ...parsed,
            isLocked: true,
            violations: [
              ...(parsed.violations || []),
              {
                time: timeStr,
                reason: 'Halaman dimuat ulang (Refresh) saat ujian berlangsung',
              },
            ],
          };
          localStorage.setItem(STORAGE_KEY, JSON.stringify(lockedState));
          return lockedState;
        }
        return parsed;
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
  }
  return {
    isActive: false,
    isLocked: false,
    formUrl: '',
    formToken: '',
    unlockPin: '123456',
    violations: [],
    startTime: null,
  };
}

export default function App() {
  const qrLibReady = useExternalScript(
    'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js',
    'QRCode'
  );
  const scannerReady = useExternalScript(
    'https://unpkg.com/html5-qrcode@2.3.8/html5-qrcode.min.js',
    'Html5Qrcode'
  );

  const checkIsProctorRoute = useCallback(() => {
    const pathMatch = window.location.pathname.replace(/\/$/, '').endsWith('/pengawas');
    const hashMatch = window.location.hash.startsWith('#/pengawas');
    return pathMatch || hashMatch;
  }, []);

  const [isProctorRoute, setIsProctorRoute] = useState(checkIsProctorRoute);
  const [isProctorAuthenticated, setIsProctorAuthenticated] = useState(
    () => sessionStorage.getItem(PROCTOR_AUTH_KEY) === 'true'
  );

  const [initialParams] = useState(getInitialExamParams);
  const [lobbyUrl, setLobbyUrl] = useState(initialParams.url);
  const [lobbyToken, setLobbyToken] = useState(initialParams.token);
  const [lobbyPin, setLobbyPin] = useState(initialParams.pin);
  const [isFinishModalOpen, setIsFinishModalOpen] = useState(false);

  useEffect(() => {
    const handleLocationChange = () => {
      setIsProctorRoute(checkIsProctorRoute());
    };
    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, [checkIsProctorRoute]);

  const navigateTo = useCallback((target) => {
    if (target === 'proctor') {
      try {
        window.history.pushState({}, '', '/pengawas');
      } catch {
        window.location.hash = '#/pengawas';
      }
      setIsProctorRoute(true);
    } else {
      try {
        const cleanPath = window.location.pathname.replace(/\/pengawas\/?$/, '/') || '/';
        window.history.pushState({}, '', cleanPath);
      } catch {
        window.location.hash = '';
      }
      setIsProctorRoute(false);
    }
  }, []);

  const handleProctorLogout = useCallback(() => {
    sessionStorage.removeItem(PROCTOR_AUTH_KEY);
    setIsProctorAuthenticated(false);
  }, []);

  const [toasts, setToasts] = useState(() =>
    initialParams.hasHash
      ? [
          {
            id: 'init-hash-toast',
            message: 'Konfigurasi ujian berhasil dimuat dari tautan pengawas!',
            type: 'success',
          },
        ]
      : []
  );

  useEffect(() => {
    if (!initialParams.hasHash) return;
    const timer = setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== 'init-hash-toast'));
    }, 3500);
    return () => clearTimeout(timer);
  }, [initialParams.hasHash]);

  const showToast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const [examState, setExamState] = useState(getInitialExamState);

  const examStateRef = useRef(examState);
  useEffect(() => {
    examStateRef.current = examState;
  }, [examState]);

  const guardReadyRef = useRef(false);

  const persistSession = useCallback((nextState) => {
    setExamState(nextState);
    examStateRef.current = nextState;
    if (nextState.isActive) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const enterFullscreenMode = useCallback(() => {
    guardReadyRef.current = false;
    const elem = document.documentElement;

    const enableGuardAfterDelay = () => {
      setTimeout(() => {
        guardReadyRef.current = true;
      }, 600);
    };

    if (elem.requestFullscreen) {
      elem
        .requestFullscreen()
        .then(enableGuardAfterDelay)
        .catch(() => {
          guardReadyRef.current = true;
        });
    } else if (elem.webkitRequestFullscreen) {
      elem.webkitRequestFullscreen();
      enableGuardAfterDelay();
    } else {
      guardReadyRef.current = true;
    }
  }, []);

  const triggerExamLock = useCallback(
    (reason) => {
      const current = examStateRef.current;
      if (!current.isActive || current.isLocked) return;

      guardReadyRef.current = false;
      const timeStr = new Date().toTimeString().split(' ')[0];

      const nextState = {
        ...current,
        isLocked: true,
        violations: [...current.violations, { time: timeStr, reason }],
      };
      persistSession(nextState);
    },
    [persistSession]
  );

  useEffect(() => {
    const handleFullscreenChange = () => {
      const current = examStateRef.current;
      if (current.isActive && !current.isLocked && guardReadyRef.current) {
        if (!document.fullscreenElement) {
          triggerExamLock('Keluar dari mode Layar Penuh (Fullscreen)');
        }
      }
    };

    const handleVisibilityChange = () => {
      const current = examStateRef.current;
      if (current.isActive && !current.isLocked && guardReadyRef.current) {
        if (document.hidden) {
          triggerExamLock('Berpindah tab atau membuka aplikasi lain');
        }
      }
    };

    const handleContextMenu = (e) => {
      if (examStateRef.current.isActive) {
        e.preventDefault();
      }
    };

    const handleKeyDown = (e) => {
      if (!examStateRef.current.isActive) return;

      if (
        e.key === 'F12' ||
        e.key === 'F5' ||
        (e.ctrlKey && e.key.toLowerCase() === 'r') ||
        (e.ctrlKey && e.shiftKey && ['i', 'j', 'c'].includes(e.key.toLowerCase())) ||
        (e.ctrlKey && e.key.toLowerCase() === 'u')
      ) {
        e.preventDefault();
        showToast('Tombol pintas dinonaktifkan selama ujian!', 'error');
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [triggerExamLock, showToast]);

  const handleStartExam = useCallback(
    ({ url, token, pin }) => {
      if (!url) {
        showToast('Silakan masukkan Link Google Form atau scan QR terlebih dahulu.', 'error');
        return;
      }

      const formattedUrl = normalizeGoogleFormUrl(url);
      if (!formattedUrl) {
        showToast('Format Link Google Form tidak valid.', 'error');
        return;
      }

      const nextState = {
        isActive: true,
        isLocked: false,
        formUrl: formattedUrl,
        formToken: (token || '').trim(),
        unlockPin: (pin || '').trim() || '123456',
        violations: [],
        startTime: Date.now(),
      };

      persistSession(nextState);
      enterFullscreenMode();
    },
    [persistSession, enterFullscreenMode, showToast]
  );

  const handleUnlockSuccess = useCallback(() => {
    const nextState = {
      ...examStateRef.current,
      isLocked: false,
    };
    persistSession(nextState);
    showToast('Kunci dibuka oleh pengawas. Melanjutkan ujian...', 'success');
    enterFullscreenMode();
  }, [persistSession, enterFullscreenMode, showToast]);

  const handleConfirmExit = useCallback(() => {
    guardReadyRef.current = false;
    setIsFinishModalOpen(false);

    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }

    persistSession({
      isActive: false,
      isLocked: false,
      formUrl: '',
      formToken: '',
      unlockPin: '123456',
      violations: [],
      startTime: null,
    });

    showToast('Sesi ujian telah selesai dengan aman.', 'success');
  }, [persistSession, showToast]);

  const lastViolation =
    examState.violations.length > 0
      ? examState.violations[examState.violations.length - 1]
      : null;

  return (
    <div className="bg-slate-50 text-slate-800 min-h-screen flex flex-col antialiased font-sans">
      <ToastContainer toasts={toasts} />

      {!examState.isActive && (
        <div className="flex-1 flex flex-col justify-between">
          <Navbar
            isProctorRoute={isProctorRoute}
            onNavigateStudent={() => navigateTo('student')}
          />

          <main className="max-w-4xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 flex-1">
            {isProctorRoute ? (
              isProctorAuthenticated ? (
                <ProctorGenerator
                  qrLibReady={qrLibReady}
                  onLogout={handleProctorLogout}
                  showToast={showToast}
                />
              ) : (
                <ProctorAuthGate
                  onAuthenticated={() => setIsProctorAuthenticated(true)}
                  onBackToStudent={() => navigateTo('student')}
                  showToast={showToast}
                />
              )
            ) : (
              <StudentLobby
                formUrl={lobbyUrl}
                setFormUrl={setLobbyUrl}
                formToken={lobbyToken}
                setFormToken={setLobbyToken}
                unlockPin={lobbyPin}
                setUnlockPin={setLobbyPin}
                onStartExam={handleStartExam}
                scannerReady={scannerReady}
                showToast={showToast}
              />
            )}
          </main>

          <footer className="py-4 px-4 text-center text-xs text-slate-400 border-t border-slate-200/70 bg-white flex flex-col sm:flex-row items-center justify-center gap-2">
            <span>ExamGuard Web &bull; Sistem Pengawas Ujian</span>
            {!isProctorRoute && (
              <>
                <span className="hidden sm:inline">&bull;</span>
                <button
                  type="button"
                  onClick={() => navigateTo('proctor')}
                  className="text-slate-400 hover:text-indigo-600 underline transition-colors"
                >
                  Akses Pengawas
                </button>
              </>
            )}
          </footer>
        </div>
      )}

      {examState.isActive && (
        <ExamWorkspace
          key={examState.formUrl}
          examState={examState}
          onRequestFinish={() => setIsFinishModalOpen(true)}
          showToast={showToast}
        />
      )}

      {examState.isActive && examState.isLocked && (
        <LockOverlay
          lastViolation={lastViolation}
          unlockPin={examState.unlockPin}
          onUnlockSuccess={handleUnlockSuccess}
          scannerReady={scannerReady}
          showToast={showToast}
        />
      )}

      {isFinishModalOpen && (
        <FinishExamModal
          isOpen={isFinishModalOpen}
          unlockPin={examState.unlockPin}
          onClose={() => setIsFinishModalOpen(false)}
          onConfirmExit={handleConfirmExit}
          showToast={showToast}
        />
      )}
    </div>
  );
}