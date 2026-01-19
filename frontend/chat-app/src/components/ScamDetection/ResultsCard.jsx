import React from 'react';

function ResultsCard({ results }) {
  // Debug log to see what data we're receiving
  console.log('ResultsCard received:', results);
  
  const getScoreColor = (confidence) => {
    if (confidence >= 0.5) return '#dc3545';
    if (confidence >= 0.25) return '#ffc107';
    return '#28a745';
  };

  const getRiskColor = (riskLevel) => {
    if (riskLevel === 'High') return '#dc3545';
    if (riskLevel === 'Medium') return '#ffc107';
    return '#28a745';
  };

  return (
    <div style={styles.card}>
      <h3 style={styles.title}>Analysis Results</h3>
      
      <div style={styles.section}>
        <h4>Scam Type</h4>
        <p style={{
          ...styles.scamType,
          color: results.confidence >= 0.5 ? '#dc3545' : results.confidence >= 0.25 ? '#ffc107' : '#333'
        }}>
          {results.scam_type}
        </p>
      </div>

      <div style={styles.section}>
        <h4>Risk Assessment</h4>
        <div style={styles.scoreContainer}>
          <div style={styles.progressBar}>
            <div 
              style={{
                ...styles.progressFill,
                width: `${results.confidence * 100}%`,
                backgroundColor: getScoreColor(results.confidence)
              }}
            />
          </div>
          <span style={{...styles.scoreText, color: getRiskColor(results.risk_level)}}>
            {(results.confidence * 100).toFixed(1)}% - {results.risk_level} Risk
          </span>
        </div>
      </div>

      <div style={styles.section}>
        <h4>Classification</h4>
        <div style={styles.classification}>
          <span style={{
            ...styles.classificationBadge,
            backgroundColor: results.confidence >= 0.5 ? '#dc3545' : results.confidence >= 0.25 ? '#ffc107' : '#28a745'
          }}>
            {results.confidence >= 0.5 ? '🚨 SCAM' : results.confidence >= 0.25 ? '⚠️ MIGHT BE SPAM' : '✅ NOT SPAM'}
          </span>
        </div>
      </div>

      {results.indicators && results.indicators.length > 0 && (
        <div style={styles.section}>
          <h4>Triggered Indicators</h4>
          <div style={styles.indicators}>
            {results.indicators.map((indicator, index) => (
              <span key={index} style={styles.indicator}>
                {indicator}
              </span>
            ))}
          </div>
        </div>
      )}

      {results.extracted_text && (
        <div style={styles.section}>
          <h4>Extracted Text</h4>
          <div style={styles.extractedText}>
            {results.extracted_text}
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  card: {
    backgroundColor: 'white',
    padding: '24px',
    borderRadius: '8px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    marginTop: '20px'
  },
  title: {
    margin: '0 0 20px 0',
    color: '#333',
    fontSize: '20px'
  },
  section: {
    marginBottom: '20px'
  },
  scamType: {
    fontSize: '16px',
    fontWeight: 'bold',
    margin: '8px 0'
  },
  scoreContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  progressBar: {
    flex: 1,
    height: '8px',
    backgroundColor: '#e9ecef',
    borderRadius: '4px',
    overflow: 'hidden'
  },
  progressFill: {
    height: '100%',
    transition: 'width 0.3s ease'
  },
  scoreText: {
    fontSize: '14px',
    fontWeight: 'bold',
    minWidth: '120px'
  },
  indicators: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px'
  },
  indicator: {
    backgroundColor: '#f8f9fa',
    border: '1px solid #dee2e6',
    padding: '4px 8px',
    borderRadius: '4px',
    fontSize: '12px',
    color: '#495057'
  },
  noIndicators: {
    color: '#6c757d',
    fontStyle: 'italic',
    margin: 0
  },
  classification: {
    display: 'flex',
    justifyContent: 'center',
    marginTop: '10px'
  },
  classificationBadge: {
    padding: '8px 16px',
    borderRadius: '20px',
    color: 'white',
    fontWeight: 'bold',
    fontSize: '14px'
  },
  extractedText: {
    backgroundColor: '#f8f9fa',
    padding: '12px',
    borderRadius: '4px',
    border: '1px solid #dee2e6',
    fontSize: '14px',
    maxHeight: '150px',
    overflowY: 'auto'
  }
};

export default ResultsCard;