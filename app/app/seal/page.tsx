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

interface SealedRecord {
  id: string
  flight: string
  captain: string
  firstOfficer: string
  departure: string
  timestamp: string
  sealedBy: string
}

export default function SealPage() {
  const { doEncrypt, getValueFromIdToken } = useTideCloak()

  const [flight, setFlight] = useState('')
  const [captain, setCaptain] = useState('')
  const [firstOfficer, setFirstOfficer] = useState('')
  const [departure, setDeparture] = useState('')
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [sealed, setSealed] = useState<SealedRecord | null>(null)
  const [storedRecords, setStoredRecords] = useState<SealedRecord[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        return JSON.parse(localStorage.getItem('crewproof-sealed') || '[]')
      } catch { return [] }
    }
    return []
  })

  const onSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()
    if (!flight || !captain || !firstOfficer || !departure) {
      setError('All fields are required.')
      return
    }
    setBusy(true); setError(''); setStatus('')
    try {
      const payload = JSON.stringify({ flight, captain, firstOfficer, departure })
      const [ct] = await doEncrypt([{ data: payload, tags: [TAG] }])

      const record: SealedRecord = {
        id: ct.slice(0, 16),
        flight,
        captain,
        firstOfficer,
        departure,
        timestamp: new Date().toISOString(),
        sealedBy: getValueFromIdToken('preferred_username') || 'Unknown',
      }

      const updated = [record, ...storedRecords].slice(0, 50)
      localStorage.setItem('crewproof-sealed', JSON.stringify(updated))
      // Store ciphertext separately keyed by id
      localStorage.setItem(`crewproof-ct:${record.id}`, ct)

      setStoredRecords(updated)
      setSealed(record)
      setStatus('Assignment cryptographically sealed.')
      setFlight(''); setCaptain(''); setFirstOfficer(''); setDeparture('')
    } catch (err: any) {
      setError(err.message || 'Sealing failed')
    } finally {
      setBusy(false)
    }
  }, [flight, captain, firstOfficer, departure, doEncrypt, getValueFromIdToken, storedRecords])

  return (
    <div style={{ minHeight: '100vh', background: OFFWHITE }}>
      <nav style={{ background: NAVY, padding: '0 24px', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Link href="/home" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
          <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: BRAND, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={NAVY} strokeWidth="3" strokeLinecap="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/></svg>
          </div>
          <span style={{ fontWeight: 700, fontSize: '16px', color: '#FFFFFF' }}>CrewProof</span>
        </Link>
        <span style={{ fontSize: '13px', color: MUTED }}>Seal Assignment</span>
      </nav>

      <div style={{ maxWidth: '720px', margin: '0 auto', padding: '40px 24px' }}>
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: NAVY, margin: '0 0 6px' }}>Seal Crew Assignment</h1>
          <p style={{ fontSize: '15px', color: MUTED, margin: 0 }}>This assignment will be cryptographically sealed using Tide self-encryption. Only an authorized verifier can confirm its integrity.</p>
        </div>

        <form onSubmit={onSubmit} style={{ background: '#FFFFFF', borderRadius: '12px', padding: '24px', border: `1px solid ${BORDER}`, boxShadow: '0 1px 3px rgba(0,0,0,0.04)', marginBottom: '24px' }}>
          <div style={{ display: 'grid', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: 600, color: NAVY, marginBottom: '6px' }} htmlFor="flight">Flight Number</label>
              <input id="flight" name="flight" value={flight} onChange={(e) => setFlight(e.target.value)} placeholder="e.g. UA-4427" style={inputStyle} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: 600, color: NAVY, marginBottom: '6px' }} htmlFor="captain">Captain</label>
                <input id="captain" name="captain" value={captain} onChange={(e) => setCaptain(e.target.value)} placeholder="Full name" style={inputStyle} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: 600, color: NAVY, marginBottom: '6px' }} htmlFor="firstOfficer">First Officer</label>
                <input id="firstOfficer" name="first officer" value={firstOfficer} onChange={(e) => setFirstOfficer(e.target.value)} placeholder="Full name" style={inputStyle} />
              </div>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: 600, color: NAVY, marginBottom: '6px' }} htmlFor="departure">Departure (UTC)</label>
              <input id="departure" name="departure" value={departure} onChange={(e) => setDeparture(e.target.value)} placeholder="e.g. 2026-06-24 08:30 UTC" style={inputStyle} />
            </div>
          </div>

          {error && <p style={{ color: '#EF4444', fontSize: '13px', marginTop: '12px' }}>{error}</p>}
          {status && <p style={{ color: BRAND, fontSize: '13px', marginTop: '12px' }}>{status}</p>}

          <button type="submit" disabled={busy} style={{
            marginTop: '20px', width: '100%', padding: '12px 24px',
            fontSize: '15px', fontWeight: 600, borderRadius: '8px',
            border: 'none', background: busy ? MUTED : BRAND, color: NAVY,
            cursor: busy ? 'not-allowed' : 'pointer',
          }}>
            {busy ? 'Sealing…' : 'Seal Assignment'}
          </button>
        </form>

        {sealed && (
          <div style={{ background: 'rgba(0,229,160,0.06)', border: '1px solid rgba(0,229,160,0.2)', borderRadius: '12px', padding: '20px', marginBottom: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={BRAND} strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><path d="M9 12l2 2 4-4"/></svg>
              <span style={{ fontWeight: 700, color: NAVY, fontSize: '15px' }}>Sealed Successfully</span>
            </div>
            <p style={{ fontSize: '13px', color: MUTED, margin: '0 0 4px' }}>ID: <code style={{ background: 'rgba(0,0,0,0.04)', padding: '2px 6px', borderRadius: '4px' }}>{sealed.id}</code></p>
            <p style={{ fontSize: '13px', color: MUTED, margin: '0 0 4px' }}>Flight {sealed.flight} · {sealed.captain} / {sealed.firstOfficer} · {sealed.departure}</p>
            <p style={{ fontSize: '12px', color: MUTED, margin: 0 }}>Sealed by {sealed.sealedBy} at {new Date(sealed.timestamp).toLocaleString()}</p>
          </div>
        )}

        {storedRecords.length > 0 && (
          <div>
            <h2 style={{ fontSize: '18px', fontWeight: 600, color: NAVY, margin: '0 0 12px' }}>Recent Assignments ({storedRecords.length})</h2>
            <div style={{ display: 'grid', gap: '8px' }}>
              {storedRecords.slice(0, 5).map((r) => (
                <div key={r.id} style={{ background: '#FFFFFF', borderRadius: '8px', padding: '12px 16px', border: `1px solid ${BORDER}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <span style={{ fontWeight: 600, fontSize: '14px', color: NAVY }}>{r.flight}</span>
                    <span style={{ fontSize: '13px', color: MUTED, marginLeft: '12px' }}>{r.captain} / {r.firstOfficer}</span>
                  </div>
                  <span style={{ fontSize: '11px', color: MUTED }}>{new Date(r.timestamp).toLocaleDateString()}</span>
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