import React, { useEffect, useState } from "react";
import { fetchReviews, deleteReview } from "../service/admin.api";

const AdminReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadReviews = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await fetchReviews();
      setReviews(data.reviews || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load reviews.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const handleDelete = async (review) => {
    if (!window.confirm("Delete this customer review?")) {
      return;
    }

    try {
      setError("");
      setSuccess("");
      await deleteReview(review._id);
      setReviews((prev) => prev.filter((r) => r._id !== review._id));
      setSuccess("Review deleted.");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete review.");
    }
  };

  const renderStars = (rating = 0) => {
    const count = Math.max(0, Math.min(5, Number(rating) || 0));
    return (
      <span className="tracking-widest text-xs" style={{ color: "#C9A96E" }}>
        {"★".repeat(count)}
        <span style={{ color: "#e4e2df" }}>{"★".repeat(5 - count)}</span>
      </span>
    );
  };

  return (
    <div className="space-y-8">
      <div>
        <p
          className="text-[10px] uppercase tracking-[0.24em] font-medium mb-2"
          style={{ color: "#C9A96E" }}
        >
          Feedback Moderation
        </p>
        <h1
          className="text-4xl font-light"
          style={{
            fontFamily: "'Cormorant Garamond', serif",
            color: "#1b1c1a",
          }}
        >
          Reviews
        </h1>
        <div
          className="mt-4 w-14 h-px"
          style={{ backgroundColor: "#C9A96E" }}
        />
      </div>

      {error && (
        <div
          className="px-4 py-3 text-xs border"
          style={{
            color: "#ba1a1a",
            backgroundColor: "rgba(186, 26, 26, 0.06)",
            borderColor: "rgba(186, 26, 26, 0.25)",
          }}
        >
          {error}
        </div>
      )}

      {success && (
        <div
          className="px-4 py-3 text-xs border"
          style={{
            color: "#5a4312",
            backgroundColor: "rgba(201, 169, 110, 0.14)",
            borderColor: "#C9A96E",
          }}
        >
          {success}
        </div>
      )}

      <div className="bg-[#ffffff] border border-[#e4e2df]">
        {loading ? (
          <div className="py-16 text-center">
            <p
              className="text-[10px] uppercase tracking-[0.22em] animate-pulse"
              style={{ color: "#B5ADA3" }}
            >
              Loading reviews...
            </p>
          </div>
        ) : reviews.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-sm text-[#7A6E63]">No reviews submitted yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#e4e2df] bg-[#f5f3f0]/60">
                  <th className="py-3.5 px-6 text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                    Product
                  </th>
                  <th className="py-3.5 px-6 text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                    Customer
                  </th>
                  <th className="py-3.5 px-6 text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                    Rating
                  </th>
                  <th className="py-3.5 px-6 text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                    Comment
                  </th>
                  <th className="py-3.5 px-6 text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                    Date
                  </th>
                  <th className="py-3.5 px-6 text-right text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {reviews.map((review) => (
                  <tr
                    key={review._id}
                    className="border-b border-[#e4e2df] last:border-b-0 align-top"
                  >
                    <td className="py-4 px-6 text-xs font-medium text-[#1b1c1a]">
                      {review.product?.title || "Deleted Product"}
                    </td>
                    <td className="py-4 px-6">
                      <p className="text-xs font-medium text-[#1b1c1a]">
                        {review.customer?.fullname || "Unknown"}
                      </p>
                      <p className="text-[11px] text-[#7A6E63]">
                        {review.customer?.email || "—"}
                      </p>
                    </td>
                    <td className="py-4 px-6 whitespace-nowrap">
                      {renderStars(review.rating)}
                      <span className="ml-2 text-[11px] text-[#7A6E63]">
                        ({review.rating}/5)
                      </span>
                    </td>
                    <td className="py-4 px-6 text-xs text-[#4d463a] max-w-md">
                      {review.comment || "—"}
                    </td>
                    <td className="py-4 px-6 text-xs text-[#7A6E63] whitespace-nowrap">
                      {review.createdAt
                        ? new Date(review.createdAt).toLocaleDateString()
                        : "—"}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(review)}
                        className="px-3.5 py-1.5 text-[10px] uppercase tracking-[0.16em] border border-[#ba1a1a]/30 text-[#ba1a1a] hover:bg-[#ba1a1a] hover:text-white transition-colors cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminReviews;
