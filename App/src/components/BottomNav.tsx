import { useEffect, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBookOpen, faCommentDots, faCompass, faHouse, faMosque } from "@fortawesome/free-solid-svg-icons";
import { useGlobalLoading } from "../context/LoadingContext";

export default function BottomNav() {
  const location = useLocation();
  const { isLoading } = useGlobalLoading();
  const [isVisible, setIsVisible] = useState(true);
  const lastScrollY = useRef(0);
  const items = [
    { path: "/", icon: faHouse, label: "Home" },
    { path: "/explore", icon: faCompass, label: "Explore Islam" },
    { path: "/ask", icon: faCommentDots, label: "Ask Islam" },
    { path: "/practice", icon: faMosque, label: "Islam in Practice" },
    { path: "/quran", icon: faBookOpen, label: "At-Tibyan" },
  ];

  const isMainMenu = items.some(
    (item) => item.path === location.pathname.toLowerCase(),
  );

  useEffect(() => {
    lastScrollY.current = window.scrollY;
    setIsVisible(true);

    function handleScroll() {
      if (!window.matchMedia("(max-width: 768px)").matches) {
        return;
      }

      const currentScrollY = window.scrollY;
      const scrollDifference = currentScrollY - lastScrollY.current;
      if (Math.abs(scrollDifference) < 4) {
        return;
      }

      lastScrollY.current = currentScrollY;
      setIsVisible(currentScrollY <= 8 || scrollDifference < 0);
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [location.pathname]);

  if (!isMainMenu) {
    return null;
  }

  return (
    <nav
      className={`bottom-nav${isVisible ? "" : " bottom-nav-hidden"}`}
      aria-label="Main navigation"
      aria-hidden={!isVisible}
      inert={isLoading}
    >

      {items.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          tabIndex={isVisible ? undefined : -1}
          className={({ isActive }) =>
            `${isActive ? "bottom-active" : ""} ${item.path === "/ask" ? "ask-nav-item" : ""}`
          }
        >
          <FontAwesomeIcon icon={item.icon} className="mobile-fa-icon" aria-hidden="true" />
          <small>{item.label}</small>
        </NavLink>
      ))}

    </nav>
  );
}