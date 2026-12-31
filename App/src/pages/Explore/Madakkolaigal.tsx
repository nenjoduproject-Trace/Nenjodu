import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowUpRightFromSquare,
  faChevronLeft,
  faChevronRight,
  faDownload,
  faFilePdf,
  faStar,
} from "@fortawesome/free-solid-svg-icons";
import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist";
import { madakkolaigalPamphlets } from "../../data/madakkolaigal";

const assetPath = "/assets/madakkolaigal";

export default function Madakkolaigal() {
  const { pamphletId } = useParams();
  const selectedIndex = pamphletId
    ? madakkolaigalPamphlets.findIndex((pamphlet) => pamphlet.slug === pamphletId)
    : 0;
  const selectedPamphlet = madakkolaigalPamphlets[selectedIndex];
  const pdfUrl = selectedPamphlet ? `${assetPath}/${selectedPamphlet.file}` : "";
  const viewerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isMobileView, setIsMobileView] = useState(
    () => window.matchMedia("(max-width: 768px)").matches,
  );
  const [loadedPdf, setLoadedPdf] = useState<{
    url: string;
    document: PDFDocumentProxy;
  } | null>(null);
  const pdfDocument = loadedPdf?.url === pdfUrl ? loadedPdf.document : null;
  const [pageCount, setPageCount] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [viewerWidth, setViewerWidth] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isRendering, setIsRendering] = useState(false);
  const [pdfError, setPdfError] = useState("");

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 768px)");
    const updateMobileView = () => {
      setIsMobileView(mediaQuery.matches);
      if (mediaQuery.matches) setIsLoading(true);
    };
    mediaQuery.addEventListener("change", updateMobileView);

    return () => mediaQuery.removeEventListener("change", updateMobileView);
  }, []);

  useEffect(() => {
    if (!pdfUrl || !isMobileView) return;

    let active = true;
    let destroyLoadingTask: (() => Promise<void>) | undefined;
    setLoadedPdf(null);
    setPageCount(0);
    setPageNumber(1);
    setIsLoading(true);
    setPdfError("");

    async function loadPdf() {
      try {
        const [pdfjs, worker] = await Promise.all([
          import("pdfjs-dist"),
          import("pdfjs-dist/build/pdf.worker.min.mjs?url"),
        ]);
        if (!active) return;

        pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
        const loadingTask = pdfjs.getDocument({ url: pdfUrl });
        destroyLoadingTask = () => loadingTask.destroy();
        const document = await loadingTask.promise;
        if (!active) return;

        setLoadedPdf({ url: pdfUrl, document });
        setPageCount(document.numPages);
      } catch (error) {
        if (!active) return;
        console.error(error);
        setPdfError("PDF-ஐ ஏற்ற முடியவில்லை.");
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void loadPdf();

    return () => {
      active = false;
      if (destroyLoadingTask) void destroyLoadingTask();
    };
  }, [isMobileView, pdfUrl]);

  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer) return;

    const observer = new ResizeObserver(([entry]) => {
      setViewerWidth(entry.contentRect.width);
    });
    observer.observe(viewer);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const loadedDocument = pdfDocument;
    const canvas = canvasRef.current;
    if (!isMobileView || isLoading || !loadedDocument || !canvas || viewerWidth <= 0) return;

    let active = true;
    let renderTask: RenderTask | undefined;
    setIsRendering(true);
    setPdfError("");

    async function renderPage(
      documentForRender: PDFDocumentProxy,
      canvasForRender: HTMLCanvasElement,
    ) {
      try {
        const page = await documentForRender.getPage(pageNumber);
        if (!active) return;

        const baseViewport = page.getViewport({ scale: 1 });
        const viewport = page.getViewport({ scale: viewerWidth / baseViewport.width });
        const outputScale = window.devicePixelRatio || 1;
        canvasForRender.width = Math.ceil(viewport.width * outputScale);
        canvasForRender.height = Math.ceil(viewport.height * outputScale);
        const transform = outputScale === 1
          ? undefined
          : [outputScale, 0, 0, outputScale, 0, 0];
        renderTask = page.render({ canvas: canvasForRender, transform, viewport });
        await renderTask.promise;
      } catch (error) {
        if (!active) return;
        console.error(error);
        setPdfError("இந்த PDF பக்கத்தைக் காட்ட முடியவில்லை.");
      } finally {
        if (active) setIsRendering(false);
      }
    }

    void renderPage(loadedDocument, canvas);
    return () => {
      active = false;
      renderTask?.cancel();
    };
  }, [isLoading, isMobileView, pageNumber, pdfDocument, viewerWidth]);

  if (!selectedPamphlet) {
    return (
      <div className="page">
        <h1>மடக்கோலை கிடைக்கவில்லை.</h1>
      </div>
    );
  }

  return (
    <div className="page purification-page madakkolaigal-page">
      <div className="purification-heading">
        <div className="page-heading">
          <span className="section-label">மடக்கோலைகள்</span>
          <h1>திருக்குர்ஆன்: வாழ்வியல் வழிகாட்டுதல்கள்</h1>
          <p>திருக்குர்ஆன் வழங்கும் பல்வேறு வாழ்வியல் வழிகாட்டுதல்களை இந்த மடக்கோலைகள் மூலம் படியுங்கள்.</p>
        </div>
      </div>

      <div className="purification-layout">
        <aside className="purification-steps" aria-label="மடக்கோலைகள்">
          <div className="purification-steps-heading">
            <h2>அனைத்து மடக்கோலைகளும்</h2>
            <span className="purification-count">{madakkolaigalPamphlets.length} மடக்கோலைகள்</span>
          </div>

          <div className="purification-step-list">
            {madakkolaigalPamphlets.map((pamphlet, index) => (
              <Link
                className={`purification-step${index === selectedIndex ? " active" : ""}`}
                to={`/madakkolaigal/${pamphlet.slug}`}
                key={pamphlet.slug}
                aria-current={index === selectedIndex ? "step" : undefined}
              >
                <span className="purification-step-number">{index + 1}</span>
                <span className="purification-step-copy">
                  <strong>{pamphlet.title}</strong>
                  <small>{pamphlet.description}</small>
                </span>
                <FontAwesomeIcon icon={faChevronRight} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </aside>

        <section className="purification-lesson madakkolaigal-viewer" aria-label={selectedPamphlet.title}>
          <div className="purification-lesson-title madakkolaigal-lesson-title">
            <span className="purification-sparkle">
              <FontAwesomeIcon icon={faStar} aria-hidden="true" />
            </span>
            <div className="madakkolaigal-title-copy">
              <span className="purification-section-label">மடக்கோலை {selectedIndex + 1}</span>
              <h2>{selectedPamphlet.title}</h2>
              <p>{selectedPamphlet.description}</p>
            </div>
            <div className="madakkolaigal-actions">
              <a href={pdfUrl} target="_blank" rel="noreferrer">
                <FontAwesomeIcon icon={faArrowUpRightFromSquare} aria-hidden="true" />
                <span>திறக்க</span>
              </a>
              <a href={pdfUrl} download>
                <FontAwesomeIcon icon={faDownload} aria-hidden="true" />
                <span>பதிவிறக்க</span>
              </a>
            </div>
          </div>

          <div className="madakkolaigal-pdf-frame" ref={viewerRef}>
            {isMobileView ? (
              <>
                <div className="madakkolaigal-pdf-controls" aria-label="PDF பக்க வழிசெலுத்தல்">
                  <button
                    type="button"
                    aria-label="முந்தைய பக்கம்"
                    disabled={pageNumber <= 1 || isLoading}
                    onClick={() => setPageNumber((current) => Math.max(1, current - 1))}
                  >
                    <FontAwesomeIcon icon={faChevronLeft} aria-hidden="true" />
                  </button>
                  <span>{pageNumber} / {pageCount || "—"}</span>
                  <button
                    type="button"
                    aria-label="அடுத்த பக்கம்"
                    disabled={pageNumber >= pageCount || isLoading}
                    onClick={() => setPageNumber((current) => Math.min(pageCount, current + 1))}
                  >
                    <FontAwesomeIcon icon={faChevronRight} aria-hidden="true" />
                  </button>
                </div>
                <div
                  className={`madakkolaigal-canvas-wrap${isLoading || isRendering || viewerWidth <= 0 || pdfError ? " is-loading" : ""}`}
                >
                  <canvas
                    ref={canvasRef}
                    className="madakkolaigal-pdf-canvas"
                    role="img"
                    aria-label={`${selectedPamphlet.title}, ${pageNumber} / ${pageCount}`}
                  />
                  {pdfError ? (
                    <p className="madakkolaigal-pdf-message" role="alert">{pdfError}</p>
                  ) : isLoading || isRendering || viewerWidth <= 0 ? (
                    <p className="madakkolaigal-pdf-message" role="status">PDF பக்கம் ஏற்றப்படுகிறது...</p>
                  ) : null}
                </div>
              </>
            ) : (
              <iframe
                className="madakkolaigal-desktop-pdf"
                src={pdfUrl}
                title={selectedPamphlet.title}
              />
            )}
          </div>
          <p className="madakkolaigal-file-note">
            <FontAwesomeIcon icon={faFilePdf} aria-hidden="true" />
            PDF வடிவில் படிக்கவும் அல்லது பதிவிறக்கவும்.
          </p>
        </section>
      </div>
    </div>
  );
}
