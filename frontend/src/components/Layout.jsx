import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV = [
  { path: '/',       icon: '📊', label: 'Dashboard' },
  { path: '/submit', icon: '➕', label: 'Submit Change' },
  { path: '/users',  icon: '👥', label: 'Active Users' },
  { path: '/audit',  icon: '📋', label: 'Audit Log' },
];

const NAV_APPROVER = { path: '/approve', icon: '✅', label: 'Approvals' };

export default function Layout({ children }) {
  const { user, logout, isApprover, isAdmin } = useAuth();
  const loc = useLocation();
  const [open, setOpen] = useState(true);

  const role = isAdmin() ? 'Admin' : isApprover() ? 'Approver' : 'Developer';
  const roleColor = isAdmin() ? '#ef4444' : isApprover() ? '#f59e0b' : '#3b82f6';

  const links = isApprover() ? [...NAV.slice(0,2), NAV_APPROVER, ...NAV.slice(2)] : NAV;

  return (
    <div style={{ display:'flex', height:'100vh', overflow:'hidden' }}>
      {/* Sidebar */}
      <aside style={{
        width: open ? 230 : 60, background:'#0d1526', borderRight:'1px solid #1e293b',
        display:'flex', flexDirection:'column', transition:'width .2s', overflow:'hidden', flexShrink:0
      }}>
        <div style={{ display:'flex', alignItems:'center', gap:12, padding:'18px 14px', borderBottom:'1px solid #1e293b' }}>
          <span style={{ fontSize:26 }}>🔒</span>
          {open && <span style={{ fontSize:17, fontWeight:800, color:'#3b82f6', letterSpacing:3 }}>SICM</span>}
        </div>
        <nav style={{ flex:1, padding:'14px 6px', display:'flex', flexDirection:'column', gap:3 }}>
          {links.map(n => {
            const active = loc.pathname === n.path;
            return (
              <Link key={n.path} to={n.path} style={{
                display:'flex', alignItems:'center', gap:10, padding:'10px 12px', borderRadius:8,
                color: active ? '#fff' : '#94a3b8', background: active ? '#1d4ed8' : 'transparent',
                textDecoration:'none', fontSize:13, fontWeight:500, whiteSpace:'nowrap', transition:'all .15s'
              }}>
                <span style={{ fontSize:16 }}>{n.icon}</span>
                {open && n.label}
              </Link>
            );
          })}
        </nav>
        {open && (
          <div style={{ padding:14, borderTop:'1px solid #1e293b' }}>
            <div style={{ fontSize:12, color:'#94a3b8', marginBottom:4, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
              {user?.name}
            </div>
            <div style={{ fontSize:11, color:'#64748b', marginBottom:6 }}>{user?.email}</div>
            <span style={{ background: roleColor+'22', color: roleColor, padding:'2px 10px', borderRadius:999, fontSize:11, fontWeight:700 }}>
              {role}
            </span>
            <button onClick={logout} style={{
              display:'block', width:'100%', marginTop:10, background:'#1e293b', color:'#ef4444',
              border:'1px solid #334155', padding:'7px 10px', fontSize:12, borderRadius:7, cursor:'pointer'
            }}>Sign Out</button>
          </div>
        )}
      </aside>

      {/* Main */}
      <div style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden' }}>
        <header style={{ display:'flex', alignItems:'center', gap:14, padding:'12px 24px', background:'#0d1526', borderBottom:'1px solid #1e293b' }}>
          <button onClick={() => setOpen(o => !o)} style={{
            background:'transparent', color:'#64748b', border:'1px solid #334155', padding:'5px 10px',
            fontSize:11, borderRadius:6, cursor:'pointer'
          }}>{open ? '◀' : '▶'}</button>
          <h1 style={{ flex:1, fontSize:15, fontWeight:700, color:'#f1f5f9' }}>Secure Infrastructure Change Management</h1>
          <span style={{ background: roleColor+'22', color: roleColor, padding:'3px 12px', borderRadius:999, fontSize:11, fontWeight:700 }}>
            {user?.name} · {role}
          </span>
        </header>
        <main style={{ flex:1, overflowY:'auto', padding:24 }}>
          {children}
        </main>
      </div>
    </div>
  );
}
