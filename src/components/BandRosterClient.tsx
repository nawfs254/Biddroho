'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Disc,
  Maximize2,
} from 'lucide-react';
import { BandMember } from '@/lib/dataService';
import BandMemberModal from '@/components/BandMemberModal';

interface BandRosterClientProps {
  members: BandMember[];
}

export default function BandRosterClient({ members }: BandRosterClientProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const isOpen = selectedIndex !== null;
  const selectedMember = selectedIndex !== null ? members[selectedIndex] : null;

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
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === 'ArrowRight') {
        setSelectedIndex((prev) =>
          prev !== null ? (prev + 1) % members.length : 0
        );
      }
      if (e.key === 'ArrowLeft') {
        setSelectedIndex((prev) =>
          prev !== null ? (prev - 1 + members.length) % members.length : members.length - 1
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, members.length]);

  const handlePrev = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (selectedIndex === null) return;
    setSelectedIndex((prev) =>
      prev !== null ? (prev - 1 + members.length) % members.length : 0
    );
  };

  const handleNext = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (selectedIndex === null) return;
    setSelectedIndex((prev) =>
      prev !== null ? (prev + 1) % members.length : 0
    );
  };

  return (
    <>
      {/* Members Compact 2-Column Responsive Grid with Click-to-Modal */}
      {members.length > 0 ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns:
              'repeat(auto-fit, minmax(min(100%, 460px), 1fr))',
            gap: '1.25rem',
          }}
        >
          {members.map((member, index) => (
            <motion.div
              key={member.id || index}
              onClick={() => setSelectedIndex(index)}
              whileHover={{
                y: -3,
                boxShadow: '0 12px 30px rgba(0, 0, 0, 0.8), 0 0 25px rgba(229, 9, 20, 0.25)',
              }}
              whileTap={{ scale: 0.985 }}
              transition={{ duration: 0.2 }}
              className="dark-card"
              style={{
                display: 'flex',
                flexDirection: 'row',
                gap: '1.25rem',
                padding: '1rem',
                border: '1px solid var(--border-subtle)',
                borderRadius: '12px',
                background: 'rgba(13, 13, 17, 0.75)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                alignItems: 'stretch',
                cursor: 'pointer',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              {/* Compact Portrait */}
              <div
                style={{
                  position: 'relative',
                  width: 'clamp(120px, 28%, 150px)',
                  minWidth: '120px',
                  borderRadius: '8px',
                  overflow: 'hidden',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  flexShrink: 0,
                  backgroundColor: '#070709',
                }}
              >
                <Image
                  src={member.image}
                  alt={member.name}
                  fill
                  sizes="(max-width: 768px) 140px, 160px"
                  style={{
                    objectFit: 'cover',
                    objectPosition: 'center top',
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background:
                      'linear-gradient(180deg, transparent 60%, rgba(5,5,6,0.92) 100%)',
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    bottom: '0.4rem',
                    left: '0.4rem',
                    right: '0.4rem',
                    textAlign: 'center',
                    background: 'rgba(5, 5, 6, 0.88)',
                    backdropFilter: 'blur(6px)',
                    border: '1px solid var(--border-subtle)',
                    padding: '0.15rem 0.35rem',
                    fontFamily: 'var(--font-display)',
                    fontSize: '0.65rem',
                    color: '#ff6b72',
                    letterSpacing: '0.08em',
                    borderRadius: '3px',
                  }}
                >
                  SINCE {member.joinedYear}
                </div>
              </div>

              {/* Biography & Specs Column */}
              <div
                style={{
                  flex: 1,
                  minWidth: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.5rem',
                    marginBottom: '0.2rem',
                  }}
                >
                  <span
                    style={{
                      color: '#ff6b72',
                      fontFamily: 'var(--font-display)',
                      fontSize: '0.72rem',
                      letterSpacing: '0.12em',
                    }}
                  >
                    // {member.instrument.toUpperCase()}
                  </span>
                  <span
                    style={{
                      color: 'var(--text-muted)',
                      fontSize: '0.72rem',
                      fontWeight: 600,
                    }}
                  >
                    {member.role}
                  </span>
                </div>

                <h3
                  className="font-display"
                  style={{
                    fontSize: 'clamp(1.2rem, 1.6vw, 1.55rem)',
                    color: '#fff',
                    lineHeight: 1.15,
                    marginBottom: '0.3rem',
                  }}
                >
                  {member.name}
                </h3>

                <p
                  style={{
                    color: 'var(--text-secondary)',
                    fontSize: '0.82rem',
                    lineHeight: 1.45,
                    marginBottom: member.quote ? '0.4rem' : '0.6rem',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {member.bio}
                </p>

                {/* Member Quote */}
                {member.quote && (
                  <div
                    style={{
                      backgroundColor: 'rgba(229, 9, 20, 0.05)',
                      borderLeft: '2px solid var(--crimson-base)',
                      padding: '0.3rem 0.6rem',
                      marginBottom: '0.45rem',
                      borderRadius: '0 4px 4px 0',
                    }}
                  >
                    <p
                      style={{
                        color: '#eee',
                        fontStyle: 'italic',
                        fontSize: '0.74rem',
                        lineHeight: 1.35,
                        margin: 0,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      &ldquo;{member.quote}&rdquo;
                    </p>
                  </div>
                )}

                {/* Gear / Weapons & Expand indicator */}
                <div
                  style={{
                    marginTop: 'auto',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.5rem',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '0.3rem',
                      alignItems: 'center',
                    }}
                  >
                    <span
                      style={{
                        fontSize: '0.62rem',
                        color: 'var(--text-muted)',
                        fontFamily: 'var(--font-display)',
                        letterSpacing: '0.1em',
                        marginRight: '0.15rem',
                      }}
                    >
                      RIG:
                    </span>
                    {(Array.isArray(member.gear) && member.gear.length > 0
                      ? member.gear
                      : ['Custom Rigs']
                    ).slice(0, 2).map((gearItem: any, gIdx: any) => (
                      <span
                        key={gIdx}
                        style={{
                          backgroundColor: '#0a0a0e',
                          border: '1px solid var(--border-subtle)',
                          color: 'var(--text-secondary)',
                          padding: '0.12rem 0.45rem',
                          fontSize: '0.68rem',
                          borderRadius: '3px',
                        }}
                      >
                        {gearItem}
                      </span>
                    ))}
                    {member.gear && member.gear.length > 2 && (
                      <span
                        style={{
                          fontSize: '0.65rem',
                          color: 'var(--crimson-base)',
                          fontFamily: 'var(--font-display)',
                        }}
                      >
                        +{member.gear.length - 2}
                      </span>
                    )}
                  </div>

                  {/* Expand Hint */}
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.25rem',
                      fontSize: '0.7rem',
                      color: '#ff6b72',
                      fontFamily: 'var(--font-display)',
                      letterSpacing: '0.08em',
                    }}
                  >
                    EXPAND <Maximize2 size={11} />
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div
          style={{
            textAlign: 'center',
            padding: '4rem 1.5rem',
            border: '1px dashed var(--border-subtle)',
            backgroundColor: 'rgba(255, 255, 255, 0.01)',
          }}
        >
          <p
            style={{
              color: 'var(--text-muted)',
              fontSize: '1rem',
              margin: 0,
            }}
          >
            No data available
          </p>
        </div>
      )}

      {/* Interactive Member Modal */}
      <BandMemberModal
        member={selectedMember}
        selectedIndex={selectedIndex}
        totalMembers={members.length}
        isOpen={isOpen}
        onClose={() => setSelectedIndex(null)}
        onPrev={handlePrev}
        onNext={handleNext}
      />
    </>
  );
}
