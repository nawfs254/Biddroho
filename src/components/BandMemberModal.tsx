'use client';

import React, { useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
} from 'lucide-react';
import { BandMember } from '@/lib/dataService';

export interface BandMemberModalProps {
  member: BandMember | null;
  selectedIndex: number | null;
  totalMembers: number;
  isOpen: boolean;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export default function BandMemberModal({
  member,
  selectedIndex,
  totalMembers,
  isOpen,
  onClose,
  onPrev,
  onNext,
}: BandMemberModalProps) {
  // Background scroll lock & Lenis pause
  useEffect(() => {
    if (!isOpen) return;

    const originalBodyOverflow = document.body.style.overflow;
    const originalHtmlOverflow = document.documentElement.style.overflow;

    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    // Pause Lenis smooth scroll if active
    if (typeof window !== 'undefined' && (window as any).__lenis) {
      (window as any).__lenis.stop();
    }

    return () => {
      document.body.style.overflow = originalBodyOverflow;
      document.documentElement.style.overflow = originalHtmlOverflow;

      // Resume Lenis smooth scroll
      if (typeof window !== 'undefined' && (window as any).__lenis) {
        (window as any).__lenis.start();
      }
    };
  }, [isOpen]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNext();
      if (e.key === 'ArrowLeft') onPrev();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, onNext, onPrev]);

  if (!isOpen || !member || selectedIndex === null) {
    return null;
  }

  const handlePrevClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onPrev();
  };

  const handleNextClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onNext();
  };

  const handleCloseClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onClose();
  };

  return (
    <AnimatePresence>
      <div
        data-lenis-prevent="true"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 100050,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 'clamp(0.75rem, 2vh, 1.5rem) clamp(0.75rem, 2vw, 1.5rem)',
          overscrollBehavior: 'contain',
        }}
        onWheel={(e) => e.stopPropagation()}
        onTouchMove={(e) => e.stopPropagation()}
      >
        {/* Backdrop Blur */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={handleCloseClick}
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: 'rgba(3, 3, 5, 0.88)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            touchAction: 'none',
            overscrollBehavior: 'contain',
          }}
        />

        {/* Modal Card Content */}
        <motion.div
          data-lenis-prevent="true"
          initial={{ opacity: 0, scale: 0.94, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 15 }}
          transition={{ type: 'spring', stiffness: 350, damping: 28 }}
          style={{
            position: 'relative',
            zIndex: 10,
            width: '100%',
            maxWidth: 'min(1180px, 94vw)',
            maxHeight: 'min(92vh, 840px)',
            backgroundColor: 'rgba(15, 15, 20, 0.98)',
            border: '1px solid rgba(229, 9, 20, 0.45)',
            borderRadius: '20px',
            boxShadow:
              '0 30px 90px rgba(0, 0, 0, 0.95), 0 0 50px rgba(229, 9, 20, 0.22)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            overscrollBehavior: 'contain',
          }}
          onClick={(e) => e.stopPropagation()}
          onWheel={(e) => e.stopPropagation()}
        >
          {/* Crimson Accent Top Laser Line */}
          <div
            style={{
              height: '2px',
              width: '100%',
              background:
                'linear-gradient(90deg, transparent, var(--crimson-base), transparent)',
            }}
          />

          {/* Modal Top Bar (Counter, Next/Prev, Close) */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0.85rem 1.25rem',
              borderBottom: '1px solid var(--border-subtle)',
              backgroundColor: 'rgba(10, 10, 14, 0.95)',
              flexShrink: 0,
            }}
          >
            {/* Left: Architect Index */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '0.85rem',
                  letterSpacing: '0.15em',
                  color: 'var(--crimson-base)',
                }}
              >
                ARCHITECT 0{selectedIndex + 1} / 0{totalMembers}
              </span>
              <span
                style={{
                  fontSize: '0.75rem',
                  color: 'var(--text-muted)',
                  borderLeft: '1px solid var(--border-subtle)',
                  paddingLeft: '0.75rem',
                }}
              >
                SINCE {member.joinedYear}
              </span>
            </div>

            {/* Right: Controls */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              {/* Prev Button */}
              <button
                onClick={handlePrevClick}
                aria-label="Previous member"
                style={{
                  background: 'rgba(255, 255, 255, 0.06)',
                  border: '1px solid var(--border-subtle)',
                  color: '#ffffff',
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                <ChevronLeft size={16} />
              </button>

              {/* Next Button */}
              <button
                onClick={handleNextClick}
                aria-label="Next member"
                style={{
                  background: 'rgba(255, 255, 255, 0.06)',
                  border: '1px solid var(--border-subtle)',
                  color: '#ffffff',
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                <ChevronRight size={16} />
              </button>

              {/* Close Button */}
              <button
                onClick={handleCloseClick}
                aria-label="Close modal"
                style={{
                  background: 'rgba(229, 9, 20, 0.15)',
                  border: '1px solid rgba(229, 9, 20, 0.4)',
                  color: '#ffffff',
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  marginLeft: '0.4rem',
                  transition: 'all 0.2s',
                }}
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Modal Body (Widescreen Fluid Layout) */}
          <div
            data-lenis-prevent="true"
            className="member-modal-body"
            style={{
              padding: 'clamp(1rem, 2vh, 1.6rem) clamp(1.2rem, 2.2vw, 2rem)',
              display: 'grid',
              gridTemplateColumns: 'clamp(280px, 32%, 380px) 1fr',
              gap: 'clamp(1.25rem, 2.5vw, 2.25rem)',
              alignItems: 'stretch',
              flex: '1 1 auto',
              minHeight: 0,
              overflowY: 'auto',
            }}
          >
            {/* Left: Big Stage Portrait */}
            <div
              style={{
                position: 'relative',
                width: '100%',
                height: '100%',
                minHeight: 'clamp(360px, 50vh, 520px)',
                margin: '0 auto',
                borderRadius: '16px',
                overflow: 'hidden',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                boxShadow:
                  '0 20px 45px rgba(0, 0, 0, 0.8), 0 0 30px rgba(229, 9, 20, 0.15)',
                backgroundColor: '#070709',
              }}
            >
              <Image
                src={member.image}
                alt={member.name}
                fill
                sizes="(max-width: 768px) 100vw, 400px"
                priority
                style={{
                  objectFit: 'cover',
                  objectPosition: 'center top',
                }}
              />

              {/* Gradient overlays */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background:
                    'linear-gradient(180deg, transparent 55%, rgba(5,5,6,0.92) 100%)',
                }}
              />

              {/* Instrument Badge on Photo */}
              <div
                style={{
                  position: 'absolute',
                  bottom: '0.85rem',
                  left: '0.85rem',
                  right: '0.85rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: 'rgba(5, 5, 6, 0.88)',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(229, 9, 20, 0.35)',
                  padding: '0.35rem 0.75rem',
                  borderRadius: '6px',
                }}
              >
                <span
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '0.78rem',
                    color: 'var(--crimson-base)',
                    letterSpacing: '0.12em',
                  }}
                >
                  // {member.instrument ? member.instrument.toUpperCase() : 'MUSICIAN'}
                </span>
                <span
                  style={{
                    fontSize: '0.72rem',
                    color: 'var(--text-muted)',
                  }}
                >
                  {member.role}
                </span>
              </div>
            </div>

            {/* Right: Full Biography, Creed & Equipment Arsenal */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 'clamp(0.6rem, 1.4vh, 0.95rem)',
                minWidth: 0,
                height: '100%',
              }}
            >
              <div>
                <span
                  style={{
                    color: 'var(--crimson-base)',
                    fontFamily: 'var(--font-display)',
                    fontSize: '0.8rem',
                    letterSpacing: '0.18em',
                  }}
                >
                  // OFFICIAL BAND MEMBER
                </span>

                <h2
                  className="font-display"
                  style={{
                    fontSize: 'clamp(1.75rem, 2.6vw, 2.5rem)',
                    color: '#ffffff',
                    lineHeight: 1.05,
                    margin: '0.15rem 0 0.35rem',
                  }}
                >
                  {member.name}
                </h2>

                <div
                  style={{
                    color: 'var(--text-muted)',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                  }}
                >
                  <span>{member.role}</span>
                  <span>•</span>
                  <span style={{ color: 'var(--crimson-base)' }}>
                    Member Since {member.joinedYear}
                  </span>
                </div>
              </div>

              {/* Full Unabridged Biography */}
              <div>
                <div
                  style={{
                    fontSize: '0.7rem',
                    letterSpacing: '0.15em',
                    color: 'var(--text-muted)',
                    fontFamily: 'var(--font-display)',
                    marginBottom: '0.2rem',
                  }}
                >
                  ARTIST BIOGRAPHY
                </div>
                <p
                  style={{
                    color: 'var(--text-secondary)',
                    fontSize: '0.88rem',
                    lineHeight: 1.5,
                    margin: 0,
                  }}
                >
                  {member.bio}
                </p>
              </div>

              {/* Full Signature Quote */}
              {member.quote && (
                <div
                  style={{
                    backgroundColor: 'rgba(229, 9, 20, 0.08)',
                    borderLeft: '3px solid var(--crimson-base)',
                    padding: '0.55rem 0.9rem',
                    borderRadius: '0 6px 6px 0',
                  }}
                >
                  <p
                    style={{
                      color: '#ffffff',
                      fontStyle: 'italic',
                      fontSize: '0.84rem',
                      lineHeight: 1.4,
                      margin: 0,
                    }}
                  >
                    &ldquo;{member.quote}&rdquo;
                  </p>
                </div>
              )}

              {/* Gear & Weapons Arsenal */}
              <div>
                <div
                  style={{
                    fontSize: '0.7rem',
                    letterSpacing: '0.15em',
                    color: 'var(--text-muted)',
                    fontFamily: 'var(--font-display)',
                    marginBottom: '0.35rem',
                  }}
                >
                  RIG & WEAPONS SPECIFICATIONS
                </div>
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '0.35rem',
                  }}
                >
                  {(Array.isArray(member.gear) && member.gear.length > 0
                    ? member.gear
                    : ['Custom Rigs']
                  ).map((gearItem: any, gIdx: any) => (
                    <span
                      key={gIdx}
                      style={{
                        backgroundColor: '#0a0a0f',
                        border: '1px solid rgba(255, 255, 255, 0.12)',
                        color: 'var(--text-primary)',
                        padding: '0.22rem 0.6rem',
                        fontSize: '0.74rem',
                        borderRadius: '4px',
                        letterSpacing: '0.02em',
                      }}
                    >
                      {gearItem}
                    </span>
                  ))}
                </div>
              </div>

              {/* Booking CTA Button */}
              <div
                style={{
                  marginTop: 'auto',
                  paddingTop: '0.65rem',
                  borderTop: '1px solid var(--border-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '0.75rem',
                  flexShrink: 0,
                }}
              >
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  Available for live performances & tours
                </span>
                <Link
                  href="/book"
                  onClick={handleCloseClick}
                  className="btn-primary"
                  style={{
                    padding: '0.55rem 1.35rem',
                    fontSize: '0.82rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                  }}
                >
                  BOOK CONCERT <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
