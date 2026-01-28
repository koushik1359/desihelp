import React, { useState, useEffect } from "react";
import MapModal from "../../forms/AddForm/MapModal";
import { FaLocationDot } from "react-icons/fa6";
import { baseUrl } from "../../Config/env";

const FilterSidebar = ({ onApplyFilters, categoryId = 4 }) => {
  const [commonFilters, setCommonFilters] = useState({});
  const [categoryFilters, setCategoryFilters] = useState([]);

  // 🔹 All applied filters (sent to backend)
  const [selectedFilters, setSelectedFilters] = useState({});

  // 🔹 Label shown on UI per location field
  const [locationLabel, setLocationLabel] = useState({});

  // 🔹 Map modal control
  const [mapVisible, setMapVisible] = useState(false);
  const [activeLocationField, setActiveLocationField] = useState(null);
  const [loadingLocation, setLoadingLocation] = useState(false);

  // 🔥 Load category filters
  useEffect(() => {
    if (!categoryId) return;

    fetch(`${baseUrl}/categories/filters/${categoryId}`)
      .then((res) => res.json())
      .then((data) => {
        setCommonFilters(data.data.common_filters || {});
        setCategoryFilters(data.data.filters || []);
        setSelectedFilters({});
        setLocationLabel({});
      })
      .catch(console.error);
  }, [categoryId]);

  // 🔹 Normal (non-location) field update
  const updateField = (field, value) => {
    setSelectedFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // 🔹 Apply filters
  const handleApply = () => {
    console.log("APPLIED FILTERS:", selectedFilters);
    onApplyFilters(selectedFilters);
  };

  return (
    <>
      <aside className="filter-sidebar">
        <div className="filter-header">
          <h3>Filter Listings</h3>
        </div>

        {/* ================= COMMON FILTERS ================= */}

        {commonFilters?.max_price && (
          <div className="filter-section">
            <label>Max Price</label>
            <div className="price-range">
              <input
                type="range"
                min={commonFilters.max_price.min}
                max={commonFilters.max_price.max}
                step={commonFilters.max_price.step}
                value={selectedFilters.max_price || 0}
                onChange={(e) =>
                  updateField("max_price", e.target.value)
                }
              />
              <span>₹{selectedFilters.max_price || 0}</span>
            </div>
          </div>
        )}

        {commonFilters?.recently_added && (
          <div className="filter-section">
            <label>Recently Added</label>
            <button
              type="button"
              className={`filter-btn full-btn ${
                selectedFilters.recently_added ? "active" : ""
              }`}
              onClick={() =>
                updateField(
                  "recently_added",
                  !selectedFilters.recently_added
                )
              }
            >
              {selectedFilters.recently_added
                ? "Showing Recent"
                : "Show Recent"}
            </button>
          </div>
        )}

        {/* ================= CATEGORY FILTERS ================= */}

        {categoryFilters.map((field) => (
          <div className="filter-section" key={field.field_name}>
            <label>{field.label}</label>

            {/* TEXT */}
            {field.type === "text" && (
              <input
                type="text"
                className="filter-text"
                placeholder={field.placeholder}
                onChange={(e) =>
                  updateField(field.field_name, e.target.value)
                }
              />
            )}

            {/* NUMBER */}
            {field.type === "number" && (
              <input
                type="number"
                className="filter-text"
                onChange={(e) =>
                  updateField(field.field_name, e.target.value)
                }
              />
            )}

             {/* NUMBER */}
            {field.type === "date" && (
              <input
                type="date"
                className="filter-text"
                onChange={(e) =>
                  updateField(field.field_name, e.target.value)
                }
              />
            )}

            {/* SELECT */}
            {field.type === "select" && (
              <select
                className="filter-select"
                onChange={(e) =>
                  updateField(field.field_name, e.target.value)
                }
              >
                <option value="">Select {field.label}</option>
                {field.options?.map((opt, i) => (
                  <option key={i} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            )}

            {/* CHECKBOX */}
            {field.type === "checkbox" && (
              <div className="checkbox-group">
                {field.options?.map((opt, i) => (
                  <label key={i} className="checkbox-item">
                    <input
                      type="checkbox"
                      onChange={() =>
                        updateField(field.field_name, opt)
                      }
                    />{" "}
                    {opt}
                  </label>
                ))}
              </div>
            )}

            {/* 📍 LOCATION FIELD (FIXED) */}
            {field.type === "location" && (
              <button
                type="button"
                className="filter-btn location-btn"
                onClick={() => {
                  setActiveLocationField(field.field_name);
                  setMapVisible(true);
                }}
              >
                <FaLocationDot /> {" "}
                {locationLabel[field.field_name] ? (
                  <span className="location-selected">
                    {locationLabel[field.field_name]}
                  </span>) : ` Select ${field.label}`
                }
              </button>
            )}
          </div>
        ))}

        <button className="view-btn" onClick={handleApply}>
          Apply Filters
        </button>
      </aside>

      {/* ================= MAP MODAL ================= */}
      {mapVisible && activeLocationField && (
        <MapModal
          setMapVisible={setMapVisible}

          // ✅ Set address per field
          setAddress={(addr) => {
            setLocationLabel((prev) => ({
              ...prev,
              [activeLocationField]: addr,
            }));
          }}

          // ✅ Set lat/lng per field
          setMarkerPosition={(pos) => {
            const [lat, lng] = pos;
            setSelectedFilters((prev) => ({
              ...prev,
              [activeLocationField]: { lat, lng },
            }));
          }}

          setLoadingLocation={setLoadingLocation}
        />
      )}
    </>
  );
};

export default FilterSidebar;
