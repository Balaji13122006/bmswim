import { useState } from "react";
import "./BookingForm.css";

function BookingForm({ pool, slot, date, onSubmit, loading }) {
    const [form, setForm] = useState({
        customer_name: "",
        phone: "",
        number_of_people: "1",
        special_requests: "",
    });
    const [errors, setErrors] = useState({});

    const validate = () => {
        const errs = {};
        if (!form.customer_name.trim() || form.customer_name.trim().length < 2) {
            errs.customer_name = "Name must be at least 2 characters.";
        }
        if (!form.phone.trim() || !/^[0-9+\-\s()]+$/.test(form.phone.trim())) {
            errs.phone = "Enter a valid phone number.";
        }
        const np = Number(form.number_of_people);
        if (!np || np < 1 || np > 100) {
            errs.number_of_people = "Must be between 1 and 100.";
        }
        setErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
        if (errors[e.target.name]) {
            setErrors({ ...errors, [e.target.name]: undefined });
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!validate()) return;
        onSubmit({
            pool_id: pool.id,
            time_slot_id: slot.id,
            customer_name: form.customer_name.trim(),
            phone: form.phone.trim(),
            number_of_people: Number(form.number_of_people),
            special_requests: form.special_requests.trim(),
        });
    };

    return (
        <form className="booking-form" onSubmit={handleSubmit}>
            <div className="form-group">
                <label>Full Name *</label>
                <input
                    type="text"
                    name="customer_name"
                    value={form.customer_name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    className={errors.customer_name ? "input-error" : ""}
                />
                {errors.customer_name && <span className="field-error">{errors.customer_name}</span>}
            </div>

            <div className="form-group">
                <label>Phone Number *</label>
                <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="e.g., 9876543210"
                    className={errors.phone ? "input-error" : ""}
                />
                {errors.phone && <span className="field-error">{errors.phone}</span>}
            </div>

            <div className="form-group">
                <label>Number of People *</label>
                <input
                    type="number"
                    name="number_of_people"
                    value={form.number_of_people}
                    onChange={handleChange}
                    min="1"
                    max="100"
                    className={errors.number_of_people ? "input-error" : ""}
                />
                {errors.number_of_people && <span className="field-error">{errors.number_of_people}</span>}
            </div>

            <div className="form-group">
                <label>Special Requests (optional)</label>
                <textarea
                    name="special_requests"
                    value={form.special_requests}
                    onChange={handleChange}
                    placeholder="Any special requirements..."
                    rows={3}
                    maxLength={500}
                />
            </div>

            <button type="submit" className="btn btn-primary submit-btn" disabled={loading}>
                {loading ? "Booking..." : "Confirm Booking"}
            </button>
        </form>
    );
}

export default BookingForm;
