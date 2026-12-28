import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Search() {
  const navigate = useNavigate();
  const [isUploadNoticeOpen, setIsUploadNoticeOpen] = useState(true);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const returnToPreviousPage = () => {
    if (typeof window.history.state?.idx === "number" && window.history.state.idx > 0) {
      navigate(-1);
    } else {
      navigate("/");
    }
  };

  useEffect(() => {
    if (!isUploadNoticeOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsUploadNoticeOpen(false);
      }
    };
    window.addEventListener("keydown", closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [isUploadNoticeOpen]);

  return (
    <div className="page search-page">

      <div className="page-heading">

        <span className="section-label">
          Search
        </span>

        <h1>Search Islamic Knowledge</h1>

        <p>
          Search Quran, Hadith, topics and articles.
        </p>

      </div>


      <div className="large-search">

        <input
          type="text"
          placeholder="Search for Quran, Hadith, topic..."
        />

        <button>
          🔍 Search
        </button>

      </div>


      <div className="search-results">

        <h3>Popular Searches</h3>

        <div className="tags">

          <span>Prayer</span>
          <span>Ramadan</span>
          <span>Zakat</span>
          <span>Patience</span>
          <span>Parents</span>
          <span>Quran</span>

        </div>

      </div>

      {isUploadNoticeOpen && (
        <div
          className="quran-upload-notice-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setIsUploadNoticeOpen(false);
            }
          }}
        >
          <section
            className="quran-upload-notice"
            role="dialog"
            aria-modal="true"
            aria-labelledby="quran-upload-notice-title"
          >
            <header>
              <h2 id="quran-upload-notice-title">Under Development</h2>
              <button
                ref={closeButtonRef}
                type="button"
                aria-label="Close notice"
                onClick={returnToPreviousPage}
              >
                ×
              </button>
            </header>
            <p>
              Search Quran content is under
              development; please check back soon.
            </p>
          </section>
        </div>
      )}

    </div>
  );
}