import { useEffect, useRef } from "react";
import type { MouseEvent } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircleXmark } from "@fortawesome/free-regular-svg-icons";
import { useGlobalLoading } from "../context/LoadingContext";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import BottomNav from "../components/BottomNav";

export default function MainLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isLoading, showLoadingFor } = useGlobalLoading();
  const previousLocationKey = useRef(location.key);
  const isChatOpen = location.pathname === "/ask";

  useEffect(() => {
    if (previousLocationKey.current !== location.key) {
      previousLocationKey.current = location.key;
      showLoadingFor();
    }
  }, [location.key, showLoadingFor]);

  function handleLoadingInteraction(event: MouseEvent<HTMLDivElement>) {
    const target = event.target;
    if (!(target instanceof Element)) {
      return;
    }

    const link = target.closest("a[href]");
    if (
      link instanceof HTMLAnchorElement &&
      link.target !== "_blank" &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.shiftKey &&
      !event.altKey
    ) {
      const destination = new URL(link.href, window.location.href);
      if (
        destination.origin === window.location.origin &&
        destination.href !== window.location.href
      ) {
        showLoadingFor();
        return;
      }
    }

    if (
      target.closest(
        ".purification-controls button, .purification-step-list button",
      )
    ) {
      showLoadingFor();
    }
  }

  return (
    <div className="app" onClickCapture={handleLoadingInteraction}>

      <Header />

      <div className="app-body">

        <Sidebar />

        <main className="main-content">
          <Outlet />
        </main>

        {isLoading && (
          <>
            <div className="global-loading-overlay" role="status" aria-label="Loading">
              <img src="/assets/Load_Sandclock.gif" alt="Loading" />
            </div>
            <div className="mobile-loading-skeleton" role="status" aria-label="Loading page">
              <div className="mobile-skeleton-content" aria-hidden="true">
                <div className="mobile-skeleton-heading">
                  <span className="mobile-skeleton-block mobile-skeleton-eyebrow" />
                  <span className="mobile-skeleton-block mobile-skeleton-title" />
                  <span className="mobile-skeleton-block mobile-skeleton-description" />
                </div>
                <div className="mobile-skeleton-feature">
                  <span className="mobile-skeleton-block mobile-skeleton-eyebrow" />
                  <span className="mobile-skeleton-block mobile-skeleton-feature-title" />
                  <span className="mobile-skeleton-block mobile-skeleton-feature-copy" />
                  <span className="mobile-skeleton-block mobile-skeleton-button" />
                </div>
                <div className="mobile-skeleton-options">
                  {[0, 1, 2, 3].map((item) => (
                    <div className="mobile-skeleton-option" key={item}>
                      <span className="mobile-skeleton-block mobile-skeleton-option-icon" />
                      <span className="mobile-skeleton-block mobile-skeleton-option-title" />
                      <span className="mobile-skeleton-block mobile-skeleton-option-copy" />
                    </div>
                  ))}
                </div>
                <div className="mobile-skeleton-section-heading">
                  <span className="mobile-skeleton-block mobile-skeleton-section-title" />
                  <span className="mobile-skeleton-block mobile-skeleton-section-action" />
                </div>
                <div className="mobile-skeleton-list">
                  {[0, 1, 2].map((item) => (
                    <div className="mobile-skeleton-list-item" key={item}>
                      <span className="mobile-skeleton-block mobile-skeleton-list-icon" />
                      <span className="mobile-skeleton-block mobile-skeleton-list-copy" />
                      <span className="mobile-skeleton-block mobile-skeleton-list-arrow" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

      </div>

      <BottomNav />

      <button
        type="button"
        className={`chatbot-button${isChatOpen ? " chatbot-button-close" : ""}`}
        aria-label={isChatOpen ? "Close Islamic Q&A chatbot" : "Open Islamic Q&A chatbot"}
        title={isChatOpen ? "Close Islamic Q&A chatbot" : "Open Islamic Q&A chatbot"}
        onClick={() => {
          if (!isChatOpen) {
            navigate("/ask");
            return;
          }

          window.dispatchEvent(new Event("ask-chat-close"));
          if (typeof window.history.state?.idx === "number" && window.history.state.idx > 0) {
            navigate(-1);
          } else {
            navigate("/");
          }
        }}
      >
        {isChatOpen ? (
          <FontAwesomeIcon
            icon={faCircleXmark}
            className="chatbot-close-icon fa-beat"
            aria-hidden="true"
          />
        ) : (
          <img src="/chatbot.gif" alt="" aria-hidden="true" />
        )}
      </button>

    </div>
  );
}