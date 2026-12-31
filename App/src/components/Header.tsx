import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBookAtlas, faCheck, faGlobe, faMoon, faPalette, faSun, faUser } from "@fortawesome/free-solid-svg-icons";
import { useTheme, type Theme } from "../context/ThemeContext";
import { useGlobalLoading } from "../context/LoadingContext";

declare global {
  interface Window {
    google?: {
      translate?: {
        TranslateElement: new (
          options: { pageLanguage: string; includedLanguages: string; autoDisplay: boolean },
          elementId: string,
        ) => unknown;
      };
    };
    googleTranslateElementInit?: () => void;
  }
}

const languages = [
  { code: "en", label: "English" },
  { code: "ta", label: "Tamil" },
  { code: "ml", label: "Malayalam" },
  { code: "te", label: "Telugu" },
  { code: "kn", label: "Kannada" },
  { code: "hi", label: "Hindi" },
];

const themes: { value: Theme; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "custom", label: "Custom" },
];

const translatedLanguageScripts: Partial<Record<string, RegExp>> = {
  ta: /[\u0B80-\u0BFF]/,
  ml: /[\u0D00-\u0D7F]/,
  te: /[\u0C00-\u0C7F]/,
  kn: /[\u0C80-\u0CFF]/,
  hi: /[\u0900-\u097F]/,
};

function hasGoogleTranslatedClass() {
  return (
    document.documentElement.classList.contains("translated-ltr") ||
    document.documentElement.classList.contains("translated-rtl") ||
    document.body.classList.contains("translated-ltr") ||
    document.body.classList.contains("translated-rtl")
  );
}

function getSavedLanguage() {
  const translationCookie = document.cookie
    .split("; ")
    .find((cookie) => cookie.startsWith("googtrans="));
  const languageCode = translationCookie?.split("=")[1]?.split("/").filter(Boolean).at(-1);

  if (languageCode) {
    return languages.find(({ code }) => code === languageCode)?.code ?? "ta";
  }

  return "ta";
}

function notifyLanguageChange(languageCode: string) {
  window.dispatchEvent(
    new CustomEvent("app-language-change", { detail: languageCode }),
  );
}

export default function Header() {
  const { theme, setTheme } = useTheme();
  const { beginLoading, isLoading } = useGlobalLoading();
  const [isLanguageMenuOpen, setIsLanguageMenuOpen] = useState(false);
  const [isThemeMenuOpen, setIsThemeMenuOpen] = useState(false);
  const [translatorStatus, setTranslatorStatus] = useState<"loading" | "ready" | "error">("loading");
  const [selectedLanguage, setSelectedLanguage] = useState(getSavedLanguage);
  const languageControlRef = useRef<HTMLDivElement>(null);
  const themeControlRef = useRef<HTMLDivElement>(null);
  const initialTranslationText = useRef<string | null>(null);

  useEffect(() => {
    if (!document.documentElement.classList.contains("translation-pending")) {
      return;
    }

    const root = document.getElementById("root");
    if (!root) {
      return;
    }

    const releaseLoader = () => {
      document.documentElement.classList.remove("translation-pending");
      delete document.documentElement.dataset.pendingLanguage;
      document.getElementById("translation-preloader")?.remove();
    };

    if (translatorStatus === "error") {
      releaseLoader();
      return;
    }

    initialTranslationText.current ??= root.textContent ?? "";
    const initialText = initialTranslationText.current;
    const expectedScript = translatedLanguageScripts[selectedLanguage];
    let settleTimer: number | undefined;
    let fallbackTimer: number | undefined;
    const checkTranslation = () => {
      const text = root.textContent ?? "";
      if (
        !hasGoogleTranslatedClass() ||
        text === initialText ||
        !expectedScript?.test(text)
      ) {
        window.clearTimeout(settleTimer);
        return;
      }

      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(() => {
        observer.disconnect();
        window.clearTimeout(fallbackTimer);
        releaseLoader();
      }, 500);
    };
    const observer = new MutationObserver(checkTranslation);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    observer.observe(root, {
      childList: true,
      subtree: true,
      characterData: true,
    });
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ["class"],
    });

    fallbackTimer = window.setTimeout(() => {
      observer.disconnect();
      window.clearTimeout(settleTimer);
      console.error("The selected page language was not applied in time.");
      releaseLoader();
    }, 30000);
    checkTranslation();

    return () => {
      observer.disconnect();
      window.clearTimeout(settleTimer);
      window.clearTimeout(fallbackTimer);
    };
  }, [selectedLanguage, translatorStatus]);

  useEffect(() => {
    window.googleTranslateElementInit = () => {
      const TranslateElement = window.google?.translate?.TranslateElement;
      if (!TranslateElement) {
        setTranslatorStatus("error");
        return;
      }

      try {
        new TranslateElement(
          { pageLanguage: "en", includedLanguages: "en,ta,ml,te,kn,hi", autoDisplay: false },
          "google_translate_element",
        );
        setTranslatorStatus("ready");
      } catch (error) {
        console.error("Google Translate could not be initialized.", error);
        setTranslatorStatus("error");
      }
    };

    const existingScript = document.getElementById("google-translate-script") as HTMLScriptElement | null;
    if (existingScript) {
      if (window.google?.translate?.TranslateElement) {
        window.googleTranslateElementInit();
      }
      existingScript.addEventListener("error", () => setTranslatorStatus("error"), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.id = "google-translate-script";
    script.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
    script.async = true;
    script.onerror = () => setTranslatorStatus("error");
    document.body.appendChild(script);
  }, []);

  useEffect(() => {
    if (!isLanguageMenuOpen) return;

    const closeMenuOnOutsideClick = (event: MouseEvent) => {
      if (!languageControlRef.current?.contains(event.target as Node)) {
        setIsLanguageMenuOpen(false);
      }
    };
    const closeMenuOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsLanguageMenuOpen(false);
    };

    document.addEventListener("mousedown", closeMenuOnOutsideClick);
    document.addEventListener("keydown", closeMenuOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeMenuOnOutsideClick);
      document.removeEventListener("keydown", closeMenuOnEscape);
    };
  }, [isLanguageMenuOpen]);

  useEffect(() => {
    if (!isThemeMenuOpen) return;

    const closeMenuOnOutsideClick = (event: MouseEvent) => {
      if (!themeControlRef.current?.contains(event.target as Node)) {
        setIsThemeMenuOpen(false);
      }
    };
    const closeMenuOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsThemeMenuOpen(false);
    };

    document.addEventListener("mousedown", closeMenuOnOutsideClick);
    document.addEventListener("keydown", closeMenuOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeMenuOnOutsideClick);
      document.removeEventListener("keydown", closeMenuOnEscape);
    };
  }, [isThemeMenuOpen]);

  const selectLanguage = (languageCode: string) => {
    const translateSelect = document.querySelector<HTMLSelectElement>(
      "#google_translate_element select.goog-te-combo",
    );
    if (!translateSelect) {
      setTranslatorStatus("error");
      return;
    }

    const releaseLoading = beginLoading();
    setSelectedLanguage(languageCode);
    setIsLanguageMenuOpen(false);
    notifyLanguageChange(languageCode);

    window.requestAnimationFrame(() => {
      const root = document.querySelector(".app-body") ?? document.getElementById("root");
      const initialText = root?.textContent ?? "";
      const wasTranslated = hasGoogleTranslatedClass();
      const expectedScript = translatedLanguageScripts[languageCode];
      let settleTimer: number | undefined;
      let fallbackTimer: number | undefined;
      let isFinished = false;
      let observer: MutationObserver;

      const finishLoading = (error?: string) => {
        if (isFinished) return;
        isFinished = true;
        observer.disconnect();
        window.clearTimeout(settleTimer);
        window.clearTimeout(fallbackTimer);
        if (error) console.error(error);
        releaseLoading();
      };

      const checkTranslation = () => {
        const currentText = root?.textContent ?? "";
        const translated = hasGoogleTranslatedClass();
        const textChanged = currentText !== initialText;
        const languageApplied =
          languageCode === "en"
            ? !translated && textChanged
            : translated && textChanged && !!expectedScript?.test(currentText);

        if (!languageApplied) {
          if (languageCode !== "en" || wasTranslated) {
            window.clearTimeout(settleTimer);
          }
          return;
        }

        window.clearTimeout(settleTimer);
        settleTimer = window.setTimeout(() => finishLoading(), 1000);
      };

      observer = new MutationObserver(checkTranslation);
      if (root) {
        observer.observe(root, {
          childList: true,
          subtree: true,
          characterData: true,
        });
      }
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["class"],
      });
      observer.observe(document.body, {
        attributes: true,
        attributeFilter: ["class"],
      });
      fallbackTimer = window.setTimeout(
        () => finishLoading("The selected page language was not applied in time."),
        30000,
      );

      const savedLanguage = document.cookie
        .split("; ")
        .find((cookie) => cookie.startsWith("googtrans="))
        ?.split("=")[1]
        ?.split("/")
        .filter(Boolean)
        .at(-1);
      if (languageCode !== "en" && !wasTranslated && savedLanguage === languageCode) {
        document.cookie = "googtrans=; path=/; max-age=0";
      }

      translateSelect.value = languageCode;
      translateSelect.dispatchEvent(new Event("change", { bubbles: true }));
      if (languageCode === "en" && !wasTranslated) {
        settleTimer = window.setTimeout(() => finishLoading(), 1200);
      }
      checkTranslation();
    });
  };

  const selectTheme = (selectedTheme: Theme) => {
    setIsThemeMenuOpen(false);
    if (selectedTheme === theme) return;

    const releaseLoading = beginLoading();
    let isFinished = false;
    let fallbackTimer: number;
    const observer = new MutationObserver(() => {
      if (document.documentElement.dataset.theme !== selectedTheme || isFinished) {
        return;
      }

      isFinished = true;
      observer.disconnect();
      window.clearTimeout(fallbackTimer);
      window.requestAnimationFrame(releaseLoading);
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    fallbackTimer = window.setTimeout(() => {
      if (isFinished) return;
      isFinished = true;
      observer.disconnect();
      console.error("The selected theme was not applied in time.");
      releaseLoading();
    }, 5000);
    setTheme(selectedTheme);
  };

  return (
    <header className="header">

      <Link to="/" className="logo-area" aria-label="Help Pro home">
        <div className="logo-icon" aria-hidden="true"><FontAwesomeIcon icon={faBookAtlas} /></div>
        <img className="mobile-logo-image" src="/favicon.png" alt="Help Pro" />

        <div className="logo-copy">
          <h2>Help Pro</h2>
          <span>Learn • Ask • Practice</span>
        </div>
      </Link>

      <nav className="desktop-nav" inert={isLoading}>

        <div className="theme-control" ref={themeControlRef}>
          <button
            type="button"
            className="theme-toggle"
            aria-label="Choose theme"
            aria-haspopup="menu"
            aria-expanded={isThemeMenuOpen}
            onClick={() => setIsThemeMenuOpen((isOpen) => !isOpen)}
          >
            <FontAwesomeIcon
              icon={theme === "light" ? faSun : theme === "dark" ? faMoon : faPalette}
              aria-hidden="true"
            />
          </button>
          {isThemeMenuOpen && (
            <div className="language-menu theme-menu" role="menu" aria-label="Choose theme">
              {themes.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  role="menuitemradio"
                  aria-checked={theme === value}
                  className={theme === value ? "selected" : ""}
                  onClick={() => selectTheme(value)}
                >
                  {label}
                  {theme === value && <FontAwesomeIcon icon={faCheck} aria-hidden="true" />}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="language-control notranslate" translate="no" ref={languageControlRef}>
          <button
            type="button"
            className="language-icon"
            aria-label="Choose language"
            aria-haspopup="menu"
            aria-expanded={isLanguageMenuOpen}
            onClick={() => setIsLanguageMenuOpen((isOpen) => !isOpen)}
          >
            <FontAwesomeIcon icon={faGlobe} />
          </button>
          {isLanguageMenuOpen && (
            <div className="language-menu" role="menu" aria-label="Choose language">
              {translatorStatus === "loading" && (
                <p className="language-status" role="status">Loading languages...</p>
              )}
              {translatorStatus === "error" && (
                <p className="language-status" role="status">Google Translate is unavailable.</p>
              )}
              {languages.map(({ code, label }) => (
                <button
                  key={code}
                  type="button"
                  role="menuitem"
                  className={selectedLanguage === code ? "selected" : ""}
                  disabled={translatorStatus !== "ready"}
                  onClick={() => selectLanguage(code)}
                >
                  {label}
                  {selectedLanguage === code && <FontAwesomeIcon icon={faCheck} aria-hidden="true" />}
                </button>
              ))}
            </div>
          )}
        </div>

        <Link to="/admin" className="login-btn">
          <FontAwesomeIcon icon={faUser} aria-hidden="true" />
          <span className="visually-hidden">Admin</span>
        </Link>

      </nav>

      <div id="google_translate_element" className="google-translate-widget" aria-hidden="true" />

    </header>
  );
}