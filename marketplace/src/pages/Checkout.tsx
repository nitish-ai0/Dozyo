import { Link } from 'react-router-dom';

const Checkout = () => {
  return (
    <div className="container section-padding" style={{maxWidth: '800px'}}>
      <h1 className="fw-bold mb-6" style={{fontSize: '2rem'}}>Checkout</h1>
      
      <div className="card" style={{padding: '2rem', marginBottom: '2rem'}}>
        <h3 className="fw-semibold mb-4 border-bottom pb-2">1. Service Address</h3>
        <div className="grid gap-4">
          <input type="text" className="input" placeholder="Full Name" />
          <input type="text" className="input" placeholder="Phone Number" />
          <textarea className="input" placeholder="Complete Address (House/Flat No, Building, Area)" rows={3}></textarea>
        </div>
      </div>
      
      <div className="card" style={{padding: '2rem', marginBottom: '2rem'}}>
        <h3 className="fw-semibold mb-4 border-bottom pb-2">2. Payment Method</h3>
        <div className="d-flex gap-4 mb-4" style={{flexDirection: 'column'}}>
          <label className="d-flex align-center gap-2" style={{padding: '1rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)'}}>
            <input type="radio" name="payment" defaultChecked /> Credit / Debit Card
          </label>
          <label className="d-flex align-center gap-2" style={{padding: '1rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)'}}>
            <input type="radio" name="payment" /> UPI (GPay, PhonePe)
          </label>
          <label className="d-flex align-center gap-2" style={{padding: '1rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)'}}>
            <input type="radio" name="payment" /> Cash on Service
          </label>
        </div>
      </div>

      <div className="card" style={{padding: '2rem'}}>
        <h3 className="fw-semibold mb-4 border-bottom pb-2">Order Summary</h3>
        <div className="d-flex justify-between mb-2">
          <span>Service Total</span>
          <span>₹499</span>
        </div>
        <div className="d-flex justify-between mb-2">
          <span>Taxes & Fee</span>
          <span>₹49</span>
        </div>
        <div className="d-flex justify-between fw-bold text-primary mb-6" style={{fontSize: '1.25rem', borderTop: '1px solid var(--border)', paddingTop: '1rem', marginTop: '1rem'}}>
          <span>Total</span>
          <span>₹548</span>
        </div>
        
        <Link to="/dashboard" className="btn btn-primary" style={{width: '100%', padding: '1rem'}}>
          Confirm and Pay ₹548
        </Link>
      </div>
    </div>
  );
};

export default Checkout;
