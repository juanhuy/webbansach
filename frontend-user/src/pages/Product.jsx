// src/pages/Product.jsx
import React, { useContext, useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { ShopContext } from "../context/ShopContext";
import RelatedProducts from "../components/RelatedProducts";
import axios from "axios";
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

  const { addToCart, currency, backendUrl, fetchProductById } = useContext(ShopContext);

  // ---- URL helpers ----
  const baseImageUrl = useMemo(() => {
    const base = (backendUrl || "").replace(/\/+$/, "");
    return `${base}/uploads/`;
  }, [backendUrl]);

  const asUrl = (p) => {
    if (!p) return "";
    const s = String(p);
    return /^https?:\/\//i.test(s) ? s : `${baseImageUrl}${s.replace(/^\/+/, "")}`;
  };

  // ---- state ----
  const [productData, setProductData] = useState(null);
  const [image, setImage] = useState("");
  const [size, setSize] = useState("");
  const [activeTab, setActiveTab] = useState("description");
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState("");

  // ---- derive images, inventory, sizes, flags from productData (dù backend trả tên khác nhau vẫn chạy) ----
  const invList = useMemo(() => {
    if (!productData) return [];
    // backend có thể trả inventory hoặc product_inventories
    const raw = productData.inventory ?? productData.product_inventories ?? [];
    // Chuẩn hoá mỗi item: { size, price, quantity, available }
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

  const imageList = useMemo(() => {
    if (!productData) return [];
    const out = [];

    // small_image (nếu có)
    if (productData.small_image) out.push(asUrl(productData.small_image));

    // Trường image có thể: string[], [{url}], [{image}], [{image_url}]
    const imgs = Array.isArray(productData.image) ? productData.image : [];
    for (const it of imgs) {
      if (!it) continue;
      const path =
        typeof it === "string"
          ? it
          : it.url ?? it.image ?? it.image_url ?? it.path ?? null;
      if (path) out.push(asUrl(path));
    }

    // Loại trùng
    return Array.from(new Set(out.filter(Boolean)));
  }, [productData]);

  const firstImage = useMemo(() => imageList[0] ?? "", [imageList]);

  const getPriceBySize = useMemo(() => {
    // trả về 1 hàm để dùng trong render (giữ đúng API hiện tại)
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
    // Không có inventory -> dùng cờ out_of_stock (nếu backend cấp)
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

      // Chuẩn hoá id name desc...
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
        (normalized.small_image && asUrl(normalized.small_image)) || // ưu tiên small_image
          // nếu không có thì dùng ảnh đầu tiên trong danh sách đã gom
          (() => {
            const imgs = [];
            if (Array.isArray(normalized.image)) {
              for (const it of normalized.image) {
                const path =
                  typeof it === "string"
                    ? it
                    : it?.url ?? it?.image ?? it?.image_url ?? null;
                if (path) imgs.push(asUrl(path));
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
      const url = new URL(`${backendUrl}/api/reviews/list`);
      url.searchParams.set("product_id", productId); // backend của bạn đang dùng product_id
      url.searchParams.set("limit", "10");
      url.searchParams.set("sort_by", "creation_at");
      url.searchParams.set("sort_order", "DESC");
      const { data } = await axios.get(url.toString(), { signal });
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
                alt={`${productData.name}-${idx}`}
              />
            ))}
          </div>

          <div className="w-full sm:w-[80%]">
            {image ? (
              <img className="w-full h-auto" src={image} alt={productData.name} />
            ) : firstImage ? (
              <img className="w-full h-auto" src={firstImage} alt={productData.name} />
            ) : (
              <p>No image available</p>
            )}
          </div>
        </div>

        {/* Right: Product details */}
        <div className="flex-1">
          <h1 className="product-title">{productData.name}</h1>

          <p className="product-price">
            {Number.isFinite(getPriceBySize())
              ? `${currency}${getPriceBySize().toFixed(2)}`
              : "—"}
          </p>

          <p className="product-desc">{productData.description}</p>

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
                      className={`size-btn ${item === size ? "active" : ""} ${
                        disabled ? "disabled" : ""
                      }`}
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
            onClick={() => addToCart(productId, requiresSize ? size : null)}
            className="add-btn"
            disabled={
              productData.out_of_stock ||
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
            <p>{productData.description}</p>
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
        // chấp cả category dạng object hoặc id/slug
        category={
          productData.category_id ??
          productData.category?.category_id ??
          productData.category ??
          null
        }
        subCategory={
          productData.subCategory_id ??
          productData.subCategory?.subCategory_id ??
          productData.subCategory ??
          null
        }
        productId={productId}
      />
    </div>
  );
};

export default Product;
