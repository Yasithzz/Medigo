
import React, { useEffect, useState } from 'react';
import CustomerNavbar from '../../Components/CustomerNavbar';
import './ShowProduct.css';
import './AddToCartModal.css';

export default function ShowProduct() {

	const [products, setProducts] = useState([]);
	const [filteredProducts, setFilteredProducts] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);
	const [selectedCategory, setSelectedCategory] = useState('all');
	const [categories, setCategories] = useState([]);
	const [searchTerm, setSearchTerm] = useState('');

	// Modal state
	const [showCartModal, setShowCartModal] = useState(false);
	const [cartProduct, setCartProduct] = useState(null);
	const [cartQuantity, setCartQuantity] = useState(1);
	const [cartError, setCartError] = useState('');
	const [cartSuccess, setCartSuccess] = useState('');
	const [cartChoice, setCartChoice] = useState(null); // 'existing' or 'new'

		useEffect(() => {
			fetch('http://localhost/medigo/backend/api/Home/productView.php')
				.then(response => response.json())
				.then(data => {
					if (data.status === 'success') {
						setProducts(data.products);
						setFilteredProducts(data.products);
						const uniqueCategories = [...new Set(data.products.map(product => product.category))];
						setCategories(uniqueCategories);
					} else {
						setError(data.message || 'Failed to fetch products');
					}
					setLoading(false);
				})
				.catch(error => {
					setError('Failed to connect to server');
					setLoading(false);
				});
		}, []);

		const handleCategoryFilter = (category) => {
			setSelectedCategory(category);
			filterProducts(category, searchTerm);
		};

		const handleSearch = (search) => {
			setSearchTerm(search);
			filterProducts(selectedCategory, search);
		};

		const filterProducts = (category, search) => {
			let filtered = products;
			if (category !== 'all') {
				filtered = filtered.filter(product => product.category.toLowerCase() === category.toLowerCase());
			}
			if (search) {
				filtered = filtered.filter(product =>
					product.name.toLowerCase().includes(search.toLowerCase()) ||
					(product.description && product.description.toLowerCase().includes(search.toLowerCase()))
				);
			}
			setFilteredProducts(filtered);
		};


		const handleAddToCart = (product) => {
			setCartProduct(product);
			setCartQuantity(1);
			setCartError('');
			setCartSuccess('');
			setCartChoice(null);
			setShowCartModal(true);
		};

		const handleCartModalClose = () => {
			setShowCartModal(false);
			setCartProduct(null);
			setCartQuantity(1);
			setCartError('');
			setCartSuccess('');
			setCartChoice(null);
		};

		const handleCartSubmit = async (e) => {
			e.preventDefault();
			setCartError('');
			setCartSuccess('');
			const userId = localStorage.getItem('userId');
			if (!userId) {
				setCartError('Please login to add items to cart.');
				return;
			}
			if (!cartProduct || cartQuantity < 1) {
				setCartError('Please enter a valid quantity.');
				return;
			}
			try {
				// If user chose new cart, clear cart first
				if (cartChoice === 'new') {
					await fetch('http://localhost/medigo/backend/api/clearCart.php', {
						method: 'POST',
						headers: { 'Content-Type': 'application/json' },
						body: JSON.stringify({ user_id: userId })
					});
				}
				const res = await fetch('http://localhost/medigo/backend/api/addToCart.php', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({
						user_id: userId,
						product_id: cartProduct.product_id,
						quantity: cartQuantity
					})
				});
				const data = await res.json();
				if (data.status === 'success') {
					setCartSuccess('Product added to cart successfully!');
					setTimeout(() => handleCartModalClose(), 1200);
				} else {
					let errorMsg = data.message || 'Failed to add to cart.';
					if (data.mysql_error) {
						errorMsg += `\nMySQL: ${data.mysql_error}`;
					}
					setCartError(errorMsg);
				}
			} catch (err) {
				setCartError('Server error. Please try again.');
			}
		};

		return (
			<div className="productview-root">
				<CustomerNavbar />
				{/* Hero Section */}
				<section 
					className="productview-hero-section"
					style={{
						backgroundImage: `linear-gradient(rgba(25,118,210,0.4),rgba(0,0,0,0.3)), url('/images/imghome.jpg')`
					}}
				>
					<div className="productview-hero-overlay"></div>
					<div className="productview-hero-content">
						<h1 className="productview-hero-title">
							Pharmaceutical <span className="brand-accent">Products</span>
						</h1>
						<p className="productview-hero-subtitle">
							Quality medications and healthcare products for you
						</p>
									{localStorage.getItem('userId') ? (
										<p className="productview-login-notice">
											<span className="login-notice-icon">🛒</span>
											 Add products to your cart and view details below.
										</p>
									) : (
										<p className="productview-login-notice">
											<span className="login-notice-icon">🛒</span>
											Login to add products to cart and view details
										</p>
									)}
					</div>
				</section>
				{/* Filters Section */}
				<section className="productview-filters-section">
					<div className="productview-container">
						<div className="filters-content glass">
							<div className="search-container">
								<input
									type="text"
									placeholder="Search products..."
									value={searchTerm}
									onChange={(e) => handleSearch(e.target.value)}
									className="search-input"
								/>
								<div className="search-icon">🔍</div>
							</div>
							<div className="category-filter-container">
								<label className="filter-label">Category:</label>
								<select 
									value={selectedCategory} 
									onChange={(e) => handleCategoryFilter(e.target.value)}
									className="category-filter"
								>
									<option value="all">All Categories</option>
									{categories.map(category => (
										<option key={category} value={category}>{category}</option>
									))}
								</select>
							</div>
							<div className="product-count">
								<span>Showing {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''}</span>
							</div>
						</div>
					</div>
				</section>
				{/* Products Section */}
				<section className="productview-products-section">
					<div className="productview-container">
						{loading && (
							<div className="loading-container">
								<div className="loading-spinner"></div>
								<p className="loading-message">Loading products...</p>
							</div>
						)}
						{error && (
							<div className="error-container glass">
								<div className="error-icon">⚠️</div>
								<p className="error-message">Error: {error}</p>
							</div>
						)}
						{!loading && !error && (
							<div className="products-grid">
								{filteredProducts.map((product, index) => (
									<div 
										className="product-card" 
										key={product.product_id}
										style={{ animationDelay: `${index * 0.1}s` }}
									>
										<div className="product-image-container">
											<img 
												src={product.image_url || product.image || '/images/default-product.jpg'} 
												alt={product.name} 
												className="product-image" 
											/>
										</div>
										<div className="product-content">
											<div className="product-category-badge">{product.category}</div>
											<h3 className="product-name">{product.name}</h3>
											<p className="product-description">{product.description || product.trade_name}</p>
											<div className="product-info">
												<div className="product-price">Rs. {product.price}</div>
												<div className="product-stock">
													<span className={`stock-indicator ${product.stock_quantity > 0 ? 'in-stock' : 'out-of-stock'}`}>
														{product.stock_quantity > 0 ? `In Stock (${product.stock_quantity})` : 'Out of Stock'}
													</span>
												</div>
											</div>

											<button 
												className={`add-to-cart-btn ${product.stock_quantity > 0 ? '' : 'disabled'}`}
												disabled={product.stock_quantity === 0}
												onClick={() => product.stock_quantity > 0 && handleAddToCart(product)}
											>
												{product.stock_quantity > 0 ? 'Add to Cart' : 'Out of Stock'}
											</button>
										</div>
									</div>
								))}
							</div>
						)}
						{!loading && !error && filteredProducts.length === 0 && (
							<div className="no-products-container glass">
								<div className="no-products-icon">📦</div>
								<h3>No products found</h3>
								<p>Try adjusting your search or filter criteria</p>
							</div>
						)}
					</div>
				{/* Cart Modal Popup */}
								{showCartModal && cartProduct && (
									<div className="add-to-cart-modal-overlay">
										<div className="add-to-cart-modal">
											<div className="add-to-cart-modal-title">Add to Cart</div>
											<div className="add-to-cart-modal-product">{cartProduct.name}</div>
											<div className="add-to-cart-modal-category">Category: {cartProduct.category}</div>
											<div className="add-to-cart-modal-price">Price: Rs. {cartProduct.price}</div>
											<div className="add-to-cart-modal-stock">Stock: {cartProduct.stock_quantity}</div>
											{!cartChoice && (
												<div className="add-to-cart-modal-cart-choice">Choose Cart:</div>
											)}
											{!cartChoice && (
												<div className="add-to-cart-modal-actions">
													<button type="button" className="add-to-cart-modal-btn" onClick={() => setCartChoice('existing')}>Add to Existing Cart</button>
													<button type="button" className="add-to-cart-modal-btn" onClick={() => setCartChoice('new')}>Start New Cart</button>
													<button type="button" className="add-to-cart-modal-cancel" onClick={handleCartModalClose}>Cancel</button>
												</div>
											)}
											{cartChoice && (
												<form onSubmit={handleCartSubmit} className="add-to-cart-modal-form">
													<label>Quantity:</label>
													<input type="number" min="1" max={cartProduct.stock_quantity} value={cartQuantity} onChange={e => setCartQuantity(Number(e.target.value))} required />
													{cartError && <div className="cart-modal-error">{cartError}</div>}
													{cartSuccess && <div className="cart-modal-success">{cartSuccess}</div>}
													<div className="add-to-cart-modal-actions">
														<button type="submit" className="add-to-cart-modal-btn">Add to Cart</button>
														<button type="button" className="add-to-cart-modal-cancel" onClick={handleCartModalClose}>Cancel</button>
													</div>
												</form>
											)}
										</div>
									</div>
								)}
				</section>
				</div>
				);
}
