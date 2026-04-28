import React, { useState, useEffect } from 'react';
import { Upload, Link as LinkIcon } from 'lucide-react';
import api from '../api';
import { Link } from 'react-router-dom';

export default function TeacherDashboard() {
  const [contents, setContents] = useState([]);
  const [showUpload, setShowUpload] = useState(false);
  const [uploadData, setUploadData] = useState({
    title: '', description: '', subject: 'Maths', duration: 5, start_time: '', end_time: ''
  });
  const [file, setFile] = useState(null);
  const user = JSON.parse(localStorage.getItem('user'));

  const fetchContent = async () => {
    try {
      const { data } = await api.get('/content/my-content');
      setContents(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchContent();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return alert('File is required');
    
    const formData = new FormData();
    formData.append('file', file);
    Object.keys(uploadData).forEach(key => formData.append(key, uploadData[key]));

    try {
      await api.post('/content/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      alert('Content uploaded successfully');
      setShowUpload(false);
      fetchContent();
    } catch (err) {
      alert(err.response?.data?.message || 'Upload failed');
    }
  };

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px' }}>
        <h2>My Content Dashboard</h2>
        <div style={{ display: 'flex', gap: '10px' }}>
          <Link to={`/live/${user.id}`} className="btn" style={{ background: 'var(--surface-color)', color: 'white', border: '1px solid var(--surface-border)' }} target="_blank">
            <LinkIcon size={16} /> Open My Live Broadcast
          </Link>
          <button className="btn btn-primary" onClick={() => setShowUpload(!showUpload)}>
            <Upload size={16} /> Upload Content
          </button>
        </div>
      </div>

      {showUpload && (
        <div className="glass-panel" style={{ marginBottom: '32px' }}>
          <h3 style={{ marginBottom: '16px' }}>Upload New Content</h3>
          <form onSubmit={handleUpload} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="input-group">
              <label>Title</label>
              <input type="text" required value={uploadData.title} onChange={e => setUploadData({...uploadData, title: e.target.value})} />
            </div>
            <div className="input-group">
              <label>Subject</label>
              <input type="text" required value={uploadData.subject} onChange={e => setUploadData({...uploadData, subject: e.target.value})} />
            </div>
            <div className="input-group">
              <label>Start Time</label>
              <input type="datetime-local" value={uploadData.start_time} onChange={e => setUploadData({...uploadData, start_time: e.target.value})} />
            </div>
            <div className="input-group">
              <label>End Time</label>
              <input type="datetime-local" value={uploadData.end_time} onChange={e => setUploadData({...uploadData, end_time: e.target.value})} />
            </div>
            <div className="input-group">
              <label>Duration (minutes)</label>
              <input type="number" min="1" required value={uploadData.duration} onChange={e => setUploadData({...uploadData, duration: e.target.value})} />
            </div>
            <div className="input-group">
              <label>File (Image)</label>
              <input type="file" accept="image/*" required onChange={e => setFile(e.target.files[0])} />
            </div>
            <div className="input-group" style={{ gridColumn: 'span 2' }}>
              <label>Description</label>
              <textarea rows="3" value={uploadData.description} onChange={e => setUploadData({...uploadData, description: e.target.value})}></textarea>
            </div>
            <div style={{ gridColumn: 'span 2', textAlign: 'right' }}>
              <button type="submit" className="btn btn-success">Submit for Approval</button>
            </div>
          </form>
        </div>
      )}

      <div className="grid">
        {contents.map(c => (
          <div key={c.id} className="content-card glass-panel">
            <span className={`status-badge status-${c.status}`}>{c.status}</span>
            <img src={`http://localhost:5000/${c.file_url}`} alt={c.title} />
            <h3>{c.title}</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '8px' }}>Subject: {c.subject}</p>
            {c.status === 'rejected' && <p style={{ color: 'var(--danger)', fontSize: '0.8rem' }}>Reason: {c.rejection_reason}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}
