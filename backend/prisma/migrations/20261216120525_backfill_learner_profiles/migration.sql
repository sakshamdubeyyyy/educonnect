INSERT INTO "LearnerProfile" (
    "id",
    "userId",
    "createdAt",
    "updatedAt"
)
SELECT
    gen_random_uuid()::text,
    u."id",
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
FROM "User" u
WHERE u."role" = 'STUDENT'
ON CONFLICT ("userId") DO NOTHING;