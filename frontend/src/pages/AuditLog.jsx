import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { getAuditLog, resetData } from '../services/mockBackend';

const EVENT_COLORS = {
  SUBMITTED:'#60a5fa', VALIDATING:'#a5b4fc', SECURITY_CHECK:'#c084fc', SECURITY_FAILED:'#fca5a5',
  WAITING_FOR_LOCK:'#c4b5fd', LOCK_ACQUIRED:'#67e8f9', PLAN_CREATED:'#5eead4',
  APPROVAL_PENDING:'#fbbf24', APPROVED:'#86efac', APPLY_STARTED:'#fcd34d',
  APPLY_SUCCEEDED:'#86efac', RELEASED:'#22c55e', COMPLETED:'#86efac',
  REJECTED:'#fca5a5', FAILED:'#fca5a5',
};

export default function AuditLog() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [eventFilter, setEventFilter] = useState('ALL');

  const load = useCallback(async () => {
    const data = await getAuditLog();
    setEvents(data);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const uniqueEvents = [...new Set(events.map(e => e.event))].sort();

  const filtered = events.filter(e => {
    if (eventFilter !== 'ALL' && e.event !== eventFilter) return false;
    if (!filter) return true;
    const f = filter.toLowerCase();
    return e.changeId?.toLowerCase().includes(f) || e.actor?.toLowerCase().includes(f) || e.details?.toLowerCase().includes(f) || e.event?.toLowerCase().includes(f);
  });

  const handleReset = () => {
    if (window.confirm('Reset all data to initial seed? This will clear all your changes.')) {
      resetData();
      load();
    }
  };

  if (loading) return <div style={{ textAlign:'center', padding:64 }}><div className="spinner" /></div>;

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:20 }}>
        <div>
          <h2 style={{ fontSize:22, fontWeight:700, color:'#f1f5f9', marginBottom:6 }}>📋 Audit Log</h2>
          <p style={{ fontSize:13, color:'#64748b' }}>Complete chronological history of all infrastructure change lifecycle events</p>
        </div>
        <button onClick={handleReset} style={{ background:'#1e293b', color:'#64748b', border:'1px solid #334155', padding:'8px 14px', fontSize:12, borderRadius:7, cursor:'pointer' }}>↻ Reset Demo Data</button>
      </div>

      {/* Filters */}
      <div style={{ display:'flex', gap:10, marginBottom:16 }}>
        <input type="text" placeholder="Filter by change ID, actor, event or details..." value={filter} onChange={e => setFilter(e.target.value)}
          style={{ flex:1, padding:'10px 14px', background:'#0f172a', border:'1px solid #334155', borderRadius:8, color:'#f1f5f9', fontSize:13, outline:'none' }}
        />
        <select value={eventFilter} onChange={e => setEventFilter(e.target.value)}
          style={{ padding:'10px 14px', background:'#0f172a', border:'1px solid #334155', borderRadius:8, color:'#f1f5f9', fontSize:13, minWidth:160 }}>
          <option value="ALL">All Events</option>
          {uniqueEvents.map(ev => <option key={ev} value={ev}>{ev}</option>)}
        </select>
        <button onClick={load} style={{ background:'#1e293b', color:'#94a3b8', border:'1px solid #334155', padding:'10px 16px', borderRadius:8, fontSize:13, cursor:'pointer' }}>↻ Refresh</button>
      </div>

      {/* Table */}
      <div style={{ background:'#1e293b', border:'1px solid #334155', borderRadius:12, padding:20 }}>
        <table style={{ width:'100%', borderCollapse:'collapse', fontSize:12 }}>
          <thead>
            <tr style={{ borderBottom:'1px solid #334155' }}>
              {['Time','Change ID','Event','Actor','Details'].map(h => (
                <th key={h} style={{ textAlign:'left', color:'#475569', fontSize:10, fontWeight:700, textTransform:'uppercase', letterSpacing:.5, padding:'8px 10px' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && <tr><td colSpan={5} style={{ textAlign:'center', color:'#334155', padding:40 }}>No events match the filter.</td></tr>}
            {filtered.map((e, i) => (
              <tr key={i} style={{ borderBottom:'1px solid #0f172a' }}>
                <td style={{ padding:'9px 10px', fontSize:11, color:'#475569', whiteSpace:'nowrap' }}>{new Date(e.eventTime).toLocaleString()}</td>
                <td style={{ padding:'9px 10px' }}><code style={{ color:'#60a5fa', fontSize:11 }}>{e.changeId}</code></td>
                <td style={{ padding:'9px 10px' }}>
                  <span style={{ background:(EVENT_COLORS[e.event]||'#94a3b8')+'22', color: EVENT_COLORS[e.event]||'#94a3b8', padding:'2px 8px', borderRadius:999, fontSize:10, fontWeight:700 }}>{e.event}</span>
                </td>
                <td style={{ padding:'9px 10px', color:'#cbd5e1', fontSize:12 }}>{e.actor}</td>
                <td style={{ padding:'9px 10px', color:'#94a3b8', fontSize:12, maxWidth:300, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{e.details}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ fontSize:11, color:'#1e293b', marginTop:10, textAlign:'center' }}>
        Showing {filtered.length} of {events.length} events · All times in local timezone
      </div>
    </div>
  );
}
