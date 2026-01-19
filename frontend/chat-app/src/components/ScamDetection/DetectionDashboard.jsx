import React, { useState } from 'react';
import axios from 'axios';
import ResultsCard from './ResultsCard';

function DetectionDashboard() {
  const [inputMode, setInputMode] = useState('text');
  const [textInput, setTextInput] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
      setSelectedFile(file);
      setError('');
    } else {
      setError('Please select a valid image file');
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      setSelectedFile(file);
      setError('');
    } else {
      setError('Please drop a valid image file');
    }
  };

  const handleAnalyze = async () => {
    if (!textInput.trim() && !selectedFile) {
      setError('Please provide text or upload an image');
      return;
    }

    setIsAnalyzing(true);
    setError('');
    
    try {
      const token = localStorage.getItem('token');
      let response;
      
      if (inputMode === 'image' && selectedFile) {
        // Convert file to base64
        const reader = new FileReader();
        const base64Promise = new Promise((resolve) => {
          reader.onload = () => resolve(reader.result);
          reader.readAsDataURL(selectedFile);
        });
        
        const base64Data = await base64Promise;
        
        response = await axios.post(
          'http://localhost:8000/api/spam-detection/analyze-image',
          { image_data: base64Data },
          { headers: { Authorization: `Bearer ${token}` } }
        );
      } else {
        response = await axios.post(
          'http://localhost:8000/api/spam-detection/analyze-text',
          { text: textInput },
          { headers: { Authorization: `Bearer ${token}` } }
        );
      }
      
      setResults(response.data.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Analysis failed');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2>🔍 AI-Powered Spam Detection</h2>
        <p style={styles.description}>
          Advanced machine learning technology to identify and protect against malicious content and scam attempts.
        </p>
      </div>

      <div style={styles.toggleContainer}>
        <button
          style={{...styles.toggleBtn, ...(inputMode === 'text' ? styles.activeToggle : {})}}
          onClick={() => setInputMode('text')}
        >
          📝 Paste Text
        </button>
        <button
          style={{...styles.toggleBtn, ...(inputMode === 'image' ? styles.activeToggle : {})}}
          onClick={() => setInputMode('image')}
        >
          📷 Upload Screenshot
        </button>
      </div>

      <div style={styles.inputSection}>
        {inputMode === 'text' ? (
          <textarea
            placeholder="Paste suspicious text here..."
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            style={styles.textarea}
            rows={6}
          />
        ) : (
          <div
            style={styles.dropZone}
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            onClick={() => document.getElementById('fileInput').click()}
          >
            <input
              id="fileInput"
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              style={styles.hiddenInput}
            />
            {selectedFile ? (
              <div style={styles.fileSelected}>
                <span>📁 {selectedFile.name}</span>
                <button onClick={(e) => {e.stopPropagation(); setSelectedFile(null);}} style={styles.removeBtn}>
                  ✕
                </button>
              </div>
            ) : (
              <div style={styles.dropText}>
                <p>📤 Drag & drop an image here or click to browse</p>
                <p style={styles.dropSubtext}>Supports JPG, PNG, GIF formats</p>
              </div>
            )}
          </div>
        )}
      </div>

      {error && <div style={styles.error}>{error}</div>}

      <button
        onClick={handleAnalyze}
        disabled={isAnalyzing || (!textInput.trim() && !selectedFile)}
        style={{
          ...styles.analyzeBtn,
          opacity: isAnalyzing || (!textInput.trim() && !selectedFile) ? 0.6 : 1
        }}
      >
        {isAnalyzing ? '🔄 Analyzing...' : '🔍 Analyze'}
      </button>

      {results && <ResultsCard results={results} />}
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '800px',
    margin: '0 auto',
    padding: '20px'
  },
  header: {
    textAlign: 'center',
    marginBottom: '30px'
  },
  description: {
    color: '#666',
    fontSize: '14px',
    margin: '10px 0'
  },
  toggleContainer: {
    display: 'flex',
    gap: '10px',
    marginBottom: '20px',
    justifyContent: 'center'
  },
  toggleBtn: {
    padding: '10px 20px',
    border: '2px solid #dee2e6',
    backgroundColor: 'white',
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'all 0.2s'
  },
  activeToggle: {
    backgroundColor: '#007bff',
    color: 'white',
    borderColor: '#007bff'
  },
  inputSection: {
    marginBottom: '20px'
  },
  textarea: {
    width: '100%',
    padding: '12px',
    border: '2px solid #dee2e6',
    borderRadius: '6px',
    fontSize: '14px',
    resize: 'vertical',
    fontFamily: 'inherit'
  },
  dropZone: {
    border: '2px dashed #dee2e6',
    borderRadius: '6px',
    padding: '40px',
    textAlign: 'center',
    cursor: 'pointer',
    transition: 'border-color 0.2s',
    backgroundColor: '#f8f9fa'
  },
  hiddenInput: {
    display: 'none'
  },
  fileSelected: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '10px'
  },
  removeBtn: {
    background: '#dc3545',
    color: 'white',
    border: 'none',
    borderRadius: '50%',
    width: '20px',
    height: '20px',
    cursor: 'pointer',
    fontSize: '12px'
  },
  dropText: {
    color: '#666'
  },
  dropSubtext: {
    fontSize: '12px',
    color: '#999',
    margin: '5px 0 0 0'
  },
  error: {
    backgroundColor: '#f8d7da',
    color: '#721c24',
    padding: '10px',
    borderRadius: '4px',
    marginBottom: '10px',
    border: '1px solid #f5c6cb'
  },
  analyzeBtn: {
    width: '100%',
    padding: '12px',
    backgroundColor: '#28a745',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    fontSize: '16px',
    cursor: 'pointer',
    transition: 'background-color 0.2s'
  }
};

export default DetectionDashboard;