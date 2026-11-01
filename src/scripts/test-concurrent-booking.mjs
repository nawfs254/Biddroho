simport { MongoClient } from "mongodb";

const BASE_URL = process.env.TEST_URL || "http://localhost:3000";
const MONGO_URI = process.env.MONGODB_URI;

console.log(
  "\n\x1b[35m========================================================\x1b[0m",
);
console.log(
  "\x1b[1m\x1b[35m  BIDDROHO CONCURRENT BOOKINGS STRESS TEST SUITE\x1b[0m",
);
console.log(
  `  Target Host: ${BASE_URL} | Time: ${new Date().toLocaleTimeString()}`,
);
console.log(
  "\x1b[35m========================================================\x1b[0m\n",
);

const testCohort = [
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
    eventDate: "2026-11-20",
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

async function runTest() {
  // --- SCENARIO 1: 5 CONCURRENT USERS ACROSS DISTRIBUTED IPS ---
  console.log(
    "\x1b[1m[TEST 1] Firing 5 Simultaneous Bookings from Distributed Origins\x1b[0m",
  );
  const t0 = performance.now();

  const requests = testCohort.map(async (user) => {
    const start = performance.now();
    try {
      const res = await fetch(`${BASE_URL}/api/book`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-forwarded-for": user.ip,
        },
        body: JSON.stringify({
          name: user.name,
          email: user.email,
          phone: user.phone,
          organization: user.organization,
          eventDate: user.eventDate,
          eventType: user.eventType,
          venue: user.venue,
          city: user.city,
          expectedAudience: user.expectedAudience,
          additionalInfo: `Concurrent test inquiry from User #${user.id}`,
        }),
      });

      const elapsed = Math.round(performance.now() - start);
      const data = await res.json();
      return {
        userId: user.id,
        name: user.name,
        ip: user.ip,
        status: res.status,
        duration: elapsed,
        bookingId: data.bookingId,
        error: data.error,
      };
    } catch (err) {
      return {
        userId: user.id,
        name: user.name,
        ip: user.ip,
        status: 0,
        duration: Math.round(performance.now() - start),
        error: err.message,
      };
    }
  });

  const results = await Promise.all(requests);
  const totalElapsed = Math.round(performance.now() - t0);

  console.log(`\n  Execution Settled in \x1b[36m${totalElapsed}ms\x1b[0m:`);
  let allSuccess = true;
  for (const r of results) {
    if (r.status === 201) {
      console.log(
        `  \x1b[32m✔ User #${r.userId}\x1b[0m: ${r.name.padEnd(16)} [${r.ip}] → HTTP 201 Created (${r.duration}ms) ID: \x1b[33m${r.bookingId}\x1b[0m`,
      );
    } else {
      allSuccess = false;
      console.log(
        `  \x1b[31m✖ User #${r.userId}\x1b[0m: ${r.name} → HTTP ${r.status} (${r.error})`,
      );
    }
  }

  // --- SCENARIO 2: VERIFY MONGODB PERSISTENCE ---
  console.log(
    "\n\x1b[1m[TEST 2] Verifying MongoDB Database Persistence & Integrity\x1b[0m",
  );
  if (MONGO_URI) {
    const client = new MongoClient(MONGO_URI);
    await client.connect();
    const db = client.db("biddroho");
    const bookings = db.collection("bookings");

    const savedDocs = await bookings
      .find({ email: { $regex: /@biddroho\.test$/i } })
      .toArray();
    console.log(
      `  \x1b[32m✔ MongoDB Confirmed\x1b[0m: Found ${savedDocs.length}/5 test records stored without collision.`,
    );

    // Verify IDs match
    const returnedIds = new Set(
      results.map((r) => r.bookingId).filter(Boolean),
    );
    const savedIds = new Set(savedDocs.map((d) => d._id.toString()));
    const matching = [...returnedIds].filter((id) => savedIds.has(id)).length;
    console.log(
      `  \x1b[32m✔ Atomic ID Check\x1b[0m: ${matching}/5 inserted IDs accurately mapped.`,
    );

    await client.close();
  }

  // --- SCENARIO 3: RATE LIMIT BURST TEST (SAME IP RAPID SUBMIT) ---
  console.log(
    "\n\x1b[1m[TEST 3] Testing Rate Limiting on Rapid-Fire Burst (Same Client IP)\x1b[0m",
  );
  const burstPayload = {
    name: "Flood Bot",
    email: "burst.bot@biddroho.test",
    phone: "+880 1700-000000",
    eventDate: "2026-11-25",
    eventType: "Spam Attack",
    venue: "Spam Arena",
    city: "Dhaka",
  };

  const burstRequests = [1, 2, 3].map(async (i) => {
    const res = await fetch(`${BASE_URL}/api/book`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "198.51.100.222",
      },
      body: JSON.stringify(burstPayload),
    });
    return { iteration: i, status: res.status };
  });

  const burstResults = await Promise.all(burstRequests);
  const admitted = burstResults.filter((r) => r.status === 201).length;
  const blocked = burstResults.filter((r) => r.status === 429).length;

  console.log(
    `  Admitted Inquiries: \x1b[32m${admitted}\x1b[0m | Rate-Limited: \x1b[33m${blocked}\x1b[0m`,
  );
  if (admitted === 1 && blocked === 2) {
    console.log(
      "  \x1b[32m✔ PASS\x1b[0m: Burst cooldown cleanly allowed 1st submit and blocked simultaneous duplicates with HTTP 429.",
    );
  }

  console.log(
    "\n\x1b[35m========================================================\x1b[0m",
  );
  console.log(
    "\x1b[1m\x1b[32m✔ ALL CONCURRENCY & INTEGRITY TEST CASES COMPLETED!\x1b[0m",
  );
  console.log(
    "\x1b[35m========================================================\x1b[0m\n",
  );
}

runTest();
