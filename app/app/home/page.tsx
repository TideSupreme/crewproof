'use client'

import { useTideCloak } from '@tidecloak/nextjs'
import { useState, useCallback, useEffect } from 'react'
import Link from 'next/link'
import tcConfig from "../../tidecloak.json"

const BRAND = '#00E5A0'
const NAVY = '#0A1628'
const MUTED = '#94A3B8'
const OFFWHITE = '#F8FAFC'
const CARD_BG = '#FFFFFF'
const BORDER = '#E2E8F0'

export default function HomePage() {
  const { logout, getValueFromIdToken, hasRealmRole, token } = useTideCloak()
  const [username, setUsername] = useState("")
  const [hasDefaultRole, setHasDefaultRole] = useState(false)

  useEffect(() => {
    if (token) {
      const name = getValueFromIdToken("preferred_username")
      const defaultRole = hasRealmRole(`default-roles-${tcConfig["realm"]}`)
      setUsername(name || "Crew Member")
      setHasDefaultRole(defaultRole)
    }
  }, [token])

  const onLogout = useCallback(() => {
    logout()
  }, [logout])

  const features = [
    {
      href: '/seal',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={BRAND} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 15a7 7 0 1 0 0-14 7 7 0 0 0 0 14z"/><path d="M8.5 10.5l2.5 2.5 4.5-4.5"/><path d="M9 19l-2 3h10l-2-3"/>
        </svg>
      ),
      title: 'Seal Assignment',
      desc: 'Cryptographically seal a crew assignment. Only valid crew members can be assigned.',
      action: 'Open',
    },
    {
      href: '/verify',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={BRAND} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10"/><path d="M9 12l2 2 4-4"/>
        </svg>
      ),
      title: 'Verify Crew',
      desc: 'Gate agent verification. Scan a flight and confirm every crew member is cryptographically authorized.',
      action: 'Verify',
    },
    {
      href: '/log',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={BRAND} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M16 13H8"/><path d="M16 17H8"/>
        </svg>
      ),
      title: 'Assignment Log',
      desc: 'Immutable audit trail. Every sealed assignment is permanently recorded and verifiable.',
      action: 'View',
    },
    {
      href: '/break-glass',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/><path d="M12 13v4"/>
        </svg>
      ),
      title: 'Break Glass',
      desc: 'M-of-N emergency override. Requires cryptographic approval from multiple senior officers.',
      action: 'Access',
    },
  ]

  return (
    <div style={{ minHeight: '100vh', background: OFFWHITE }}>
      {/* Top nav */}
      <nav style={{
        background: NAVY, padding: '0 24px', height: '56px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        boxShadow: '0 1px 3px rgba(0,0,0,0.12)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: BRAND, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={NAVY} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5z"/>
            </svg>
          </div>
          <span style={{ fontWeight: 700, fontSize: '16px', color: '#FFFFFF' }}>CrewProof</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span style={{ fontSize: '13px', color: MUTED }}>{username}</span>
          <button onClick={onLogout} style={{
            background: 'transparent', border: `1px solid rgba(255,255,255,0.15)`,
            color: MUTED, padding: '6px 14px', borderRadius: '6px',
            fontSize: '13px', cursor: 'pointer',
          }}>
            Sign out
          </button>
        </div>
      </nav>

      {/* Dashboard content */}
      <div style={{ maxWidth: '960px', margin: '0 auto', padding: '40px 24px' }}>
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: NAVY, margin: '0 0 6px' }}>
            Crew Operations Center
          </h1>
          <p style={{ fontSize: '15px', color: MUTED, margin: 0 }}>
            Every crew assignment on this platform is cryptographically sealed. No dispatcher can forge it — every gate agent can verify it.
          </p>
        </div>

        {/* Status chip */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px',
          background: hasDefaultRole ? 'rgba(0,229,160,0.08)' : 'rgba(245,158,11,0.08)',
          border: `1px solid ${hasDefaultRole ? 'rgba(0,229,160,0.2)' : 'rgba(245,158,11,0.2)'}`,
          borderRadius: '24px', padding: '6px 16px', marginBottom: '32px',
        }}>
          <span style={{
            width: '8px', height: '8px', borderRadius: '50%',
            background: hasDefaultRole ? BRAND : '#F59E0B',
          }} />
          <span style={{ fontSize: '13px', color: NAVY, fontWeight: 500 }}>
            {hasDefaultRole ? 'Tide-enabled · DPoP active' : 'Tide initializing…'}
          </span>
        </div>

        {/* Feature grid */}
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '16px',
        }}>
          {features.map((f) => (
            <Link key={f.href} href={f.href} style={{ textDecoration: 'none' }}>
              <div style={{
                background: CARD_BG,
                borderRadius: '12px',
                padding: '24px',
                border: `1px solid ${BORDER}`,
                boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                transition: 'all 0.15s ease',
                cursor: 'pointer',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 4px 24px rgba(0,0,0,0.08)'
                e.currentTarget.style.borderColor = BRAND
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.04)'
                e.currentTarget.style.borderColor = BORDER
              }}
              >
                <div style={{ marginBottom: '12px' }}>{f.icon}</div>
                <h2 style={{ fontSize: '18px', fontWeight: 600, color: NAVY, margin: '0 0 6px' }}>{f.title}</h2>
                <p style={{ fontSize: '14px', color: MUTED, margin: '0 0 16px', lineHeight: 1.5 }}>{f.desc}</p>
                <span style={{
                  fontSize: '13px', fontWeight: 600, color: BRAND,
                }}>
                  {f.action} →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}

