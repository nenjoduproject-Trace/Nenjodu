import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Quran() {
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
    <div className="page">

      <div className="page-heading">

        <span className="section-label">
          Quran
        </span>

        <h1>At-Tibyan</h1>

        <p>
          Read and explore the At-Tibyan.
        </p>

      </div>


      <div className="quran-search">

        <input
          type="text"
          placeholder="Search Surah..."
        />

        <button className="primary-btn">
          Search
        </button>

      </div>


      <div className="surah-grid">

        {[
          ["01", "Al-Fatihah", "الفاتحة"],
          ["02", "Al-Baqarah", "البقرة"],
          ["03", "Aal-E-Imran", "آل عمران"],
          ["04", "An-Nisa", "النساء"],
          ["05", "Al-Ma'idah", "المائدة"],
          ["06", "Al-An'am", "الأنعام"],
        ].map(([number, english, arabic]) => (

          <div className="surah-card" key={number}>

            <div className="surah-number">
              {number}
            </div>

            <div>
              <h3>{english}</h3>
              <span>{arabic}</span>
            </div>

            <span className="arrow">
              →
            </span>

          </div>

        ))}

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
              <h2 id="quran-upload-notice-title">Under Data Uploading</h2>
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
              At-Tibyan content is being uploaded. This section is under
              development; please check back soon.
            </p>
          </section>
        </div>
      )}

    </div>
  );
}