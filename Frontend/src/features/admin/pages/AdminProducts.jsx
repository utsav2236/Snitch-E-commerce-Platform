import React, { useEffect, useState } from "react";
import {
  fetchAdminProducts,
  fetchCategories,
  deleteAdminProduct,
} from "../service/admin.api";

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadProducts = async (searchQuery = "", categoryId = "") => {
    try {
      setLoading(true);
      setError("");
      const data = await fetchAdminProducts({
        search: searchQuery,
        category: categoryId,
      });
      setProducts(data.products || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load products.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const init = async () => {
      try {
        const [prodData, catData] = await Promise.all([
          fetchAdminProducts(),
          fetchCategories(),
        ]);
        setProducts(prodData.products || []);
        setCategories(catData.categories || []);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load catalog.");
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    loadProducts(search, selectedCategory);
  };

  const handleCategoryChange = (e) => {
    const nextCat = e.target.value;
    setSelectedCategory(nextCat);
    loadProducts(search, nextCat);
  };

  const handleDelete = async (product) => {
    if (
      !window.confirm(
        `Delete product "${product.title}"? This action cannot be undone.`,
      )
    ) {
      return;
    }

    try {
      setError("");
      setSuccess("");
      await deleteAdminProduct(product._id);
      setProducts((prev) => prev.filter((p) => p._id !== product._id));
      setSuccess(`Product "${product.title}" deleted.`);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete product.");
    }
  };

  const getTotalVariantStock = (variants = []) =>
    variants.reduce((sum, v) => sum + (Number(v.stock) || 0), 0);

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <p
            className="text-[10px] uppercase tracking-[0.24em] font-medium mb-2"
            style={{ color: "#C9A96E" }}
          >
            Catalog Oversight
          </p>
          <h1
            className="text-4xl font-light"
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              color: "#1b1c1a",
            }}
          >
            Products
          </h1>
          <div
            className="mt-4 w-14 h-px"
            style={{ backgroundColor: "#C9A96E" }}
          />
        </div>

        <form
          onSubmit={handleFilterSubmit}
          className="flex flex-wrap gap-2 items-center"
        >
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title or description..."
            className="w-full sm:w-56 px-4 py-2.5 text-xs bg-[#ffffff] border border-[#e4e2df] outline-none focus:border-[#C9A96E]"
          />
          <select
            value={selectedCategory}
            onChange={handleCategoryChange}
            className="w-full sm:w-44 px-3 py-2.5 text-xs bg-[#ffffff] border border-[#e4e2df] outline-none focus:border-[#C9A96E]"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.name}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="px-5 py-2.5 text-[10px] uppercase tracking-[0.2em] bg-[#1b1c1a] text-[#fbf9f6] hover:bg-[#745a27] transition-colors cursor-pointer"
          >
            Filter
          </button>
          {(search || selectedCategory) && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setSelectedCategory("");
                loadProducts("", "");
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
              Loading products...
            </p>
          </div>
        ) : products.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-sm text-[#7A6E63]">No products found.</p>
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
                    Seller
                  </th>
                  <th className="py-3.5 px-6 text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                    Category
                  </th>
                  <th className="py-3.5 px-6 text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                    Base Price
                  </th>
                  <th className="py-3.5 px-6 text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                    Variant Stock
                  </th>
                  <th className="py-3.5 px-6 text-right text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => {
                  const thumb =
                    product.images?.[0]?.url || "/snitch_editorial_warm.png";
                  const totalStock = getTotalVariantStock(product.variants);
                  return (
                    <tr
                      key={product._id}
                      className="border-b border-[#e4e2df] last:border-b-0"
                    >
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-14 bg-[#f5f3f0] border border-[#e4e2df] shrink-0 overflow-hidden">
                            <img
                              src={thumb}
                              alt={product.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="min-w-0 max-w-xs">
                            <p className="text-xs font-medium text-[#1b1c1a] truncate">
                              {product.title}
                            </p>
                            <p className="text-[11px] text-[#7A6E63] truncate">
                              {product.variants?.length || 0} variants
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <p className="text-xs text-[#1b1c1a]">
                          {product.seller?.storeName ||
                            product.seller?.fullname ||
                            "—"}
                        </p>
                        <p className="text-[11px] text-[#7A6E63]">
                          {product.seller?.email || ""}
                        </p>
                      </td>
                      <td className="py-4 px-6 text-xs text-[#4d463a]">
                        {product.category?.name || "Uncategorized"}
                      </td>
                      <td className="py-4 px-6 text-xs font-medium text-[#1b1c1a]">
                        {product.price?.currency || "INR"}{" "}
                        {Number(product.price?.amount || 0).toLocaleString(
                          "en-IN",
                        )}
                      </td>
                      <td className="py-4 px-6 text-xs text-[#4d463a]">
                        {totalStock} units
                      </td>
                      <td className="py-4 px-6 text-right">
                        <button
                          type="button"
                          onClick={() => handleDelete(product)}
                          className="px-3.5 py-1.5 text-[10px] uppercase tracking-[0.16em] border border-[#ba1a1a]/30 text-[#ba1a1a] hover:bg-[#ba1a1a] hover:text-white transition-colors cursor-pointer"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminProducts;
