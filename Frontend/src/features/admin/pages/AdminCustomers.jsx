import React, { useEffect, useState } from "react";
import { fetchCustomers, deleteCustomer } from "../service/admin.api";

const AdminCustomers = () => {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadCustomers = async (query = "") => {
    try {
      setLoading(true);
      setError("");
      const data = await fetchCustomers(query);
      setCustomers(data.customers || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load customers.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers("");
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    loadCustomers(search);
  };

  const handleDelete = async (customer) => {
    if (
      !window.confirm(
        `Delete customer "${customer.fullname}" (${customer.email})? This cannot be undone.`,
      )
    ) {
      return;
    }

    try {
      setError("");
      setSuccess("");
      await deleteCustomer(customer._id);
      setCustomers((prev) => prev.filter((c) => c._id !== customer._id));
      setSuccess(`Customer "${customer.fullname}" deleted.`);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete customer.");
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <p
            className="text-[10px] uppercase tracking-[0.24em] font-medium mb-2"
            style={{ color: "#C9A96E" }}
          >
            Customer Directory
          </p>
          <h1
            className="text-4xl font-light"
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              color: "#1b1c1a",
            }}
          >
            Customers
          </h1>
          <div
            className="mt-4 w-14 h-px"
            style={{ backgroundColor: "#C9A96E" }}
          />
        </div>

        <form onSubmit={handleSearch} className="flex gap-2 w-full md:w-auto">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or email..."
            className="flex-1 md:w-64 px-4 py-2.5 text-xs bg-[#ffffff] border border-[#e4e2df] outline-none focus:border-[#C9A96E]"
          />
          <button
            type="submit"
            className="px-5 py-2.5 text-[10px] uppercase tracking-[0.2em] bg-[#1b1c1a] text-[#fbf9f6] hover:bg-[#745a27] transition-colors cursor-pointer"
          >
            Search
          </button>
          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                loadCustomers("");
              }}
              className="px-4 py-2.5 text-[10px] uppercase tracking-[0.2em] border border-[#e4e2df] bg-[#ffffff] text-[#7A6E63] hover:text-[#1b1c1a] cursor-pointer"
            >
              Reset
            </button>
          )}
        </form>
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
              Loading customers...
            </p>
          </div>
        ) : customers.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-sm text-[#7A6E63]">No customers found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#e4e2df] bg-[#f5f3f0]/60">
                  <th className="py-3.5 px-6 text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                    Name
                  </th>
                  <th className="py-3.5 px-6 text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                    Email
                  </th>
                  <th className="py-3.5 px-6 text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                    Contact
                  </th>
                  <th className="py-3.5 px-6 text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                    Joined
                  </th>
                  <th className="py-3.5 px-6 text-right text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {customers.map((customer) => (
                  <tr
                    key={customer._id}
                    className="border-b border-[#e4e2df] last:border-b-0"
                  >
                    <td className="py-4 px-6 text-xs font-medium text-[#1b1c1a]">
                      {customer.fullname}
                    </td>
                    <td className="py-4 px-6 text-xs text-[#4d463a]">
                      {customer.email}
                    </td>
                    <td className="py-4 px-6 text-xs text-[#7A6E63]">
                      {customer.contact || "—"}
                    </td>
                    <td className="py-4 px-6 text-xs text-[#7A6E63]">
                      {customer.createdAt
                        ? new Date(customer.createdAt).toLocaleDateString()
                        : "—"}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(customer)}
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

export default AdminCustomers;
