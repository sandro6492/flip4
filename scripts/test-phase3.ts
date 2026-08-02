import { db, ensureTablesExist } from "../src/lib/db";
import { GameService } from "../src/lib/services/game-service";

async function testPhase3() {
  console.log("=== STARTING PHASE 3 GAME ENGINE INTEGRATION TESTS ===");

  await ensureTablesExist();

  // Test 1: Register Player
  const testEmail = `phase3_gamer_${Date.now()}@example.com`;
  console.log(`[Test 1] Registering player: ${testEmail}...`);

  const user = await db.user.create({
    id: `usr_p3_${Date.now()}`,
    email: testEmail,
    name: "Game Engine Tester",
  });

  const initialStats = await db.playerStatistics.getOrCreate(user.id);
  console.log("✔ Initial Virtual Balance:", initialStats.virtualCoins, "Coins");

  // Test 2: Start Game Session
  console.log("[Test 2] Starting Game Session ('flip4_classic', wager = 100)...");
  const startResult = await GameService.startGame({
    userId: user.id,
    gameCode: "flip4_classic",
    wagerAmount: 100,
  });

  if (startResult.remainingCoins !== initialStats.virtualCoins - 100) {
    throw new Error("Wager deduction failed!");
  }
  console.log("✔ Game Session started successfully! ID:", startResult.session.id);
  console.log("✔ Balance after wager deduction:", startResult.remainingCoins, "Coins");

  // Test 3: End Game Session (Outcome: WIN, Payout = 200)
  console.log("[Test 3] Ending Game Session with WIN outcome...");
  const endResult = await GameService.endGame({
    sessionId: startResult.session.id,
    outcome: "WIN",
    winAmount: 200,
    score: 1500,
    details: "Connect-4 in a row formed on column 4.",
  });

  console.log("✔ Game Session completed!");
  console.log("✔ Payout received:", endResult.winAmount, "Coins | XP Earned:", endResult.xpEarned);
  console.log("✔ Updated Balance:", endResult.updatedStats.virtualCoins, "Coins");

  // Test 4: Verify History & Results Saved in PostgreSQL
  console.log("[Test 4] Verifying GameHistory in database...");
  const history = await db.gameHistory.findByUserId(user.id);
  if (history.length === 0) {
    throw new Error("GameHistory not saved in database!");
  }
  console.log("✔ GameHistory retrieved:", history[0].id, "Outcome =", history[0].outcome);

  // Test 5: Player Analytics
  console.log("[Test 5] Querying Game Analytics...");
  const analytics = await GameService.getPlayerAnalytics(user.id);
  if (analytics.gamesPlayed !== 1 || analytics.wins !== 1 || analytics.winRate !== 100) {
    throw new Error("Game Analytics calculations incorrect!");
  }
  console.log("✔ Analytics calculated:", analytics.winRate, "% Win Rate | Games Played =", analytics.gamesPlayed);

  // Test 6: Admin History Query
  console.log("[Test 6] Testing Admin History query...");
  const adminHist = await db.gameHistory.getAdminHistory(1, 10);
  if (adminHist.total === 0) {
    throw new Error("Admin history query failed!");
  }
  console.log("✔ Admin History Total Completed Sessions =", adminHist.total);

  console.log("\n=== ALL PHASE 3 INTEGRATION TESTS PASSED 100% ===");
}

testPhase3().catch((err) => {
  console.error("❌ Phase 3 test failed:", err);
  process.exit(1);
});
