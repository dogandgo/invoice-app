import './InvoicePreview.css';

function InvoicePreview({ invoice, onClose, onDownload, onNewInvoice }) {
    if (!invoice) return null;

    const formatDate = (dateString) => {
        if (!dateString) return '—';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    return (
        <div className="invoice-preview-overlay" onClick={onClose}>
            <div className="invoice-preview" onClick={(e) => e.stopPropagation()}>
                <button className="close-btn" onClick={onClose}>×</button>

                <div className="invoice-paper" id="invoice-content">
                    {/* Header */}
                    <div className="invoice-header">
                        <div className="invoice-brand">
                            <h1>INVOICE</h1>
                            <span className="invoice-id">#{invoice.invoiceNumber}</span>
                        </div>
                        <div className="invoice-dates">
                            <p><strong>Date:</strong> {formatDate(invoice.invoiceDate)}</p>
                            <p><strong>Due:</strong> {formatDate(invoice.dueDate)}</p>
                        </div>
                    </div>

                    {/* Addresses */}
                    <div className="invoice-parties">
                        <div className="party">
                            <h4>From</h4>
                            <p className="party-name">{invoice.senderName}</p>
                            <p>{invoice.senderEmail}</p>
                            <p className="party-address">{invoice.senderAddress}</p>
                        </div>
                        <div className="party">
                            <h4>Bill To</h4>
                            <p className="party-name">{invoice.clientName}</p>
                            <p>{invoice.clientEmail}</p>
                            <p className="party-address">{invoice.clientAddress}</p>
                        </div>
                    </div>

                    {/* Items Table */}
                    <table className="invoice-table">
                        <thead>
                            <tr>
                                <th>Description</th>
                                <th>Qty</th>
                                <th>Price</th>
                                <th>Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            {invoice.lineItems.map((item, index) => (
                                <tr key={index}>
                                    <td>{item.description || '—'}</td>
                                    <td>{item.quantity}</td>
                                    <td>${parseFloat(item.price).toFixed(2)}</td>
                                    <td>${(parseFloat(item.quantity) * parseFloat(item.price)).toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {/* Totals */}
                    <div className="invoice-summary">
                        <div className="summary-row">
                            <span>Subtotal</span>
                            <span>${invoice.subtotal.toFixed(2)}</span>
                        </div>
                        <div className="summary-row">
                            <span>Tax ({invoice.taxRate}%)</span>
                            <span>${invoice.tax.toFixed(2)}</span>
                        </div>
                        <div className="summary-row total">
                            <span>Total Due</span>
                            <span>${invoice.total.toFixed(2)}</span>
                        </div>
                    </div>

                    {/* Notes */}
                    {invoice.notes && (
                        <div className="invoice-notes">
                            <h4>Notes</h4>
                            <p>{invoice.notes}</p>
                        </div>
                    )}

                    {/* Footer */}
                    <div className="invoice-footer">
                        <p>Thank you for your business!</p>
                    </div>
                </div>

                {/* Actions */}
                <div className="preview-actions">
                    <button className="btn btn-secondary" onClick={onClose}>
                        Back to Edit
                    </button>
                    {onNewInvoice && (
                        <button className="btn btn-secondary" onClick={onNewInvoice}>
                            New Invoice
                        </button>
                    )}
                    <button className="btn btn-primary" onClick={onDownload}>
                        Download PDF
                    </button>
                </div>
            </div>
        </div>
    );
}

export default InvoicePreview;
