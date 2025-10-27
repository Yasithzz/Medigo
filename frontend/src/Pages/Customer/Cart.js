import React, { useEffect, useState } from 'react';
import CustomerNavbar from '../../Components/CustomerNavbar';
import './Cart.css';

export default function Cart() {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cartId, setCartId] = useState(null);
  const [orderMessage, setOrderMessage] = useState('');
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentData, setPaymentData] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardholderName: '',
    paymentMethod: 'credit_card'
  });
  const userId = localStorage.getItem('userId');

  useEffect(() => {
    if (!userId) {
      setError('Please login to view your cart.');
      setLoading(false);
      return;
    }
    fetch(`http://localhost/medigo/backend/api/getCart.php?user_id=${userId}`)
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          setCartItems(data.items || []);
          setCartId(data.cart_id);
        } else {
          setError(data.message || 'Failed to fetch cart.');
        }
        setLoading(false);
      })
      .catch(() => {
        setError('Server error.');
        setLoading(false);
      });
  }, [userId]);

  // Update quantity for a cart item
  const handleQuantityChange = async (cart_item_id, newQuantity) => {
    if (newQuantity < 1) return;
    try {
      const res = await fetch('http://localhost/medigo/backend/api/updateCartItem.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cart_item_id, quantity: newQuantity })
      });
      const data = await res.json();
      if (data.status === 'success') {
        setCartItems(items => items.map(item => item.cart_item_id === cart_item_id ? { ...item, quantity: newQuantity } : item));
      } else {
        alert(data.message || 'Failed to update quantity.');
      }
    } catch {
      alert('Server error.');
    }
  };

  // Remove a product from cart
  const handleRemoveItem = async (cart_item_id) => {
    if (!window.confirm('Remove this item from cart?')) return;
    try {
      const res = await fetch('http://localhost/medigo/backend/api/removeCartItem.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cart_item_id })
      });
      const data = await res.json();
      if (data.status === 'success') {
        setCartItems(items => items.filter(item => item.cart_item_id !== cart_item_id));
      } else {
        alert(data.message || 'Failed to remove item.');
      }
    } catch {
      alert('Server error.');
    }
  };

  // Show payment form when confirm order is clicked
  const handleConfirmOrder = () => {
    if (!cartId || cartItems.length === 0) return;
    setShowPaymentForm(true);
  };

  // Handle payment form input changes
  const handlePaymentInputChange = (e) => {
    const { name, value } = e.target;
    setPaymentData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Process payment and confirm order
  const handlePayment = async (e) => {
    e.preventDefault();
    
    // Validate payment form - only card payments allowed
    if (!paymentData.cardNumber || !paymentData.expiryDate || !paymentData.cvv || !paymentData.cardholderName) {
      setOrderMessage('Please fill in all payment details.');
      return;
    }
    
    // Basic card number validation (16 digits)
    if (paymentData.cardNumber.replace(/\s/g, '').length !== 16) {
      setOrderMessage('Please enter a valid 16-digit card number.');
      return;
    }
    
    // Basic CVV validation (3-4 digits)
    if (paymentData.cvv.length < 3 || paymentData.cvv.length > 4) {
      setOrderMessage('Please enter a valid CVV.');
      return;
    }

    // Basic expiry date validation (MM/YY format)
    const expiryRegex = /^(0[1-9]|1[0-2])\/([0-9]{2})$/;
    if (!expiryRegex.test(paymentData.expiryDate)) {
      setOrderMessage('Please enter expiry date in MM/YY format.');
      return;
    }

    setPaymentLoading(true);
    setOrderMessage('');

    try {
      // First, process the payment (simulate payment processing)
      await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate payment processing delay
      
      // Calculate total amount
      const totalAmount = calculateTotal();
      
      // Then confirm the order with payment details
      const res = await fetch('http://localhost/medigo/backend/api/confirmOrder.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          user_id: userId,
          payment_method: paymentData.paymentMethod,
          payment_status: 'paid',
          amount: totalAmount,
          card_number: paymentData.cardNumber.replace(/\s/g, ''), // Remove spaces
          cardholder_name: paymentData.cardholderName
        })
      });
      
      const data = await res.json();
      if (data.status === 'success') {
        setOrderMessage('Payment successful! Your order has been confirmed and is now pending processing.');
        setCartItems([]);
        setShowPaymentForm(false);
        setPaymentData({
          cardNumber: '',
          expiryDate: '',
          cvv: '',
          cardholderName: '',
          paymentMethod: 'credit_card'
        });
        setTimeout(() => {
          window.location.reload();
        }, 3000);
      } else {
        setOrderMessage(data.message || 'Failed to confirm order after payment.');
      }
    } catch (error) {
      console.error('Error:', error);
      setOrderMessage('Payment processing failed. Please try again.');
    } finally {
      setPaymentLoading(false);
    }
  };

  // Cancel payment form
  const handleCancelPayment = () => {
    setShowPaymentForm(false);
    setOrderMessage('');
    setPaymentData({
      cardNumber: '',
      expiryDate: '',
      cvv: '',
      cardholderName: '',
      paymentMethod: 'credit_card'
    });
  };

  // Calculate total amount
  const calculateTotal = () => {
    return cartItems.reduce((total, item) => total + (parseFloat(item.price) * item.quantity), 0).toFixed(2);
  };

  // Format card number with spaces
  const formatCardNumber = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    if (parts.length) {
      return parts.join(' ');
    } else {
      return v;
    }
  };

  // Format expiry date with slash
  const formatExpiryDate = (value) => {
    const v = value.replace(/\D/g, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4);
    }
    return v;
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
            <span className="brand-accent">🛒 Cart Summary & Management</span>
          </h1>
          <p className="productview-hero-subtitle" style={{fontSize:'20px',fontWeight:'500',marginTop:'8px',color:'#e3e3e3'}}>
            Easily review your selected products and confirm your order below.
          </p>
          <div style={{marginTop:'12px',fontSize:'16px',color:'#90caf9'}}>
            All your cart items are listed below. You can update quantities, remove items, or confirm your order.
          </div>
        </div>
      </section>

      {/* Cart Section */}
      <section className="productview-products-section">
        <div className="productview-container">
          <h2 className="cart-section-title">Cart Summary & Management</h2>
          {loading && <div className="loading-message">Loading...</div>}
          {error && <div className="cart-modal-error">{error}</div>}
          {!loading && !error && cartItems.length === 0 && <div>No items in your cart.</div>}
          
          {!loading && !error && cartItems.length > 0 && (
            <>
              <div className="products-grid">
                {cartItems.map(item => (
                  <div className="product-card" key={item.cart_item_id}>
                    <div className="product-image-container">
                      <img src={item.image || '/images/default-product.jpg'} alt={item.name} className="product-image" />
                    </div>
                    <div className="product-content">
                      <div className="product-category-badge">{item.category}</div>
                      <h3 className="product-name">{item.name}</h3>
                      <div className="product-info">
                        <div className="product-price">Rs. {item.price}</div>
                        <div style={{display:'flex',alignItems:'center',gap:'8px'}}>
                          <span>Quantity:</span>
                          <input
                            type="number"
                            min={1}
                            value={item.quantity}
                            style={{width:'60px'}}
                            onChange={e => handleQuantityChange(item.cart_item_id, parseInt(e.target.value))}
                          />
                          <button className="cart-modal-remove-btn" style={{marginLeft:'8px'}} onClick={() => handleRemoveItem(item.cart_item_id)}>Remove</button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Cart Total */}
              <div className="cart-total" style={{marginTop: '24px', padding: '16px', backgroundColor: '#f5f5f5', borderRadius: '8px', textAlign: 'right'}}>
                <h3 style={{margin: '0', color: '#333'}}>Total: Rs. {calculateTotal()}</h3>
              </div>

              {/* Confirm Order Button */}
              {!showPaymentForm && (
                <button className="cart-modal-submit-btn" onClick={handleConfirmOrder} style={{marginTop: '16px'}}>
                  Proceed to Payment
                </button>
              )}
            </>
          )}

          {/* Payment Form Modal */}
          {showPaymentForm && (
            <div className="payment-modal-overlay" style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0,0,0,0.5)',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              zIndex: 1000
            }}>
              <div className="payment-modal" style={{
                backgroundColor: 'white',
                padding: '32px',
                borderRadius: '12px',
                width: '90%',
                maxWidth: '500px',
                maxHeight: '90vh',
                overflowY: 'auto'
              }}>
                <h2 style={{marginTop: 0, marginBottom: '24px', color: '#333'}}>Payment Details</h2>
                
                <div style={{marginBottom: '20px', padding: '16px', backgroundColor: '#f8f9fa', borderRadius: '8px'}}>
                  <h3 style={{margin: '0 0 8px 0', color: '#333'}}>Order Total: Rs. {calculateTotal()}</h3>
                  <p style={{margin: 0, color: '#666', fontSize: '14px'}}>
                    {cartItems.length} item{cartItems.length > 1 ? 's' : ''} in your cart
                  </p>
                </div>

                {/* Payment Notice */}
                <div style={{marginBottom: '20px', padding: '12px', backgroundColor: '#e3f2fd', border: '1px solid #90caf9', borderRadius: '4px'}}>
                  <p style={{margin: 0, color: '#1565c0', fontSize: '14px'}}>
                    <strong>Secure Payment:</strong> We accept Credit and Debit cards only. Your payment information is encrypted and secure.
                  </p>
                </div>

                <form onSubmit={handlePayment}>
                  {/* Payment Method Selection - Only Cards */}
                  <div style={{marginBottom: '20px'}}>
                    <label style={{display: 'block', marginBottom: '8px', fontWeight: 'bold'}}>Payment Method:</label>
                    <select
                      name="paymentMethod"
                      value={paymentData.paymentMethod}
                      onChange={handlePaymentInputChange}
                      style={{width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px'}}
                    >
                      <option value="credit_card">Credit Card</option>
                      <option value="debit_card">Debit Card</option>
                    </select>
                  </div>

                  {/* Card Details */}
                  <div style={{marginBottom: '16px'}}>
                    <label style={{display: 'block', marginBottom: '4px', fontWeight: 'bold'}}>Cardholder Name:</label>
                    <input
                      type="text"
                      name="cardholderName"
                      value={paymentData.cardholderName}
                      onChange={handlePaymentInputChange}
                      placeholder="John Doe"
                      style={{width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px'}}
                      required
                    />
                  </div>

                  <div style={{marginBottom: '16px'}}>
                    <label style={{display: 'block', marginBottom: '4px', fontWeight: 'bold'}}>Card Number:</label>
                    <input
                      type="text"
                      name="cardNumber"
                      value={paymentData.cardNumber}
                      onChange={(e) => {
                        const formatted = formatCardNumber(e.target.value);
                        setPaymentData(prev => ({...prev, cardNumber: formatted}));
                      }}
                      placeholder="1234 5678 9012 3456"
                      maxLength="19"
                      style={{width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px'}}
                      required
                    />
                  </div>

                  <div style={{display: 'flex', gap: '16px', marginBottom: '16px'}}>
                    <div style={{flex: 1}}>
                      <label style={{display: 'block', marginBottom: '4px', fontWeight: 'bold'}}>Expiry Date:</label>
                      <input
                        type="text"
                        name="expiryDate"
                        value={paymentData.expiryDate}
                        onChange={(e) => {
                          const formatted = formatExpiryDate(e.target.value);
                          setPaymentData(prev => ({...prev, expiryDate: formatted}));
                        }}
                        placeholder="MM/YY"
                        maxLength="5"
                        style={{width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px'}}
                        required
                      />
                    </div>
                    <div style={{flex: 1}}>
                      <label style={{display: 'block', marginBottom: '4px', fontWeight: 'bold'}}>CVV:</label>
                      <input
                        type="text"
                        name="cvv"
                        value={paymentData.cvv}
                        onChange={(e) => {
                          const value = e.target.value.replace(/\D/g, '');
                          setPaymentData(prev => ({...prev, cvv: value}));
                        }}
                        placeholder="123"
                        maxLength="4"
                        style={{width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px'}}
                        required
                      />
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div style={{display: 'flex', gap: '12px', justifyContent: 'flex-end'}}>
                    <button
                      type="button"
                      onClick={handleCancelPayment}
                      disabled={paymentLoading}
                      style={{
                        padding: '12px 24px',
                        backgroundColor: '#6c757d',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: paymentLoading ? 'not-allowed' : 'pointer'
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={paymentLoading}
                      style={{
                        padding: '12px 24px',
                        backgroundColor: paymentLoading ? '#ccc' : '#28a745',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: paymentLoading ? 'not-allowed' : 'pointer'
                      }}
                    >
                      {paymentLoading ? 'Processing Payment...' : 'Pay Now'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Show order confirmation message */}
          {orderMessage && (
            <div className="cart-modal-success" style={{
              marginTop: '16px', 
              padding: '12px', 
              fontWeight: 'bold', 
              color: orderMessage.includes('successful') ? 'green' : 'red',
              backgroundColor: orderMessage.includes('successful') ? '#d4edda' : '#f8d7da',
              border: `1px solid ${orderMessage.includes('successful') ? '#c3e6cb' : '#f5c6cb'}`,
              borderRadius: '4px'
            }}>
              {orderMessage}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}