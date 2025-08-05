import React from 'react';
export default function InstrumentCard({ instrument, price }) {
  return (
    <div className="instrument-card card">
      <h4>{instrument.name} ({instrument.symbol})</h4>
      <div className="price">{price ? price.toFixed(2) : '...'}</div>
    </div>
  );
}
