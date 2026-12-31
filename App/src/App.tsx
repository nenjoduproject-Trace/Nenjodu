import { useEffect, useRef, useState } from "react";
import './App.css';
import { BrowserRouter } from "react-router-dom";
import AppRoutes from "./routes/AppRoutes";
import { ThemeProvider } from "./context/ThemeContext";
import { LoadingProvider, useGlobalLoading } from "./context/LoadingContext";

const MOBILE_SPLASH_STORAGE_KEY = "help-pro-installed-mobile-splash-shown";
const SHOW_DESKTOP_MOBILE_NOTICE = true; // Set false to show the app on desktop again.

function shouldShowMobileInstallSplash() {
  const isMobile = window.matchMedia("(max-width: 768px)").matches;
  const isStandalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;

  if (!isMobile || !isStandalone) {
    return false;
  }

  try {
    return window.localStorage.getItem(MOBILE_SPLASH_STORAGE_KEY) !== "true";
  } catch (error) {
    console.error("Unable to check whether the mobile splash was shown.", error);
    return true;
  }
}

function MobileInstallSplash() {
  const { isLoading } = useGlobalLoading();
  const [isVisible, setIsVisible] = useState(shouldShowMobileInstallSplash);
  const [imageLoaded, setImageLoaded] = useState(false);
  const startedAt = useRef<number | null>(null);

  useEffect(() => {
    if (!isVisible) {
      return;
    }

    const splashStartedAt = startedAt.current ?? Date.now();
    startedAt.current = splashStartedAt;
    let pageLoaded = document.readyState === "complete";
    let dismissed = false;
    const dismiss = () => {
      if (dismissed) return;
      dismissed = true;

      try {
        window.localStorage.setItem(MOBILE_SPLASH_STORAGE_KEY, "true");
      } catch (error) {
        console.error("Unable to save that the mobile splash was shown.", error);
      }

      setIsVisible(false);
    };
    const tryDismiss = () => {
      const elapsed = Date.now() - splashStartedAt;
      if (elapsed >= 3000 && pageLoaded && imageLoaded && !isLoading) {
        dismiss();
      }
    };
    const handlePageLoad = () => {
      pageLoaded = true;
      tryDismiss();
    };

    window.addEventListener("load", handlePageLoad);
    const elapsed = Date.now() - splashStartedAt;
    const minimumTimer = window.setTimeout(
      tryDismiss,
      Math.max(0, 3000 - elapsed),
    );
    const maximumTimer = window.setTimeout(
      dismiss,
      Math.max(0, 5000 - elapsed),
    );
    tryDismiss();

    return () => {
      window.removeEventListener("load", handlePageLoad);
      window.clearTimeout(minimumTimer);
      window.clearTimeout(maximumTimer);
    };
  }, [imageLoaded, isLoading, isVisible]);

  if (!isVisible) {
    return null;
  }

  return (
    <div className="mobile-install-splash" role="status" aria-label="Starting Help Pro">
      <img
        src="/HelpPro_Home.png"
        alt=""
        onLoad={() => setImageLoaded(true)}
        onError={() => {
          console.error("The mobile startup splash image failed to load.");
          setImageLoaded(true);
        }}
      />
    </div>
  );
}

function App() {
  return (
    <div className={`app-root${SHOW_DESKTOP_MOBILE_NOTICE ? " app-root--mobile-notice" : ""}`}>
      <div className="desktop-mobile-notice" role="status">
        <p>This project is designed for mobile. Open it on your phone for the best experience.</p>
      </div>
      <div className="app-shell">
        <LoadingProvider>
          <ThemeProvider>
            <BrowserRouter>
              <AppRoutes />
              <MobileInstallSplash />
            </BrowserRouter>
          </ThemeProvider>
        </LoadingProvider>
      </div>
    </div>
  );
}

export default App;