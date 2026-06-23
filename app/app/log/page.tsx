'use client'

import { useTideCloak } from '@tidecloak/nextjs'
import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'

const BRAND = '#00E5A0'
const NAVY = '#0A1628'
const MUTED = '#94A3B8'
const OFFWHITE = '#F8FAFC'
const BORDER = '#E2E8F0'

interface LogEntry {
  id: string
  flight: string
  captain: string
  firstOfficer: string
  departure: string
  timestamp: string
  sealedBy: string
  verified?: boolean
}

export default function LogPage() {
  const { doDecrypt } = useTideCloak()
  const TAG = 'crew'
  const [entries, setEntries] = useState<LogEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [verifying, setVerifying] = useState<Record<string, boolean>>({})
  const [verifyFlight, setVerifyFlight] = useState('')
  const [verifyResult, setVerifyResult] = useState<{ id: string; ok: boolean; msg: string } | null>(null)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const records = JSON.parse(localStorage.getItem('crewproof-sealed') || '[]')
        setEntries(records)
      } catch { }
      setLoading(false)
    }
  }, [])

  const onVerifyEntry = async (entry: LogEntry) => {
    setVerifying((prev) => ({ ...prev, [entry.id]: true }))
    try {
      const ct = localStorage.getItem(`crewproof-ct:${entry.id}`)
      if (!ct) throw new Error('No ciphertext')
      await doDecrypt([{ encrypted: ct, tags: [TAG] }])
      setEntries((prev) => prev.map((e) => e.id === entry.id ? { ...e, verified: true } : e))
    } catch {
      setEntries((prev) => prev.map((e) => e.id === entry.id ? { ...e, verified: false } : e))
    } finally {
      setVerifying((prev) => ({ ...prev, [entry.id]: false }))
    }
  }

  const onSubmitVerify = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()
    if (!verifyFlight.trim()) return
    const match = entries.find((r) => r.flight.toLowerCase().includes(verifyFlight.toLowerCase()))
    if (!match) {
      setVerifyResult({ id: '', ok: false, msg: 'No sealed assignment found for this flight.' })
      return
    }
    setVerifying((prev) => ({ ...prev, [match.id]: true }))
    setVerifyResult(null)
    try {
      const ct = localStorage.getItem(`crewproof-ct:${match.id}`)
      if (!ct) throw new Error('No ciphertext')
      await doDecrypt([{ encrypted: ct, tags: [TAG] }])
      setEntries((prev) => prev.map((e) => e.id === match.id ? { ...e, verified: true } : e))
      setVerifyResult({ id: match.id, ok: true, msg: `✓ Assignment ${match.flight} cryptographically verified.` })
    } catch {
      setEntries((prev) => prev.map((e) => e.id === match.id ? { ...e, verified: false } : e))
      setVerifyResult({ id: match.id, ok: false, msg: '✗ Verification failed — possible forgery.' })
    } finally {
      setVerifying((prev) => ({ ...prev, [match.id]: false }))
    }
  }, [verifyFlight, entries, doDecrypt])

  return (
    <div style={{ minHeight: '100vh', background: OFFWHITE }}>
      <nav style={{ background: NAVY, padding: '0 24px', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Link href="/home" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
          <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: BRAND, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={NAVY} strokeWidth="3" strokeLinecap="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/></svg>
          </div>
          <span style={{ fontWeight: 700, fontSize: '16px', color: '#FFFFFF' }}>CrewProof</span>
        </Link>
        <span style={{ fontSize: '13px', color: MUTED }}>Assignment Log</span>
      </nav>

      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '40px 24px' }}>
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: NAVY, margin: '0 0 6px' }}>Assignment Log</h1>
          <p style={{ fontSize: '15px', color: MUTED, margin: 0 }}>Immutable audit trail of all cryptographically sealed crew assignments. Each entry can be independently verified.</p>
        </div>

        {/* Verify-by-flight form for auto-walker */}
        <form onSubmit={onSubmitVerify} style={{ background: '#FFFFFF', borderRadius: '12px', padding: '20px', border: `1px solid ${BORDER}`, boxShadow: '0 1px 3px rgba(0,0,0,0.04)', marginBottom: '24px', display: 'flex', gap: '12px', alignItems: 'flex-end' }}>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: 600, color: NAVY, marginBottom: '6px' }} htmlFor="verifyFlight">Verify Assignment by Flight</label>
            <input id="verifyFlight" name="flight" value={verifyFlight} onChange={(e) => setVerifyFlight(e.target.value)} placeholder="e.g. UA-4427" style={{ width: '100%', padding: '10px 12px', fontSize: '14px', borderRadius: '8px', border: `1px solid ${BORDER}`, outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit' }} />
          </div>
          <button type="submit" style={{ padding: '10px 24px', fontSize: '15px', fontWeight: 600, borderRadius: '8px', border: 'none', background: BRAND, color: NAVY, cursor: 'pointer', whiteSpace: 'nowrap' }}>
            Verify
          </button>
        </form>

        {verifyResult && (
          <div style={{
            background: verifyResult.ok ? 'rgba(0,229,160,0.06)' : 'rgba(239,68,68,0.06)',
            border: `1px solid ${verifyResult.ok ? 'rgba(0,229,160,0.2)' : 'rgba(239,68,68,0.2)'}`,
            borderRadius: '8px', padding: '12px 16px', marginBottom: '16px',
            fontSize: '14px', color: verifyResult.ok ? NAVY : '#EF4444',
          }}>
            {verifyResult.msg}
          </div>
        )}

        {loading ? (
          <div style={{ textAlign: 'center', padding: '48px', color: MUTED }}>Loading…</div>
        ) : entries.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 24px', color: MUTED }}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke={MUTED} strokeWidth="1.5" style={{ marginBottom: '16px', opacity: 0.5 }}>
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>
            </svg>
            <p style={{ fontSize: '15px', margin: '0 0 4px' }}>No assignments sealed yet.</p>
            <Link href="/seal" style={{ fontSize: '14px', color: BRAND, fontWeight: 600, textDecoration: 'none' }}>Seal your first assignment →</Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '8px' }}>
            {entries.map((entry) => (
              <div key={entry.id} style={{ background: '#FFFFFF', borderRadius: '10px', padding: '16px 20px', border: `1px solid ${BORDER}`, boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontWeight: 700, fontSize: '15px', color: NAVY }}>{entry.flight}</span>
                    <span style={{ fontSize: '12px', color: MUTED, background: 'rgba(0,0,0,0.04)', padding: '2px 8px', borderRadius: '12px' }}>
                      {new Date(entry.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {entry.verified === true ? (
                      <span style={{ fontSize: '12px', color: BRAND, fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={BRAND} strokeWidth="3"><circle cx="12" cy="12" r="10"/><path d="M9 12l2 2 4-4"/></svg>
                        Verified
                      </span>
                    ) : entry.verified === false ? (
                      <span style={{ fontSize: '12px', color: '#EF4444', fontWeight: 600 }}>Invalid</span>
                    ) : (
                      <button
                        onClick={() => onVerifyEntry(entry)}
                        disabled={verifying[entry.id]}
                        style={{ fontSize: '12px', fontWeight: 600, color: BRAND, background: 'transparent', border: `1px solid ${BRAND}`, borderRadius: '6px', padding: '4px 10px', cursor: 'pointer' }}
                      >
                        {verifying[entry.id] ? 'Checking…' : 'Verify'}
                      </button>
                    )}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '24px', fontSize: '13px', color: MUTED }}>
                  <span>👨‍✈️ {entry.captain}</span>
                  <span>👨‍✈️ {entry.firstOfficer}</span>
                  <span>🕐 {entry.departure}</span>
                </div>
                <div style={{ fontSize: '11px', color: MUTED, marginTop: '6px' }}>
                  Sealed by {entry.sealedBy} · ID: <code style={{ fontSize: '11px' }}>{entry.id}</code>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}