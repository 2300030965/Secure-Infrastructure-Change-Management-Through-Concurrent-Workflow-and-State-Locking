/**
 * SICM Mock Backend — localStorage-based backend
 * Fully functional without AWS. Replace with real API calls later.
 */

const STORAGE_KEYS = {
  USERS: 'sicm_users',
  CHANGES: 'sicm_changes',
  LOCKS: 'sicm_locks',
  AUDIT: 'sicm_audit',
  CURRENT_USER: 'sicm_current_user',
};

// ─── Seed Data ───────────────────────────────────────────
const SEED_USERS = [
  { id: 'u1', email: 'developer1@sicm.dev', password: 'dev123', name: 'Ravi Kumar', role: 'Developers', avatar: 'RK' },
  { id: 'u2', email: 'developer2@sicm.dev', password: 'dev123', name: 'Priya Sharma', role: 'Developers', avatar: 'PS' },
  { id: 'u3', email: 'approver@sicm.dev', password: 'app123', name: 'Amit Verma', role: 'Approvers', avatar: 'AV' },
  { id: 'u4', email: 'admin@sicm.dev', password: 'admin123', name: 'Sunita Reddy', role: 'Admins', avatar: 'SR' },
];

const SEED_CHANGES = [
  {
    changeId: 'CHG-A1B2C3D4', requesterSub: 'u1', requesterEmail: 'developer1@sicm.dev', requesterName: 'Ravi Kumar',
    requesterGroup: 'Developers', environment: 'development', resourceType: 's3_bucket', action: 'create',
    targetKey: 'dev-data-bucket', description: 'Create S3 bucket for development data storage',
    status: 'COMPLETED', createdAt: '2026-11-24T08:30:00Z', updatedAt: '2026-11-24T09:15:00Z',
    approvalStatus: 'APPROVED', approvedBy: 'Amit Verma', approvedAt: '2026-11-24T09:00:00Z',
  },
  {
    changeId: 'CHG-E5F6G7H8', requesterSub: 'u2', requesterEmail: 'developer2@sicm.dev', requesterName: 'Priya Sharma',
    requesterGroup: 'Developers', environment: 'development', resourceType: 'ec2_instance', action: 'create',
    targetKey: 'dev-web-server', description: 'Launch t2.micro EC2 for web application testing',
    status: 'APPROVAL_PENDING', createdAt: '2026-11-24T10:00:00Z', updatedAt: '2026-11-24T10:45:00Z',
    approvalStatus: 'PENDING', approvedBy: null, approvedAt: null,
  },
  {
    changeId: 'CHG-I9J0K1L2', requesterSub: 'u1', requesterEmail: 'developer1@sicm.dev', requesterName: 'Ravi Kumar',
    requesterGroup: 'Developers', environment: 'development', resourceType: 'iam_role', action: 'update',
    targetKey: 'dev-lambda-role', description: 'Update Lambda execution role with DynamoDB permissions',
    status: 'LOCK_ACQUIRED', createdAt: '2026-11-24T11:30:00Z', updatedAt: '2026-11-24T11:35:00Z',
    approvalStatus: 'PENDING', approvedBy: null, approvedAt: null,
  },
  {
    changeId: 'CHG-M3N4O5P6', requesterSub: 'u2', requesterEmail: 'developer2@sicm.dev', requesterName: 'Priya Sharma',
    requesterGroup: 'Developers', environment: 'development', resourceType: 'security_group', action: 'update',
    targetKey: 'dev-lambda-role', description: 'Open port 443 for HTTPS traffic on web server SG',
    status: 'WAITING_FOR_LOCK', createdAt: '2026-11-24T11:32:00Z', updatedAt: '2026-11-24T11:36:00Z',
    approvalStatus: 'PENDING', approvedBy: null, approvedAt: null,
  },
  {
    changeId: 'CHG-Q7R8S9T0', requesterSub: 'u1', requesterEmail: 'developer1@sicm.dev', requesterName: 'Ravi Kumar',
    requesterGroup: 'Developers', environment: 'production', resourceType: 'vpc', action: 'create',
    targetKey: 'prod-network', description: 'Create production VPC with private/public subnets',
    status: 'REJECTED', createdAt: '2026-11-23T14:00:00Z', updatedAt: '2026-11-23T15:00:00Z',
    approvalStatus: 'REJECTED', approvedBy: 'Sunita Reddy', approvedAt: '2026-11-23T15:00:00Z',
  },
  {
    changeId: 'CHG-U1V2W3X4', requesterSub: 'u2', requesterEmail: 'developer2@sicm.dev', requesterName: 'Priya Sharma',
    requesterGroup: 'Developers', environment: 'development', resourceType: 's3_bucket', action: 'create',
    targetKey: 'dev-logs-bucket', description: 'Create bucket for application logs',
    status: 'SECURITY_FAILED', createdAt: '2026-11-23T16:00:00Z', updatedAt: '2026-11-23T16:10:00Z',
    approvalStatus: 'N/A', approvedBy: null, approvedAt: null,
  },
];

const SEED_LOCKS = [
  { lockKey: 'dev-lambda-role', changeId: 'CHG-I9J0K1L2', owner: 'developer1@sicm.dev', ownerName: 'Ravi Kumar', status: 'LOCKED', acquiredAt: '2026-11-24T11:35:00Z', leaseExpiresAt: '2026-11-24T12:05:00Z' },
];

const SEED_AUDIT = [
  { changeId: 'CHG-A1B2C3D4', eventTime: '2026-11-24T08:30:00Z', event: 'SUBMITTED', actor: 'Ravi Kumar', details: 'Change request submitted' },
  { changeId: 'CHG-A1B2C3D4', eventTime: '2026-11-24T08:31:00Z', event: 'VALIDATING', actor: 'System', details: 'Request validation started' },
  { changeId: 'CHG-A1B2C3D4', eventTime: '2026-11-24T08:35:00Z', event: 'SECURITY_CHECK', actor: 'System', details: 'Checkov scan passed. OPA policy allowed.' },
  { changeId: 'CHG-A1B2C3D4', eventTime: '2026-11-24T08:40:00Z', event: 'LOCK_ACQUIRED', actor: 'Ravi Kumar', details: 'Lock acquired for key: dev-data-bucket' },
  { changeId: 'CHG-A1B2C3D4', eventTime: '2026-11-24T08:45:00Z', event: 'PLAN_CREATED', actor: 'System', details: 'Terraform plan: +1 resource to add' },
  { changeId: 'CHG-A1B2C3D4', eventTime: '2026-11-24T08:50:00Z', event: 'APPROVAL_PENDING', actor: 'System', details: 'Waiting for approver review' },
  { changeId: 'CHG-A1B2C3D4', eventTime: '2026-11-24T09:00:00Z', event: 'APPROVED', actor: 'Amit Verma', details: 'Approved: Plan looks correct for dev environment' },
  { changeId: 'CHG-A1B2C3D4', eventTime: '2026-11-24T09:05:00Z', event: 'APPLY_STARTED', actor: 'System', details: 'Terraform apply in progress' },
  { changeId: 'CHG-A1B2C3D4', eventTime: '2026-11-24T09:12:00Z', event: 'APPLY_SUCCEEDED', actor: 'System', details: 'Resource created successfully' },
  { changeId: 'CHG-A1B2C3D4', eventTime: '2026-11-24T09:13:00Z', event: 'RELEASED', actor: 'System', details: 'Lock released for dev-data-bucket' },
  { changeId: 'CHG-A1B2C3D4', eventTime: '2026-11-24T09:15:00Z', event: 'COMPLETED', actor: 'System', details: 'Workflow completed successfully' },
  { changeId: 'CHG-E5F6G7H8', eventTime: '2026-11-24T10:00:00Z', event: 'SUBMITTED', actor: 'Priya Sharma', details: 'Change request submitted' },
  { changeId: 'CHG-E5F6G7H8', eventTime: '2026-11-24T10:05:00Z', event: 'VALIDATING', actor: 'System', details: 'Request validation passed' },
  { changeId: 'CHG-E5F6G7H8', eventTime: '2026-11-24T10:15:00Z', event: 'SECURITY_CHECK', actor: 'System', details: 'Checkov: 12 passed, 0 failed. OPA: allowed.' },
  { changeId: 'CHG-E5F6G7H8', eventTime: '2026-11-24T10:20:00Z', event: 'LOCK_ACQUIRED', actor: 'Priya Sharma', details: 'Lock acquired for dev-web-server' },
  { changeId: 'CHG-E5F6G7H8', eventTime: '2026-11-24T10:30:00Z', event: 'PLAN_CREATED', actor: 'System', details: 'Terraform plan: +1 EC2 instance' },
  { changeId: 'CHG-E5F6G7H8', eventTime: '2026-11-24T10:45:00Z', event: 'APPROVAL_PENDING', actor: 'System', details: 'Awaiting approval from Approvers group' },
  { changeId: 'CHG-I9J0K1L2', eventTime: '2026-11-24T11:30:00Z', event: 'SUBMITTED', actor: 'Ravi Kumar', details: 'Change request submitted' },
  { changeId: 'CHG-I9J0K1L2', eventTime: '2026-11-24T11:33:00Z', event: 'VALIDATING', actor: 'System', details: 'Validation passed' },
  { changeId: 'CHG-I9J0K1L2', eventTime: '2026-11-24T11:35:00Z', event: 'LOCK_ACQUIRED', actor: 'Ravi Kumar', details: 'Lock acquired for dev-lambda-role' },
  { changeId: 'CHG-M3N4O5P6', eventTime: '2026-11-24T11:32:00Z', event: 'SUBMITTED', actor: 'Priya Sharma', details: 'Change request submitted' },
  { changeId: 'CHG-M3N4O5P6', eventTime: '2026-11-24T11:34:00Z', event: 'VALIDATING', actor: 'System', details: 'Validation passed' },
  { changeId: 'CHG-M3N4O5P6', eventTime: '2026-11-24T11:36:00Z', event: 'WAITING_FOR_LOCK', actor: 'System', details: 'Lock contention on dev-lambda-role. Owned by CHG-I9J0K1L2 (Ravi Kumar)' },
  { changeId: 'CHG-Q7R8S9T0', eventTime: '2026-11-23T14:00:00Z', event: 'SUBMITTED', actor: 'Ravi Kumar', details: 'Production VPC request submitted' },
  { changeId: 'CHG-Q7R8S9T0', eventTime: '2026-11-23T14:30:00Z', event: 'SECURITY_CHECK', actor: 'System', details: 'Checkov passed. OPA allowed.' },
  { changeId: 'CHG-Q7R8S9T0', eventTime: '2026-11-23T14:45:00Z', event: 'APPROVAL_PENDING', actor: 'System', details: 'Waiting for approval' },
  { changeId: 'CHG-Q7R8S9T0', eventTime: '2026-11-23T15:00:00Z', event: 'REJECTED', actor: 'Sunita Reddy', details: 'Rejected: Production changes require team lead sign-off first' },
  { changeId: 'CHG-U1V2W3X4', eventTime: '2026-11-23T16:00:00Z', event: 'SUBMITTED', actor: 'Priya Sharma', details: 'Request submitted' },
  { changeId: 'CHG-U1V2W3X4', eventTime: '2026-11-23T16:05:00Z', event: 'SECURITY_CHECK', actor: 'System', details: 'Checkov FAILED: Public access block not configured' },
  { changeId: 'CHG-U1V2W3X4', eventTime: '2026-11-23T16:10:00Z', event: 'SECURITY_FAILED', actor: 'System', details: 'Build failed — security policy violation detected' },
];

// ─── Init ────────────────────────────────────────────────
function init() {
  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(SEED_USERS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.CHANGES)) {
    localStorage.setItem(STORAGE_KEYS.CHANGES, JSON.stringify(SEED_CHANGES));
  }
  if (!localStorage.getItem(STORAGE_KEYS.LOCKS)) {
    localStorage.setItem(STORAGE_KEYS.LOCKS, JSON.stringify(SEED_LOCKS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.AUDIT)) {
    localStorage.setItem(STORAGE_KEYS.AUDIT, JSON.stringify(SEED_AUDIT));
  }
}
init();

// ─── Helpers ─────────────────────────────────────────────
function getAll(key) { return JSON.parse(localStorage.getItem(key) || '[]'); }
function saveAll(key, data) { localStorage.setItem(key, JSON.stringify(data)); }
function delay(ms = 300) { return new Promise(r => setTimeout(r, ms)); }

function generateId() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let id = 'CHG-';
  for (let i = 0; i < 8; i++) id += chars[Math.floor(Math.random() * chars.length)];
  return id;
}

// ─── Auth ────────────────────────────────────────────────
export async function login(email, password) {
  await delay(500);
  const users = getAll(STORAGE_KEYS.USERS);
  const user = users.find(u => u.email === email && u.password === password);
  if (!user) throw new Error('Invalid email or password');
  const session = { ...user };
  delete session.password;
  localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(session));
  return session;
}

export function getCurrentUser() {
  const raw = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
  return raw ? JSON.parse(raw) : null;
}

export function logout() {
  localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
}

export function getAllUsers() {
  return getAll(STORAGE_KEYS.USERS).map(u => { const { password, ...rest } = u; return rest; });
}

// ─── Changes ─────────────────────────────────────────────
export async function listChanges(currentUser) {
  await delay(200);
  const all = getAll(STORAGE_KEYS.CHANGES);
  if (currentUser.role === 'Admins' || currentUser.role === 'Approvers') return all;
  return all.filter(c => c.requesterSub === currentUser.id);
}

export async function getChange(changeId) {
  await delay(200);
  const all = getAll(STORAGE_KEYS.CHANGES);
  const change = all.find(c => c.changeId === changeId);
  if (!change) throw new Error('Change not found');
  const audit = getAll(STORAGE_KEYS.AUDIT).filter(a => a.changeId === changeId);
  const locks = getAll(STORAGE_KEYS.LOCKS);
  const lock = locks.find(l => l.lockKey === change.targetKey);
  return { ...change, auditEvents: audit, lockStatus: lock || null };
}

export async function submitChange(data, currentUser) {
  await delay(400);
  const changeId = generateId();
  const now = new Date().toISOString();
  const change = {
    changeId,
    requesterSub: currentUser.id,
    requesterEmail: currentUser.email,
    requesterName: currentUser.name,
    requesterGroup: currentUser.role,
    environment: data.environment,
    resourceType: data.resourceType,
    action: data.action,
    targetKey: data.targetKey,
    description: data.description || '',
    status: 'SUBMITTED',
    createdAt: now,
    updatedAt: now,
    approvalStatus: 'PENDING',
    approvedBy: null,
    approvedAt: null,
  };
  const changes = getAll(STORAGE_KEYS.CHANGES);
  changes.unshift(change);
  saveAll(STORAGE_KEYS.CHANGES, changes);

  // Add audit event
  addAudit(changeId, 'SUBMITTED', currentUser.name, `Change request submitted by ${currentUser.name}`);

  // Simulate workflow progression (validate → security → lock attempt)
  setTimeout(() => progressWorkflow(changeId, currentUser), 1500);

  return change;
}

function addAudit(changeId, event, actor, details) {
  const audit = getAll(STORAGE_KEYS.AUDIT);
  audit.push({ changeId, eventTime: new Date().toISOString(), event, actor, details });
  saveAll(STORAGE_KEYS.AUDIT, audit);
}

function updateChangeStatus(changeId, status, extra = {}) {
  const changes = getAll(STORAGE_KEYS.CHANGES);
  const idx = changes.findIndex(c => c.changeId === changeId);
  if (idx >= 0) {
    changes[idx] = { ...changes[idx], status, updatedAt: new Date().toISOString(), ...extra };
    saveAll(STORAGE_KEYS.CHANGES, changes);
  }
}

function progressWorkflow(changeId, currentUser) {
  // VALIDATING
  updateChangeStatus(changeId, 'VALIDATING');
  addAudit(changeId, 'VALIDATING', 'System', 'Request validation started');

  setTimeout(() => {
    // SECURITY_CHECK
    updateChangeStatus(changeId, 'SECURITY_CHECK');
    addAudit(changeId, 'SECURITY_CHECK', 'System', 'Checkov scan: 12 passed, 0 failed. OPA: allowed.');

    setTimeout(() => {
      // Try to acquire lock
      const changes = getAll(STORAGE_KEYS.CHANGES);
      const change = changes.find(c => c.changeId === changeId);
      if (!change) return;
      const locks = getAll(STORAGE_KEYS.LOCKS);
      const existing = locks.find(l => l.lockKey === change.targetKey);

      if (existing) {
        // Lock contention!
        updateChangeStatus(changeId, 'WAITING_FOR_LOCK');
        addAudit(changeId, 'WAITING_FOR_LOCK', 'System',
          `Lock contention on ${change.targetKey}. Owned by ${existing.changeId} (${existing.ownerName})`);
      } else {
        // Acquire lock
        const lock = {
          lockKey: change.targetKey, changeId, owner: currentUser.email,
          ownerName: currentUser.name, status: 'LOCKED',
          acquiredAt: new Date().toISOString(),
          leaseExpiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
        };
        locks.push(lock);
        saveAll(STORAGE_KEYS.LOCKS, locks);
        updateChangeStatus(changeId, 'LOCK_ACQUIRED');
        addAudit(changeId, 'LOCK_ACQUIRED', currentUser.name, `Lock acquired for ${change.targetKey}`);

        // Plan
        setTimeout(() => {
          updateChangeStatus(changeId, 'PLAN_CREATED');
          addAudit(changeId, 'PLAN_CREATED', 'System', `Terraform plan: +1 ${change.resourceType} to ${change.action}`);

          // Move to APPROVAL_PENDING
          setTimeout(() => {
            updateChangeStatus(changeId, 'APPROVAL_PENDING');
            addAudit(changeId, 'APPROVAL_PENDING', 'System', 'Awaiting approval from Approvers/Admins group');
          }, 1500);
        }, 2000);
      }
    }, 2000);
  }, 2000);
}

// ─── Approval ────────────────────────────────────────────
export async function approveChange(changeId, reason, approver) {
  await delay(400);
  const changes = getAll(STORAGE_KEYS.CHANGES);
  const change = changes.find(c => c.changeId === changeId);
  if (!change) throw new Error('Change not found');
  if (change.requesterSub === approver.id) throw new Error('Self-approval is not permitted');
  if (change.status !== 'APPROVAL_PENDING') throw new Error('Change is not awaiting approval');

  updateChangeStatus(changeId, 'APPROVED', { approvalStatus: 'APPROVED', approvedBy: approver.name, approvedAt: new Date().toISOString() });
  addAudit(changeId, 'APPROVED', approver.name, `Approved: ${reason || 'No reason given'}`);

  // Simulate apply
  setTimeout(() => {
    updateChangeStatus(changeId, 'APPLY_STARTED');
    addAudit(changeId, 'APPLY_STARTED', 'System', 'Terraform apply in progress');

    setTimeout(() => {
      updateChangeStatus(changeId, 'COMPLETED');
      addAudit(changeId, 'APPLY_SUCCEEDED', 'System', 'Resource applied successfully');

      // Release lock
      const locks = getAll(STORAGE_KEYS.LOCKS);
      const updatedLocks = locks.filter(l => l.changeId !== changeId);
      saveAll(STORAGE_KEYS.LOCKS, updatedLocks);
      addAudit(changeId, 'RELEASED', 'System', `Lock released for ${change.targetKey}`);
      addAudit(changeId, 'COMPLETED', 'System', 'Workflow completed successfully');

      // Check if anyone is waiting for this lock
      const allChanges = getAll(STORAGE_KEYS.CHANGES);
      const waiting = allChanges.find(c => c.targetKey === change.targetKey && c.status === 'WAITING_FOR_LOCK');
      if (waiting) {
        const user = getAll(STORAGE_KEYS.USERS).find(u => u.id === waiting.requesterSub) || { name: 'Unknown', email: 'unknown' };
        const newLock = {
          lockKey: waiting.targetKey, changeId: waiting.changeId, owner: user.email,
          ownerName: user.name, status: 'LOCKED',
          acquiredAt: new Date().toISOString(),
          leaseExpiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
        };
        const currentLocks = getAll(STORAGE_KEYS.LOCKS);
        currentLocks.push(newLock);
        saveAll(STORAGE_KEYS.LOCKS, currentLocks);
        updateChangeStatus(waiting.changeId, 'LOCK_ACQUIRED');
        addAudit(waiting.changeId, 'LOCK_ACQUIRED', user.name, `Lock acquired after waiting. Key: ${waiting.targetKey}`);

        setTimeout(() => {
          updateChangeStatus(waiting.changeId, 'PLAN_CREATED');
          addAudit(waiting.changeId, 'PLAN_CREATED', 'System', `Terraform plan created for ${waiting.resourceType}`);
          setTimeout(() => {
            updateChangeStatus(waiting.changeId, 'APPROVAL_PENDING');
            addAudit(waiting.changeId, 'APPROVAL_PENDING', 'System', 'Awaiting approval');
          }, 1500);
        }, 2000);
      }
    }, 3000);
  }, 1000);

  return { changeId, decision: 'approved' };
}

export async function rejectChange(changeId, reason, approver) {
  await delay(400);
  const changes = getAll(STORAGE_KEYS.CHANGES);
  const change = changes.find(c => c.changeId === changeId);
  if (!change) throw new Error('Change not found');
  if (change.requesterSub === approver.id) throw new Error('Self-approval is not permitted');

  updateChangeStatus(changeId, 'REJECTED', { approvalStatus: 'REJECTED', approvedBy: approver.name, approvedAt: new Date().toISOString() });
  addAudit(changeId, 'REJECTED', approver.name, `Rejected: ${reason || 'No reason given'}`);

  // Release lock
  const locks = getAll(STORAGE_KEYS.LOCKS);
  saveAll(STORAGE_KEYS.LOCKS, locks.filter(l => l.changeId !== changeId));
  addAudit(changeId, 'RELEASED', 'System', `Lock released after rejection for ${change.targetKey}`);

  return { changeId, decision: 'rejected' };
}

// ─── Locks ───────────────────────────────────────────────
export async function getLocks() {
  await delay(100);
  return getAll(STORAGE_KEYS.LOCKS);
}

// ─── Audit ───────────────────────────────────────────────
export async function getAuditLog() {
  await delay(200);
  return getAll(STORAGE_KEYS.AUDIT).sort((a, b) => b.eventTime.localeCompare(a.eventTime));
}

// ─── Reset seed data ─────────────────────────────────────
export function resetData() {
  localStorage.setItem(STORAGE_KEYS.CHANGES, JSON.stringify(SEED_CHANGES));
  localStorage.setItem(STORAGE_KEYS.LOCKS, JSON.stringify(SEED_LOCKS));
  localStorage.setItem(STORAGE_KEYS.AUDIT, JSON.stringify(SEED_AUDIT));
}
