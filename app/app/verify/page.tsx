'use client'

import { useTideCloak } from '@tidecloak/nextjs'
import { useState, useCallback } from 'react'
import Link from 'next/link'

const BRAND = '#00E5A0'
const NAVY = '#0A1628'
const MUTED = '#94A3B8'
const OFFWHITE = '#F8FAFC'
const BORDER = '#E2E8F0'
const TAG = 'crew'

export default function VerifyPage() {
  const { doDecrypt } = useTideCloak()
  const [flightSearch, setFlightSearch] = useState('')
  const [result, setResult] = useState<{ valid: boolean; data?: any; error?: string } | null>(null)
  const [busy, setBusy] = useState(false)

  const onVerify = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()
    if (!flightSearch.trim()) return
    setBusy(true); setResult(null)

    try {
      // Search through stored ciphertexts for matching flight
      const storedRecords = JSON.parse(localStorage.getItem('crewproof-sealed') || '[]')
      const match = storedRecords.find((r: any) =>
        r.flight.toLowerCase().includes(flightSearch.toLowerCase())
      )

      if (!match) {
        setResult({ valid: false, error: 'No sealed assignment found for this flight.' })
        setBusy(false)
        return
      }

      const ct = localStorage.getItem(`crewproof-ct:${match.id}`)
      if (!ct) {
        setResult({ valid: false, error: 'Ciphertext missing — assignment may have been tampered with.' })
        setBusy(false)
        return
      }

      try {
        const [pt] = await doDecrypt([{ encrypted: ct, tags: [TAG] }])
        const parsed = JSON.parse(String(pt))
        setResult({ valid: true, data: { ...parsed, id: match.id, sealedBy: match.sealedBy, timestamp: match.timestamp } })
      } catch {
        setResult({ valid: false, error: 'Decryption failed. This assignment was NOT sealed by an authorized dispatcher — possible forgery.' })
      }
    } catch (err: any) {
      setResult({ valid: false, error: err.message || 'Verification error' })
    } finally {
      setBusy(false)
    }
  }, [flightSearch, doDecrypt])

  return (
    <div style={{ minHeight: '100vh', background: OFFWHITE }}>
      <nav style={{ background: NAVY, padding: '0 24px', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Link href="/home" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
          <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: BRAND, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={NAVY} strokeWidth="3" strokeLinecap="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/></svg>
          </div>
          <span style={{ fontWeight: 700, fontSize: '16px', color: '#FFFFFF' }}>CrewProof</span>
        </Link>
        <span style={{ fontSize: '13px', color: MUTED }}>Verify Crew</span>
      </nav>

      <div style={{ maxWidth: '720px', margin: '0 auto', padding: '40px 24px' }}>
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: NAVY, margin: '0 0 6px' }}>Verify Crew Assignment</h1>
          <p style={{ fontSize: '15px', color: MUTED, margin: 0 }}>Enter a flight number to cryptographically verify the crew assignment. Only Tide-sealed assignments will decrypt successfully.</p>
        </div>

        <form onSubmit={onVerify} style={{ background: '#FFFFFF', borderRadius: '12px', padding: '24px', border: `1px solid ${BORDER}`, boxShadow: '0 1px 3px rgba(0,0,0,0.04)', marginBottom: '24px' }}>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end' }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: 600, color: NAVY, marginBottom: '6px' }} htmlFor="flightSearch">Flight Number</label>
              <input id="flightSearch" name="flight" value={flightSearch} onChange={(e) => setFlightSearch(e.target.value)} placeholder="e.g. UA-4427" style={{ width: '100%', padding: '10px 12px', fontSize: '14px', borderRadius: '8px', border: `1px solid ${BORDER}`, outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit' }} />
            </div>
            <button type="submit" disabled={busy} style={{
              padding: '10px 24px', fontSize: '15px', fontWeight: 600,
              borderRadius: '8px', border: 'none', background: busy ? MUTED : BRAND,
              color: NAVY, cursor: busy ? 'not-allowed' : 'pointer',
              whiteSpace: 'nowrap',
            }}>
              {busy ? 'Checking…' : 'Verify'}
            </button>
          </div>
        </form>

        {result && (
          <div style={{
            background: result.valid ? 'rgba(0,229,160,0.06)' : 'rgba(239,68,68,0.06)',
            border: `1px solid ${result.valid ? 'rgba(0,229,160,0.2)' : 'rgba(239,68,68,0.2)'}`,
            borderRadius: '12px', padding: '24px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              {result.valid ? (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={BRAND} strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><path d="M9 12l2 2 4-4"/></svg>
              ) : (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><path d="M15 9l-6 6"/><path d="M9 9l6 6"/></svg>
              )}
              <span style={{ fontWeight: 700, fontSize: '18px', color: result.valid ? BRAND : '#EF4444' }}>
                {result.valid ? '✓ Crew Verified' : '✗ Verification Failed'}
              </span>
            </div>

            {result.valid && result.data ? (
              <div style={{ display: 'grid', gap: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                  <span style={{ color: MUTED }}>Flight</span>
                  <span style={{ fontWeight: 600, color: NAVY }}>{result.data.flight}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                  <span style={{ color: MUTED }}>Captain</span>
                  <span style={{ fontWeight: 600, color: NAVY }}>{result.data.captain}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                  <span style={{ color: MUTED }}>First Officer</span>
                  <span style={{ fontWeight: 600, color: NAVY }}>{result.data.firstOfficer}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                  <span style={{ color: MUTED }}>Departure</span>
                  <span style={{ fontWeight: 600, color: NAVY }}>{result.data.departure}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                  <span style={{ color: MUTED }}>Sealed by</span>
                  <span style={{ fontWeight: 600, color: NAVY }}>{result.data.sealedBy}</span>
                </div>
                <div style={{ marginTop: '8px', padding: '8px 12px', background: 'rgba(0,229,160,0.08)', borderRadius: '6px', fontSize: '13px', color: NAVY }}>
                  🔐 Cryptographically valid — this assignment was sealed by an authorized dispatcher and has not been tampered with.
                </div>
              </div>
            ) : (
              <p style={{ fontSize: '14px', color: MUTED, margin: 0 }}>{result.error}</p>
            )}
          </div>
        )}

        {!result && (
          <div style={{ textAlign: 'center', padding: '48px 24px', color: MUTED }}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke={MUTED} strokeWidth="1.5" style={{ marginBottom: '16px', opacity: 0.5 }}><circle cx="12" cy="12" r="10"/><path d="M9 12l2 2 4-4"/></svg>
            <p style={{ fontSize: '15px', margin: 0 }}>Enter a flight number above to verify its crew assignment.</p>
            <p style={{ fontSize: '13px', margin: '4px 0 0' }}>Only Tide-sealed assignments will pass verification.</p>
          </div>
        )}
      </div>
    </div>
  )
}