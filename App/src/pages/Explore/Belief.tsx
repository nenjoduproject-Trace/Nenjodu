import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useGlobalLoading } from "../../context/LoadingContext";
import { getBeliefList, type BeliefBooks } from "../../services/categoryService";

function getSelectedLanguage() {
  const translationCookie = document.cookie
    .split("; ")
    .find((cookie) => cookie.startsWith("googtrans="));

  return translationCookie?.split("/").filter(Boolean).at(-1) ?? "ta";
}

export default function Belief() {
    const [selectedLanguage, setSelectedLanguage] = useState(getSelectedLanguage);
    const [beliefList, setBeliefList] = useState<BeliefBooks[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const { beginLoading } = useGlobalLoading();
    const navigate = useNavigate();

    const loadBeliefList = useCallback(async () => {
        const endLoading = beginLoading();
        try {
          const data = await getBeliefList();
          setBeliefList(data);
          console.log('beliefList');
          console.log(data);
        } catch (error) {
          console.error(error);
          setError("Unable to load belief books.");
        } finally {
          setLoading(false);
          endLoading();
        }
      }, [beginLoading]);

  useEffect(() => {
    void loadBeliefList();
    const updateLanguage = (event: Event) => {
      const languageCode =
        event instanceof CustomEvent && typeof event.detail === "string"
          ? event.detail
          : getSelectedLanguage();
      setSelectedLanguage(languageCode);
    };

    window.addEventListener("app-language-change", updateLanguage);
    return () => window.removeEventListener("app-language-change", updateLanguage);
  }, [loadBeliefList]);

  return (
    <div className="page purification-page article-page belief-page">
      <div className="purification-heading">
        <div className="page-heading">
          <span className="section-label">Belief</span>
          <h1>Islamic Belief</h1>
          <p>Discover the fundamental beliefs that this books reveals regarding the practice of Islam.</p>
        </div>
      </div>

      <div className="belief-book-grid">
        {loading ? (
          <p role="status">Loading books...</p>
        ) : error ? (
          <p role="alert">{error}</p>
        ) : beliefList.map((book) => (
          <button
	        type="button"
            className="belief-book-card"
	        aria-label={`Read ${book.book_name}`}
            key={book.id}
	        onClick={() => navigate(`/belief/book/${book.id}`)}
          >
	        <img src={book.imageURL} alt={`${book.book_name} book cover`} />
	        <span>
            {selectedLanguage === "ta" && book.book_name === "Ondre kulam Oruvaney Dhevan"
                ? "ஒன்றே குலம் ஒருவனே தேவன்"
                : `${book.book_name}`}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
