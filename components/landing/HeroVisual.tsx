
import React from 'react';

export const HeroVisual = () => (
  <svg viewBox="0 0 500 400" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto drop-shadow-2xl select-none pointer-events-none">
    {/* Main Dashboard Frame */}
    <rect x="20" y="20" width="460" height="360" rx="24" fill="white" />
    <rect x="20" y="20" width="460" height="60" rx="24" fill="#F8FAFC" />
    
    {/* Window Controls */}
    <circle cx="50" cy="50" r="6" fill="#CBD5E1" />
    <circle cx="70" cy="50" r="6" fill="#CBD5E1" />
    <circle cx="90" cy="50" r="6" fill="#CBD5E1" />

    {/* AI Scanning Card */}
    <g transform="translate(0, 0)">
      <rect x="50" y="100" width="180" height="120" rx="16" fill="#ECFDF5" />
      <text x="70" y="135" fill="#059669" fontSize="14" fontWeight="bold" style={{fontFamily: 'sans-serif'}}>AI SCANNED</text>
      <rect x="70" y="150" width="100" height="8" rx="4" fill="#10B981" />
      <rect x="70" y="170" width="140" height="8" rx="4" fill="#D1FAE5" />
      <rect x="70" y="185" width="120" height="8" rx="4" fill="#D1FAE5" />
    </g>
    
    {/* Fee Tracker Card */}
    <rect x="260" y="100" width="190" height="120" rx="16" fill="#F1F5F9" />
    <text x="280" y="135" fill="#475569" fontSize="14" fontWeight="bold" style={{fontFamily: 'sans-serif'}}>FEE REVENUE</text>
    <circle cx="355" cy="170" r="30" stroke="#10B981" strokeWidth="8" strokeDasharray="140 60" transform="rotate(-90 355 170)" />
    <text x="345" y="175" fill="#0F172A" fontSize="10" fontWeight="bold" style={{fontFamily: 'sans-serif'}}>75%</text>
    
    {/* Student List Mockup */}
    <rect x="50" y="240" width="400" height="100" rx="16" fill="white" stroke="#F1F5F9" strokeWidth="2" />
    
    {/* Row 1 */}
    <circle cx="80" cy="270" r="12" fill="#E2E8F0" />
    <rect x="110" y="265" width="120" height="10" rx="4" fill="#94A3B8" />
    <rect x="380" y="265" width="40" height="10" rx="4" fill="#DC2626" fillOpacity="0.1" />
    
    {/* Row 2 */}
    <circle cx="80" cy="310" r="12" fill="#E2E8F0" />
    <rect x="110" y="305" width="100" height="10" rx="4" fill="#CBD5E1" />
    <rect x="380" y="305" width="40" height="10" rx="4" fill="#16A34A" fillOpacity="0.1" />
  </svg>
);
