import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import api from '../api';

export default function LiveBroadcast() {
  const { teacherId } = useParams();
  const [searchParams] = useSearchParams();
  const subject = searchParams.get('subject');
  
  const [contents, setContents] = useState([]);
  const [error, setError] = useState('');

  const fetchLiveContent = async () => {
    try {
      const url = subject ? `/content/live/${teacherId}?subject=${subject}` : `/content/live/${teacherId}`;
      const { data } = await api.get(url);
      
      if (data.message === 'No content available') {
        setContents([]);
        setError('No content available right now.');
      } else if (data.content) {
        setContents([data.content]);
        setError('');
      } else if (data.active_contents) {
        setContents(data.active_contents);
        setError('');
      }
    } catch (err) {
      setError('Failed to load live broadcast.');
    }
  };

  useEffect(() => {
    fetchLiveContent();
    const interval = setInterval(fetchLiveContent, 5000); // Poll every 5s for rotations
    return () => clearInterval(interval);
  }, [teacherId, subject]);

  if (error || contents.length === 0) {
    return (
      <div className="live-container fade-in">
        <h2 style={{ color: 'var(--text-secondary)' }}>{error || 'Loading Broadcast...'}</h2>
      </div>
    );
  }

  // If filtered by subject, display one big image
  if (contents.length === 1) {
    return (
      <div className="live-container fade-in">
        <div style={{ marginBottom: '20px' }}>
          <span style={{ background: 'var(--primary-color)', padding: '4px 12px', borderRadius: '20px', fontWeight: 'bold' }}>LIVE: {contents[0].subject}</span>
        </div>
        <img src={`http://localhost:5000/${contents[0].file_url}`} alt={contents[0].title} className="live-image" />
        <h1 style={{ marginTop: '24px', fontSize: '2.5rem', textShadow: '0 4px 20px rgba(0,0,0,0.5)' }}>{contents[0].title}</h1>
        {contents[0].description && <p style={{ fontSize: '1.2rem', color: 'var(--text-secondary)' }}>{contents[0].description}</p>}
      </div>
    );
  }

  // If all subjects, display a grid of active subjects
  return (
    <div className="fade-in">
      <h2 style={{ textAlign: 'center', marginBottom: '40px' }}>Live Broadcasting (All Subjects)</h2>
      <div className="grid">
        {contents.map(c => (
          <div key={c.id} className="content-card glass-panel" style={{ textAlign: 'center', padding: '20px' }}>
            <span className="status-badge" style={{ background: 'var(--primary-color)' }}>{c.subject}</span>
            <img src={`http://localhost:5000/${c.file_url}`} alt={c.title} style={{ height: '200px', objectFit: 'contain', width: '100%', background: 'rgba(0,0,0,0.2)' }} />
            <h3 style={{ marginTop: '16px' }}>{c.title}</h3>
          </div>
        ))}
      </div>
    </div>
  );
}
