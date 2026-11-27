
import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const STATUS_COLORS = {
  SUBMITTED: '#60a5fa',
  VALIDATING: '#a5b4fc',
  SECURITY_CHECK: '#c084fc',
  SECURITY_FAILED: '#fca5a5',
  WAITING_FOR_LOCK: '#c4b5fd',
  LOCK_ACQUIRED: '#67e8f9',
  PLAN_CREATED: '#5eead4',
  APPROVAL_PENDING: '#fbbf24',
  APPROVED: '#86efac',
  APPLY_STARTED: '#fcd34d',
  COMPLETED: '#86efac',
  REJECTED: '#fca5a5',
  RELEASED: '#86efac',
  FAILED: '#fca5a5'
};

export default function ChangeDetail() {
  const { changeId } = useParams();
  const { user, isApprover } = useAuth();
  const navigate = useNavigate();

  const [change, setChange] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reason, setReason] = useState('');
  const [acting, setActing] = useState(false);
  const [msg, setMsg] = useState('');

  // Retrieve a change request from AWS API Gateway.
  const load = useCallback(async () => {
    try {
      const response = await api.get(
        `/changes/${encodeURIComponent(changeId)}`
      );

      const result = response.data;

      // Support common Lambda response structures.
      const data =
        result.change ||
        result.data?.change ||
        result.data ||
        result;

      if (!data || !data.changeId) {
        throw new Error(
          'The AWS API response does not contain a valid change request.'
        );
      }

      setChange({
        ...data,
        auditEvents:
          result.auditEvents ||
          result.data?.auditEvents ||
          data.auditEvents ||
          [],
        lockStatus:
          result.lockStatus ||
          result.data?.lockStatus ||
          data.lockStatus ||
          null
      });

      setError('');
    } catch (err) {
      console.error('Failed to load change:', err);

      const status = err.response?.status;

      if (status === 404) {
        setError('Change request not found in AWS DynamoDB.');
      } else {
        setError(
          err.response?.data?.message ||
          err.response?.data?.error ||
          err.message ||
          'Unable to load change request from AWS.'
        );
      }
    } finally {
      setLoading(false);
    }
  }, [changeId]);

  // Initial load and periodic refresh.
  useEffect(() => {
    load();

    const interval = setInterval(load, 10000);

    return () => clearInterval(interval);
  }, [load]);

  // Approve a change request through AWS.
  const doApprove = async () => {
    if (!window.confirm('Are you sure you want to approve this request?')) {
      return;
    }

    setActing(true);
    setMsg('');

    try {
      await api.post(
        `/changes/${encodeURIComponent(changeId)}/approve`,
        { reason: reason.trim() }
      );

      setMsg('Approval request processed successfully.');
      await load();
    } catch (err) {
      console.error('Approval failed:', err);

      setMsg(
        'Approval failed: ' +
        (
          err.response?.data?.message ||
          err.response?.data?.error ||
          err.message
        )
      );
    } finally {
      setActing(false);
    }
  };

  // Reject a change request through AWS.
  const doReject = async () => {
    if (!reason.trim()) {
      setMsg('Please provide a rejection reason.');
      return;
    }

    if (!window.confirm('Are you sure you want to reject this request?')) {
      return;
    }

    setActing(true);
    setMsg('');

    try {
      await api.post(
        `/changes/${encodeURIComponent(changeId)}/reject`,
        { reason: reason.trim() }
      );

      setMsg('Request rejected successfully.');
      await load();
    } catch (err) {
      console.error('Rejection failed:', err);

      setMsg(
        'Rejection failed: ' +
        (
          err.response?.data?.message ||
          err.response?.data?.error ||
          err.message
        )
      );
    } finally {
      setActing(false);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: 64 }}>
        <div className="spinner" />
        <p style={{ color: '#64748b', fontSize: 13 }}>
          Loading change request from AWS...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <button
          onClick={() => navigate('/')}
          style={{
            background: 'transparent',
            color: '#64748b',
            border: '1px solid #334155',
            padding: '6px 14px',
            fontSize: 12,
            borderRadius: 6,
            cursor: 'pointer',
            marginBottom: 16
          }}
        >
          ← Back to Dashboard
        </button>

        <div
          style={{
            color: '#fca5a5',
            background: '#450a0a',
            borderRadius: 8,
            padding: 16
          }}
        >
          {error}
        </div>

        <button
          onClick={() => {
            setLoading(true);
            load();
          }}
          style={{
            marginTop: 12,
            padding: '8px 16px',
            borderRadius: 6,
            border: '1px solid #334155',
            background: '#1e293b',
            color: '#f1f5f9',
            cursor: 'pointer'
          }}
        >
          Retry
        </button>
      </div>
    );
  }

  if (!change) {
    return (
      <div style={{ color: '#475569', textAlign: 'center', padding: 40 }}>
        Change not found
      </div>
    );
  }

  const isSelf = change.requesterSub === user?.id;

  // ApprovalCallback currently accepts requests in SUBMITTED status.
  const canReview =
    isApprover() &&
    change.status === 'SUBMITTED' &&
    !isSelf;

  const statusColor =
    STATUS_COLORS[change.status] || '#94a3b8';

  const auditEvents = Array.isArray(change.auditEvents)
    ? change.auditEvents
    : [];

  return (
    <div style={{ maxWidth: 900 }}>

      {/* Back button */}

      <button
        onClick={() => navigate('/')}
        style={{
          background: 'transparent',
          color: '#64748b',
          border: '1px solid #334155',
          padding: '6px 14px',
          fontSize: 12,
          borderRadius: 6,
          cursor: 'pointer',
          marginBottom: 20
        }}
      >
        ← Back to Dashboard
      </button>

      {/* Header */}

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: 24,
          gap: 12,
          flexWrap: 'wrap'
        }}
      >
        <div>
          <code
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: '#60a5fa'
            }}
          >
            {changeId}
          </code>

          <div
            style={{
              fontSize: 13,
              color: '#64748b',
              marginTop: 4
            }}
          >
            {change.action?.toUpperCase()} · {change.resourceType} ·{' '}
            {change.environment}
          </div>

          {change.description && (
            <div
              style={{
                fontSize: 13,
                color: '#94a3b8',
                marginTop: 6
              }}
            >
              {change.description}
            </div>
          )}
        </div>

        <span
          style={{
            background: `${statusColor}22`,
            color: statusColor,
            padding: '4px 14px',
            borderRadius: 999,
            fontSize: 12,
            fontWeight: 700
          }}
        >
          {change.status}
        </span>
      </div>

      {/* Details grid */}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 16,
          marginBottom: 20
        }}
      >

        {/* Request information */}

        <div
          style={{
            background: '#1e293b',
            border: '1px solid #334155',
            borderRadius: 12,
            padding: 20
          }}
        >
          <h3
            style={{
              fontSize: 13,
              fontWeight: 700,
              color: '#64748b',
              textTransform: 'uppercase',
              letterSpacing: 0.5,
              marginBottom: 12
            }}
          >
            Request Details
          </h3>

          {[
            ['Requester', change.requesterName || change.requesterEmail || change.requesterSub],
            ['Group', change.requesterGroup],
            ['Target Key', change.targetKey],
            ['Resource', change.resourceType],
            ['Action', change.action],
            ['Environment', change.environment],
            [
              'Submitted',
              change.createdAt
                ? new Date(change.createdAt).toLocaleString()
                : '—'
            ],
            [
              'Last Updated',
              change.updatedAt
                ? new Date(change.updatedAt).toLocaleString()
                : '—'
            ],
            ['Approved By', change.approvedBy || '—']
          ].map(([key, value]) => (
            <div
              key={key}
              style={{
                display: 'flex',
                padding: '5px 0',
                borderBottom: '1px solid #0f172a',
                fontSize: 13
              }}
            >
              <span
                style={{
                  color: '#475569',
                  width: 110,
                  flexShrink: 0
                }}
              >
                {key}
              </span>

              <span
                style={{
                  color: '#cbd5e1',
                  wordBreak: 'break-all'
                }}
              >
                {value || '—'}
              </span>
            </div>
          ))}
        </div>

        {/* Lock information */}

        <div
          style={{
            background: '#1e293b',
            border: '1px solid #334155',
            borderRadius: 12,
            padding: 20
          }}
        >
          <h3
            style={{
              fontSize: 13,
              fontWeight: 700,
              color: '#64748b',
              textTransform: 'uppercase',
              letterSpacing: 0.5,
              marginBottom: 12
            }}
          >
            🔒 Lock Status
          </h3>

          {change.lockStatus ? (
            <div>
              <div
                style={{
                  color: '#ef4444',
                  fontWeight: 700,
                  fontSize: 14,
                  marginBottom: 10
                }}
              >
                LOCK ACTIVE
              </div>

              {[
                ['Lock Key', change.lockStatus.lockKey],
                ['Owner', change.lockStatus.ownerName],
                ['Change ID', change.lockStatus.changeId],
                ['Acquired', change.lockStatus.acquiredAt],
                ['Expires', change.lockStatus.leaseExpiresAt]
              ].map(([key, value]) => (
                <div
                  key={key}
                  style={{
                    display: 'flex',
                    padding: '4px 0',
                    fontSize: 12
                  }}
                >
                  <span style={{ color: '#475569', width: 80 }}>
                    {key}
                  </span>

                  <span style={{ color: '#c4b5fd' }}>
                    {value || '—'}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#94a3b8', fontSize: 13 }}>
              Lock information is not currently returned by the change
              details API.
            </div>
          )}
        </div>
      </div>

      {/* Approval panel */}

      {isApprover() && change.status === 'SUBMITTED' && (
        <div
          style={{
            background: '#1c1407',
            border: '1px solid #92400e',
            borderRadius: 12,
            padding: 20,
            marginBottom: 20
          }}
        >
          <h3
            style={{
              fontSize: 14,
              fontWeight: 700,
              color: '#fbbf24',
              marginBottom: 12
            }}
          >
            ✅ Request Review
          </h3>

          {isSelf ? (
            <div
              style={{
                background: '#450a0a',
                color: '#fca5a5',
                padding: '12px 16px',
                borderRadius: 8,
                fontSize: 13
              }}
            >
              Self-approval is not permitted. Another Approver or Admin
              must review this request.
            </div>
          ) : (
            <>
              <p
                style={{
                  fontSize: 13,
                  color: '#94a3b8',
                  marginBottom: 14,
                  lineHeight: 1.6
                }}
              >
                Review the change request before approving or rejecting it.
                Approval currently updates the request status; it does not
                execute Terraform.
              </p>

              <textarea
                rows={2}
                value={reason}
                onChange={e => setReason(e.target.value)}
                placeholder="Reason / comments (required for rejection)..."
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  background: '#0f172a',
                  border: '1px solid #334155',
                  borderRadius: 8,
                  color: '#f1f5f9',
                  fontSize: 13,
                  outline: 'none',
                  marginBottom: 12
                }}
              />

              {msg && (
                <div
                  style={{
                    fontSize: 13,
                    color: '#94a3b8',
                    marginBottom: 10
                  }}
                >
                  {msg}
                </div>
              )}

              <div style={{ display: 'flex', gap: 12 }}>
                <button
                  onClick={doReject}
                  disabled={acting}
                  style={{
                    flex: 1,
                    background: '#991b1b',
                    color: '#fff',
                    padding: '10px 20px',
                    borderRadius: 8,
                    fontSize: 14,
                    fontWeight: 700,
                    border: 'none',
                    cursor: acting ? 'not-allowed' : 'pointer',
                    opacity: acting ? 0.6 : 1
                  }}
                >
                  {acting ? 'Processing...' : '🚫 Reject'}
                </button>

                <button
                  onClick={doApprove}
                  disabled={acting}
                  style={{
                    flex: 1,
                    background: '#15803d',
                    color: '#fff',
                    padding: '10px 20px',
                    borderRadius: 8,
                    fontSize: 14,
                    fontWeight: 700,
                    border: 'none',
                    cursor: acting ? 'not-allowed' : 'pointer',
                    opacity: acting ? 0.6 : 1
                  }}
                >
                  {acting ? 'Processing...' : '✅ Approve'}
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Result message */}

      {msg && !(isApprover() && change.status === 'SUBMITTED') && (
        <div
          style={{
            color: '#94a3b8',
            background: '#1e293b',
            border: '1px solid #334155',
            borderRadius: 8,
            padding: 12,
            marginBottom: 16,
            fontSize: 13
          }}
        >
          {msg}
        </div>
      )}

      {/* Audit timeline */}

      <div
        style={{
          background: '#1e293b',
          border: '1px solid #334155',
          borderRadius: 12,
          padding: 20
        }}
      >
        <h3
          style={{
            fontSize: 13,
            fontWeight: 700,
            color: '#64748b',
            textTransform: 'uppercase',
            letterSpacing: 0.5,
            marginBottom: 16
          }}
        >
          📋 Audit Timeline
        </h3>

        {auditEvents.length === 0 ? (
          <p style={{ color: '#475569', fontSize: 13 }}>
            No audit events were returned by the AWS API.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {[...auditEvents]
              .sort((a, b) =>
                (a.eventTime || '').localeCompare(b.eventTime || '')
              )
              .map((event, index) => {
                const eventName = event.event || event.action || 'EVENT';
                const eventColor =
                  STATUS_COLORS[eventName] || '#3b82f6';

                return (
                  <div
                    key={event.eventTime || index}
                    style={{
                      display: 'flex',
                      gap: 14,
                      paddingBottom: 18,
                      position: 'relative'
                    }}
                  >
                    <div
                      style={{
                        width: 16,
                        height: 16,
                        borderRadius: '50%',
                        background: eventColor,
                        border: '2px solid #0f172a',
                        flexShrink: 0,
                        marginTop: 2
                      }}
                    />

                    <div style={{ flex: 1 }}>
                      <div
                        style={{
                          display: 'flex',
                          gap: 10,
                          alignItems: 'center',
                          marginBottom: 2,
                          flexWrap: 'wrap'
                        }}
                      >
                        <span
                          style={{
                            fontWeight: 700,
                            fontSize: 13,
                            color: eventColor
                          }}
                        >
                          {eventName}
                        </span>

                        <span
                          style={{
                            fontSize: 10,
                            color: '#475569'
                          }}
                        >
                          {event.eventTime
                            ? new Date(event.eventTime).toLocaleString()
                            : ''}
                        </span>
                      </div>

                      <div style={{ fontSize: 11, color: '#64748b' }}>
                        by {event.actor || event.userId || 'System'}
                      </div>

                      {event.details && (
                        <div
                          style={{
                            fontSize: 12,
                            color: '#94a3b8',
                            marginTop: 2,
                            lineHeight: 1.5
                          }}
                        >
                          {event.details}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
          </div>
        )}
      </div>
    </div>
  );
}
