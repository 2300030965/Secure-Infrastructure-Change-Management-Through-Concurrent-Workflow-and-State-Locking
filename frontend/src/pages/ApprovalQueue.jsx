
import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function ApprovalQueue() {
  const { user } = useAuth();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reasons, setReasons] = useState({});
  const [acting, setActing] = useState({});
  const [msgs, setMsgs] = useState({});

  const load = useCallback(async () => {
    try {
      setError('');

      const response = await api.get('/changes');

      const data = response.data;

      const all = Array.isArray(data)
        ? data
        : data.changes || data.items || [];

      setItems(
        all.filter(c => c.status === 'SUBMITTED')
      );
    } catch (e) {
      setError(e.message || 'Unable to load approval requests');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();

    const interval = setInterval(load, 5000);

    return () => clearInterval(interval);
  }, [load]);

  const act = async (changeId, decision) => {
    const reason = (reasons[changeId] || '').trim();

    if (decision === 'reject' && !reason) {
      setMsgs(m => ({
        ...m,
        [changeId]: 'Please provide a rejection reason.'
      }));
      return;
    }

    setActing(a => ({ ...a, [changeId]: true }));

    try {
      const endpoint = decision === 'approve'
        ? `/changes/${changeId}/approve`
        : `/changes/${changeId}/reject`;

      const response = await api.post(endpoint, { reason });

      setMsgs(m => ({
        ...m,
        [changeId]: response.data.message ||
          (decision === 'approve' ? 'Approved successfully' : 'Rejected successfully')
      }));

      await load();

    } catch (e) {
      setMsgs(m => ({
        ...m,
        [changeId]: '❌ ' + e.message
      }));
    } finally {
      setActing(a => ({ ...a, [changeId]: false }));
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: 64 }}>
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div>
      <h2 style={{
        fontSize: 22,
        fontWeight: 700,
        color: '#f1f5f9',
        marginBottom: 6
      }}>
        ✅ Approval Queue
      </h2>

      <p style={{
        fontSize: 13,
        color: '#64748b',
        marginBottom: 24
      }}>
        Review and approve or reject pending infrastructure change requests.
        Self-approval is blocked.
      </p>

      {error && (
        <div style={{
          background: '#450a0a',
          color: '#fca5a5',
          padding: 14,
          borderRadius: 8,
          marginBottom: 16
        }}>
          {error}
        </div>
      )}

      {items.length === 0 && !error && (
        <div style={{
          background: '#1e293b',
          border: '1px solid #334155',
          borderRadius: 12,
          padding: 48,
          textAlign: 'center',
          color: '#94a3b8'
        }}>
          🎉 No pending AWS approval requests.
        </div>
      )}

      {items.map(c => {
        const isSelf = c.requesterSub === user?.id;

        return (
          <div
            key={c.changeId}
            style={{
              background: '#1e293b',
              border: '1px solid #334155',
              borderRadius: 12,
              padding: '20px 24px',
              marginBottom: 16
            }}
          >
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              marginBottom: 12
            }}>
              <div>
                <code style={{
                  fontSize: 16,
                  fontWeight: 700,
                  color: '#60a5fa'
                }}>
                  {c.changeId}
                </code>

                <div style={{
                  fontSize: 13,
                  color: '#94a3b8',
                  marginTop: 4
                }}>
                  {c.action?.toUpperCase()} · {c.resourceType} ·
                  <strong> {c.targetKey}</strong>
                </div>

                <div style={{
                  fontSize: 12,
                  color: '#64748b',
                  marginTop: 4
                }}>
                  Requester: {c.requesterName || c.requesterEmail || c.requesterSub}
                </div>

                <div style={{
                  fontSize: 12,
                  color: '#64748b',
                  marginTop: 4
                }}>
                  Environment: {c.environment}
                </div>

                {c.description && (
                  <div style={{
                    fontSize: 12,
                    color: '#94a3b8',
                    marginTop: 6,
                    fontStyle: 'italic'
                  }}>
                    {c.description}
                  </div>
                )}
              </div>

              <Link to={`/changes/${c.changeId}`}>
                <button style={{
                  background: '#1e3a5f',
                  color: '#60a5fa',
                  padding: '7px 14px',
                  fontSize: 12,
                  fontWeight: 600,
                  borderRadius: 7,
                  border: 'none',
                  cursor: 'pointer'
                }}>
                  View Details
                </button>
              </Link>
            </div>

            {isSelf ? (
              <div style={{
                background: '#450a0a',
                color: '#fca5a5',
                padding: '10px 14px',
                borderRadius: 8,
                fontSize: 13
              }}>
                ⚠️ You submitted this request. Self-approval is prohibited.
              </div>
            ) : (
              <>
                <input
                  type="text"
                  placeholder="Reason / comments..."
                  value={reasons[c.changeId] || ''}
                  onChange={e =>
                    setReasons(r => ({
                      ...r,
                      [c.changeId]: e.target.value
                    }))
                  }
                  style={{
                    width: '100%',
                    padding: '9px 14px',
                    background: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: 8,
                    color: '#f1f5f9',
                    fontSize: 13,
                    outline: 'none',
                    marginBottom: 10
                  }}
                />

                {msgs[c.changeId] && (
                  <div style={{
                    fontSize: 13,
                    color: '#94a3b8',
                    marginBottom: 8
                  }}>
                    {msgs[c.changeId]}
                  </div>
                )}

                <div style={{
                  display: 'flex',
                  gap: 10
                }}>
                  <button
                    onClick={() => act(c.changeId, 'reject')}
                    disabled={acting[c.changeId]}
                    style={{
                      flex: 1,
                      background: '#991b1b',
                      color: '#fff',
                      padding: '9px 20px',
                      borderRadius: 8,
                      fontSize: 14,
                      fontWeight: 700,
                      border: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    {acting[c.changeId] ? 'Processing...' : '🚫 Reject'}
                  </button>

                  <button
                    onClick={() => act(c.changeId, 'approve')}
                    disabled={acting[c.changeId]}
                    style={{
                      flex: 1,
                      background: '#15803d',
                      color: '#fff',
                      padding: '9px 20px',
                      borderRadius: 8,
                      fontSize: 14,
                      fontWeight: 700,
                      border: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    {acting[c.changeId] ? 'Processing...' : '✅ Approve'}
                  </button>
                </div>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}
