import React from 'react';

export default function RiskMeter({ percentage }) {
    const getColor = () => {
        if (percentage < 30) return 'var(--risk-low)';
        if (percentage < 70) return 'var(--risk-moderate)';
        return 'var(--risk-high)';
    };

    const color = getColor();

    const style = {
        background: `conic-gradient(${color} ${percentage * 3.6}deg, #e2e8f0 0deg)`,
        width: '180px',
        height: '180px',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        margin: '0 auto 32px auto',
        position: 'relative',
        transition: 'background 1s ease-out',
        boxShadow: '0 10px 30px -10px rgba(0,0,0,0.1)'
    };

    const innerStyle = {
        background: 'white',
        width: '150px',
        height: '150px',
        borderRadius: '50%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        zIndex: 2
    };

    return (
        <div style={style} className="animate-pop">
            <div style={innerStyle}>
                <span style={{ fontSize: '2.5rem', fontWeight: '800', color, lineHeight: 1 }}>{percentage}%</span>
                <span style={{ fontSize: '0.875rem', fontWeight: '500', color: 'var(--text-muted)', marginTop: '4px' }}>RISK SCORE</span>
            </div>
        </div>
    );
}
