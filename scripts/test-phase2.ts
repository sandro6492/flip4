import { db, ensureTablesExist } from "../src/lib/db";

async function testPhase2() {
  console.log("=== STARTING PHASE 2 INTEGRATION TESTS ===");

  await ensureTablesExist();

  // Test User Creation
  const testEmail = `phase2_player_${Date.now()}@example.com`;
  console.log(`[Test 1] Creating test player: ${testEmail}...`);

  const user = await db.user.create({
    id: `usr_p2_${Date.now()}`,
    email: testEmail,
    name: "Phase 2 Competitor",
  });

  console.log("✔ Player user created with ID:", user.id);

  // Test 2: Get or Create Player Statistics
  console.log("[Test 2] Querying player statistics...");
  const stats = await db.playerStatistics.getOrCreate(user.id);
  if (!stats || stats.virtualCoins !== 1000 || stats.level !== 1) {
    throw new Error("Default player statistics initialization failed!");
  }
  console.log("✔ Statistics initialized: Coins =", stats.virtualCoins, "Level =", stats.level, "XP =", stats.xp);

  // Test 3: Claim Daily Reward
  console.log("[Test 3] Claiming Daily Reward...");
  const dailyResult = await db.dailyRewards.claim(user.id);
  console.log("✔ Daily Reward claimed:", dailyResult);

  const statsAfterDaily = await db.playerStatistics.findByUserId(user.id);
  if (!statsAfterDaily || statsAfterDaily.virtualCoins <= stats.virtualCoins) {
    throw new Error("Daily reward coins addition failed!");
  }
  console.log("✔ Updated Balance after daily reward:", statsAfterDaily.virtualCoins, "Coins");

  // Test 4: Add XP and Level Up Evaluation
  console.log("[Test 4] Adding 1500 XP to trigger Level Up...");
  const statsAfterXp = await db.playerStatistics.addXpAndCoins(user.id, 1500, 200);
  if (statsAfterXp.level <= 1) {
    throw new Error("Level up calculation failed!");
  }
  console.log("✔ Player leveled up! New Level:", statsAfterXp.level, "Total XP:", statsAfterXp.xp);

  // Test 5: Verify Notifications Created
  console.log("[Test 5] Checking player notifications in database...");
  const notifs = await db.notifications.findByUserId(user.id);
  if (notifs.length === 0) {
    throw new Error("Expected notifications were not created!");
  }
  console.log("✔ Notifications found:", notifs.length, "Latest:", notifs[0].title);

  // Test 6: Check Achievements
  console.log("[Test 6] Checking player achievement unlocking...");
  const achievements = await db.achievements.getUserAchievements(user.id);
  console.log("✔ Unlocked achievements count:", achievements.length);

  // Test 7: Challenges
  console.log("[Test 7] Fetching user active challenges...");
  const challenges = await db.challenges.getUserChallenges(user.id);
  if (challenges.length === 0) {
    throw new Error("No default challenges returned!");
  }
  console.log("✔ Active challenges count:", challenges.length, "First:", challenges[0].challenge?.title);

  // Test 8: Leaderboards Query
  console.log("[Test 8] Querying real database leaderboards...");
  const lbEntries = await db.leaderboards.getLeaderboard("xp", "all", 10);
  if (lbEntries.length === 0) {
    throw new Error("Leaderboard returned empty array!");
  }
  console.log("✔ Leaderboard query returned top player:", lbEntries[0].name, "Rank #1 XP:", lbEntries[0].xp);

  // Test 9: Player Settings
  console.log("[Test 9] Updating player settings in PostgreSQL...");
  const updatedSettings = await db.playerSettings.update(user.id, {
    soundVolume: 95,
    language: "es",
  });
  if (updatedSettings.soundVolume !== 95 || updatedSettings.language !== "es") {
    throw new Error("Updating player settings failed!");
  }
  console.log("✔ Player settings successfully updated in PostgreSQL:", updatedSettings.language, updatedSettings.soundVolume);

  console.log("\n=== ALL PHASE 2 INTEGRATION TESTS PASSED 100% ===");
}

testPhase2().catch((err) => {
  console.error("❌ Phase 2 test failed:", err);
  process.exit(1);
});
