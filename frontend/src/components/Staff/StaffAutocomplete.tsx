import { useState } from "react";

function StaffAutocomplete({ staffs, currentUser, setCurrentUser }) {
  const [search, setSearch] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [highlightIndex, setHighlightIndex] = useState(0);

  const filteredStaffs = staffs.filter(staff =>
    staff.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleSelect = (staff) => {
    setCurrentUser({ ...currentUser, staff_id: staff.id });
    setSearch(staff.name);
    setIsOpen(false);
  };

  const handleKeyDown = (e) => {
    if (!isOpen) return;

    if (e.key === "ArrowDown") {
      setHighlightIndex((prev) =>
        prev < filteredStaffs.length - 1 ? prev + 1 : prev
      );
    } else if (e.key === "ArrowUp") {
      setHighlightIndex((prev) => (prev > 0 ? prev - 1 : 0));
    } else if (e.key === "Enter") {
      handleSelect(filteredStaffs[highlightIndex]);
    }
  };

  return (
    <div className="relative w-full">
      <input
        type="text"
        placeholder="Rechercher un staff..."
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setIsOpen(true);
          setHighlightIndex(0);
        }}
        onFocus={() => setIsOpen(true)}
        onKeyDown={handleKeyDown}
        className="w-full px-3 py-2 border rounded-lg"
      />

      {isOpen && filteredStaffs.length > 0 && (
        <ul className="absolute z-10 w-full bg-white border rounded-lg max-h-60 overflow-y-auto shadow-lg mt-1">
          {filteredStaffs.map((staff, index) => (
            <li
              key={staff.id}
              onClick={() => handleSelect(staff)}
              className={`px-3 py-2 cursor-pointer ${
                index === highlightIndex ? "bg-blue-500 text-white" : ""
              }`}
              onMouseEnter={() => setHighlightIndex(index)}
            >
              {staff.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default StaffAutocomplete;
