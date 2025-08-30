import React, { useContext, useEffect, useState } from 'react';
import { ShopContext } from '../context/ShopContext';
import { assets } from '../assets/assets';
import Title from '../components/Title';
import ProductItem from '../components/ProductItem';
import '../styles/Collection.css';   // 👉 import CSS

const Collection = () => {
  const { search, showSearch, fetchProducts } = useContext(ShopContext);
  const [showFilter, setShowFilter] = useState(false);
  const [filterProducts, setFilterProducts] = useState([]);
  const [category, setCategory] = useState([]);
  const [subCategory, setSubCategory] = useState([]);
  const [sortType, setSortType] = useState('relavent');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 16;

  const categoriesList = ['Men', 'Women', 'Kids'];
  const subCategoriesList = ['Topwear', 'Bottomwear', 'Winterwear'];

  const toggleCategory = (e) => {
    const value = e.target.value;
    if (category.includes(value)) {
      setCategory((prev) => prev.filter((item) => item !== value));
    } else {
      setCategory((prev) => [...prev, value]);
    }
    setPage(1);
  };

  const toggleSubCategory = (e) => {
    const value = e.target.value;
    if (subCategory.includes(value)) {
      setSubCategory((prev) => prev.filter((item) => item !== value));
    } else {
      setSubCategory((prev) => [...prev, value]);
    }
    setPage(1);
  };

  const clearFilters = () => {
    setCategory([]);
    setSubCategory([]);
    setSortType('relavent');
    setPage(1);
  };

  const fetchProductsWithPagination = async () => {
    try {
      const response = await fetchProducts({
        page,
        limit,
        category: category.length > 0 ? category : undefined,
        subCategory: subCategory.length > 0 ? subCategory : undefined,
        search: showSearch && search ? search : undefined,
      });

      const { products, pagination } = response;
      const apiLimit = pagination?.limit || limit;

      setFilterProducts(products);
      setTotalPages(Math.ceil(pagination.total / apiLimit) || 1);
    } catch (error) {
      console.error('Error fetching products:', error);
      setFilterProducts([]);
      setTotalPages(1);
    }
  };

  const sortProduct = () => {
    let fpCopy = [...filterProducts];

    switch (sortType) {
      case 'low-high':
        setFilterProducts(
          fpCopy.sort((a, b) => parseFloat(a.price.min || 0) - parseFloat(b.price.min || 0))
        );
        break;
      case 'high-low':
        setFilterProducts(
          fpCopy.sort((a, b) => parseFloat(b.price.min || 0) - parseFloat(a.price.min || 0))
        );
        break;
      default:
        fetchProductsWithPagination();
        break;
    }
  };

  useEffect(() => {
    fetchProductsWithPagination();
  }, [page, category, subCategory, search, showSearch]);

  useEffect(() => {
    sortProduct();
  }, [sortType]);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
      window.scrollTo(0, 0);
    }
  };

  return (
    <div className="collection-container">
      {/* Filter Options */}
      <div className="collection-filter">
        <p
          onClick={() => setShowFilter(!showFilter)}
          className="collection-filter-title"
        >
          FILTERS
          <img
            className={`collection-dropdown-icon ${showFilter ? 'rotate-90' : ''}`}
            src={assets.dropdown_icon}
            alt=""
          />
        </p>

        {/* Category Filter */}
        <div className={`collection-filter-box ${showFilter ? '' : 'hidden'} sm:block`}>
          <p className="collection-filter-label">CATEGORIES</p>
          <div className="collection-filter-options">
            {categoriesList.map((cat, index) => (
              <p key={index} className="flex gap-2">
                <input
                  type="checkbox"
                  value={cat}
                  onChange={toggleCategory}
                  checked={category.includes(cat)}
                />
                {cat}
              </p>
            ))}
          </div>
        </div>

        {/* SubCategory Filter */}
        <div className={`collection-filter-box ${showFilter ? '' : 'hidden'} sm:block`}>
          <p className="collection-filter-label">TYPE</p>
          <div className="collection-filter-options">
            {subCategoriesList.map((type, index) => (
              <p key={index} className="flex gap-2">
                <input
                  type="checkbox"
                  value={type}
                  onChange={toggleSubCategory}
                  checked={subCategory.includes(type)}
                />
                {type}
              </p>
            ))}
          </div>
        </div>

        <button onClick={clearFilters} className="collection-clear-btn">
          Clear Filters
        </button>
      </div>

      {/* Right Side */}
      <div className="collection-right">
        <div className="collection-header">
          <Title text1={'ALL'} text2={'COLLECTIONS'} />
          <select
            onChange={(e) => setSortType(e.target.value)}
            value={sortType}
            className="collection-sort"
          >
            <option value="relavent">Sort by: Relevant</option>
            <option value="low-high">Sort by: Low to High</option>
            <option value="high-low">Sort by: High to Low</option>
          </select>
        </div>

        {/* Map Products */}
        <div className="collection-grid">
          {filterProducts.length > 0 ? (
            filterProducts.map((item, index) => (
              <ProductItem
                key={index}
                name={item.name}
                id={item.id}
                price={item.price.min || 0}
                image={item.small_image}
              />
            ))
          ) : (
            <p>No products found</p>
          )}
        </div>

        {/* Pagination */}
        <div className="collection-pagination">
          {totalPages > 1 ? (
            <>
              <button
                onClick={() => handlePageChange(page - 1)}
                disabled={page === 1}
                className="collection-page-btn"
              >
                Previous
              </button>
              <span>Page {page} of {totalPages}</span>
              <button
                onClick={() => handlePageChange(page + 1)}
                disabled={page === totalPages}
                className="collection-page-btn"
              >
                Next
              </button>
            </>
          ) : (
            <span>No pagination needed</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default Collection;
