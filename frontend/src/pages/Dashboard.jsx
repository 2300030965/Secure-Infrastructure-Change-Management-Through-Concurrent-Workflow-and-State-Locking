
import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const STATUS_CFG = {
  SUBMITTED:        { label:'Submitted', color:'#60a5fa', bg:'#1e3a5f' },
  VALIDATING:       { label:'Validating', color:'#a5b4fc', bg:'#312e81' },
  SECURITY_CHECK:   { label:'Security Scan', color:'#c084fc', bg:'#3b0764' },
  SECURITY_FAILED:  { label:'Security Failed', color:'#fca5a5', bg:'#450a0a' },
  WAITING_FOR_LOCK: { label:'Waiting Lock', color:'#c4b5fd', bg:'#2d1b69' },
  LOCK_ACQUIRED:    { label:'Lock Held', color:'#67e8f9', bg:'#164e63' },
  PLAN_CREATED:     { label:'Plan Ready', color:'#5eead4', bg:'#134e4a' },
  APPROVAL_PENDING: { label:'Needs Approval', color:'#fbbf24', bg:'#3d2a05' },
  APPROVED:         { label:'Approved', color:'#86efac', bg:'#14532d' },
  APPLY_STARTED:    { label:'Applying...', color:'#fcd34d', bg:'#422006' },
  COMPLETED:        { label:'Completed', color:'#86efac', bg:'#14532d' },
  REJECTED:         { label:'Rejected', color:'#fca5a5', bg:'#450a0a' },
  FAILED:           { label:'Failed', color:'#fca5a5', bg:'#450a0a' },
};

function Badge({ status }) {
  const c = STATUS_CFG[status] || {
    label: status || 'Unknown',
    color: '#94a3b8',
    bg: '#1e293b'
  };

  return (
    <span style={{
      background: c.bg,
      color: c.color,
      padding: '3px 10px',
      borderRadius: 999,
      fontSize: 11,
      fontWeight: 700,
      whiteSpace: 'nowrap'
    }}>
      {c.label}
    </span>
  );
}

export default function Dashboard() {
  const { user, isApprover } = useAuth();

  const [changes, setChanges] = useState([]);
  const [locks, setLocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setError('');

      const response = await api.get('/changes');

      const data = response.data;

      const all = Array.isArray(data)
        ? data
        : data.changes || data.items || [];

      setChanges(all);

    } catch (e) {
      setError(e.message || 'Unable to load change requests');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();

    const interval = setInterval(load, 5000);

    return () => clearInterval(interval);
  }, [load]);

  const counts = changes.reduce((result, change) => {
    result[change.status] = (result[change.status] || 0) + 1;
    return result;
  }, {});

  const active = changes.filter(change =>
    !['COMPLETED', 'FAILED', 'REJECTED', 'SECURITY_FAILED'].includes(change.status)
  );

  const pending = changes.filter(change =>
    ['SUBMITTED', 'APPROVAL_PENDING'].includes(change.status)
  );

  const stats = [
    { label:'Total Requests', value:changes.length, color:'#3b82f6', icon:'📋' },
    { label:'Active In-Flight', value:active.length, color:'#06b6d4', icon:'⚡' },
    { label:'Pending Approval', value:pending.length, color:'#f59e0b', icon:'⏳' },
    { label:'Locks Held', value:locks.length, color:'#a855f7', icon:'🔒' },
    { label:'Completed', value:counts.COMPLETED || 0, color:'#22c55e', icon:'✅' },
    {
      label:'Failed / Rejected',
      value:(counts.FAILED || 0) + (counts.REJECTED || 0) + (counts.SECURITY_FAILED || 0),
      color:'#ef4444',
      icon:'❌'
    },
  ];

  if (loading) {
    return (
      <div style={{ textAlign:'center', padding:64 }}>
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div>
      <div style={{
        display:'flex',
        justifyContent:'space-between',
        alignItems:'flex-start',
        marginBottom:24
      }}>
        <div>
          <h2 style={{
            fontSize:22,
            fontWeight:700,
            color:'#f1f5f9',
            marginBottom:4
          }}>
            Infrastructure Change Dashboard
          </h2>
          <p style={{ fontSize:13, color:'#64748b' }}>
            Real-time view of all change requests, locks and workflow states
          </p>
        </div>

        <Link to="/submit">
          <button style={{
            background:'linear-gradient(135deg,#2563eb,#1d4ed8)',
            color:'#fff',
            padding:'10px 20px',
            fontSize:14,
            fontWeight:700,
            borderRadius:8,
            border:'none',
            cursor:'pointer'
          }}>
            + New Change Request
          </button>
        </Link>
      </div>

      {error && (
        <div style={{
          background:'#450a0a',
          color:'#fca5a5',
          borderRadius:8,
          padding:14,
          marginBottom:16
        }}>
          {error}
        </div>
      )}

      <div style={{
        display:'grid',
        gridTemplateColumns:'repeat(auto-fill,minmax(155px,1fr))',
        gap:14,
        marginBottom:24
      }}>
        {stats.map(s => (
          <div key={s.label} style={{
            background:'#1e293b',
            border:'1px solid #334155',
            borderTop:`3px solid ${s.color}`,
            borderRadius:10,
            padding:'18px 14px',
            textAlign:'center'
          }}>
            <div style={{ fontSize:24, marginBottom:6 }}>{s.icon}</div>
            <div style={{
              fontSize:30,
              fontWeight:800,
              color:s.color,
              lineHeight:1
            }}>
              {s.value}
            </div>
            <div style={{
              fontSize:11,
              color:'#64748b',
              marginTop:4
            }}>
              {s.label}
            </div>
          </div>
        ))}
      </div>

      {isApprover() && pending.length > 0 && (
        <div style={{
          display:'flex',
          justifyContent:'space-between',
          alignItems:'center',
          background:'#3d2a05',
          border:'1px solid #92400e',
          borderRadius:10,
          padding:'12px 20px',
          marginBottom:20,
          color:'#fbbf24',
          fontWeight:600,
          fontSize:14
        }}>
          <span>
            ⚠️ {pending.length} request{pending.length > 1 ? 's' : ''} awaiting your approval
          </span>
          <Link to="/approve">
            <button style={{
              background:'#f59e0b',
              color:'#0f172a',
              padding:'7px 16px',
              fontSize:13,
              fontWeight:700,
              borderRadius:7,
              border:'none',
              cursor:'pointer'
            }}>
              Review Now →
            </button>
          </Link>
        </div>
      )}

      <div style={{
        background:'#1e293b',
        border:'1px solid #334155',
        borderRadius:12,
        padding:20,
        marginBottom:20
      }}>
        <h3 style={{
          fontSize:14,
          fontWeight:700,
          color:'#94a3b8',
          marginBottom:14
        }}>
          🔒 Active Locks
        </h3>

        <p style={{ color:'#64748b', fontSize:12 }}>
          Lock information is not currently connected to the dashboard API.
        </p>
      </div>

      <div style={{
        background:'#1e293b',
        border:'1px solid #334155',
        borderRadius:12,
        padding:20
      }}>
        <h3 style={{
          fontSize:14,
          fontWeight:700,
          color:'#94a3b8',
          marginBottom:14
        }}>
          Recent Change Requests
        </h3>

        <div style={{ overflowX:'auto' }}>
          <table style={{
            width:'100%',
            borderCollapse:'collapse',
            fontSize:13
          }}>
            <thead>
              <tr style={{ borderBottom:'1px solid #334155' }}>
                {['Change ID','Requester','Target Key','Action','Status','Submitted',''].map((h, i) => (
                  <th key={i} style={{
                    textAlign:'left',
                    color:'#475569',
                    fontSize:10,
                    fontWeight:700,
                    textTransform:'uppercase',
                    padding:'8px 10px'
                  }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {changes.length === 0 && (
                <tr>
                  <td colSpan={7} style={{
                    textAlign:'center',
                    color:'#475569',
                    padding:40
                  }}>
                    No AWS change requests found.
                  </td>
                </tr>
              )}

              {changes.map(c => (
                <tr key={c.changeId} style={{
                  borderBottom:'1px solid #0f172a'
                }}>
                  <td style={{ padding:'10px' }}>
                    <code style={{ color:'#60a5fa', fontSize:12 }}>
                      {c.changeId}
                    </code>
                  </td>

                  <td style={{
                    padding:'10px',
                    color:'#cbd5e1',
                    fontSize:12
                  }}>
                    {c.requesterName || c.requesterEmail || c.requesterSub}
                  </td>

                  <td style={{ padding:'10px' }}>
                    <code style={{ fontSize:11, color:'#94a3b8' }}>
                      {c.targetKey}
                    </code>
                  </td>

                  <td style={{ padding:'10px' }}>
                    {c.action}
                  </td>

                  <td style={{ padding:'10px' }}>
                    <Badge status={c.status} />
                  </td>

                  <td style={{
                    padding:'10px',
                    fontSize:11,
                    color:'#475569'
                  }}>
                    {c.createdAt
                      ? new Date(c.createdAt).toLocaleString()
                      : '—'}
                  </td>

                  <td style={{ padding:'10px' }}>
                    <Link to={`/changes/${c.changeId}`}>
                      <button style={{
                        background:'#1e3a5f',
                        color:'#60a5fa',
                        padding:'5px 12px',
                        fontSize:11,
                        fontWeight:600,
                        borderRadius:6,
                        border:'none',
                        cursor:'pointer'
                      }}>
                        View
                      </button>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
