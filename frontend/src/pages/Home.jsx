import { useState, useEffect, useCallback } from "react";
import SearchBar from "../components/SearchBar";
import FilterPanel from "../components/FilterPanel";
import PoolCard from "../components/PoolCard";
import { fetchPools } from "../api/api";
import "./Home.css";

function Home() {
    const [pools, setPools] = useState([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [filters, setFilters] = useState({
        date: "",
        start_time: "",
        min_price: "",
        max_price: "",
    });

    const pageSize = 12;

    const loadPools = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const params = { search: search || undefined, page, page_size: pageSize };
            if (filters.date) params.date = filters.date;
            if (filters.start_time) params.start_time = filters.start_time;
            if (filters.min_price) params.min_price = Number(filters.min_price);
            if (filters.max_price) params.max_price = Number(filters.max_price);

            const data = await fetchPools(params);
            setPools(data.pools);
            setTotal(data.total);
        } catch (err) {
            setError("Failed to load pools. Is the backend running?");
        } finally {
            setLoading(false);
        }
    }, [search, filters, page]);

    useEffect(() => {
        loadPools();
    }, [loadPools]);

    const handleSearch = (query) => {
        setSearch(query);
        setPage(1);
    };

    const handleFilterChange = (key, value) => {
        setFilters((prev) => ({ ...prev, [key]: value }));
        setPage(1);
    };

    const clearFilters = () => {
        setFilters({ date: "", start_time: "", min_price: "", max_price: "" });
        setSearch("");
        setPage(1);
    };

    const totalPages = Math.ceil(total / pageSize);

    return (
        <div className="page home-page">
            <h1 className="page-title">Find Your Perfect Pool</h1>
            <p className="page-subtitle">Browse, search, and book swimming pools near you.</p>

            <SearchBar onSearch={handleSearch} />
            <FilterPanel filters={filters} onChange={handleFilterChange} onClear={clearFilters} />

            {error && <div className="error-msg">{error}</div>}

            {loading ? (
                <div className="loading">Loading pools...</div>
            ) : pools.length === 0 ? (
                <div className="empty-state">
                    <p>No pools found. Try adjusting your search or filters.</p>
                </div>
            ) : (
                <>
                    <p className="results-count">{total} pool{total !== 1 ? "s" : ""} found</p>
                    <div className="pool-grid">
                        {pools.map((pool) => (
                            <PoolCard key={pool.id} pool={pool} />
                        ))}
                    </div>

                    {totalPages > 1 && (
                        <div className="pagination">
                            <button
                                className="btn btn-outline"
                                disabled={page <= 1}
                                onClick={() => setPage((p) => p - 1)}
                            >
                                Previous
                            </button>
                            <span className="page-info">Page {page} of {totalPages}</span>
                            <button
                                className="btn btn-outline"
                                disabled={page >= totalPages}
                                onClick={() => setPage((p) => p + 1)}
                            >
                                Next
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}

export default Home;
