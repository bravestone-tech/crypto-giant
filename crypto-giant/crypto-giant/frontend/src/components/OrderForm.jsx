import React, { useState } from 'react';

export default function OrderForm({ instruments, onPlace }) {
  const [form, setForm] = useState({
    instrument: instruments?.[0]?.symbol || 'BTCUSD',
    side: 'buy',
    type: 'market',
    amount: 0,
    price: 0
  });

  return (
    <div className="card order-form">
      <h3>Place Order</h3>
      <select onChange={e=>setForm({...form,instrument:e.target.value})} value={form.instrument}>
        {instruments.map(i => <option key={i.symbol} value={i.symbol}>{i.symbol}</option>)}
      </select>
      <select value={form.side} onChange={e=>setForm({...form,side:e.target.value})}><option value="buy">Buy</option><option value="sell">Sell</option></select>
      <select value={form.type} onChange={e=>setForm({...form,type:e.target.value})}>
        <option value="market">Market</option>
        <option value="limit">Limit</option>
      </select>
      <input type="number" placeholder="Amount" value={form.amount} onChange={e=>setForm({...form,amount:parseFloat(e.target.value)})}/>
      {form.type === 'limit' && <input type="number" placeholder="Price" value={form.price} onChange={e=>setForm({...form,price:parseFloat(e.target.value)})}/>}
      <button onClick={()=>onPlace(form)}>Submit Order</button>
    </div>
  );
}
