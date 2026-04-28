import React, { useState, useEffect } from 'react';
import { Check, X } from 'lucide-react';
import api from '../api';

export default function PrincipalDashboard() {
  const [contents, setContents] = useState([]);
  const [filter, setFilter] = useState('pending');

  const fetchContent = async () => {
    try {
      const endpoint = filter === 'pending' ? '/content/pending' : '/content/all';
      const { data } = await api.get(endpoint);
      setContents(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchContent();
  }, [filter]);

  const handleReview = async (id, status) => {
    let reason = null;
    if (status === 'rejected') {
      reason = prompt('Please enter a rejection reason:');
      if (!reason) return;
    }

    try {
      await api.put(`/content/review/${id}`, { status, rejection_reason: reason });
      fetchContent();
    } catch (err) {
      alert('Review failed');
    }
  };

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px', alignItems: 'center' }}>
        <h2>Principal Review Dashboard</h2>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button className={`btn ${filter === 'pending' ? 'btn-primary' : ''}`} style={{ background: filter !== 'pending' ? 'var(--surface-color)' : '', color: filter !== 'pending' ? 'white' : '' }} onClick={() => setFilter('pending')}>Pending Approval</button>
          <button className={`btn ${filter === 'all' ? 'btn-primary' : ''}`} style={{ background: filter !== 'all' ? 'var(--surface-color)' : '', color: filter !== 'all' ? 'white' : '' }} onClick={() => setFilter('all')}>All Content</button>
        </div>
      </div>

      <div className="grid">
        {contents.map(c => (
          <div key={c.id} className="content-card glass-panel">
            <span className={`status-badge status-${c.status}`}>{c.status}</span>
            <img src={`http://localhost:5000/${c.file_url}`} alt={c.title} />
            <h3>{c.title}</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Teacher: {c.teacher_name}</p>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '16px' }}>Subject: {c.subject}</p>
            
            {c.status === 'pending' && (
              <div style={{ display: 'flex', gap: '10px' }}>
                <button className="btn btn-success" style={{ flex: 1, justifyContent: 'center' }} onClick={() => handleReview(c.id, 'approved')}>
                  <Check size={16} /> Approve
                </button>
                <button className="btn btn-danger" style={{ flex: 1, justifyContent: 'center' }} onClick={() => handleReview(c.id, 'rejected')}>
                  <X size={16} /> Reject
                </button>
              </div>
            )}
            {c.status === 'rejected' && <p style={{ color: 'var(--danger)', fontSize: '0.8rem' }}>Reason: {c.rejection_reason}</p>}
          </div>
        ))}
        
        {contents.length === 0 && (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
            No content found.
          </div>
        )}
      </div>
    </div>
  );
}
