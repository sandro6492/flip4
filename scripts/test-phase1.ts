import { db, ensureTablesExist } from "../src/lib/db";
import bcrypt from "bcryptjs";

async function testPhase1() {
  console.log("=== STARTING PHASE 1 INTEGRATION TESTS ===");

  await ensureTablesExist();

  // Test 1: User Registration
  const testEmail = `test_${Date.now()}@example.com`;
  const testPassword = "Password123!";
  const hashedPassword = await bcrypt.hash(testPassword, 12);

  console.log(`[Test 1] Creating user: ${testEmail}...`);
  const user = await db.user.create({
    id: `usr_${Date.now()}`,
    email: testEmail,
    name: "Test Runner",
    password: hashedPassword,
  });

  console.log("✔ User created successfully:", user.id, user.email, "EmailVerified:", user.emailVerified);

  // Test 2: Find User
  console.log("[Test 2] Querying user from PostgreSQL database...");
  const foundUser = await db.user.findUnique({ where: { email: testEmail } });
  if (!foundUser || foundUser.id !== user.id) {
    throw new Error("Failed to find created user in database!");
  }
  console.log("✔ Query user passed.");

  // Test 3: Password Verification
  console.log("[Test 3] Verifying bcrypt password...");
  if (!foundUser.password) throw new Error("User password is null");
  const isMatch = await bcrypt.compare(testPassword, foundUser.password);
  if (!isMatch) {
    throw new Error("Password verification failed!");
  }
  console.log("✔ Password match verified.");

  // Test 4: Email Verification Token
  console.log("[Test 4] Generating Email Verification Token...");
  const token = `token_${Date.now()}`;
  const evt = await db.emailVerificationToken.create({
    id: `evt_${Date.now()}`,
    email: testEmail,
    token,
    expires: new Date(Date.now() + 3600000),
  });

  console.log("✔ Email Verification Token created:", evt.token);

  const foundToken = await db.emailVerificationToken.findByToken(token);
  if (!foundToken || foundToken.email !== testEmail) {
    throw new Error("Verification token retrieval failed!");
  }
  console.log("✔ Verification token retrieved successfully.");

  // Update user email_verified
  await db.user.update({
    where: { id: user.id },
    data: { emailVerified: new Date() },
  });

  const verifiedUser = await db.user.findUnique({ where: { id: user.id } });
  if (!verifiedUser || !verifiedUser.emailVerified) {
    throw new Error("Updating emailVerified failed!");
  }
  console.log("✔ User email verified successfully at:", verifiedUser.emailVerified);

  // Test 5: Password Reset Token
  console.log("[Test 5] Testing Password Reset Flow...");
  const resetTokenStr = `prt_${Date.now()}`;
  const prt = await db.passwordResetToken.create({
    id: `prt_id_${Date.now()}`,
    email: testEmail,
    token: resetTokenStr,
    expires: new Date(Date.now() + 3600000),
  });

  const foundPrt = await db.passwordResetToken.findByToken(resetTokenStr);
  if (!foundPrt || foundPrt.email !== testEmail) {
    throw new Error("Password reset token retrieval failed!");
  }

  const newHashedPassword = await bcrypt.hash("NewPassword123!", 12);
  await db.user.update({
    where: { id: user.id },
    data: { password: newHashedPassword },
  });

  const updatedPasswordUser = await db.user.findUnique({ where: { id: user.id } });
  if (!updatedPasswordUser || !updatedPasswordUser.password) throw new Error("Updated user missing password");
  const isNewPasswordValid = await bcrypt.compare("NewPassword123!", updatedPasswordUser.password);
  if (!isNewPasswordValid) {
    throw new Error("Password reset failed!");
  }
  console.log("✔ Password successfully reset and verified.");

  console.log("\n=== ALL PHASE 1 INTEGRATION TESTS PASSED 100% ===");
}

testPhase1().catch((err) => {
  console.error("❌ Phase 1 test failed:", err);
  process.exit(1);
});
