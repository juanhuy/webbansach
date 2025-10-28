// src/context/ShopContext.jsx
import { createContext, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export const ShopContext = createContext();

const ShopContextProvider = (props) => {
  // ===== Config =====
  const currency = "$";
  const delivery_fee = 10;

  // Ưu tiên env, fallback localhost:3000 (backend)
  const backendUrl = useMemo(
    () => (import.meta.env.VITE_BACKEND_URL?.replace(/\/+$/, "") || "http://localhost:3000"),
    []
  );

  // 🔧 NEW: base cho tài nguyên tĩnh (ảnh)
  const assetBase = useMemo(() => {
    if (!backendUrl) return "";
    try {
      const u = new URL(backendUrl);
      // Loại bỏ mọi path (/api) → chỉ giữ origin
      return `${u.origin}/uploads/`;
    } catch {
      // Trường hợp backendUrl không phải absolute URL
      return `${String(backendUrl).replace(/\/+$/, "")}/uploads/`;
    }
  }, [backendUrl]);

  // 🔧 NEW: helper build URL ảnh an toàn
  const buildAssetUrl = (p) => {
    if (!p) return "";
    const s = String(p).trim();

    // Nếu đã là absolute URL thì giữ nguyên
    if (/^https?:\/\//i.test(s)) return s;

    // Bỏ slash đầu
    let clean = s.replace(/^\/+/, "");
    // Tránh double "uploads/"
    clean = clean.replace(/^uploads\/+/i, "");

    return `${assetBase}${clean}`;
  };

  // ===== State =====
  const [search, setSearch] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [cartItems, setCartItems] = useState({ session_id: null, items: [], total_price: 0 });
  const [products, setProducts] = useState([]);
  const [token, setToken] = useState(localStorage.getItem("token") || null);
  const [bestSeller, setBestSeller] = useState([]);
  const navigate = useNavigate();

  // ===== Helpers =====
  const getAuthHeaders = (rawToken) => {
    const tok = rawToken || localStorage.getItem("token") || "";
    return {
      token: tok,
      Authorization: tok ? `Bearer ${tok}` : undefined,
    };
  };

  const safeSetEmptyCart = () => setCartItems({ session_id: null, items: [], total_price: 0 });

  // =============================
  //            CART
  // =============================
  const addToCart = async (itemId, size) => {
    if (size === undefined) {
      toast.error("Select Product Size");
      return;
    }
    if (!token) {
      navigate("/login");
      return;
    }
    try {
      const product = await fetchProductById(itemId);
      if (Array.isArray(product?.inventory) && product.inventory.length) {
        const inventoryItem = product.inventory.find((inv) => inv.size === size);
        if (!inventoryItem) {
          toast.error("Size not available for this product");
          return;
        }
        const inventory_id = inventoryItem.inventory_id;
        const quantity = 1;

        const res = await axios.post(
          `${backendUrl}/api/cart/add`,
          { inventory_id, quantity },
          { headers: getAuthHeaders(token) }
        );

        if (res.data?.success) {
          toast.success("Product added to cart");
          await getUserCart(token);
        } else {
          toast.error(res.data?.message || "Failed to add to cart");
        }
        return;
      }
      toast.error("This product is not configured with inventory/size.");
    } catch (error) {
      console.error("Error adding to cart:", error?.response?.data || error.message);
      toast.error(error?.response?.data?.message || error.message);
    }
  };

  const updateQuantity = async (cart_item_id, quantity, quantityinventory) => {
    if (quantity > quantityinventory) {
      toast.error("Out of Stock");
      return;
    }
    if (!token) {
      navigate("/login");
      return;
    }
    try {
      const res = await axios.put(
        `${backendUrl}/api/cart/update`,
        { cart_item_id, quantity },
        { headers: getAuthHeaders(token) }
      );
      if (res.data?.success) {
        await getUserCart(token);
      } else {
        toast.error(res.data?.message || "Failed to update cart");
      }
    } catch (error) {
      console.error("Error updating cart item:", error?.response?.data || error.message);
      toast.error(error?.response?.data?.message || error.message);
    }
  };

  const removeFromCart = async (cart_item_id) => {
    if (!token) {
      navigate("/login");
      return;
    }
    try {
      const res = await axios.delete(`${backendUrl}/api/cart/${cart_item_id}`, {
        headers: getAuthHeaders(token),
      });
      if (res.data?.success) {
        toast.success("Product removed from cart");
        await getUserCart(token);
      } else {
        toast.error(res.data?.message || "Failed to remove from cart");
      }
    } catch (error) {
      console.error("Error removing cart item:", error?.response?.data || error.message);
      toast.error(error?.response?.data?.message || error.message);
    }
  };

  const getCartCount = () => {
    if (!cartItems?.items?.length) return 0;
    return cartItems.items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
  };

  const getCartAmount = () => {
    if (!cartItems?.items?.length) return 0;
    return cartItems.items.reduce((sum, item) => sum + Number(item.item_total || 0), 0);
  };

  const getUserCart = async (rawToken) => {
    const tok = rawToken || localStorage.getItem("token");
    if (!tok) {
      safeSetEmptyCart();
      return;
    }
    try {
      const res = await axios.get(`${backendUrl}/api/cart`, {
        headers: getAuthHeaders(tok),
      });
      if (res.data?.success) {
        setCartItems(res.data.cart || { session_id: null, items: [], total_price: 0 });
      } else {
        console.debug("Cart API non-success:", res.data);
        safeSetEmptyCart();
      }
    } catch (error) {
      const status = error?.response?.status;
      if (status === 401 || status === 403) {
        localStorage.removeItem("token");
        setToken(null);
        safeSetEmptyCart();
        console.debug("Cart unauthorized → cleared token, empty cart.");
        return;
      }
      console.error("Cart fetch error:", error?.response?.data || error.message);
      safeSetEmptyCart();
    }
  };

  // =============================
  //           PRODUCTS
  // =============================
  const getProductsData = async () => {
    try {
      const response = await axios.get(`${backendUrl}/api/products`);
      if (response.data?.success) {
        setProducts(response.data.products || []);
      } else {
        toast.error(response.data?.message || "Failed to load products");
      }
    } catch (error) {
      console.error(error?.response?.data || error.message);
      toast.error(error?.response?.data?.message || error.message);
    }
  };

  const getBestSeller = async () => {
    try {
      const response = await axios.get(`${backendUrl}/api/products/best-sellers`);
      if (response.data?.success) {
        setBestSeller(response.data.products || []);
      } else {
        toast.error(response.data?.message || "Failed to load best sellers");
      }
    } catch (error) {
      console.error(error?.response?.data || error.message);
      toast.error(error?.response?.data?.message || error.message);
    }
  };

  const fetchProducts = async ({ page, limit, category, subCategory, search }) => {
    try {
      let category_id;
      if (category && category.length > 0) {
        const categoryIds = [];
        if (category.includes("Men")) categoryIds.push(1);
        if (category.includes("Women")) categoryIds.push(2);
        if (category.includes("Kids")) categoryIds.push(3);
        if (categoryIds.length > 0) category_id = categoryIds.join(",");
      }

      const subCategoryParam = subCategory ? subCategory.join(",") : undefined;

      const url = new URL(`${backendUrl}/api/products/filterProducts`);
      if (page) url.searchParams.set("page", page);
      if (limit) url.searchParams.set("limit", limit);
      if (category_id) url.searchParams.set("category_id", category_id);
      if (subCategoryParam) url.searchParams.set("subCategory", subCategoryParam);
      if (search) url.searchParams.set("search", search);

      const res = await fetch(url.toString());
      const data = await res.json();

      if (!data?.success) {
        throw new Error(data?.message || "Failed to fetch products");
      }

      return {
        products: data.products,
        pagination: data.pagination,
      };
    } catch (error) {
      console.error("Error in fetchProducts:", error);
      throw error;
    }
  };

  const fetchProductById = async (productId) => {
    try {
      const res = await fetch(`${backendUrl}/api/products/${productId}`);
      const data = await res.json();

      if (!data?.success) {
        throw new Error(data?.message || "Failed to fetch product");
      }

      const product = data.product || {};
      const images = Array.isArray(product.images)
        ? product.images
            .map((img) => (typeof img === "string" ? img : img?.url))
            .filter(Boolean)
        : [];

      const inv = Array.isArray(product.inventory)
        ? product.inventory
        : Array.isArray(product.variants)
        ? product.variants
        : [];

      return {
        id: product.id ?? product.product_id,
        name: product.name ?? product.title ?? "",
        description: product.description ?? product.desc ?? "",
        inventory: inv.map((item) => ({
          inventory_id: item.id ?? item.inventory_id,
          size: item.size,
          price: item.price,
          quantity: item.quantity,
          available: item.available ?? (Number(item.quantity) > 0),
        })),
        image: images, // FE sẽ build URL bằng buildAssetUrl
        sizes: inv.map((item) => item.size).filter(Boolean),
        category: product.category?.name ?? product.category ?? product.category_id ?? null,
        subCategory: product.subCategory?.name ?? product.sub_category ?? product.sub_category_id ?? "",
        out_of_stock: !!(product.out_of_stock ?? product.is_out_of_stock),
        reviews_count: product.reviews_count ?? 0,
        small_image: product.small_image ?? product.thumbnail, // FE sẽ build URL
        price: product.price ?? null,
      };
    } catch (error) {
      console.error("Error in fetchProductById:", error);
      throw error;
    }
  };

  // =============================
  //           EFFECTS
  // =============================
  useEffect(() => {
    getProductsData();
    getBestSeller();
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem("token");
    if (!token && saved) {
      setToken(saved);
      getUserCart(saved);
    } else if (token) {
      getUserCart(token);
    } else {
      safeSetEmptyCart();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // ===== Context value =====
  const value = {
    // data
    products,
    bestSeller,
    cartItems,

    // config
    currency,
    delivery_fee,
    backendUrl,

    // 🔧 NEW: expose helpers ảnh
    buildAssetUrl,
    assetBase,

    // search ui state
    search,
    setSearch,
    showSearch,
    setShowSearch,

    // cart ops
    addToCart,
    updateQuantity,
    removeFromCart,
    getCartCount,
    getCartAmount,

    // auth token
    token,
    setToken,

    // navigation
    navigate,

    // product ops
    fetchProducts,
    fetchProductById,

    // manual set (nếu cần)
    setCartItems,
  };

  return <ShopContext.Provider value={value}>{props.children}</ShopContext.Provider>;
};

export default ShopContextProvider;
