import React from 'react';
import './Card.css';

export default function Card({ children, className = '', progress = 0 }) {
  return (
    <div className={`card ${className}`}>
      {progress > 0 && (
        <div 
          className="progress-bar" 
          style={{ width: `${progress}%` }} 
        />
      )}
      {children}
    </div>
  );
}
