import React from "react";
import { PanelLeftClose, Scale } from "lucide-react";
import Link from "next/link";

interface HeaderProps {
  toggleSidebar: () => void;
}

export const Header = ({ toggleSidebar }: HeaderProps) => {
  return (
    <header
      className="sticky top-0 z-10 flex items-center px-4 py-2.5"
      style={{
        background: "#FFFFFF",
        borderBottom: "1px solid #E9E9E7",
      }}
    >
      <div className="flex w-full items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={toggleSidebar}
            className="cursor-pointer rounded p-1.5 transition-colors"
            style={{ color: "#787774" }}
            aria-label="Toggle navigation"
            onMouseEnter={(e) =>
              (e.currentTarget.style.background = "#F7F7F5")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.background = "transparent")
            }
          >
            <PanelLeftClose size={18} />
          </button>

          <Link href="/" className="flex items-center gap-2 no-underline">
            <Scale className="h-4 w-4" style={{ color: "#D9730D" }} />
            <span
              className="hidden text-[14px] font-semibold sm:block"
              style={{ color: "#37352F" }}
            >
              Legal Workspace
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
};

export default Header;
