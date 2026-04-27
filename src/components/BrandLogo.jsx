import React from 'react';

const BrandLogo = ({ size = 24, className = "bg-indigo-400" }) => (
    <div 
        className={`inline-block ${className}`}
        style={{ 
            width: size, 
            height: size, 
            WebkitMaskImage: 'url("icon.png")', 
            WebkitMaskSize: 'contain', 
            WebkitMaskRepeat: 'no-repeat', 
            WebkitMaskPosition: 'center',
            maskImage: 'url("icon.png")',
            maskSize: 'contain',
            maskRepeat: 'no-repeat',
            maskPosition: 'center'
        }} 
    />
);

export default BrandLogo;