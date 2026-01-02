import React, { useState, useEffect } from 'react'
import { toast } from 'react-toastify'
import axios from 'axios' // <--- MỚI: Import Axios
import ProductList from '../components/ProductManagement/ProductList'
import ProductForm from '../components/ProductManagement/ProductForm'
import CategoryManager from '../components/ProductManagement/CategoryManager'
import { Tab, Tabs, TabList, TabPanel } from 'react-tabs'
import 'react-tabs/style/react-tabs.css'
import categoryService from '../services/categoryService'

const ProductManagement = ({ token }) => {
    const [editProduct, setEditProduct] = useState(null)
    const [isLoading, setIsLoading] = useState(false)
    const [isReloading, setIsReloading] = useState(false) // <--- MỚI: State cho nút reload
    const [categories, setCategories] = useState([])
    const [subCategories, setSubCategories] = useState([])
    const [activeTab, setActiveTab] = useState(0);

    // --- MỚI: Hàm xử lý Reload Recommendation ---
    const handleReloadRecommendations = async () => {
        // Hỏi xác nhận trước khi chạy vì tác vụ này nặng
        if (!window.confirm('Hành động này sẽ tính toán lại toàn bộ vector AI cho hệ thống gợi ý. Bạn có chắc chắn muốn chạy không?')) {
            return;
        }

        setIsReloading(true);
        try {
            // Gọi API Backend (cổng 3000)
            const response = await axios.post(
                'http://localhost:3000/api/recommend/reload',
                {}, // body rỗng
                {
                    headers: {
                        'Authorization': `Bearer ${token}` // Gửi kèm token admin
                    }
                }
            );

            if (response.data.success) {
                toast.success(` Đã nạp lại thành công! (Size: ${response.data.size})`);
            } else {
                toast.error(' Có lỗi xảy ra phía server.');
            }
        } catch (error) {
            console.error('Reload error:', error);
            // Hiển thị lỗi chi tiết nếu có
            const msg = error.response?.data?.error || error.message || 'Lỗi kết nối';
            toast.error(` Thất bại: ${msg}`);
        } finally {
            setIsReloading(false);
        }
    };
    // ---------------------------------------------

    // Fetch categories
    const fetchCategories = async () => {
        try {
            setIsLoading(true)
            const response = await categoryService.getCategories()
            if (response.success) {
                setCategories(response.data || [])
            } else {
                toast.error(response.message || 'Failed to load categories')
            }
        } catch (error) {
            console.error('Error fetching categories:', error)
            toast.error(error.message || 'An error occurred while loading categories')
        } finally {
            setIsLoading(false)
        }
    }

    // Fetch all subcategories
    const fetchSubCategories = async () => {
        try {
            setIsLoading(true)
            const response = await categoryService.getAllSubCategories()
            if (response.success) {
                setSubCategories(response.data || [])
            } else {
                toast.error(response.message || 'Failed to load subcategories')
            }
        } catch (error) {
            console.error('Error fetching subcategories:', error)
            toast.error(error.message || 'An error occurred while loading subcategories')
        } finally {
            setIsLoading(false)
        }
    }

    // Edit product
    const handleEditProduct = (product) => {
        setEditProduct(product)
    }

    // Update handleProductSuccess
    const handleProductSuccess = () => {
        setEditProduct(null);
        setActiveTab(0); // Switch to Product List tab
    }

    useEffect(() => {
        fetchCategories()
        fetchSubCategories()
    }, [])

    return (
        <div className="w-full">
            {/* <--- MỚI: Header Flexbox chứa Tiêu đề và Nút Reload ---> */}
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Product Management</h2>
                
                <button
                    onClick={handleReloadRecommendations}
                    disabled={isReloading}
                    className={`flex items-center gap-2 px-4 py-2 rounded text-white font-bold shadow-md transition-all ${
                        isReloading 
                            ? 'bg-gray-400 cursor-not-allowed' 
                            : 'bg-indigo-600 hover:bg-indigo-700 active:transform active:scale-95'
                    }`}
                >
                    {isReloading ? (
                        <>
                            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Processing...
                        </>
                    ) : (
                        <>
                             Cập nhật AI Gợi ý
                        </>
                    )}
                </button>
            </div>
            {/* ------------------------------------------------------- */}

            <Tabs selectedIndex={activeTab} onSelect={index => setActiveTab(index)}>
                <TabList className="flex mb-4 border-b">
                    <Tab className="px-4 py-2 mr-2 cursor-pointer rounded-t-lg hover:bg-gray-100">Product List</Tab>
                    <Tab className="px-4 py-2 mr-2 cursor-pointer rounded-t-lg hover:bg-gray-100">
                        {editProduct ? 'Edit Product' : 'Add Product'}
                    </Tab>
                    <Tab className="px-4 py-2 mr-2 cursor-pointer rounded-t-lg hover:bg-gray-100">Categories</Tab>
                </TabList>

                <TabPanel>
                    <ProductList
                        onEdit={handleEditProduct}
                        isLoading={isLoading}
                        setActiveTab={setActiveTab}
                    />
                </TabPanel>

                <TabPanel>
                    <ProductForm
                        token={token}
                        editProduct={editProduct}
                        onSuccess={handleProductSuccess}
                    />
                </TabPanel>

                <TabPanel>
                    <CategoryManager />
                </TabPanel>
            </Tabs>
        </div>
    )
}

export default ProductManagement