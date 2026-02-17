import React, { useEffect, useState, useContext } from 'react';
import api from '../api/axiosClient';
import { AuthContext } from '../context/AuthContext';

interface Product {
    id: number;
    title: string;
    description: string;
    price: number;
    quantity: number;
    owner_id: number;
}

const Dashboard = () => {
    const { user, logout } = useContext(AuthContext);
    const [products, setProducts] = useState<Product[]>([]);
    const [newProduct, setNewProduct] = useState({ title: '', description: '', price: '', quantity: '' });
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        fetchProducts();
    }, []);

    useEffect(() => {
        if (message) {
            const timer = setTimeout(() => setMessage(null), 3000);
            return () => clearTimeout(timer);
        }
    }, [message]);

    const fetchProducts = async () => {
        try {
            const response = await api.get('/products/');
            setProducts(response.data);
        } catch (error) {
            setMessage({ text: 'Failed to load products', type: 'error' });
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post('/products/', {
                ...newProduct,
                price: parseInt(newProduct.price) || 0,
                quantity: parseInt(newProduct.quantity) || 1,
            });
            setNewProduct({ title: '', description: '', price: '', quantity: '' });
            setMessage({ text: 'Product created successfully!', type: 'success' });
            fetchProducts();
        } catch (error: unknown) {
            const axiosErr = error as { response?: { data?: { detail?: string } } };
            const detail = axiosErr.response?.data?.detail;
            setMessage({ text: detail || 'Failed to create product', type: 'error' });
        }
    };

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingProduct) return;
        try {
            await api.put(`/products/${editingProduct.id}`, {
                title: editingProduct.title,
                description: editingProduct.description,
                price: editingProduct.price,
                quantity: editingProduct.quantity,
            });
            setEditingProduct(null);
            setMessage({ text: 'Product updated successfully!', type: 'success' });
            fetchProducts();
        } catch (error: unknown) {
            const axiosErr = error as { response?: { data?: { detail?: string } } };
            const detail = axiosErr.response?.data?.detail;
            setMessage({ text: detail || 'Failed to update product', type: 'error' });
        }
    };
    
    const handleDelete = async (id: number) => {
        if (!confirm("Are you sure you want to delete this product?")) return;
        try {
            await api.delete(`/products/${id}`);
            setMessage({ text: 'Product deleted successfully!', type: 'success' });
            fetchProducts();
        } catch (error: unknown) {
            const axiosErr = error as { response?: { data?: { detail?: string } } };
            const detail = axiosErr.response?.data?.detail;
            setMessage({ text: detail || 'Failed to delete product', type: 'error' });
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <nav className="bg-white shadow p-4 flex justify-between items-center">
                <h1 className="text-xl font-bold">Dashboard</h1>
                <div className="flex items-center gap-4">
                    <span>Welcome, {user?.email} ({user?.role})</span>
                    <button onClick={logout} className="text-red-500 hover:underline">Logout</button>
                </div>
            </nav>

            {message && (
                <div className={`mx-auto mt-4 max-w-xl px-4 py-3 rounded shadow text-center font-medium ${
                    message.type === 'success' ? 'bg-green-100 text-green-800 border border-green-300' : 'bg-red-100 text-red-800 border border-red-300'
                }`}>
                    {message.text}
                </div>
            )}

            <div className="container mx-auto p-4 md:p-8">

                {editingProduct && (
                    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
                        <div className="bg-white p-6 rounded shadow-lg w-full max-w-md">
                            <h2 className="text-lg font-bold mb-4">Edit Product</h2>
                            <form onSubmit={handleUpdate} className="space-y-4">
                                <div>
                                    <label className="block mb-1 text-sm font-medium text-gray-700">Product Name</label>
                                    <input
                                        placeholder="e.g. Wireless Mouse"
                                        className="w-full border p-2 rounded"
                                        value={editingProduct.title}
                                        onChange={(e) => setEditingProduct({ ...editingProduct, title: e.target.value })}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block mb-1 text-sm font-medium text-gray-700">Product Description</label>
                                    <input
                                        placeholder="e.g. Ergonomic wireless mouse with USB receiver"
                                        className="w-full border p-2 rounded"
                                        value={editingProduct.description}
                                        onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block mb-1 text-sm font-medium text-gray-700">Price (₹)</label>
                                    <input
                                        type="number"
                                        placeholder="e.g. 499"
                                        className="w-full border p-2 rounded"
                                        value={editingProduct.price}
                                        onChange={(e) => setEditingProduct({ ...editingProduct, price: parseInt(e.target.value) })}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block mb-1 text-sm font-medium text-gray-700">Quantity</label>
                                    <input
                                        type="number"
                                        min="0"
                                        placeholder="e.g. 10"
                                        className="w-full border p-2 rounded"
                                        value={editingProduct.quantity}
                                        onChange={(e) => setEditingProduct({ ...editingProduct, quantity: parseInt(e.target.value) })}
                                        required
                                    />
                                </div>
                                <div className="flex gap-2">
                                    <button type="submit" className="flex-1 bg-blue-600 text-white p-2 rounded hover:bg-blue-700">
                                        Save Changes
                                    </button>
                                    <button type="button" onClick={() => setEditingProduct(null)} className="flex-1 bg-gray-200 text-gray-800 p-2 rounded hover:bg-gray-300">
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {user?.role === 'ADMIN' && (
                    <div className="bg-white p-6 rounded shadow mb-8">
                        <h2 className="text-lg font-bold mb-4">Add New Product</h2>
                        <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-5 gap-4">
                            <input
                                placeholder="Product Name"
                                className="border p-2 rounded"
                                value={newProduct.title}
                                onChange={(e) => setNewProduct({ ...newProduct, title: e.target.value })}
                                required
                            />
                            <input
                                placeholder="Product Description"
                                className="border p-2 rounded"
                                value={newProduct.description}
                                onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                            />
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-medium">₹</span>
                                <input
                                    type="number"
                                    min="0"
                                    placeholder="Price in Rupees"
                                    className="border p-2 pl-7 rounded w-full"
                                    value={newProduct.price}
                                    onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                                    required
                                />
                            </div>
                            <input
                                type="number"
                                min="0"
                                placeholder="Quantity"
                                className="border p-2 rounded"
                                value={newProduct.quantity}
                                onChange={(e) => setNewProduct({ ...newProduct, quantity: e.target.value })}
                                required
                            />
                            <button type="submit" className="bg-blue-600 text-white p-2 rounded hover:bg-blue-700">
                                Add Product
                            </button>
                        </form>
                    </div>
                )}

                <h2 className="text-lg font-bold mb-4">Products ({products.length})</h2>

                {products.length === 0 ? (
                    <div className="bg-white p-12 rounded shadow text-center">
                        <p className="text-gray-500 text-lg mb-2">No products found.</p>
                        {user?.role === 'ADMIN' ? (
                            <p className="text-gray-400">Use the form above to add your first product.</p>
                        ) : (
                            <p className="text-gray-400">Products will appear here once an admin adds them.</p>
                        )}
                    </div>
                ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {products.map((product) => (
                        <div key={product.id} className="bg-white p-6 rounded shadow hover:shadow-lg transition">
                            <p className="text-xs text-gray-400 uppercase tracking-wide">Product Name</p>
                            <h3 className="text-xl font-bold mb-2">{product.title}</h3>
                            <p className="text-xs text-gray-400 uppercase tracking-wide">Description</p>
                            <p className="text-gray-600 mb-2">{product.description || 'No description'}</p>
                            <p className="font-bold text-green-600 text-lg">₹{product.price}</p>
                            <p className="text-xs text-gray-400 uppercase tracking-wide mt-2">Quantity</p>
                            <p className="text-gray-700 font-medium">{product.quantity} units</p>
                            
                            {user?.role === 'ADMIN' && (
                                <div className="mt-4 flex gap-2">
                                    <button onClick={() => setEditingProduct(product)} className="text-blue-500 text-sm hover:underline">Edit</button>
                                    <button onClick={() => handleDelete(product.id)} className="text-red-500 text-sm hover:underline">Delete</button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
