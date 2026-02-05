import { useState } from 'react';
import InvoiceForm, { initialFormData } from './components/InvoiceForm.jsx';
import InvoicePreview from './components/InvoicePreview.jsx';
import './App.css';

function App() {
  const [currentView, setCurrentView] = useState('form'); // 'form' | 'preview'
  const [invoiceData, setInvoiceData] = useState(null);
  const [formKey, setFormKey] = useState(0);

  const handlePreview = (data) => {
    setInvoiceData(data);
    setCurrentView('preview');
  };

  const handleSubmit = (data) => {
    setInvoiceData(data);
    setCurrentView('preview');
  };

  const handleBackToForm = () => {
    setCurrentView('form');
  };

  const handleNewInvoice = () => {
    // Smart Reset: Preserve Sender Info if available
    if (invoiceData) {
      const nextInvoiceData = {
        ...initialFormData,
        // Preserve Sender
        senderName: invoiceData.senderName,
        senderEmail: invoiceData.senderEmail,
        senderAddress: invoiceData.senderAddress,
        // New Invoice Details
        invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
        invoiceDate: new Date().toISOString().split('T')[0],
      };
      setInvoiceData(nextInvoiceData);
    } else {
      setInvoiceData(null); // Full reset fallback
    }

    setFormKey(prev => prev + 1); // Force re-mount
    setCurrentView('form');
  };

  const handleDownloadPDF = async () => {
    const element = document.getElementById('invoice-content');
    if (!element) return;

    try {
      const html2pdf = (await import('html2pdf.js')).default;

      const opt = {
        margin: 0.5,
        filename: `invoice-${invoiceData?.invoiceNumber || 'download'}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
      };

      html2pdf().set(opt).from(element).save();
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Failed to generate PDF. Please try again.');
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="logo">
          <span className="logo-icon">📄</span>
          <h1>InvoiceApp</h1>
        </div>
        <p className="tagline">Create professional invoices in seconds</p>
      </header>

      <main className="app-main">
        {currentView === 'form' && (
          <InvoiceForm
            key={formKey}
            initialData={invoiceData}
            onSubmit={handleSubmit}
            onPreview={handlePreview}
            onClear={handleNewInvoice}
          />
        )}

        {currentView === 'preview' && invoiceData && (
          <InvoicePreview
            invoice={invoiceData}
            onClose={handleBackToForm}
            onDownload={handleDownloadPDF}
            onNewInvoice={handleNewInvoice}
          />
        )}
      </main>

      <footer className="app-footer">
        <p>Made with ❤️ for freelancers and small businesses</p>
      </footer>
    </div>
  );
}

export default App;
