import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Link, useLocation, useNavigate } from "react-router-dom";

interface NavbarProps {
  onScrollToAbout?: () => void;
}

const MENU_ITEMS = [
  { num: "01", label: "Home", to: "/", hash: "" },
  { num: "02", label: "Projects", to: "/projects", hash: "" },
  { num: "03", label: "About", to: "/", hash: "#about-me" },
];

const MenuLinkRow: React.FC<{
  num: string;
  label: string;
  delay: number;
  isOpen: boolean;
  onSelect: () => void;
}> = ({ num, label, delay, isOpen, onSelect }) => {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      className="km-menu-row"
      initial={{ opacity: 0.001, y: -40 }}
      animate={isOpen ? { opacity: 1, y: 0 } : { opacity: 0.001, y: -40 }}
      transition={{
        delay: isOpen ? delay : 0,
        duration: 0.5,
        ease: [0.5, 0, 0.09, 1.02],
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onSelect}
    >
      <div className="km-menu-row-inner">
        <span className="km-menu-num">{num}</span>
        <div className="km-menu-swap">
          <motion.div
            animate={{ y: hovered ? "-50%" : "0%" }}
            transition={{ duration: 0.35, ease: [0.25, 0.1, 0.25, 1] }}
            style={{ display: "flex", flexDirection: "column" }}
          >
            <span className="km-menu-label">{label}</span>
            <span className="km-menu-label" aria-hidden="true">
              {label}
            </span>
          </motion.div>
        </div>
      </div>
      <div className="km-menu-divider" />
    </motion.div>
  );
};

export const Navbar: React.FC<NavbarProps> = ({ onScrollToAbout }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [menuHovered, setMenuHovered] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Close menu on browser back/forward navigation
  useEffect(() => {
    const onPopState = () => setIsOpen(false);
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // Lock body scroll when menu is open (Stop Scroll component behavior)
  useEffect(() => {
    if (isOpen) {
      document.documentElement.classList.add("lenis-stopped");
      document.body.style.overflow = "hidden";
    } else {
      document.documentElement.classList.remove("lenis-stopped");
      document.body.style.overflow = "";
    }
    return () => {
      document.documentElement.classList.remove("lenis-stopped");
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const handleNavClick = (to: string, hash: string) => {
    setIsOpen(false);
    if (hash === "#about-me") {
      if (location.pathname === "/") {
        setTimeout(() => {
          onScrollToAbout?.();
        }, 350);
      } else {
        navigate("/#about-me");
      }
      return;
    }
    if (location.pathname === to) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      navigate(to);
    }
  };

  const navTransition = isOpen
    ? { duration: 0.6, delay: 0.1, ease: [0.5, 0, 0.09, 1.02] as const }
    : { duration: 0.65, delay: 0, ease: [0.7, 0, 0.25, 1] as const };

  const textColor = isOpen ? "var(--cream)" : "var(--ink)";
  const btnText = isOpen ? "Close" : "Menu";

  return (
    <motion.nav
      className={`km-nav ${isOpen ? "km-nav--open" : "km-nav--closed"}`}
      initial={false}
      animate={{ height: isOpen ? "100vh" : 50 }}
      transition={navTransition}
    >
      {/* Expanding dark backdrop */}
      <motion.div
        className="km-nav-bg"
        initial={false}
        animate={
          isOpen
            ? { height: "100vh", top: 0 }
            : { height: "1vh", top: -14 }
        }
        transition={navTransition}
      />

      {/* Top Bar */}
      <div className="km-nav-top">
        <div className="km-nav-brand" style={{ color: textColor }}>
          <Link
            to="/"
            className="km-nav-brand-link"
            onClick={() => setIsOpen(false)}
          >
            Azzam Daniswara
          </Link>
        </div>

        <div className="km-nav-role">
          <p
            className="preset-body-upper"
            style={{
              opacity: 0.7,
              color: textColor,
              transition: "color 0.25s ease",
            }}
          >
            Web developer
          </p>
        </div>

        <div className="km-nav-right">
          <p
            className="preset-body-upper km-nav-tz"
            style={{
              opacity: 0.7,
              color: textColor,
              transition: "color 0.25s ease",
            }}
          >
            GMT+7
          </p>

          <button
            type="button"
            className="km-nav-menu-btn"
            aria-expanded={isOpen}
            aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
            onClick={() => setIsOpen((prev) => !prev)}
            onMouseEnter={() => setMenuHovered(true)}
            onMouseLeave={() => setMenuHovered(false)}
          >
            <motion.div
              className="km-nav-menu-track"
              animate={{ y: menuHovered ? "-50%" : "0%" }}
              transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
            >
              <span
                className="preset-body-upper"
                style={{
                  color: textColor,
                  textAlign: "end",
                  width: "100%",
                  display: "block",
                }}
              >
                {btnText}
              </span>
              <span
                className="preset-body-upper"
                aria-hidden="true"
                style={{
                  color: textColor,
                  textAlign: "end",
                  width: "100%",
                  display: "block",
                }}
              >
                {btnText}
              </span>
            </motion.div>
          </button>
        </div>
      </div>

      {/* Expanded Menu Links */}
      <div
        className="km-nav-links"
        style={{
          pointerEvents: isOpen ? "auto" : "none",
          visibility: isOpen ? "visible" : "hidden",
        }}
      >
        {isOpen &&
          MENU_ITEMS.map((item, idx) => (
            <MenuLinkRow
              key={item.num}
              num={item.num}
              label={item.label}
              delay={0.45 + idx * 0.1}
              isOpen={isOpen}
              onSelect={() => handleNavClick(item.to, item.hash)}
            />
          ))}
      </div>
    </motion.nav>
  );
};
