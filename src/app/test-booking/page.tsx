"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Play,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  ShieldCheck,
  ShieldAlert,
  Users,
  Flame,
  ArrowRight,
  Database,
  ExternalLink,
  Activity,
} from "lucide-react";

interface SimulatedUser {
  id: number;
  name: string;
  email: string;
  phone: string;
  organization: string;
  eventDate: string;
  eventType: string;
  venue: string;
  city: string;
  ip: string;
  expectedAudience: string;
}

const DEFAULT_USERS: SimulatedUser[] = [
  {
    id: 1,
    name: "Shadman Tahmid",
    email: "shadman.rockfest@biddroho.test",
    phone: "+880 1711-100001",
    organization: "Dhaka Rock Syndicate",
    eventDate: "2026-11-20",
    eventType: "Stadium Concert",
    venue: "Army Stadium",
    city: "Dhaka",
    ip: "198.51.100.101",
    expectedAudience: "15,000+",
  },
  {
    id: 2,
    name: "Nafis Ahsun",
    email: "nafis.campusgala@biddroho.test",
    phone: "+880 1711-100002",
    organization: "CU Music Society",
    eventDate: "2026-11-20", // Same date to test contention!
    eventType: "Campus Music Gala",
    venue: "University Central Field",
    city: "Chittagong",
    ip: "198.51.100.102",
    expectedAudience: "8,000",
  },
  {
    id: 3,
    name: "Tasnim Zahan",
    email: "tasnim.apexsummit@biddroho.test",
    phone: "+880 1711-100003",
    organization: "Apex Tech Global",
    eventDate: "2026-12-05",
    eventType: "Corporate Summit Gala",
    venue: "BICC Grand Ballroom",
    city: "Dhaka",
    ip: "198.51.100.103",
    expectedAudience: "2,500",
  },
  {
    id: 4,
    name: "Tanvir Rahman",
    email: "tanvir.winterfest@biddroho.test",
    phone: "+880 1711-100004",
    organization: "Sylhet Cultural Board",
    eventDate: "2026-12-18",
    eventType: "Winter Music Festival",
    venue: "District Stadium Grounds",
    city: "Sylhet",
    ip: "198.51.100.104",
    expectedAudience: "10,000",
  },
  {
    id: 5,
    name: "Farhan Ahmed",
    email: "farhan.clubshow@biddroho.test",
    phone: "+880 1711-100005",
    organization: "Indie Underground Live",
    eventDate: "2026-12-31",
    eventType: "New Year Eve Arena",
    venue: "International Convention City",
    city: "Dhaka",
    ip: "198.51.100.105",
    expectedAudience: "5,000",
  },
];

interface ExecutionResult {
  userId: number;
  userName: string;
  status: number | null;
  statusText: string;
  latencyMs: number;
  bookingId?: string;
  error?: string;
  ipUsed: string;
  timestamp: string;
}

export default function ConcurrentBookingTestPage() {
  const [users] = useState<SimulatedUser[]>(DEFAULT_USERS);
  const [testMode, setTestMode] = useState<"distributed" | "single_ip">(
    "distributed",
  );
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState<ExecutionResult[]>([]);
  const [summary, setSummary] = useState<{
    total: number;
    success: number;
    rateLimited: number;
    failed: number;
    totalDuration: number;
  } | null>(null);
  const [cleanupMessage, setCleanupMessage] = useState<string | null>(null);
  const [isCleaning, setIsCleaning] = useState(false);

  const runConcurrentTest = async () => {
    setIsRunning(true);
    setResults([]);
    setSummary(null);
    setCleanupMessage(null);

    const overallStart = performance.now();

    // Prepare all 5 concurrent requests fired at the exact same millisecond via Promise.all
    const promises = users.map(async (u): Promise<ExecutionResult> => {
      const startTime = performance.now();
      const ip = testMode === "distributed" ? u.ip : "127.0.0.1";

      try {
        const payload = {
          name: u.name,
          email: u.email,
          phone: u.phone,
          organization: u.organization,
          eventDate: u.eventDate,
          eventType: u.eventType,
          venue: u.venue,
          city: u.city,
          expectedAudience: u.expectedAudience,
          additionalInfo: `Concurrent test execution for User #${u.id} (${testMode} mode).`,
        };

        const headers: Record<string, string> = {
          "Content-Type": "application/json",
        };

        if (testMode === "distributed") {
          headers["x-forwarded-for"] = ip;
        }

        const res = await fetch("/api/book", {
          method: "POST",
          headers,
          body: JSON.stringify(payload),
        });

        const elapsed = Math.round(performance.now() - startTime);
        let data: any = {};
        try {
          data = await res.json();
        } catch {
          // empty
        }

        return {
          userId: u.id,
          userName: u.name,
          status: res.status,
          statusText:
            res.statusText ||
            (res.status === 201
              ? "Created"
              : res.status === 429
                ? "Too Many Requests"
                : "Error"),
          latencyMs: elapsed,
          bookingId: data.bookingId,
          error: data.error,
          ipUsed: ip,
          timestamp: new Date().toLocaleTimeString(),
        };
      } catch (err: any) {
        const elapsed = Math.round(performance.now() - startTime);
        return {
          userId: u.id,
          userName: u.name,
          status: null,
          statusText: "Network Exception",
          latencyMs: elapsed,
          error: err.message || "Connection failed",
          ipUsed: ip,
          timestamp: new Date().toLocaleTimeString(),
        };
      }
    });

    const settledResults = await Promise.all(promises);
    const overallDuration = Math.round(performance.now() - overallStart);

    setResults(settledResults);

    const successes = settledResults.filter((r) => r.status === 201).length;
    const rateLimits = settledResults.filter((r) => r.status === 429).length;
    const errors = settledResults.filter(
      (r) => r.status !== 201 && r.status !== 429,
    ).length;

    setSummary({
      total: settledResults.length,
      success: successes,
      rateLimited: rateLimits,
      failed: errors,
      totalDuration: overallDuration,
    });

    setIsRunning(false);
  };

  const handleCleanup = async () => {
    setIsCleaning(true);
    setCleanupMessage(null);
    try {
      const res = await fetch("/api/test/concurrent-booking", {
        method: "DELETE",
      });
      const data = await res.json();
      if (res.ok) {
        setCleanupMessage(data.message || "Test records cleaned up.");
      } else {
        setCleanupMessage(`Error: ${data.error}`);
      }
    } catch (err: any) {
      setCleanupMessage(`Error: ${err.message}`);
    } finally {
      setIsCleaning(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#0a0a0c",
        color: "#f0f0f2",
        padding: "3rem 1.5rem",
        fontFamily: "var(--font-sans, system-ui, sans-serif)",
      }}
    >
      <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
        {/* Navigation Breadcrumb */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "2rem",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.75rem",
              fontSize: "0.85rem",
              color: "#888",
            }}
          >
            <Link href="/" style={{ color: "#888", textDecoration: "none" }}>
              Home
            </Link>
            <span>/</span>
            <Link
              href="/book"
              style={{ color: "#888", textDecoration: "none" }}
            >
              Booking
            </Link>
            <span>/</span>
            <span style={{ color: "#ff2d55", fontWeight: 600 }}>
              Concurrent Booking Stress Lab
            </span>
          </div>

          <Link
            href="/admin/bookings"
            target="_blank"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.5rem",
              fontSize: "0.85rem",
              color: "#fff",
              backgroundColor: "rgba(255, 255, 255, 0.06)",
              border: "1px solid rgba(255, 255, 255, 0.12)",
              padding: "0.4rem 0.85rem",
              borderRadius: "4px",
              textDecoration: "none",
              transition: "all 0.2s ease",
            }}
          >
            <span>View Admin Bookings</span>
            <ExternalLink size={14} />
          </Link>
        </div>

        {/* Hero Title */}
        <div
          style={{
            borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
            paddingBottom: "1.5rem",
            marginBottom: "2rem",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.75rem",
              marginBottom: "0.5rem",
            }}
          >
            <span
              style={{
                backgroundColor: "rgba(255, 45, 85, 0.12)",
                color: "#ff2d55",
                fontSize: "0.75rem",
                fontWeight: 700,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                padding: "0.2rem 0.6rem",
                borderRadius: "3px",
                border: "1px solid rgba(255, 45, 85, 0.3)",
              }}
            >
              Real-Time Concurrency Test
            </span>
            <span style={{ fontSize: "0.8rem", color: "#777" }}>
              5 Simultaneous Clients vs. MongoDB
            </span>
          </div>

          <h1
            style={{
              fontSize: "2.25rem",
              fontWeight: 800,
              margin: "0 0 0.75rem 0",
              letterSpacing: "-0.02em",
            }}
          >
            Simultaneous Booking Inquiries Simulation
          </h1>
          <p
            style={{
              color: "#999",
              fontSize: "1rem",
              lineHeight: 1.6,
              maxWidth: "850px",
              margin: 0,
            }}
          >
            This scenario simulates 5 distinct users attempting to book{" "}
            <strong>BIDDROHO</strong> at the exact same millisecond using{" "}
            <code
              style={{
                color: "#ff2d55",
                background: "rgba(255,255,255,0.05)",
                padding: "2px 6px",
                borderRadius: "4px",
              }}
            >
              Promise.all()
            </code>
            . Test both distributed network inquiries and rapid burst anti-spam
            protection.
          </p>
        </div>

        {/* Configuration Matrix */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: "1.5rem",
            marginBottom: "2rem",
          }}
        >
          {/* Mode 1: Distributed Users */}
          <div
            onClick={() => !isRunning && setTestMode("distributed")}
            style={{
              padding: "1.5rem",
              backgroundColor:
                testMode === "distributed"
                  ? "rgba(255, 45, 85, 0.06)"
                  : "rgba(255, 255, 255, 0.02)",
              border: `1px solid ${testMode === "distributed" ? "#ff2d55" : "rgba(255, 255, 255, 0.08)"}`,
              borderRadius: "6px",
              cursor: isRunning ? "not-allowed" : "pointer",
              transition: "all 0.2s ease",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "0.75rem",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  color: "#ff2d55",
                  fontWeight: 700,
                }}
              >
                <Users size={20} />
                <span>Scenario A: 5 Distributed Users</span>
              </div>
              <input
                type="radio"
                name="testMode"
                checked={testMode === "distributed"}
                onChange={() => setTestMode("distributed")}
                disabled={isRunning}
              />
            </div>
            <p
              style={{
                color: "#aaa",
                fontSize: "0.85rem",
                lineHeight: 1.5,
                margin: 0,
              }}
            >
              Simulates 5 distinct promoters across different networks
              submitting booking inquiries simultaneously.
              <strong> Expected Result:</strong> All 5 inquiries succeed (
              <code style={{ color: "#00e676" }}>201 CREATED</code>) without
              race conditions, database deadlocks, or document loss.
            </p>
          </div>

          {/* Mode 2: Same IP Burst */}
          <div
            onClick={() => !isRunning && setTestMode("single_ip")}
            style={{
              padding: "1.5rem",
              backgroundColor:
                testMode === "single_ip"
                  ? "rgba(255, 179, 0, 0.06)"
                  : "rgba(255, 255, 255, 0.02)",
              border: `1px solid ${testMode === "single_ip" ? "#ffb300" : "rgba(255, 255, 255, 0.08)"}`,
              borderRadius: "6px",
              cursor: isRunning ? "not-allowed" : "pointer",
              transition: "all 0.2s ease",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "0.75rem",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  color: "#ffb300",
                  fontWeight: 700,
                }}
              >
                <ShieldAlert size={20} />
                <span>Scenario B: Single Origin Burst Flood</span>
              </div>
              <input
                type="radio"
                name="testMode"
                checked={testMode === "single_ip"}
                onChange={() => setTestMode("single_ip")}
                disabled={isRunning}
              />
            </div>
            <p
              style={{
                color: "#aaa",
                fontSize: "0.85rem",
                lineHeight: 1.5,
                margin: 0,
              }}
            >
              Simulates 5 rapid submissions from the same IP/browser window.
              <strong> Expected Result:</strong> 1st inquiry succeeds (
              <code style={{ color: "#00e676" }}>201 CREATED</code>), while the
              remaining 4 are halted with{" "}
              <code style={{ color: "#ffb300" }}>429 TOO MANY REQUESTS</code>
              by the 15-second cooldown burst rate limiter.
            </p>
          </div>
        </div>

        {/* 5 Simulated User Lineup Cards */}
        <div style={{ marginBottom: "2rem" }}>
          <h2
            style={{
              fontSize: "1rem",
              fontWeight: 700,
              color: "#ccc",
              letterSpacing: "0.05em",
              textTransform: "uppercase",
              marginBottom: "1rem",
            }}
          >
            Active Test Cohort (5 Simultaneous Inquirers)
          </h2>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "1rem",
            }}
          >
            {users.map((u) => (
              <div
                key={u.id}
                style={{
                  backgroundColor: "rgba(255, 255, 255, 0.03)",
                  border: "1px solid rgba(255, 255, 255, 0.08)",
                  padding: "1rem",
                  borderRadius: "4px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: "0.5rem",
                  }}
                >
                  <span
                    style={{
                      fontSize: "0.75rem",
                      color: "#ff2d55",
                      fontWeight: 700,
                    }}
                  >
                    USER #{u.id}
                  </span>
                  <span
                    style={{
                      fontSize: "0.7rem",
                      color: "#666",
                      fontFamily: "monospace",
                    }}
                  >
                    {testMode === "distributed" ? u.ip : "127.0.0.1"}
                  </span>
                </div>
                <div
                  style={{
                    fontWeight: 700,
                    fontSize: "0.95rem",
                    marginBottom: "0.2rem",
                  }}
                >
                  {u.name}
                </div>
                <div
                  style={{
                    color: "#888",
                    fontSize: "0.8rem",
                    marginBottom: "0.4rem",
                  }}
                >
                  {u.organization}
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.2rem",
                    fontSize: "0.75rem",
                    color: "#aaa",
                  }}
                >
                  <span>
                    📍 {u.venue}, {u.city}
                  </span>
                  <span>
                    📅 {u.eventDate} ({u.eventType})
                  </span>
                  <span>👥 {u.expectedAudience}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Controls Action Bar */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: "1rem",
            padding: "1.25rem",
            backgroundColor: "rgba(255, 255, 255, 0.03)",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            borderRadius: "6px",
            marginBottom: "2rem",
          }}
        >
          <button
            onClick={runConcurrentTest}
            disabled={isRunning}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.5rem",
              backgroundColor: isRunning ? "#555" : "#ff2d55",
              color: "#fff",
              border: "none",
              padding: "0.75rem 1.75rem",
              fontSize: "0.95rem",
              fontWeight: 700,
              borderRadius: "4px",
              cursor: isRunning ? "not-allowed" : "pointer",
              letterSpacing: "0.02em",
              transition: "background-color 0.2s",
            }}
          >
            {isRunning ? (
              <>
                <Activity size={18} className="animate-spin" />
                <span>Executing 5 Parallel Inquiries...</span>
              </>
            ) : (
              <>
                <Play size={18} fill="#fff" />
                <span>Fire 5 Simultaneous Bookings</span>
              </>
            )}
          </button>

          <button
            onClick={handleCleanup}
            disabled={isCleaning || isRunning}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.5rem",
              backgroundColor: "transparent",
              color: "#aaa",
              border: "1px solid rgba(255, 255, 255, 0.2)",
              padding: "0.75rem 1.25rem",
              fontSize: "0.9rem",
              fontWeight: 600,
              borderRadius: "4px",
              cursor: isCleaning || isRunning ? "not-allowed" : "pointer",
              transition: "all 0.2s",
            }}
          >
            <RotateCcw size={16} />
            <span>
              {isCleaning ? "Cleaning Database..." : "Clean Up Test Data"}
            </span>
          </button>

          {cleanupMessage && (
            <span
              style={{
                fontSize: "0.85rem",
                color: "#00e676",
                marginLeft: "auto",
              }}
            >
              ✔ {cleanupMessage}
            </span>
          )}
        </div>

        {/* Live Summary Metrics */}
        {summary && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: "1rem",
              marginBottom: "2rem",
            }}
          >
            <div
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.04)",
                padding: "1rem",
                borderRadius: "4px",
                border: "1px solid rgba(255, 255, 255, 0.08)",
              }}
            >
              <div
                style={{
                  fontSize: "0.75rem",
                  color: "#888",
                  textTransform: "uppercase",
                }}
              >
                Total Inquiries Fired
              </div>
              <div
                style={{
                  fontSize: "1.75rem",
                  fontWeight: 800,
                  color: "#fff",
                  marginTop: "0.25rem",
                }}
              >
                {summary.total}
              </div>
            </div>

            <div
              style={{
                backgroundColor: "rgba(0, 230, 118, 0.06)",
                padding: "1rem",
                borderRadius: "4px",
                border: "1px solid rgba(0, 230, 118, 0.3)",
              }}
            >
              <div
                style={{
                  fontSize: "0.75rem",
                  color: "#00e676",
                  textTransform: "uppercase",
                }}
              >
                Inquiries Created (201)
              </div>
              <div
                style={{
                  fontSize: "1.75rem",
                  fontWeight: 800,
                  color: "#00e676",
                  marginTop: "0.25rem",
                }}
              >
                {summary.success}
              </div>
            </div>

            <div
              style={{
                backgroundColor: "rgba(255, 179, 0, 0.06)",
                padding: "1rem",
                borderRadius: "4px",
                border: "1px solid rgba(255, 179, 0, 0.3)",
              }}
            >
              <div
                style={{
                  fontSize: "0.75rem",
                  color: "#ffb300",
                  textTransform: "uppercase",
                }}
              >
                Rate Limited (429)
              </div>
              <div
                style={{
                  fontSize: "1.75rem",
                  fontWeight: 800,
                  color: "#ffb300",
                  marginTop: "0.25rem",
                }}
              >
                {summary.rateLimited}
              </div>
            </div>

            <div
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.04)",
                padding: "1rem",
                borderRadius: "4px",
                border: "1px solid rgba(255, 255, 255, 0.08)",
              }}
            >
              <div
                style={{
                  fontSize: "0.75rem",
                  color: "#888",
                  textTransform: "uppercase",
                }}
              >
                Total Cohort Wall Time
              </div>
              <div
                style={{
                  fontSize: "1.75rem",
                  fontWeight: 800,
                  color: "#fff",
                  marginTop: "0.25rem",
                }}
              >
                {summary.totalDuration} ms
              </div>
            </div>
          </div>
        )}

        {/* Real-time Individual User Response Cards */}
        {results.length > 0 && (
          <div>
            <h2
              style={{
                fontSize: "1.1rem",
                fontWeight: 700,
                color: "#fff",
                marginBottom: "1rem",
              }}
            >
              Execution Trace Logs ({results.length} Threads Settled)
            </h2>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.75rem",
              }}
            >
              {results.map((r) => {
                const is201 = r.status === 201;
                const is429 = r.status === 429;

                return (
                  <div
                    key={r.userId}
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "1rem",
                      padding: "1rem 1.25rem",
                      backgroundColor: is201
                        ? "rgba(0, 230, 118, 0.04)"
                        : is429
                          ? "rgba(255, 179, 0, 0.04)"
                          : "rgba(255, 45, 85, 0.04)",
                      border: `1px solid ${
                        is201
                          ? "rgba(0, 230, 118, 0.3)"
                          : is429
                            ? "rgba(255, 179, 0, 0.3)"
                            : "rgba(255, 45, 85, 0.3)"
                      }`,
                      borderRadius: "4px",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.75rem",
                        minWidth: "220px",
                      }}
                    >
                      {is201 ? (
                        <CheckCircle2 size={22} color="#00e676" />
                      ) : is429 ? (
                        <ShieldAlert size={22} color="#ffb300" />
                      ) : (
                        <XCircle size={22} color="#ff2d55" />
                      )}
                      <div>
                        <div style={{ fontWeight: 700, fontSize: "0.95rem" }}>
                          User #{r.userId}: {r.userName}
                        </div>
                        <div
                          style={{
                            fontSize: "0.75rem",
                            color: "#777",
                            fontFamily: "monospace",
                          }}
                        >
                          Origin IP: {r.ipUsed}
                        </div>
                      </div>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "1rem",
                        flexWrap: "wrap",
                      }}
                    >
                      <span
                        style={{
                          backgroundColor: is201
                            ? "#00e676"
                            : is429
                              ? "#ffb300"
                              : "#ff2d55",
                          color: "#000",
                          fontSize: "0.75rem",
                          fontWeight: 800,
                          padding: "0.2rem 0.5rem",
                          borderRadius: "3px",
                          letterSpacing: "0.04em",
                        }}
                      >
                        HTTP {r.status} {r.statusText}
                      </span>

                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.35rem",
                          fontSize: "0.8rem",
                          color: "#aaa",
                        }}
                      >
                        <Clock size={14} />
                        <span>{r.latencyMs}ms</span>
                      </div>

                      {r.bookingId && (
                        <div
                          style={{
                            fontSize: "0.8rem",
                            color: "#888",
                            fontFamily: "monospace",
                          }}
                        >
                          ID:{" "}
                          <span style={{ color: "#00e676" }}>
                            {r.bookingId}
                          </span>
                        </div>
                      )}

                      {r.error && (
                        <div
                          style={{
                            fontSize: "0.8rem",
                            color: "#ffb300",
                            maxWidth: "350px",
                          }}
                        >
                          {r.error}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
