import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { listChanges, getLocks, getAllUsers } from '../services/mockBackend';

const ACTIVE = ['VALIDATING','SECURITY_CHECK','WAITING_FOR_LOCK','LOCK_ACQUIRED','PLAN_CREATED','APPROVAL_PENDING','APPROVED','APPLY_STARTED','SUBMITTED'];

export default function ActiveUsers() {
  const { user } = useAuth();
  const [changes, setChanges] = useState([]);
  const [locks, setLocks] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const [ch, lk] = await Promise.all([listChanges({...user, role:'Admins'}), getLocks()]);
    setChanges(ch);
    setLocks(lk);
    setLoading(false);
  }, [user]);

  useEffect(() => { load(); const iv = setInterval(load, 3000); return () => clearInterval(iv); }, [load]);

  const allUsers = getAllUsers();
  const enriched = allUsers.map(u => {
    const reqs = changes.filter(c => c.requesterSub === u.id);
    const activeReqs = reqs.filter(r => ACTIVE.includes(r.status));
    const completed = reqs.filter(r => r.status === 'COMPLETED').length;
    const failed = reqs.filter(r => ['FAILED','REJECTED','SECURITY_FAILED'].includes(r.status)).length;
    const hasLock = locks.some(l => l.owner === u.email);
    const lastReq = reqs.sort((a,b) => b.updatedAt?.localeCompare(a.updatedAt))[0];
    // Calculate total time used (sum of completed request durations)
    let totalMinutes = 0;
    reqs.forEach(r => {
      if (r.createdAt && r.updatedAt) {
        totalMinutes += (new Date(r.updatedAt) - new Date(r.createdAt)) / 60000;
      }
    });
    return { ...u, reqs, activeReqs, completed, failed, hasLock, lastReq, totalMinutes: Math.round(totalMinutes) };
  }).sort((a,b) => b.reqs.length - a.reqs.length);

  if (loading) return <div style={{ textAlign:'center', padding:64 }}><div className="spinner" /></div>;

  return (
    <div>
      <h2 style={{ fontSize:22, fontWeight:700, color:'#f1f5f9', marginBottom:6 }}>👥 Active Users & Sessions</h2>
      <p style={{ fontSize:13, color:'#64748b', marginBottom:20 }}>All users who have interacted with the system, their lock status, request count, and time usage.</p>

      {/* Active locks alert */}
      {locks.length > 0 && (
        <div style={{ background:'#1a1a2e', border:'1px solid #3b4d7a', borderLeft:'4px solid #a855f7', borderRadius:10, padding:'14px 20px', marginBottom:20 }}>
          <div style={{ fontSize:15, fontWeight:700, color:'#a855f7', marginBottom:2 }}>🔒 {locks.length} Active Lock{locks.length>1?'s':''}</div>
          <div style={{ fontSize:12, color:'#64748b' }}>These users currently hold infrastructure locks — other users requesting the same resource must wait</div>
        </div>
      )}

      {/* User cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))', gap:16 }}>
        {enriched.map(u => {
          const roleColor = u.role==='Admins'?'#ef4444':u.role==='Approvers'?'#f59e0b':'#3b82f6';
          return (
            <div key={u.id} style={{ background:'#1e293b', border: u.hasLock ? '1px solid #a855f7' : '1px solid #334155', borderRadius:12, padding:20, boxShadow: u.hasLock ? '0 0 0 1px #a855f7' : 'none' }}>
              {/* Header */}
              <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:14 }}>
                <div style={{ width:44, height:44, borderRadius:'50%', background:`linear-gradient(135deg,${roleColor},#7c3aed)`, color:'#fff', fontSize:17, fontWeight:700, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                  {u.avatar}
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontSize:14, fontWeight:700, color:'#f1f5f9', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{u.name}</div>
                  <div style={{ fontSize:11, color:'#64748b' }}>{u.email}</div>
                </div>
                {u.hasLock && <span style={{ background:'#2d1b69', color:'#c4b5fd', fontSize:9, fontWeight:800, padding:'3px 8px', borderRadius:6, whiteSpace:'nowrap' }}>🔒 LOCK HOLDER</span>}
              </div>

              {/* Role */}
              <div style={{ marginBottom:12 }}>
                <span style={{ background: roleColor+'22', color: roleColor, padding:'2px 10px', borderRadius:999, fontSize:10, fontWeight:700 }}>{u.role}</span>
              </div>

              {/* Stats */}
              <div style={{ display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:6, background:'#0f172a', borderRadius:8, padding:10, marginBottom:12 }}>
                {[
                  { n:u.reqs.length, l:'Total', c:'#60a5fa' },
                  { n:u.activeReqs.length, l:'Active', c:'#f59e0b' },
                  { n:u.completed, l:'Done', c:'#22c55e' },
                  { n:u.failed, l:'Failed', c:'#ef4444' },
                  { n:u.totalMinutes+'m', l:'Time', c:'#06b6d4' },
                ].map(s => (
                  <div key={s.l} style={{ textAlign:'center' }}>
                    <div style={{ fontSize:18, fontWeight:800, color:s.c, lineHeight:1 }}>{s.n}</div>
                    <div style={{ fontSize:9, color:'#475569', marginTop:2 }}>{s.l}</div>
                  </div>
                ))}
              </div>

              {/* Recent requests */}
              <div style={{ fontSize:10, fontWeight:700, color:'#334155', textTransform:'uppercase', letterSpacing:.5, marginBottom:6 }}>Recent Requests</div>
              {u.reqs.slice(0,3).map(r => (
                <div key={r.changeId} style={{ display:'flex', alignItems:'center', gap:6, padding:'4px 0', fontSize:11 }}>
                  <code style={{ color:'#60a5fa' }}>{r.changeId}</code>
                  <span style={{ flex:1, color:'#475569', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{r.targetKey}</span>
                  <span style={{ fontSize:9, fontWeight:700, padding:'1px 6px', borderRadius:4, background: r.status==='COMPLETED'?'#14532d':r.status==='WAITING_FOR_LOCK'?'#2d1b69':r.status==='LOCK_ACQUIRED'?'#164e63':r.status==='REJECTED'?'#450a0a':'#1e3a5f',
                    color: r.status==='COMPLETED'?'#86efac':r.status==='WAITING_FOR_LOCK'?'#c4b5fd':r.status==='LOCK_ACQUIRED'?'#67e8f9':r.status==='REJECTED'?'#fca5a5':'#60a5fa' }}>{r.status}</span>
                </div>
              ))}
              {u.reqs.length === 0 && <div style={{ fontSize:11, color:'#334155', fontStyle:'italic' }}>No requests yet</div>}

              {/* Last activity */}
              <div style={{ fontSize:10, color:'#1e293b', borderTop:'1px solid #0f172a', paddingTop:8, marginTop:8 }}>
                Last activity: {u.lastReq?.updatedAt ? new Date(u.lastReq.updatedAt).toLocaleString() : 'Never'}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
