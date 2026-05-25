# Security Specification for Kosmo Games Web3 Platform

This document defines the data invariants, standard authorization boundaries, and threat vectors ("Dirty Dozen" payloads) used to design the secure Zero-Trust Firestore Security Rules.

## 1. Data Invariants

1.  **User Profile Ownership**: Access to `/users/{userId}` is permitted only if the authenticated user's `uid` matches `{userId}`. Nobody can write or read another user's profile document except for highly bounded profile lookups if necessary.
2.  **Score Verification**: Scoring entries written to `/leaderboards/{gameSlug}/scores/{scoreId}` must have their `userId` field set to the authenticated user's `uid`. Highscore entries cannot be modified or deleted once submitted (append-only ledger).
3.  **Review Integrity**: Reviews posted under `/reviews/{gameSlug}/entries/{entryId}` can only be created by signed-in users with a `userId` matching their `request.auth.uid`. A review cannot have a rating outside the boundary of 1 to 5, and the review text must be limited in size to prevent DDoS/resource exhaustion attacks.

---

## 2. The "Dirty Dozen" Threat Payloads (Vulnerability Scenarios)

These payloads describe malicious writes that MUST be rejected with `PERMISSION_DENIED`:

### Category A: Identity Spoofing & Profiling
1.  **Payload 1: Profile Stealing (Create/Overwrite others' profile)**
2.  **Payload 2: Profile Impersonation (Spoofing email/username)**
3.  **Payload 3: Unverified Write on Main Profiles**

### Category B: Highscore & Leaderboard Spoofing
4.  **Payload 4: Score Hijacking (Writing scores for other users)**
5.  **Payload 5: Score Tampering (Modifying or deleting highscores)**
6.  **Payload 6: Score Poisoning (Injecting huge inputs)**

### Category C: Review Abuse & Spamming
7.  **Payload 7: Post reviews as another user**
8.  **Payload 8: Out-of-bounds rating review**
9.  **Payload 9: Giant review content blob (Denial-of-Wallet)**

### Category D: Denial of Wallet (ID Poisoning & Structural Scrambling)
10. **Payload 10: Junk Characters as ID**
11. **Payload 11: Immutable Field Overwrite (Altering createdAt)**
12. **Payload 12: Admin Claim Spoofing**
