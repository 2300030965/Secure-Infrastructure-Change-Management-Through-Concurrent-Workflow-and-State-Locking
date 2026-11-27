
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const RESOURCE_TYPES = [
  's3_bucket',
  'ec2_instance',
  'vpc',
  'iam_role',
  'security_group',
  'rds_instance'
];

const ACTIONS = ['create', 'update', 'delete', 'scale'];

export default function SubmitChange() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    environment: 'development',
    resourceType: 's3_bucket',
    action: 'create',
    targetKey: '',
    description: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.targetKey.trim()) {
      setError('Target key is required');
      return;
    }

    if (!user) {
      setError('Please log in before submitting a request.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      // Send the change request to AWS API Gateway.
      // The Cognito access token is added automatically by api.js.
      const response = await api.post('/changes', {
        environment: form.environment,
        resourceType: form.resourceType,
        action: form.action,
        targetKey: form.targetKey.trim(),
        description: form.description.trim()
      });

      const change = response.data;

      // Read the change ID returned by Lambda.
      const changeId =
        change.changeId ||
        change.change?.changeId ||
        change.data?.changeId;

      if (!changeId) {
        console.error('Unexpected AWS response:', change);

        throw new Error(
          'Request may have reached AWS, but no change ID was returned. Check the Lambda response.'
        );
      }

      // Navigate to the actual AWS change request.
      navigate(`/changes/${changeId}`);

    } catch (err) {
      console.error('AWS change submission error:', err);

      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        'Unable to submit change request. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    'Submit',
    'Validate',
    'Security Scan',
    'Acquire Lock',
    'Terraform Plan',
    'Approval',
    'Apply',
    'Release'
  ];

  return (
    <div style={{ maxWidth: 700 }}>

      <h2
        style={{
          fontSize: 22,
          fontWeight: 700,
          color: '#f1f5f9',
          marginBottom: 6
        }}
      >
        Submit Change Request
      </h2>

      <p
        style={{
          fontSize: 13,
          color: '#64748b',
          marginBottom: 24,
          lineHeight: 1.6
        }}
      >
        Your request goes through: validation → security scan
        (Checkov+OPA) → state lock → Terraform plan →
        human approval → apply → lock release.
      </p>

      {/* Pipeline */}

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 4,
          background: '#1e293b',
          border: '1px solid #334155',
          borderRadius: 10,
          padding: '14px 18px',
          marginBottom: 24,
          fontSize: 11,
          color: '#94a3b8'
        }}
      >
        {steps.map((s, i) => (
          <React.Fragment key={s}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 5
              }}
            >
              <span
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: '50%',
                  background: '#2563eb',
                  color: '#fff',
                  fontSize: 10,
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                {i + 1}
              </span>

              <span>{s}</span>
            </div>

            {i < steps.length - 1 && (
              <span style={{ color: '#334155' }}>→</span>
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Form */}

      <div
        style={{
          background: '#1e293b',
          border: '1px solid #334155',
          borderRadius: 12,
          padding: 24
        }}
      >
        <form onSubmit={handleSubmit}>

          {/* Environment */}

          <div style={{ marginBottom: 18 }}>
            <label
              style={{
                display: 'block',
                fontSize: 12,
                fontWeight: 600,
                color: '#94a3b8',
                marginBottom: 6
              }}
            >
              Environment
            </label>

            <select
              value={form.environment}
              onChange={(e) =>
                setForm(f => ({
                  ...f,
                  environment: e.target.value
                }))
              }
              style={{
                width: '100%',
                padding: '10px 14px',
                background: '#0f172a',
                border: '1px solid #334155',
                borderRadius: 8,
                color: '#f1f5f9',
                fontSize: 14
              }}
            >
              <option value="development">Development</option>
              <option value="production">Production</option>
            </select>
          </div>

          {/* Resource Type */}

          <div style={{ marginBottom: 18 }}>
            <label
              style={{
                display: 'block',
                fontSize: 12,
                fontWeight: 600,
                color: '#94a3b8',
                marginBottom: 6
              }}
            >
              Resource Type
            </label>

            <select
              value={form.resourceType}
              onChange={(e) =>
                setForm(f => ({
                  ...f,
                  resourceType: e.target.value
                }))
              }
              style={{
                width: '100%',
                padding: '10px 14px',
                background: '#0f172a',
                border: '1px solid #334155',
                borderRadius: 8,
                color: '#f1f5f9',
                fontSize: 14
              }}
            >
              {RESOURCE_TYPES.map(r => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          {/* Action */}

          <div style={{ marginBottom: 18 }}>
            <label
              style={{
                display: 'block',
                fontSize: 12,
                fontWeight: 600,
                color: '#94a3b8',
                marginBottom: 6
              }}
            >
              Action
            </label>

            <select
              value={form.action}
              onChange={(e) =>
                setForm(f => ({
                  ...f,
                  action: e.target.value
                }))
              }
              style={{
                width: '100%',
                padding: '10px 14px',
                background: '#0f172a',
                border: '1px solid #334155',
                borderRadius: 8,
                color: '#f1f5f9',
                fontSize: 14
              }}
            >
              {ACTIONS.map(a => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>

          {/* Target Key */}

          <div style={{ marginBottom: 18 }}>
            <label
              style={{
                display: 'block',
                fontSize: 12,
                fontWeight: 600,
                color: '#94a3b8',
                marginBottom: 6
              }}
            >
              Target Key{' '}
              <span style={{ color: '#ef4444' }}>*</span>
            </label>

            <input
              type="text"
              placeholder="e.g. dev-data-bucket, prod-web-server"
              value={form.targetKey}
              onChange={(e) =>
                setForm(f => ({
                  ...f,
                  targetKey: e.target.value
                }))
              }
              required
              style={{
                width: '100%',
                padding: '10px 14px',
                background: '#0f172a',
                border: '1px solid #334155',
                borderRadius: 8,
                color: '#f1f5f9',
                fontSize: 14,
                outline: 'none'
              }}
            />

            <div
              style={{
                fontSize: 11,
                color: '#475569',
                marginTop: 4
              }}
            >
              Requests with the same target key share a lock —
              only one can proceed at a time.
            </div>
          </div>

          {/* Description */}

          <div style={{ marginBottom: 18 }}>
            <label
              style={{
                display: 'block',
                fontSize: 12,
                fontWeight: 600,
                color: '#94a3b8',
                marginBottom: 6
              }}
            >
              Description
            </label>

            <textarea
              rows={3}
              placeholder="Describe the purpose and impact of this change..."
              value={form.description}
              onChange={(e) =>
                setForm(f => ({
                  ...f,
                  description: e.target.value
                }))
              }
              style={{
                width: '100%',
                padding: '10px 14px',
                background: '#0f172a',
                border: '1px solid #334155',
                borderRadius: 8,
                color: '#f1f5f9',
                fontSize: 14,
                outline: 'none',
                resize: 'vertical'
              }}
            />
          </div>

          {/* Error */}

          {error && (
            <div
              style={{
                background: '#450a0a',
                border: '1px solid #7f1d1d',
                color: '#fca5a5',
                borderRadius: 8,
                padding: '10px 14px',
                fontSize: 13,
                marginBottom: 14
              }}
            >
              {error}
            </div>
          )}

          {/* Buttons */}

          <div
            style={{
              display: 'flex',
              gap: 12,
              justifyContent: 'flex-end'
            }}
          >
            <button
              type="button"
              onClick={() => navigate('/')}
              style={{
                background: '#1e293b',
                color: '#94a3b8',
                border: '1px solid #334155',
                padding: '10px 20px',
                borderRadius: 8,
                fontSize: 14,
                cursor: 'pointer'
              }}
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              style={{
                background: 'linear-gradient(135deg,#2563eb,#1d4ed8)',
                color: '#fff',
                padding: '10px 24px',
                borderRadius: 8,
                fontSize: 14,
                fontWeight: 700,
                border: 'none',
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.6 : 1
              }}
            >
              {loading ? 'Submitting...' : '🚀 Submit Request'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
