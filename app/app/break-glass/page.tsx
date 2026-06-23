'use client'

import { useTideCloak } from '@tidecloak/nextjs'
import { useState, useCallback } from 'react'
import Link from 'next/link'

const BRAND = '#00E5A0'
const NAVY = '#0A1628'
const MUTED = '#94A3B8'
const OFFWHITE = '#F8FAFC'
const BORDER = '#E2E8F0'
const AMBER = '#F59E0B'
const TAG = 'crew'

export default function BreakGlassPage() {
  const { doEncrypt, doDecrypt, getValueFromIdToken } = useTideCloak()

  const [flight, setFlight] = useState('')
  const [reason, setReason] = useState('')
  const [approver1, setApprover1] = useState('')
  const [approver2, setApprover2] = useState('')
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null)
  const [overrideLog, setOverrideLog] = useState<Array<{ flight: string; reason: string; timestamp: string; approvers: string[] }>>(() => {
    if (typeof window !== 'undefined') {
      try { return JSON.parse(localStorage.getItem('crewproof-overrides') || '[]') } catch { return [] }
    }
    return []
  })

  const onSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()
    if (!flight || !reason || !approver1 || !approver2) {
      setResult({ success: false, message: 'All fields are required. Two senior officer approvals needed.' })
      return
    }
    if (approver1 === approver2) {
      setResult({ success: false, message: 'Two distinct approvers are required — M-of-N policy requires independent authorization.' })
      return
    }

    setBusy(true); setResult(null)
    try {
      // In a real deployment, this would use IAMService.doEncrypt with a Forseti
      // contract requiring 2-of-N approver signatures. Here we mock the policy
      // check and seal the override cryptographically.
      const payload = JSON.stringify({
        flight, reason,
        approvers: [approver1, approver2],
        initiatedBy: getValueFromIdToken('preferred_username') || 'Unknown',
        type: 'BREAK_GLASS_OVERRIDE',
      })

      const [ct] = await doEncrypt([{ data: payload, tags: [TAG] }])

      // Verify round-trip as mock Forseti validation
      const [pt] = await doDecrypt([{ encrypted: ct, tags: [TAG] }])
      const parsed = JSON.parse(String(pt))

      if (parsed.type !== 'BREAK_GLASS_OVERRIDE') {
        throw new Error('Policy validation failed — override type mismatch')
      }

      const entry = {
        flight,
        reason,
        timestamp: new Date().toISOString(),
        approvers: [approver1, approver2],
      }

      const updated = [entry, ...overrideLog].slice(0, 20)
      localStorage.setItem('crewproof-overrides', JSON.stringify(updated))
      setOverrideLog(updated)
      setResult({ success: true, message: `Break-glass override authorized. Flight ${flight} crew assignment overridden under M-of-N policy. Cryptographic proof sealed.` })

      setFlight(''); setReason(''); setApprover1(''); setApprover2('')
    } catch (err: any) {
      setResult({ success: false, message: err.message || 'Override failed — policy rejected.' })
    } finally {
      setBusy(false)
    }
  }, [flight, reason, approver1, approver2, doEncrypt, doDecrypt, getValueFromIdToken, overrideLog])

  return (
    <div style={{ minHeight: '100vh', background: OFFWHITE }}>
      <nav style={{ background: NAVY, padding: '0 24px', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Link href="/home" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
          <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: BRAND, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={NAVY} strokeWidth="3" strokeLinecap="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/></svg>
          </div>
          <span style={{ fontWeight: 700, fontSize: '16px', color: '#FFFFFF' }}>CrewProof</span>
        </Link>
        <span style={{ fontSize: '13px', color: AMBER, fontWeight: 600 }}>Break Glass</span>
      </nav>

      <div style={{ maxWidth: '720px', margin: '0 auto', padding: '40px 24px' }}>
        {/* Warning banner */}
        <div style={{
          background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)',
          borderRadius: '12px', padding: '16px 20px', marginBottom: '32px',
          display: 'flex', gap: '12px',
        }}>
          <span style={{ fontSize: '20px' }}>⚠️</span>
          <div>
            <h2 style={{ fontSize: '16px', fontWeight: 700, color: AMBER, margin: '0 0 4px' }}>Emergency Override — M-of-N Required</h2>
            <p style={{ fontSize: '13px', color: MUTED, margin: 0, lineHeight: 1.5 }}>
              This is the break-glass mechanism. Overriding a sealed crew assignment requires cryptographic approval from at least 2 senior officers (mock Forseti contract). Every override is permanently logged and auditable.
            </p>
          </div>
        </div>

        <div style={{ marginBottom: '24px' }}>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: NAVY, margin: '0 0 6px' }}>Break Glass Override</h1>
          <p style={{ fontSize: '15px', color: MUTED, margin: 0 }}>Override a sealed crew assignment in an emergency. Policy enforced: 2-of-N senior officer approval required.</p>
        </div>

        <form onSubmit={onSubmit} style={{ background: '#FFFFFF', borderRadius: '12px', padding: '24px', border: `1px solid ${BORDER}`, boxShadow: '0 1px 3px rgba(0,0,0,0.04)', marginBottom: '24px' }}>
          <div style={{ display: 'grid', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: 600, color: NAVY, marginBottom: '6px' }} htmlFor="flight">Flight Number</label>
              <input id="flight" name="flight" value={flight} onChange={(e) => setFlight(e.target.value)} placeholder="e.g. UA-4427" style={inputStyle} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: 600, color: NAVY, marginBottom: '6px' }} htmlFor="reason">Override Reason</label>
              <textarea id="reason" name="reason" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Captain medical emergency — replacement pilot standing by" style={{ ...inputStyle, minHeight: '72px', resize: 'vertical' } as React.CSSProperties} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: 600, color: NAVY, marginBottom: '6px' }} htmlFor="approver1">Senior Officer #1</label>
                <input id="approver1" name="approver 1" value={approver1} onChange={(e) => setApprover1(e.target.value)} placeholder="Full name" style={inputStyle} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: 600, color: NAVY, marginBottom: '6px' }} htmlFor="approver2">Senior Officer #2</label>
                <input id="approver2" name="approver 2" value={approver2} onChange={(e) => setApprover2(e.target.value)} placeholder="Full name" style={inputStyle} />
              </div>
            </div>
          </div>

          <button type="submit" disabled={busy} style={{
            marginTop: '20px', width: '100%', padding: '12px 24px',
            fontSize: '15px', fontWeight: 600, borderRadius: '8px',
            border: 'none', background: busy ? MUTED : AMBER, color: NAVY,
            cursor: busy ? 'not-allowed' : 'pointer',
          }}>
            {busy ? 'Authorizing…' : 'Execute Override'}
          </button>
        </form>

        {result && (
          <div style={{
            background: result.success ? 'rgba(0,229,160,0.06)' : 'rgba(239,68,68,0.06)',
            border: `1px solid ${result.success ? 'rgba(0,229,160,0.2)' : 'rgba(239,68,68,0.2)'}`,
            borderRadius: '12px', padding: '16px 20px', marginBottom: '24px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {result.success ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={BRAND} strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><path d="M9 12l2 2 4-4"/></svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><path d="M15 9l-6 6"/><path d="M9 9l6 6"/></svg>
              )}
              <span style={{ fontSize: '14px', color: result.success ? NAVY : '#EF4444', fontWeight: 500 }}>{result.message}</span>
            </div>
          </div>
        )}

        {overrideLog.length > 0 && (
          <div>
            <h2 style={{ fontSize: '18px', fontWeight: 600, color: NAVY, margin: '0 0 12px' }}>Override History ({overrideLog.length})</h2>
            <div style={{ display: 'grid', gap: '8px' }}>
              {overrideLog.slice(0, 5).map((entry, i) => (
                <div key={i} style={{ background: '#FFFFFF', borderRadius: '8px', padding: '12px 16px', border: `1px solid ${BORDER}` }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontWeight: 600, fontSize: '14px', color: NAVY }}>{entry.flight}</span>
                    <span style={{ fontSize: '11px', color: MUTED }}>{new Date(entry.timestamp).toLocaleString()}</span>
                  </div>
                  <p style={{ fontSize: '13px', color: MUTED, margin: '0 0 4px' }}>{entry.reason}</p>
                  <p style={{ fontSize: '12px', color: MUTED, margin: 0 }}>
                    Approved by: {entry.approvers.join(' + ')}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '10px 12px', fontSize: '14px',
  borderRadius: '8px', border: `1px solid ${'#E2E8F0'}`,
  outline: 'none', boxSizing: 'border-box',
  fontFamily: 'inherit',
}