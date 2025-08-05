import React from 'react';

export default function OrderBook({ trades }) {
  return (
    <div className="card orderbook">
      <h3>Recent Trades</h3>
      <ul>
        {trades.map(t => (
          <li key={t._id}>{t.instrument} {t.amount} @ {t.price.toFixed(2)}</li>
        ))}
      </ul>
    </div>
  );
}
