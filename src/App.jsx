import { useState, useEffect, useRef, useCallback } from "react";
import {
  ref,
  set,
  update,
  remove,
  onValue,
  onDisconnect,
} from "firebase/database";
import { getDbByClass } from "./utils/firebase";
import {
  STORAGE_KEY,
  PROCTOR_AUTH_KEY,
  normalizeGoogleFormUrl,
} from "./utils/examHelpers";
import useExternalScript from "./hooks/useExternalScript";
import ToastContainer from "./components/ToastContainer";
import Navbar from "./components/Navbar";
import StudentLobby from "./components/StudentLobby";
import ProctorAuthGate from "./components/ProctorAuthGate";
import ProctorGenerator from "./components/ProctorGenerator";
import ExamWorkspace from "./components/ExamWorkspace";
import LockOverlay from "./components/LockOverlay";
import FinishExamModal from "./components/FinishExamModal";

const SESSION_MAX_AGE_MS = 60 * 60 * 1000;

function getStudentSessionId() {
  let id = localStorage.getItem("examguard_device_id");
  if (!id) {
    id = `stu_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    localStorage.setItem("examguard_device_id", id);
  }
  return id;
}

function getInitialExamParams() {
  const hash = window.location.hash;
  if (hash && hash.startsWith("#exam=")) {
    try {
      const encoded = hash.replace("#exam=", "");
      const data = JSON.parse(decodeURIComponent(atob(encoded)));
      return {
        hasHash: true,
        url: data.url || "",
      };
    } catch (err) {
      console.error("Gagal membaca parameter link ujian:", err);
    }
  }
  return { hasHash: false, url: "" };
}

function getInitialClassParam() {
  const params = new URLSearchParams(window.location.search);
  const fromUrl = params.get("kelas");
  if (fromUrl) return fromUrl;

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return saved.studentClass || "";
  } catch {
    return "";
  }
}

function getInitialExamState(initialParams) {
  sessionStorage.removeItem(STORAGE_KEY);
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      const isExpired =
        parsed.startTime && Date.now() - parsed.startTime > SESSION_MAX_AGE_MS;
      const isDifferentNewExam =
        initialParams.hasHash &&
        initialParams.url &&
        normalizeGoogleFormUrl(initialParams.url) !== parsed.formUrl;

      if (isExpired || isDifferentNewExam) {
        localStorage.removeItem(STORAGE_KEY);
      } else if (parsed && parsed.isActive) {
        if (!parsed.isLocked) {
          const timeStr = new Date().toTimeString().split(" ")[0];
          const lockedState = {
            ...parsed,
            isLocked: true,
            violations: [
              ...(parsed.violations || []),
              {
                time: timeStr,
                reason:
                  "Aplikasi/tab ditutup paksa atau dimuat ulang saat ujian berlangsung",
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
    formUrl: "",
    studentClass: "",
    violations: [],
    startTime: null,
  };
}

export default function App() {
  const scannerReady = useExternalScript(
    "https://unpkg.com/html5-qrcode@2.3.8/html5-qrcode.min.js",
    "Html5Qrcode",
  );

  const checkIsProctorRoute = useCallback(() => {
    const pathMatch = window.location.pathname
      .replace(/\/$/, "")
      .endsWith("/pengawas");
    const hashMatch = window.location.hash.startsWith("#/pengawas");
    return pathMatch || hashMatch;
  }, []);

  const [isProctorRoute, setIsProctorRoute] = useState(checkIsProctorRoute);
  const [isProctorAuthenticated, setIsProctorAuthenticated] = useState(
    () => sessionStorage.getItem(PROCTOR_AUTH_KEY) === "true",
  );

  const [initialParams] = useState(getInitialExamParams);
  const [lobbyUrl, setLobbyUrl] = useState(initialParams.url);
  const [selectedClass, setSelectedClass] = useState(getInitialClassParam);
  const [isFinishModalOpen, setIsFinishModalOpen] = useState(false);

  const [examState, setExamState] = useState(() =>
    getInitialExamState(initialParams),
  );

  const examStateRef = useRef(examState);
  useEffect(() => {
    examStateRef.current = examState;
  }, [examState]);

  useEffect(() => {
    const handleLocationChange = () => {
      setIsProctorRoute(checkIsProctorRoute());
    };
    window.addEventListener("popstate", handleLocationChange);
    window.addEventListener("hashchange", handleLocationChange);
    return () => {
      window.removeEventListener("popstate", handleLocationChange);
      window.removeEventListener("hashchange", handleLocationChange);
    };
  }, [checkIsProctorRoute]);

  useEffect(() => {
    if (isProctorRoute) return;
    const url = new URL(window.location.href);
    const activeClass = examState.isActive
      ? examState.studentClass
      : selectedClass;

    if (activeClass) {
      url.searchParams.set("kelas", activeClass);
    } else {
      url.searchParams.delete("kelas");
    }

    if (examState.isActive && examState.isLocked) {
      url.searchParams.set("status", "terblokir");
    } else {
      url.searchParams.delete("status");
    }

    window.history.replaceState({}, "", url.toString());
  }, [
    selectedClass,
    examState.isActive,
    examState.studentClass,
    examState.isLocked,
    isProctorRoute,
  ]);

  const navigateTo = useCallback((target) => {
    if (target === "proctor") {
      try {
        window.history.pushState({}, "", "/pengawas");
      } catch {
        window.location.hash = "#/pengawas";
      }
      setIsProctorRoute(true);
    } else {
      try {
        const cleanPath =
          window.location.pathname.replace(/\/pengawas\/?$/, "/") || "/";
        window.history.pushState({}, "", cleanPath);
      } catch {
        window.location.hash = "";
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
            id: "init-hash-toast",
            message: "Konfigurasi ujian berhasil dimuat dari tautan pengawas!",
            type: "success",
          },
        ]
      : [],
  );

  useEffect(() => {
    if (!initialParams.hasHash) return;
    const timer = setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== "init-hash-toast"));
    }, 3500);
    return () => clearTimeout(timer);
  }, [initialParams.hasHash]);

  const showToast = useCallback((message, type = "info") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  useEffect(() => {
    if (!examState.isActive || !examState.studentClass) return;

    const targetDb = getDbByClass(examState.studentClass);
    const studentId = getStudentSessionId();
    const presenceRef = ref(
      targetDb,
      `active_students/${examState.studentClass}/${studentId}`,
    );
    const connectedRef = ref(targetDb, ".info/connected");

    const unsubscribe = onValue(connectedRef, (snap) => {
      if (snap.val() === true) {
        onDisconnect(presenceRef).remove();
        set(presenceRef, {
          status: examStateRef.current.isLocked ? "locked" : "active",
          joinedAt: examStateRef.current.startTime || Date.now(),
        });
      }
    });

    return () => {
      unsubscribe();
    };
  }, [examState.isActive, examState.studentClass]);

  useEffect(() => {
    if (!examState.isActive || !examState.studentClass) return;

    const targetDb = getDbByClass(examState.studentClass);
    const studentId = getStudentSessionId();
    const presenceRef = ref(
      targetDb,
      `active_students/${examState.studentClass}/${studentId}`,
    );

    update(presenceRef, {
      status: examState.isLocked ? "locked" : "active",
    }).catch(() => {});
  }, [examState.isActive, examState.studentClass, examState.isLocked]);

  const guardReadyRef = useRef(false);
  const initialScreenRef = useRef({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  const persistSession = useCallback((nextState) => {
    setExamState(nextState);
    examStateRef.current = nextState;
    if (nextState.isActive) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const captureScreenBaseline = useCallback(() => {
    initialScreenRef.current = {
      width: window.innerWidth,
      height: window.innerHeight,
    };
  }, []);

  const enterFullscreenMode = useCallback(() => {
    guardReadyRef.current = false;
    const elem = document.documentElement;

    const enableGuardAfterDelay = () => {
      setTimeout(() => {
        captureScreenBaseline();
        guardReadyRef.current = true;
      }, 700);
    };

    if (elem.requestFullscreen) {
      elem
        .requestFullscreen()
        .then(enableGuardAfterDelay)
        .catch(() => {
          captureScreenBaseline();
          guardReadyRef.current = true;
        });
    } else if (elem.webkitRequestFullscreen) {
      elem.webkitRequestFullscreen();
      enableGuardAfterDelay();
    } else {
      captureScreenBaseline();
      guardReadyRef.current = true;
    }
  }, [captureScreenBaseline]);

  const triggerExamLock = useCallback(
    (reason) => {
      const current = examStateRef.current;
      if (!current.isActive || current.isLocked) return;

      guardReadyRef.current = false;
      const timeStr = new Date().toTimeString().split(" ")[0];

      if (current.studentClass) {
        const targetDb = getDbByClass(current.studentClass);
        const studentId = getStudentSessionId();
        update(
          ref(targetDb, `active_students/${current.studentClass}/${studentId}`),
          { status: "locked" },
        ).catch(() => {});
      }

      const nextState = {
        ...current,
        isLocked: true,
        violations: [...current.violations, { time: timeStr, reason }],
      };
      persistSession(nextState);
    },
    [persistSession],
  );

  useEffect(() => {
    const handleFullscreenChange = () => {
      const current = examStateRef.current;
      if (current.isActive && !current.isLocked && guardReadyRef.current) {
        if (!document.fullscreenElement) {
          triggerExamLock("Keluar dari mode Layar Penuh (Fullscreen)");
        }
      }
    };

    const handleVisibilityChange = () => {
      const current = examStateRef.current;
      if (current.isActive && !current.isLocked && guardReadyRef.current) {
        if (document.hidden) {
          triggerExamLock("Berpindah tab atau membuka aplikasi lain");
        }
      }
    };

    const handleWindowBlur = () => {
      const current = examStateRef.current;
      if (!current.isActive || current.isLocked || !guardReadyRef.current) {
        return;
      }

      setTimeout(() => {
        if (document.hidden) return;
        const activeTag = document.activeElement?.tagName;
        if (activeTag !== "IFRAME") {
          triggerExamLock(
            "Membuka layar ganda (Split Screen) atau berpindah fokus jendela",
          );
        }
      }, 150);
    };

    const handleWindowResize = () => {
      const current = examStateRef.current;
      if (!current.isActive || current.isLocked || !guardReadyRef.current) {
        return;
      }

      const baseWidth = initialScreenRef.current.width;
      const baseHeight = initialScreenRef.current.height;
      const widthRatio = window.innerWidth / baseWidth;
      const heightRatio = window.innerHeight / baseHeight;

      const isSplitHorizontal = widthRatio < 0.85;
      const isSplitVertical = heightRatio < 0.52 && widthRatio >= 0.85;

      if (isSplitHorizontal || isSplitVertical) {
        triggerExamLock(
          "Terdeteksi mode Layar Terbelah (Split Screen) / perubahan ukuran layar",
        );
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
        e.key === "F12" ||
        e.key === "F5" ||
        (e.ctrlKey && e.key.toLowerCase() === "r") ||
        (e.ctrlKey &&
          e.shiftKey &&
          ["i", "j", "c"].includes(e.key.toLowerCase())) ||
        (e.ctrlKey && e.key.toLowerCase() === "u")
      ) {
        e.preventDefault();
        showToast("Tombol pintas dinonaktifkan selama ujian!", "error");
      }
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleWindowBlur);
    window.addEventListener("resize", handleWindowResize);
    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleWindowBlur);
      window.removeEventListener("resize", handleWindowResize);
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [triggerExamLock, showToast]);

  const handleStartExam = useCallback(
    ({ url, studentClass }) => {
      if (!url) {
        showToast("Silakan pindai QR Code Ujian terlebih dahulu.", "error");
        return;
      }

      const formattedUrl = normalizeGoogleFormUrl(url);
      if (!formattedUrl) {
        showToast("Format Link Google Form tidak valid.", "error");
        return;
      }

      const nextState = {
        isActive: true,
        isLocked: false,
        formUrl: formattedUrl,
        studentClass,
        violations: [],
        startTime: Date.now(),
      };

      persistSession(nextState);
      enterFullscreenMode();
    },
    [persistSession, enterFullscreenMode, showToast],
  );

  const handleUnlockSuccess = useCallback(() => {
    const nextState = {
      ...examStateRef.current,
      isLocked: false,
    };
    persistSession(nextState);
    showToast("Kunci dibuka. Melanjutkan ujian...", "success");
    enterFullscreenMode();
  }, [persistSession, enterFullscreenMode, showToast]);

  const handleConfirmExit = useCallback(() => {
    guardReadyRef.current = false;
    setIsFinishModalOpen(false);

    if (examStateRef.current.studentClass) {
      const targetDb = getDbByClass(examStateRef.current.studentClass);
      const studentId = getStudentSessionId();
      remove(
        ref(
          targetDb,
          `active_students/${examStateRef.current.studentClass}/${studentId}`,
        ),
      ).catch(() => {});
    }

    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }

    const cleanUrl = new URL(window.location.href);
    cleanUrl.hash = "";
    cleanUrl.searchParams.delete("kelas");
    cleanUrl.searchParams.delete("status");
    window.history.replaceState({}, "", cleanUrl.toString());

    setLobbyUrl("");
    setSelectedClass("");

    persistSession({
      isActive: false,
      isLocked: false,
      formUrl: "",
      studentClass: "",
      violations: [],
      startTime: null,
    });

    showToast(
      "Sesi ujian selesai. Pindai ulang QR untuk ujian berikutnya.",
      "success",
    );
  }, [persistSession, showToast]);

  const lastViolation =
    examState.violations.length > 0
      ? examState.violations[examState.violations.length - 1]
      : null;

  return (
    <div className="bg-cream-50 text-slate-800 min-h-screen flex flex-col antialiased font-sans">
      <ToastContainer toasts={toasts} />

      {!examState.isActive && (
        <div className="flex-1 flex flex-col justify-between">
          <Navbar
            isProctorRoute={isProctorRoute}
            onNavigateStudent={() => navigateTo("student")}
          />

          <main className="max-w-4xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 flex-1">
            {isProctorRoute ? (
              isProctorAuthenticated ? (
                <ProctorGenerator
                  onLogout={handleProctorLogout}
                  showToast={showToast}
                />
              ) : (
                <ProctorAuthGate
                  onAuthenticated={() => setIsProctorAuthenticated(true)}
                  onBackToStudent={() => navigateTo("student")}
                  showToast={showToast}
                />
              )
            ) : (
              <StudentLobby
                formUrl={lobbyUrl}
                setFormUrl={setLobbyUrl}
                selectedClass={selectedClass}
                setSelectedClass={setSelectedClass}
                onStartExam={handleStartExam}
                scannerReady={scannerReady}
                showToast={showToast}
              />
            )}
          </main>

          <footer className="py-4 px-4 text-center text-xs text-cream-600 border-t border-cream-200 bg-surface flex flex-col sm:flex-row items-center justify-center gap-2">
            <span>ExamGuard Web &bull; Sistem Pengawas Ujian</span>
            {!isProctorRoute && (
              <>
                <span className="hidden sm:inline">&bull;</span>
                <button
                  type="button"
                  onClick={() => navigateTo("proctor")}
                  className="text-cream-700 hover:text-cream-900 font-medium underline transition-colors"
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
        />
      )}

      {examState.isActive && examState.isLocked && (
        <LockOverlay
          lastViolation={lastViolation}
          onUnlockSuccess={handleUnlockSuccess}
          onForceExit={handleConfirmExit}
          scannerReady={scannerReady}
          showToast={showToast}
        />
      )}

      {isFinishModalOpen && (
        <FinishExamModal
          isOpen={isFinishModalOpen}
          onClose={() => setIsFinishModalOpen(false)}
          onConfirmExit={handleConfirmExit}
        />
      )}
    </div>
  );
}
