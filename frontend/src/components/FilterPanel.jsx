import "./FilterPanel.css";

function FilterPanel({ filters, onChange, onClear }) {
    return (
        <div className="filter-panel">
            <div className="filter-group">
                <label>Date</label>
                <input
                    type="date"
                    value={filters.date || ""}
                    onChange={(e) => onChange("date", e.target.value)}
                    className="filter-input"
                />
            </div>
            <div className="filter-group">
                <label>Time</label>
                <select
                    value={filters.start_time || ""}
                    onChange={(e) => onChange("start_time", e.target.value)}
                    className="filter-input"
                >
                    <option value="">Any Time</option>
                    <option value="06:00">6:00 AM</option>
                    <option value="07:00">7:00 AM</option>
                    <option value="08:00">8:00 AM</option>
                    <option value="09:00">9:00 AM</option>
                    <option value="10:00">10:00 AM</option>
                    <option value="11:00">11:00 AM</option>
                    <option value="12:00">12:00 PM</option>
                    <option value="13:00">1:00 PM</option>
                    <option value="14:00">2:00 PM</option>
                    <option value="15:00">3:00 PM</option>
                    <option value="16:00">4:00 PM</option>
                    <option value="17:00">5:00 PM</option>
                    <option value="18:00">6:00 PM</option>
                    <option value="19:00">7:00 PM</option>
                </select>
            </div>
            <div className="filter-group">
                <label>Min Price (₹)</label>
                <input
                    type="number"
                    placeholder="0"
                    value={filters.min_price || ""}
                    onChange={(e) => onChange("min_price", e.target.value)}
                    className="filter-input"
                />
            </div>
            <div className="filter-group">
                <label>Max Price (₹)</label>
                <input
                    type="number"
                    placeholder="1000"
                    value={filters.max_price || ""}
                    onChange={(e) => onChange("max_price", e.target.value)}
                    className="filter-input"
                />
            </div>
            <button className="btn btn-outline" onClick={onClear} style={{ alignSelf: "flex-end" }}>
                Clear Filters
            </button>
        </div>
    );
}

export default FilterPanel;
