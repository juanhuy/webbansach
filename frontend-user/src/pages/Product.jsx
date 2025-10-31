// src/pages/Product.jsx
import React, { useContext, useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { ShopContext } from "../context/ShopContext";
import RelatedProducts from "../components/RelatedProducts";
// ❗ Dùng api instance thay cho axios thường
import { api } from "../lib/api";
import { toast } from "react-toastify";
import "../styles/Product.css";

const Product = () => {
  const params = useParams();
  const rawId = (params.id ?? params.product_id ?? params.pid ?? "").toString().trim();

  const productId = useMemo(() => {
    if (!rawId) return null;
    const n = Number(rawId);
    return Number.isFinite(n) ? n : rawId;
  }, [rawId]);

  // LẤY buildAssetUrl TỪ CONTEXT
  const { addToCart, currency, backendUrl, fetchProductById, buildAssetUrl } = useContext(ShopContext);

  // ---- state ----
  const [productData, setProductData] = useState(null);
  const [image, setImage] = useState("");
  const [size, setSize] = useState("");
  const [activeTab, setActiveTab] = useState("description");
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState("");

  const safeName = productData?.name ?? "Product";

  // ===== EVENT LOGGING =====
  const viewStartRef = useRef(null);
  const MIN_DWELL_MS = 800;

  // ✔ Dùng api.post (tự gắn Authorization + withCredentials)
  const postEvent = async (payload) => {
    try {
      // baseURL đã là http://localhost:3000 trong api.js → chỉ cần path
      await api.post(`/api/events`, payload);
    } catch {
      // không chặn UI
    }
  };
  // ===== END EVENT LOGGING =====

  // ---- derive images, inventory, sizes, flags ----
  const invList = useMemo(() => {
    if (!productData) return [];
    const raw = productData.inventory ?? productData.product_inventories ?? [];
    return (Array.isArray(raw) ? raw : []).map((i) => ({
      size: i.size ?? i.Size ?? i.variant_size ?? null,
      price: Number(i.price ?? i.Price ?? i.unit_price ?? NaN),
      quantity: Number(i.quantity ?? i.qty ?? i.stock ?? 0),
      available:
        i.available !== undefined
          ? !!i.available
          : Number(i.quantity ?? i.qty ?? i.stock ?? 0) > 0,
    }));
  }, [productData]);

  const sizesList = useMemo(() => {
    if (!productData) return [];
    if (Array.isArray(productData.sizes) && productData.sizes.length > 0) return productData.sizes;
    const fromInv = Array.from(new Set(invList.map((x) => x.size).filter(Boolean)));
    return fromInv;
  }, [productData, invList]);

  const requiresSize = sizesList.length > 0;

  // DÙNG buildAssetUrl CHO DANH SÁCH ẢNH
  const imageList = useMemo(() => {
    if (!productData) return [];
    const out = [];
    if (productData.small_image) out.push(buildAssetUrl(productData.small_image));
    const imgs = Array.isArray(productData.image) ? productData.image : [];
    for (const it of imgs) {
      if (!it) continue;
      const path =
        typeof it === "string"
          ? it
          : it.url ?? it.image ?? it.image_url ?? it.path ?? null;
      if (path) out.push(buildAssetUrl(path));
    }
    return Array.from(new Set(out.filter(Boolean)));
  }, [productData, buildAssetUrl]);

  const firstImage = useMemo(() => imageList[0] ?? "", [imageList]);

  const getPriceBySize = useMemo(() => {
    return () => {
      try {
        if (invList.length) {
          if (requiresSize && size) {
            const item = invList.find((i) => i.size === size);
            if (item && Number.isFinite(item.price)) return Number(item.price);
          }
          const prices = invList.map((i) => i.price).filter((v) => Number.isFinite(v) && v >= 0);
          if (prices.length) return Math.min(...prices);
        }
        if (productData?.price != null) return Number(productData.price);
        return NaN;
      } catch {
        return NaN;
      }
    };
  }, [invList, requiresSize, size, productData]);

  const isOutOfStockForSize = (sz) => {
    const pick = sz ?? size;
    if (!invList.length) return !!productData?.out_of_stock;
    if (!pick) return false;
    const inv = invList.find((i) => i.size === pick);
    if (!inv) return true;
    return !inv.available || Number(inv.quantity || 0) <= 0;
  };

  // ---- data loaders ----
  const loadProduct = async (signal) => {
    try {
      setError("");
      const p = await fetchProductById(productId);
      if (signal?.aborted) return;

      const normalized = {
        ...p,
        id: p?.id ?? p?.product_id ?? p?.Product?.product_id ?? null,
        name: p?.name ?? p?.title ?? p?.Product?.name ?? "Unnamed",
        description: p?.description ?? p?.desc ?? "",
        price: p?.price ?? p?.min_price ?? p?.base_price ?? null,
        small_image: p?.small_image ?? p?.thumbnail ?? null,
        category:
          p?.category ?? p?.category_id ?? p?.Category?.display_text ?? p?.Category ?? null,
        category_id: p?.category_id ?? p?.Category?.category_id ?? null,
        subCategory: p?.subCategory ?? p?.subCategory_id ?? null,
        subCategory_id: p?.subCategory_id ?? p?.SubCategory?.subCategory_id ?? null,
        out_of_stock: !!(p?.out_of_stock ?? p?.stock === 0),
        image: p?.image ?? p?.images ?? [],
        inventory: p?.inventory ?? p?.product_inventories ?? [],
        sizes: p?.sizes ?? null,
      };

      setProductData(normalized);
      setImage(
        (normalized.small_image && buildAssetUrl(normalized.small_image)) ||
          (() => {
            const imgs = [];
            if (Array.isArray(normalized.image)) {
              for (const it of normalized.image) {
                const path =
                  typeof it === "string"
                    ? it
                    : it?.url ?? it?.image ?? it?.image_url ?? null;
                if (path) imgs.push(buildAssetUrl(path));
              }
            }
            return imgs[0] ?? "";
          })()
      );
      setSize("");
    } catch (e) {
      if (signal?.aborted) return;
      console.error(e);
      setError(e?.message || "Failed to load product");
      toast.error(e?.message || "Failed to load product");
    }
  };

  const loadReviews = async (signal) => {
    try {
      if (productId == null) return;
      // ✔ Dùng api.get với params (không cần tự build URL thủ công)
      const { data } = await api.get(`/api/reviews/list`, {
        signal,
        params: {
          product_id: productId,
          limit: 10,
          sort_by: "creation_at",
          sort_order: "DESC",
        },
      });
      setReviews(data?.success ? data.reviews || [] : []);
    } catch (e) {
      if (e?.name === "CanceledError") return;
      console.debug("reviews error:", e?.message);
      setReviews([]);
    }
  };

  useEffect(() => {
    if (productId == null) {
      setError("Missing product id");
      return;
    }
    const controller = new AbortController();
    loadProduct(controller.signal);
    loadReviews(controller.signal);
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId]);

  // ===== EVENT LOGGING – detail & view/dwell =====
  useEffect(() => {
    if (!productData?.id) return;
    viewStartRef.current = Date.now();

    postEvent({
      event_type: "detail",
      product_id: productData.id,
      source: "product_page",
    });

    return () => {
      const started = viewStartRef.current;
      if (!started) return;
      const dwell = Date.now() - started;
      if (dwell >= MIN_DWELL_MS) {
        postEvent({
          event_type: "view",
          product_id: productData.id,
          source: "product_page",
          dwell_ms: dwell,
        });
      }
      viewStartRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productData?.id]);
  // ===== END EVENT LOGGING =====

  // ---- Fallback UI ----
  if (!productData && !error) return <div className="p-6">Loading product…</div>;
  if (error) return <div className="p-6 text-red-600">Cannot load product: {error}</div>;

  // ---- render ----
  return (
    <div className="product-page">
      <div className="product-layout">
        {/* Left: Thumbnails + Main image */}
        <div className="flex-1 flex flex-col-reverse gap-3 sm:flex-row">
          <div className="thumbnail-list">
            {imageList.map((src, idx) => (
              <img
                key={idx}
                onClick={() => setImage(src)}
                src={src}
                className="thumbnail"
                alt={`${safeName}-${idx}`}
                onError={(e) => { e.currentTarget.src = "/placeholder.png"; }}
              />
            ))}
          </div>

          <div className="w-full sm:w-[80%]">
            {image ? (
              <img className="w-full h-auto" src={image} alt={safeName} onError={(e) => { e.currentTarget.src = "/placeholder.png"; }} />
            ) : firstImage ? (
              <img className="w-full h-auto" src={firstImage} alt={safeName} onError={(e) => { e.currentTarget.src = "/placeholder.png"; }} />
            ) : (
              <p>No image available</p>
            )}
          </div>
        </div>

        {/* Right: Product details */}
        <div className="flex-1">
          <h1 className="product-title">{safeName}</h1>

          <p className="product-price">
            {Number.isFinite(getPriceBySize())
              ? `${currency}${getPriceBySize().toFixed(2)}`
              : "—"}
          </p>

          <p className="product-desc">{productData?.description ?? ""}</p>

          {!!sizesList.length && (
            <div className="sizes-wrap">
              <div className="sizes-label">Sizes</div>
              <div className="sizes-grid">
                {sizesList.map((item, index) => {
                  const disabled = isOutOfStockForSize(item);
                  return (
                    <button
                      key={index}
                      onClick={() => !disabled && setSize(item)}
                      className={`size-btn ${item === size ? "active" : ""} ${disabled ? "disabled" : ""}`}
                      disabled={disabled}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <button
            onClick={async () => {
              await postEvent({
                event_type: "add_to_cart",
                product_id: productData?.id,
                source: "product_page",
                meta_json: size ? { size_selected: size } : null,
              });
              addToCart(productId, requiresSize ? size : null);
            }}
            className="add-btn"
            disabled={
              productData?.out_of_stock ||
              (requiresSize ? (!size || isOutOfStockForSize()) : false)
            }
          >
            {requiresSize && !size
              ? "SELECT SIZE"
              : requiresSize && isOutOfStockForSize()
              ? "OUT OF STOCK"
              : "ADD TO CART"}
          </button>
        </div>
      </div>

      <div className="mt-20">
        <div className="tabs">
          <button
            onClick={() => setActiveTab("description")}
            className={`tab-btn ${activeTab === "description" ? "active" : ""}`}
          >
            Description
          </button>
          <button
            onClick={() => setActiveTab("reviews")}
            className={`tab-btn ${activeTab === "reviews" ? "active" : ""}`}
          >
            Reviews ({reviews.length})
          </button>
        </div>

        <div className="tab-content">
          {activeTab === "description" ? (
            <p>{productData?.description ?? ""}</p>
          ) : (
            <div className="reviews-wrap">
              {reviews.length === 0 ? (
                <p>No reviews yet.</p>
              ) : (
                reviews.map((rv) => (
                  <div key={rv.review_id ?? `${rv.user_id}-${rv.creation_at}`} className="review-card">
                    <div className="review-head">
                      <p className="review-user">User #{rv.user_id}</p>
                      <p className="review-date">
                        {rv.creation_at ? new Date(rv.creation_at).toLocaleString() : ""}
                      </p>
                    </div>
                    <div className="review-rate">Rating: {rv.rate}/5</div>
                    <p className="review-content">{rv.content}</p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      <RelatedProducts
        category={
          productData?.category_id ??
          productData?.category?.category_id ??
          productData?.category ??
          null
        }
        subCategory={
          productData?.subCategory_id ??
          productData?.subCategory?.subCategory_id ??
          productData?.subCategory ??
          null
        }
        productId={productId}
        onItemClick={(pid, index) =>
          postEvent({
            event_type: "click_reco",
            product_id: pid,
            source: "pd_similar",
            position: (index ?? 0) + 1,
          })
        }
      />
    </div>
  );
};

export default Product;
