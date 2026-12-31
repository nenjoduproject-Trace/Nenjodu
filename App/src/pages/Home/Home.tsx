import { Link } from "react-router-dom";
import {
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBookOpen,
  faCircleInfo,
  faGear,
  faHandsPraying,
  faMagnifyingGlass,
  faMosque,
  faPersonPraying,
  faUser,
} from "@fortawesome/free-solid-svg-icons";
import { getGeneralDoubts, type GeneralDoubt } from "../../services/dashboardService";
import { translateQuestionForDisplay } from "../../services/askService";
import { madakkolaigalPamphlets } from "../../data/madakkolaigal";
import {
  formatPrayerTime,
  getPrayerTimeMinutes,
  getPrayerTimes,
  PRAYER_TIME_FIELDS,
} from "../../services/prayerTimeService";

const mobileMenuItems = [
  // { label: "Home", path: "/", icon: faHouse },
  { label: "Practice", path: "/practice", icon: faMosque },
  { label: "Prayer", path: "/Practice/salah", icon: faPersonPraying },
  { label: "Dua", path: "/Practice/dua", icon: faHandsPraying },
  { label: "At-Tibyan", path: "/quran", icon: faBookOpen },
  // { label: "Qibla", path: "/practice", icon: faCompass },
  // { label: "99 Names", path: "/explore", icon: faListOl },
  // { label: "Counter", path: "/Practice/dua", icon: faRepeat },
  // { label: "Calendar", path: "/practice", icon: faCalendarDays },
  // { label: "Tracker", path: "/practice", icon: faClipboardCheck },
  // { label: "Letters", path: "/explore", icon: faEnvelope },
  { label: "Search", path: "/search", icon: faMagnifyingGlass },
  { label: "Settings", path: "/settings", icon: faGear },
  { label: "About", path: "/about", icon: faCircleInfo },
  { label: "Admin", path: "/admin", icon: faUser },
];

function getSelectedLanguage() {
  const translationCookie = document.cookie
    .split("; ")
    .find((cookie) => cookie.startsWith("googtrans="));

  return translationCookie?.split("/").filter(Boolean).at(-1) ?? "ta";
}

const knowledgeVideos = [
  { id: "JpzCvG-H8c0" },
  { id: "r_5PIq5wN6U" },
  { id: "sH363Vl8N18" },
  { id: "MXhEegdNXXw" },
];

const answerTranslationLength = 100;
const essentialFactsTranslationCache = new Map<string, string>();

async function translateEssentialFactText(
  text: string,
  language: string,
): Promise<string> {
  const cacheKey = `${language}:${text}`;
  const cachedTranslation = essentialFactsTranslationCache.get(cacheKey);
  if (cachedTranslation !== undefined) {
    return cachedTranslation;
  }

  const translatedText = await translateQuestionForDisplay(text, language, "ta");
  essentialFactsTranslationCache.set(cacheKey, translatedText);
  return translatedText;
}

function getRandomDoubt(doubts: GeneralDoubt[]): GeneralDoubt | null {
  if (doubts.length === 0) return null;
  return doubts[Math.floor(Math.random() * doubts.length)];
}

export default function Home() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [prayerNow, setPrayerNow] = useState(() => new Date());
  const [prayerTimes, setPrayerTimes] = useState(getPrayerTimes);
  const [generalDoubts, setGeneralDoubts] = useState<GeneralDoubt[]>([]);
  const [displayDoubts, setDisplayDoubts] = useState<GeneralDoubt[]>([]);
  const [, setRandomDoubt] = useState<GeneralDoubt | null>(null);
  const [rotationIndex, setRotationIndex] = useState(0);
  const [selectedLanguage, setSelectedLanguage] = useState(getSelectedLanguage);
  const [generalDoubtsLoading, setGeneralDoubtsLoading] = useState(true);
  const [translationLoading, setTranslationLoading] = useState(false);
  const [generalDoubtsError, setGeneralDoubtsError] = useState("");
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);
  const videoCarouselRef = useRef<HTMLDivElement>(null);
  const videoCloseButtonRef = useRef<HTMLButtonElement>(null);
  const lastVideoInteractionAt = useRef(0);
  const promoPointerStart = useRef<number | null>(null);
  const suppressPromoClick = useRef(false);
  const promoClickResetTimer = useRef<number | null>(null);

  const promoSlides = [
    { eyebrow: "CURRENT CAMPAGIN", title: "திருக்குர்ஆன்: வாழ்வியல் வழிகாட்டுதல்கள்", action: "Read now", link: "/madakkolaigal", tone: "promo-green", image: "/assets/campaign.jpeg" },
    { eyebrow: "TODAY'S KNOWLEDGE", title: "Read the Quran every day", action: "Read now", link: "/quran", tone: "promo-green"},
    { eyebrow: "ASK WITH CONFIDENCE", title: "Find clarity in your questions", action: "Ask Islam", link: "/ask", tone: "promo-blue" },
    { eyebrow: "PRACTICAL GUIDANCE", title: "Turn faith into everyday action", action: "Explore now", link: "/practice", tone: "promo-amber" },
  ];

  const handlePromoPointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    promoPointerStart.current = event.clientX;
  };

  const handlePromoPointerUp = (event: ReactPointerEvent<HTMLElement>) => {
    const pointerStart = promoPointerStart.current;
    promoPointerStart.current = null;
    if (pointerStart === null) return;

    const delta = event.clientX - pointerStart;
    if (Math.abs(delta) < 40) return;

    setActiveSlide((current) =>
      (current + (delta < 0 ? 1 : -1) + promoSlides.length) % promoSlides.length,
    );
    suppressPromoClick.current = true;
    if (promoClickResetTimer.current !== null) {
      window.clearTimeout(promoClickResetTimer.current);
    }
    promoClickResetTimer.current = window.setTimeout(() => {
      suppressPromoClick.current = false;
      promoClickResetTimer.current = null;
    }, 400);
  };

  const handlePromoClickCapture = (event: ReactMouseEvent<HTMLElement>) => {
    if (!suppressPromoClick.current) return;

    event.preventDefault();
    event.stopPropagation();
    suppressPromoClick.current = false;
    if (promoClickResetTimer.current !== null) {
      window.clearTimeout(promoClickResetTimer.current);
      promoClickResetTimer.current = null;
    }
  };

  useEffect(() => {
    const timer = window.setInterval(() => setPrayerNow(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const updatePrayerTimes = () => setPrayerTimes(getPrayerTimes());
    window.addEventListener("prayer-times-change", updatePrayerTimes);
    return () => window.removeEventListener("prayer-times-change", updatePrayerTimes);
  }, []);

  useEffect(() => {
    let active = true;

    getGeneralDoubts()
      .then((data) => {
        if (active) setGeneralDoubts(data);
      })
      .catch((error: unknown) => {
        console.error(error);
        if (active) {
          setGeneralDoubtsError("Unable to load essential questions and facts.");
        }
      })
      .finally(() => {
        if (active) setGeneralDoubtsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const updateLanguage = (event: Event) => {
      const languageCode =
        event instanceof CustomEvent && typeof event.detail === "string"
          ? event.detail
          : getSelectedLanguage();
      setSelectedLanguage(languageCode);
    };

    window.addEventListener("app-language-change", updateLanguage);
    return () => window.removeEventListener("app-language-change", updateLanguage);
  }, []);

  useEffect(() => {
    if (generalDoubtsLoading || generalDoubtsError) return;

    let active = true;

    const translateDoubts = async () => {
      setTranslationLoading(true);

      try {
        if (selectedLanguage === "ta") {
          setDisplayDoubts(generalDoubts);
          setRandomDoubt(getRandomDoubt(generalDoubts));
          return;
        }

        const translateWithRetry = async (text: string) => {
          if (!active) return text;

          try {
            return await translateEssentialFactText(text, selectedLanguage);
          } catch (firstError: unknown) {
            if (!active) return text;

            await new Promise<void>((resolve) => {
              window.setTimeout(resolve, 400);
            });
            if (!active) return text;

            try {
              return await translateEssentialFactText(text, selectedLanguage);
            } catch (retryError: unknown) {
              console.error("Unable to translate an essential fact.", {
                firstError,
                retryError,
              });
              return text;
            }
          }
        };

        const translatedDoubts: GeneralDoubt[] = [];
        for (const doubt of generalDoubts) {
          if (!active) return;

          const translatedQuestion = await translateWithRetry(doubt.doubts);
          const translatedAnswer = await translateWithRetry(
            doubt.answer.slice(0, answerTranslationLength),
          );
          translatedDoubts.push({
            ...doubt,
            doubts: translatedQuestion,
            answer: translatedAnswer,
          });
        }

        if (active) {
          setDisplayDoubts(translatedDoubts);
          setRandomDoubt(getRandomDoubt(translatedDoubts));
        }
      } catch (error: unknown) {
        console.error(error);
        if (active) {
          setDisplayDoubts(generalDoubts);
          setRandomDoubt(getRandomDoubt(generalDoubts));
        }
      } finally {
        if (active) setTranslationLoading(false);
      }
    };

    void translateDoubts();

    return () => {
      active = false;
    };
  }, [generalDoubts, generalDoubtsError, generalDoubtsLoading, selectedLanguage]);

  useEffect(() => {
    if (displayDoubts.length <= 1) return;

    const timer = window.setInterval(() => {
      setRandomDoubt(getRandomDoubt(displayDoubts));
    }, 10_000);
    return () => window.clearInterval(timer);
  }, [displayDoubts]);

  useEffect(() => {
    if (displayDoubts.length <= 2) return;

    const timer = window.setInterval(() => {
      setRotationIndex((current) => (current + 2) % displayDoubts.length);
    }, 5000);

    return () => window.clearInterval(timer);
  }, [displayDoubts.length]);

  useEffect(() => {
    if (!activeVideoId) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    videoCloseButtonRef.current?.focus();

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveVideoId(null);
      }
    };
    window.addEventListener("keydown", closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [activeVideoId]);

  const visibleDoubts = Array.from(
    { length: Math.min(2, displayDoubts.length) },
    (_, index) => displayDoubts[(rotationIndex + index) % displayDoubts.length],
  );

  const scrollVideos = (direction: -1 | 1, automatic = false) => {
    const carousel = videoCarouselRef.current;
    const cards = carousel?.querySelectorAll<HTMLElement>(".knowledge-video-card");
    const firstCard = cards?.[0];

    if (!carousel || !firstCard) return;

    const gap = Number.parseFloat(window.getComputedStyle(carousel).columnGap) || 0;
    const step = firstCard.offsetWidth + gap;
    const maxScroll = Math.max(0, carousel.scrollWidth - carousel.clientWidth);

    if (!automatic) lastVideoInteractionAt.current = Date.now();

    if (direction > 0 && carousel.scrollLeft >= maxScroll - 1) {
      carousel.scrollTo({ left: 0, behavior: "smooth" });
    } else if (direction < 0 && carousel.scrollLeft <= 1) {
      carousel.scrollTo({ left: maxScroll, behavior: "smooth" });
    } else {
      carousel.scrollBy({ left: direction * step, behavior: "smooth" });
    }
  };

  useEffect(() => {
    const carousel = videoCarouselRef.current;
    if (!carousel) return;

    const recordInteraction = () => {
      lastVideoInteractionAt.current = Date.now();
    };
    const advanceCarousel = () => {
      if (Date.now() - lastVideoInteractionAt.current < 5000) return;
      scrollVideos(1, true);
    };

    const timer = window.setInterval(advanceCarousel, 3500);
    carousel.addEventListener("pointerdown", recordInteraction, { passive: true });

    return () => {
      window.clearInterval(timer);
      carousel.removeEventListener("pointerdown", recordInteraction);
    };
  }, []);

  return (
    <div className="home-page">

      {/* Promo Slider */}
      <section
        className="mobile-promo"
        aria-label="Featured content"
        onPointerDown={handlePromoPointerDown}
        onPointerUp={handlePromoPointerUp}
        onPointerCancel={() => {
          promoPointerStart.current = null;
        }}
        onClickCapture={handlePromoClickCapture}
      >
        <div className="promo-track" style={{ transform: `translateX(-${activeSlide * 100}%)` }}>
          {promoSlides.map((slide) => (
            <Link
              to={slide.link}
              className={`promo-slide ${slide.tone}${slide.image ? " promo-slide--image" : ""}`}
              key={slide.title}
              style={slide.image ? { backgroundImage: `url("${slide.image}")` } : undefined}
            >
              <span>{slide.eyebrow}</span>
              <strong>{slide.title}</strong>
              <small>{slide.action} <b>→</b></small>
            </Link>
          ))}
        </div>
        <div className="promo-dots" role="group" aria-label="Featured slides">
          {promoSlides.map((slide, index) => (
            <button
              type="button"
              className={index === activeSlide ? "active" : ""}
              key={slide.tone}
              aria-label={`Show slide ${index + 1}: ${slide.title}`}
              aria-pressed={index === activeSlide}
              onClick={() => setActiveSlide(index)}
            />
          ))}
        </div>
      </section>

      <nav className="mobile-app-menu" aria-label="Application menu" style={{ display: 'none' }} >
        {mobileMenuItems.map((item) => (
          <Link className="mobile-app-menu-item" to={item.path} key={item.label}>
            <span className="mobile-app-menu-icon">
              <FontAwesomeIcon icon={item.icon} aria-hidden="true" />
            </span>
            <small>{item.label}</small>
          </Link>
        ))}
      </nav>

      <section className="dashboard-feature-grid" aria-label="Featured reminders">
        {madakkolaigalPamphlets.map((pamphlet) => (
          <Link
            className="dashboard-feature-card"
            to={`/madakkolaigal/${pamphlet.slug}`}
            key={pamphlet.slug}
            aria-label={`Read ${pamphlet.title}`}
          >
            <img
              src={`/assets/dashboard/${pamphlet.dashboardImage}`}
              alt={pamphlet.title}
              loading="lazy"
            />
          </Link>
        ))}
        {/* <article className="dashboard-feature-card dashboard-random-card">
          <strong>Random thought</strong>
          {randomDoubt ? (
            <>
              <p>{randomDoubt.doubts}</p>
              <small>{randomDoubt.answer.slice(0, 70)}{randomDoubt.answer.length > 70 ? "..." : ""}</small>
            </>
          ) : (
            <p>
              {generalDoubtsError ||
                (generalDoubtsLoading || translationLoading
                  ? "Finding a random fact..."
                  : "No facts available right now.")}
            </p>
          )}
        </article> */}
      </section>

      <Link to="/practice" className="mobile-prayer-tracker" aria-label="Open prayer tracker">
        <div className="mobile-prayer-tracker-heading">
          <strong>Prayer Tracker</strong>
          <span aria-hidden="true">📊 <b>›</b></span>
        </div>
        <div className="mobile-prayer-tracker-row">
          {PRAYER_TIME_FIELDS.map(({ key, label }) => {
            const currentMinutes = prayerNow.getHours() * 60 + prayerNow.getMinutes();
            const prayerTime = prayerTimes[key];
            const isComplete = currentMinutes >= getPrayerTimeMinutes(prayerTime);
            return (
              <div
                className={`mobile-prayer-track${isComplete ? " is-complete" : ""}`}
                key={key}
              >
                <strong>{label}</strong>
                <small>{formatPrayerTime(prayerTime)}</small>
                <span aria-label={`${label} ${isComplete ? "completed" : "pending"}`}>
                  {isComplete ? "✓" : ""}
                </span>
              </div>
            );
          })}
        </div>
      </Link>


      {/* Islamic knowledge videos */}
      <section className="section knowledge-section">
        <div className="section-header">
          <div>
            <span className="section-label">
              QUICK ACCESS
            </span>
            <h2>
              Improve Islamic knowledge
            </h2>
          </div>
          <div
            className="knowledge-carousel-controls notranslate"
            aria-label="Video carousel controls"
            translate="no"
          >
            <button type="button" onClick={() => scrollVideos(-1)} aria-label="Previous videos" translate="no">
              ←
            </button>
            <button type="button" onClick={() => scrollVideos(1)} aria-label="Next videos" translate="no">
              →
            </button>
          </div>
        </div>

        <div className="knowledge-video-carousel" ref={videoCarouselRef} aria-label="Islamic knowledge videos">
          {knowledgeVideos.map((video, index) => (
            <button
              type="button"
              className="knowledge-video-card"
              key={video.id}
              aria-label={`Watch Islamic knowledge video ${index + 1} on YouTube`}
              onClick={() => setActiveVideoId(video.id)}
            >
              <img
                src={`https://img.youtube.com/vi/${video.id}/hqdefault.jpg`}
                alt={`Islamic knowledge video ${index + 1}`}
                loading="lazy"
              />
            </button>
          ))}
        </div>
      </section>

      {activeVideoId && (
        <div
          className="knowledge-video-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setActiveVideoId(null);
            }
          }}
        >
          <section
            className="knowledge-video-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="knowledge-video-modal-title"
          >
            <header className="knowledge-video-modal-header">
              <h2 id="knowledge-video-modal-title">Islamic knowledge video</h2>
              <button
                ref={videoCloseButtonRef}
                type="button"
                aria-label="Close video"
                onClick={() => setActiveVideoId(null)}
              >
                ×
              </button>
            </header>
            <div className="knowledge-video-frame">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${activeVideoId}?autoplay=1&rel=0`}
                title="Islamic knowledge video"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
          </section>
        </div>
      )}


      <section className="daily-doubts-section">
        <h2>Essential Questions and Facts</h2>
        <div className="daily-doubts-grid">
          {generalDoubtsError ? (
            <p role="alert">{generalDoubtsError}</p>
          ) : generalDoubtsLoading || translationLoading ? (
            <p>Loading essential questions and facts...</p>
          ) : visibleDoubts.length > 0 ? (
            visibleDoubts.map((doubt, index) => (
              <Link
                to="/essential-questions"
                className={`daily-doubt-card daily-doubt-card--${index === 0 ? "purple" : "green"}${displayDoubts.length > 2 ? " daily-doubt-card--rotating" : ""}`}
                key={`${doubt.id}-${rotationIndex}`}
              >
                <span>General Info</span>
                <h3>{doubt.doubts}</h3>
                <p>{doubt.answer.slice(0, 30)}...</p>
              </Link>
            ))
          ) : (
            <p>No essential questions and facts are available.</p>
          )}
        </div>
      </section>

      {/* Hero */}
      {/* <section className="hero">
        <div className="hero-content">
          <h1>
            Explore Islam.
            <br />
            Learn. Understand. Practice.
          </h1>
          <p>
            A simple platform to explore authentic Islamic knowledge, ask questions and practice Islam in everyday life.
          </p>
          <div className="hero-buttons">
            <Link to="/explore" className="primary-btn">
              Explore Islam
            </Link>
            <Link to="/ask" className="secondary-btn">
              Ask a Question
            </Link>
          </div>
        </div>
        <div className="hero-decoration">
          ☪
        </div>
      </section> */}

    </div>
  );
}