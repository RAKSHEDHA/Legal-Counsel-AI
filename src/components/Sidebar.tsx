import React, { useEffect } from "react";
import { PanelLeftClose, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface SidebarProps {
  isOpen: boolean;
  toggle: () => void;
  children?: React.ReactNode;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, toggle, children }) => {
  // Close sidebar on escape key press
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) toggle();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isOpen, toggle]);

  return (
    <>
      {/* Sidebar */}
      <motion.div
        initial={false}
        animate={{
          x: isOpen ? 0 : -260,
          width: isOpen ? 260 : 0,
        }}
        transition={{ duration: 0.25, ease: "easeInOut" }}
        className={`fixed top-0 left-0 z-30 h-screen overflow-hidden md:sticky ${
          isOpen ? "flex" : "hidden md:flex"
        }`}
        style={{
          background: "#F7F7F5",
          borderRight: "1px solid #E9E9E7",
        }}
      >
        <div className="flex h-full w-[260px] flex-shrink-0 flex-col overflow-hidden">
          {/* Mobile close */}
          <div className="flex items-center justify-end p-3 md:hidden">
            <button
              onClick={toggle}
              className="cursor-pointer rounded p-1.5 transition-colors"
              style={{ color: "#787774" }}
              aria-label="Close sidebar"
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = "#E9E9E7")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background = "transparent")
              }
            >
              <X size={18} />
            </button>
          </div>
          <div className="flex-grow overflow-y-auto">{children}</div>
        </div>
      </motion.div>

      {/* Menu Toggle Button - Only show on mobile */}
      <button
        onClick={toggle}
        className={`fixed top-4 left-4 z-40 cursor-pointer rounded-md p-2 transition-all duration-300 md:hidden ${
          isOpen
            ? "pointer-events-none opacity-0"
            : "opacity-100"
        }`}
        style={{
          background: "#FFFFFF",
          border: "1px solid #E9E9E7",
          color: "#787774",
        }}
        aria-label="Toggle navigation"
      >
        <PanelLeftClose size={18} />
      </button>

      {/* Overlay Background - Only show on mobile */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-20 md:hidden"
            style={{ background: "rgba(55,53,47,0.4)", backdropFilter: "blur(2px)" }}
            onClick={toggle}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>
    </>
  );
};

export default Sidebar;
