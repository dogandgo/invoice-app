import { useState } from 'react';
import './InvoiceForm.css';

const initialLineItem = { description: '', quantity: 1, price: 0 };

// Export this so App.jsx can use it for resets
const initialFormData = {
  // Sender Info
  senderName: '',
  senderEmail: '',
  senderAddress: '',

  // Client Info
  clientName: '',
  clientEmail: '',
  clientAddress: '',

  // Invoice Details
  invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
  invoiceDate: new Date().toISOString().split('T')[0],
  dueDate: '',

  // Line Items
  lineItems: [{ ...initialLineItem }],

  // Additional
  notes: '',
  taxRate: 0,
};

export { initialFormData };

// Define required fields
const requiredFields = ['senderName', 'senderEmail', 'clientName', 'invoiceDate', 'dueDate'];

function InvoiceForm({ onSubmit, onPreview, initialData, onClear }) {
  const [formData, setFormData] = useState(initialData || initialFormData);
  const [touched, setTouched] = useState({});
  const [showAllErrors, setShowAllErrors] = useState(false);

  // Validation logic
  const validateField = (name, value) => {
    if (requiredFields.includes(name) && (!value || value.toString().trim() === '')) {
      return 'This field is required';
    }
    if (name === 'senderEmail' || name === 'clientEmail') {
      if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        return 'Please enter a valid email';
      }
    }
    if (name === 'dueDate' && formData.invoiceDate && value < formData.invoiceDate) {
      return 'Due date cannot be earlier than invoice date';
    }
    return '';
  };

  const getFieldError = (name) => {
    const value = formData[name];
    return validateField(name, value);
  };

  const shouldShowError = (name) => {
    return (touched[name] || showAllErrors) && getFieldError(name);
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleLineItemChange = (index, field, value) => {
    const updatedItems = [...formData.lineItems];
    updatedItems[index] = { ...updatedItems[index], [field]: value };
    setFormData(prev => ({ ...prev, lineItems: updatedItems }));
  };

  const handleLineItemBlur = (index, field) => {
    setTouched(prev => ({ ...prev, [`lineItem_${index}_${field}`]: true }));
  };

  const getLineItemError = (index, field) => {
    const item = formData.lineItems[index];
    if (field === 'description' && (!item.description || item.description.trim() === '')) {
      return 'Description is required';
    }
    if (field === 'price' && (item.price === '' || parseFloat(item.price) < 0)) {
      return 'Invalid price';
    }
    return '';
  };

  const shouldShowLineItemError = (index, field) => {
    const key = `lineItem_${index}_${field}`;
    return (touched[key] || showAllErrors) && getLineItemError(index, field);
  };

  const addLineItem = () => {
    setFormData(prev => ({
      ...prev,
      lineItems: [...prev.lineItems, { ...initialLineItem }]
    }));
  };

  const removeLineItem = (index) => {
    if (formData.lineItems.length > 1) {
      setFormData(prev => ({
        ...prev,
        lineItems: prev.lineItems.filter((_, i) => i !== index)
      }));
    }
  };

  const calculateSubtotal = () => {
    return formData.lineItems.reduce((sum, item) => {
      return sum + (parseFloat(item.quantity) || 0) * (parseFloat(item.price) || 0);
    }, 0);
  };

  const calculateTax = () => {
    return calculateSubtotal() * (parseFloat(formData.taxRate) || 0) / 100;
  };

  const calculateTotal = () => {
    return calculateSubtotal() + calculateTax();
  };

  const isFormValid = () => {
    // Check all required fields
    for (const field of requiredFields) {
      if (getFieldError(field)) return false;
    }
    // Check line items
    for (let i = 0; i < formData.lineItems.length; i++) {
      if (getLineItemError(i, 'description')) return false;
    }
    return true;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setShowAllErrors(true);

    if (!isFormValid()) {
      return; // Don't submit if there are errors
    }

    const invoiceData = {
      ...formData,
      subtotal: calculateSubtotal(),
      tax: calculateTax(),
      total: calculateTotal(),
    };
    onSubmit?.(invoiceData);
  };

  const handlePreview = () => {
    setShowAllErrors(true);

    if (!isFormValid()) {
      return;
    }

    const invoiceData = {
      ...formData,
      subtotal: calculateSubtotal(),
      tax: calculateTax(),
      total: calculateTotal(),
    };
    onPreview?.(invoiceData);
  };

  return (
    <form className="invoice-form" onSubmit={handleSubmit}>
      <div className="form-header">
        <h2>Create Invoice</h2>
        <span className="invoice-number">#{formData.invoiceNumber}</span>
      </div>

      {/* Sender & Client Info */}
      <div className="form-grid">
        <div className="form-section">
          <h3>From (Your Details)</h3>
          <div className={`form-group ${shouldShowError('senderName') ? 'has-error' : ''}`}>
            <label htmlFor="senderName">Name / Business *</label>
            <input
              type="text"
              id="senderName"
              name="senderName"
              value={formData.senderName}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Your name or business"
              className={shouldShowError('senderName') ? 'error' : ''}
            />
            {shouldShowError('senderName') && (
              <span className="error-message">{getFieldError('senderName')}</span>
            )}
          </div>
          <div className={`form-group ${shouldShowError('senderEmail') ? 'has-error' : ''}`}>
            <label htmlFor="senderEmail">Email *</label>
            <input
              type="email"
              id="senderEmail"
              name="senderEmail"
              value={formData.senderEmail}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="your@email.com"
              className={shouldShowError('senderEmail') ? 'error' : ''}
            />
            {shouldShowError('senderEmail') && (
              <span className="error-message">{getFieldError('senderEmail')}</span>
            )}
          </div>
          <div className="form-group">
            <label htmlFor="senderAddress">Address</label>
            <textarea
              id="senderAddress"
              name="senderAddress"
              value={formData.senderAddress}
              onChange={handleChange}
              placeholder="Street, City, Country"
              rows="2"
            />
          </div>
        </div>

        <div className="form-section">
          <h3>Bill To (Client)</h3>
          <div className={`form-group ${shouldShowError('clientName') ? 'has-error' : ''}`}>
            <label htmlFor="clientName">Client Name *</label>
            <input
              type="text"
              id="clientName"
              name="clientName"
              value={formData.clientName}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Client name or business"
              className={shouldShowError('clientName') ? 'error' : ''}
            />
            {shouldShowError('clientName') && (
              <span className="error-message">{getFieldError('clientName')}</span>
            )}
          </div>
          <div className={`form-group ${shouldShowError('clientEmail') ? 'has-error' : ''}`}>
            <label htmlFor="clientEmail">Client Email</label>
            <input
              type="email"
              id="clientEmail"
              name="clientEmail"
              value={formData.clientEmail}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="client@email.com"
              className={shouldShowError('clientEmail') ? 'error' : ''}
            />
            {shouldShowError('clientEmail') && (
              <span className="error-message">{getFieldError('clientEmail')}</span>
            )}
          </div>
          <div className="form-group">
            <label htmlFor="clientAddress">Client Address</label>
            <textarea
              id="clientAddress"
              name="clientAddress"
              value={formData.clientAddress}
              onChange={handleChange}
              placeholder="Street, City, Country"
              rows="2"
            />
          </div>
        </div>
      </div>

      {/* Dates */}
      <div className="form-row">
        <div className={`form-group ${shouldShowError('invoiceDate') ? 'has-error' : ''}`}>
          <label htmlFor="invoiceDate">Invoice Date *</label>
          <input
            type="date"
            id="invoiceDate"
            name="invoiceDate"
            value={formData.invoiceDate}
            onChange={handleChange}
            onBlur={handleBlur}
            className={shouldShowError('invoiceDate') ? 'error' : ''}
          />
          {shouldShowError('invoiceDate') && (
            <span className="error-message">{getFieldError('invoiceDate')}</span>
          )}
        </div>
        <div className={`form-group ${shouldShowError('dueDate') ? 'has-error' : ''}`}>
          <label htmlFor="dueDate">Due Date *</label>
          <input
            type="date"
            id="dueDate"
            name="dueDate"
            value={formData.dueDate}
            onChange={handleChange}
            onBlur={handleBlur}
            min={formData.invoiceDate} // Prevent selecting past dates
            className={shouldShowError('dueDate') ? 'error' : ''}
          />
          {shouldShowError('dueDate') && (
            <span className="error-message">{getFieldError('dueDate')}</span>
          )}
        </div>
      </div>

      {/* Line Items */}
      <div className="form-section line-items-section">
        <h3>Items / Services</h3>
        <div className="line-items-header">
          <span>Description</span>
          <span>Qty</span>
          <span>Price ($)</span>
          <span>Total</span>
          <span></span>
        </div>
        {formData.lineItems.map((item, index) => (
          <div key={index} className="line-item">
            <input
              type="text"
              placeholder="Item description"
              value={item.description}
              onChange={(e) => handleLineItemChange(index, 'description', e.target.value)}
              onBlur={() => handleLineItemBlur(index, 'description')}
              className={shouldShowLineItemError(index, 'description') ? 'error' : ''}
            />
            <input
              type="number"
              min="1"
              placeholder="1"
              value={item.quantity}
              onChange={(e) => handleLineItemChange(index, 'quantity', e.target.value)}
              className="qty-input"
            />
            <input
              type="number"
              min="0"
              step="0.01"
              placeholder="0.00"
              value={item.price}
              onChange={(e) => handleLineItemChange(index, 'price', e.target.value)}
              onBlur={() => handleLineItemBlur(index, 'price')}
              className={`price-input ${shouldShowLineItemError(index, 'price') ? 'error' : ''}`}
            />
            <input
              readOnly
              className="line-total"
              value={`$${((parseFloat(item.quantity) || 0) * (parseFloat(item.price) || 0)).toFixed(2)}`}
            />
            <button
              type="button"
              className="btn-remove"
              onClick={() => removeLineItem(index)}
              disabled={formData.lineItems.length === 1}
            >
              ×
            </button>
          </div>
        ))}
        <button type="button" className="btn-add-item" onClick={addLineItem}>
          + Add Item
        </button>
      </div>

      {/* Tax & Totals */}
      <div className="totals-section">
        <div className="form-group tax-input">
          <label htmlFor="taxRate">Tax Rate (%)</label>
          <input
            type="number"
            id="taxRate"
            name="taxRate"
            min="0"
            max="100"
            step="0.1"
            value={formData.taxRate}
            onChange={handleChange}
          />
        </div>
        <div className="totals">
          <div className="total-row">
            <span>Subtotal:</span>
            <span>${calculateSubtotal().toFixed(2)}</span>
          </div>
          <div className="total-row">
            <span>Tax ({formData.taxRate}%):</span>
            <span>${calculateTax().toFixed(2)}</span>
          </div>
          <div className="total-row total-final">
            <span>Total:</span>
            <span>${calculateTotal().toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Notes */}
      <div className="form-group">
        <label htmlFor="notes">Notes / Terms</label>
        <textarea
          id="notes"
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          placeholder="Payment terms, thank you note, etc."
          rows="3"
        />
      </div>

      {/* Actions */}
      <div className="form-actions">
        {onClear && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onClear}
            style={{ marginRight: 'auto', color: '#ef4444', borderColor: '#ef4444' }}
          >
            Clear Form
          </button>
        )}
        <button type="button" className="btn btn-secondary" onClick={handlePreview}>
          Preview
        </button>
        <button type="submit" className="btn btn-primary">
          Generate Invoice
        </button>
      </div>
    </form>
  );
}

export default InvoiceForm;
