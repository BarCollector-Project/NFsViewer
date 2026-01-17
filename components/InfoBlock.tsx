
import React from 'react';

interface InfoBlockProps {
  label: string;
  value: string | undefined;
}

export const InfoBlock: React.FC<InfoBlockProps> = ({ label, value }) => (
  <div className="info-cell">
    <div className="info-label">{label}</div>
    <div className="info-value">{value || '-'}</div>
  </div>
);
