// @author Malaz al Mahdi

import { NavLink } from "react-router-dom";

const buttons = [
  { label: "Diseases", path: "/diseases" },
  { label: "Analysis", path: "/Analysis"   },
  { label: "Database", path: "/database" },
];

export default function Sidebar() {
  return (
      <div className="absolute bottom-8 left-8 flex flex-col gap-4 z-20">

      {buttons.map((b) => (
        <NavLink
          key={b.label}
          to={b.path}
          className={({ isActive }) =>
            `w-40 rounded-xl border-2 px-4 py-2 text-center
             ${isActive ? "bg-gray-200 border-gray-700" : "border-gray-500 hover:bg-gray-100"}`
          }
        >
          {b.label}
        </NavLink>
      ))}
    </div>
  );
}

