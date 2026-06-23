'use client'

import { useCallback, type CSSProperties } from 'react'
import { useTideCloak } from '@tidecloak/nextjs'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

const BRAND = '#00E5A0'
const NAVY = '#0A1628'
const MUTED = '#94A3B8'

export default function LoginPage() {
  const { login, authenticated, isInitializing } = useTideCloak()
  const router = useRouter()
  const [hover, setHover] = useState(false)

  const onLogin = useCallback(() => {
    login()
  }, [login])

  useEffect(() => {
    if (authenticated) {
      router.push('/home')
    }
  }, [authenticated, router])

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: `linear-gradient(135deg, ${NAVY} 0%, #0F2040 50%, ${NAVY} 100%)`,
      padding: '24px',
    }}>
      {/* Brand mark */}
      <div style={{ marginBottom: '40px', textAlign: 'center' }}>
        <div style={{
          width: '64px', height: '64px',
          borderRadius: '16px',
          background: BRAND,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 24px',
          boxShadow: `0 8px 32px rgba(0,229,160,0.25)`,
        }}>
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke={NAVY} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2L2 7l10 5 10-5-10-5z"/>
            <path d="M2 17l10 5 10-5"/>
            <path d="M2 12l10 5 10-5"/>
          </svg>
        </div>
        <h1 style={{
          fontSize: '32px', fontWeight: 800, color: '#FFFFFF',
          margin: '0 0 8px', letterSpacing: '-0.5px',
        }}>
          CrewProof
        </h1>
        <p style={{
          fontSize: '15px', color: MUTED, margin: 0,
          lineHeight: 1.55, maxWidth: '420px',
        }}>
          Every cockpit crew, cryptographically verified.<br/>
          No dispatcher can forge an assignment.
        </p>
      </div>

      {/* Visual separator */}
      <div style={{
        width: '100%', maxWidth: '480px',
        height: '1px',
        background: 'rgba(255,255,255,0.08)',
        marginBottom: '32px',
      }} />

      {/* Login card */}
      <div style={{
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: '12px',
        padding: '32px',
        maxWidth: '400px',
        width: '100%',
        textAlign: 'center',
        backdropFilter: 'blur(12px)',
      }}>
        <div style={{ marginBottom: '24px' }}>
          <div style={{
            display: 'inline-flex', gap: '6px', marginBottom: '16px',
            background: 'rgba(0,229,160,0.1)', borderRadius: '24px',
            padding: '6px 14px',
          }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: BRAND, display: 'inline-block', marginTop: '4px' }} />
            <span style={{ fontSize: '13px', color: BRAND, fontWeight: 600 }}>Threshold-secured</span>
          </div>
          <p style={{ fontSize: '15px', color: MUTED, margin: '0 0 4px', lineHeight: 1.55 }}>
            Authenticate with TideCloak to access the<br/>crew verification platform.
          </p>
          <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.3)', margin: 0 }}>
            Your session is DPoP-bound. Only you will ever see this.
          </p>
        </div>

        <button
          onClick={onLogin}
          disabled={isInitializing}
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
          style={{
            width: '100%',
            padding: '14px 24px',
            fontSize: '16px', fontWeight: 600,
            borderRadius: '8px',
            border: 'none',
            background: isInitializing ? MUTED : (hover ? '#00cc8f' : BRAND),
            color: NAVY,
            cursor: isInitializing ? 'not-allowed' : 'pointer',
            transition: 'all 0.15s ease',
            transform: hover && !isInitializing ? 'translateY(-1px)' : 'none',
            boxShadow: hover && !isInitializing ? `0 6px 20px rgba(0,229,160,0.35)` : `0 4px 14px rgba(0,229,160,0.2)`,
            opacity: isInitializing ? 0.5 : 1,
          }}
        >
          {isInitializing ? 'Preparing secure session…' : 'Continue with Tide'}
        </button>
      </div>

      {/* Footer */}
      <p style={{
        fontSize: '12px', color: 'rgba(255,255,255,0.2)',
        marginTop: '40px',
      }}>
        CrewProof · Powered by TideCloak threshold cryptography
      </p>
    </div>
  )
}
