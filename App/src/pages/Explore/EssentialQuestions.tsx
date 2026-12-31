import { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronRight, faStar } from "@fortawesome/free-solid-svg-icons";
import { getGeneralDoubts, type GeneralDoubt } from "../../services/dashboardService";

export default function EssentialQuestions() {
  const [doubts, setDoubts] = useState<GeneralDoubt[]>([]);
  const [selectedDoubtId, setSelectedDoubtId] = useState<GeneralDoubt["id"] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    getGeneralDoubts()
      .then((data) => {
        if (!active) return;
        setDoubts(data);
        setSelectedDoubtId(data[0]?.id ?? null);
      })
      .catch((cause: unknown) => {
        console.error(cause);
        if (active) setError("அத்தியாவசிய கேள்விகளை ஏற்ற முடியவில்லை.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const selectedDoubtIndex = doubts.findIndex((doubt) => doubt.id === selectedDoubtId);
  const selectedDoubt = selectedDoubtIndex >= 0 ? doubts[selectedDoubtIndex] : null;

  return (
    <div className="page purification-page essential-questions-page">
      <div className="purification-heading">
        <div className="page-heading">
          <span className="section-label">அத்தியாவசிய கேள்விகள்</span>
          <h1>இஸ்லாமிய உண்மைகள் மற்றும் சந்தேகங்கள்</h1>
          <p>இஸ்லாம் பற்றிய கேள்விகளையும் அவற்றுக்கான விளக்கங்களையும் அறிந்துகொள்ளுங்கள்.</p>
        </div>
      </div>

      <div className="purification-layout">
        <aside className="purification-steps" aria-label="அத்தியாவசிய கேள்விகள்">
          <div className="purification-steps-heading">
            <h2>அனைத்து 20 கேள்விகளும்</h2>
            <span className="purification-count">20 கேள்விகள்</span>
          </div>

          <div className="purification-step-list">
            {loading && <p role="status">கேள்விகள் ஏற்றப்படுகின்றன...</p>}
            {!loading && !error && doubts.length === 0 && (
              <p>கேள்விகள் எதுவும் கிடைக்கவில்லை.</p>
            )}
            {!loading && !error && (
              doubts.map((doubt, index) => (
                <button
                  className={`purification-step${doubt.id === selectedDoubtId ? " active" : ""}`}
                  type="button"
                  key={doubt.id}
                  aria-current={doubt.id === selectedDoubtId ? "step" : undefined}
                  onClick={() => setSelectedDoubtId(doubt.id)}
                >
                  <span className="purification-step-number">{index + 1}</span>
                  <span className="purification-step-copy">
                    <strong>{doubt.doubts}</strong>
                    <small>{doubt.answer}</small>
                  </span>
                  <FontAwesomeIcon icon={faChevronRight} aria-hidden="true" />
                </button>
              ))
            )}
          </div>
        </aside>

        {selectedDoubt ? (
          <section className="purification-lesson" aria-live="polite">
            <div className="purification-lesson-title">
              <span className="purification-sparkle">
                <FontAwesomeIcon icon={faStar} aria-hidden="true" />
              </span>
              <div>
                <span className="purification-section-label">இஸ்லாமிய / கேள்விகள்</span>
                <h2>
                  கேள்வி {selectedDoubtIndex + 1}: {selectedDoubt.doubts}
                </h2>
              </div>
            </div>

            <article className="purification-content">
              <h3>பதில்</h3>
              <p>{selectedDoubt.answer}</p>
            </article>
          </section>
        ) : (
          <section className="purification-lesson" aria-live="polite">
            <p role={error ? "alert" : "status"}>
              {error || (loading ? "கேள்விகள் ஏற்றப்படுகின்றன..." : "கேள்விகள் எதுவும் கிடைக்கவில்லை.")}
            </p>
          </section>
        )}
      </div>
    </div>
  );
}
