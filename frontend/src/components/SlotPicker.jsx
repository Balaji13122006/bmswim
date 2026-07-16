import "./SlotPicker.css";

function SlotPicker({ slots, selectedSlotId, onSelect }) {
    if (!slots || slots.length === 0) {
        return <p className="no-slots">No available slots for this date.</p>;
    }

    return (
        <div className="slot-picker">
            <h3>Available Time Slots</h3>
            <div className="slot-grid">
                {slots.map((slot) => {
                    const isFull = slot.available_slots === 0;
                    const isSelected = selectedSlotId === slot.id;
                    return (
                        <button
                            key={slot.id}
                            className={`slot-btn ${isSelected ? "selected" : ""} ${isFull ? "full" : ""}`}
                            disabled={isFull}
                            onClick={() => onSelect(slot)}
                        >
                            <span className="slot-time">{slot.start_time} - {slot.end_time}</span>
                            <span className="slot-avail">{slot.available_slots} slots left</span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

export default SlotPicker;
