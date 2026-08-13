when i try to login just after the login happen nothing shows this error shows up , fix it 


## Error Type
Runtime error

## Error Message
Failed to connect to upstream database. Please contact Prisma support if the problem persists.


    at Promise.all (<anonymous>:1:20)
    at getProjectsForCurrentUser (lib\get-projects.ts:33:43)
    at EditorPage (app\editor\page.tsx:11:45)

## Code Frame
  31 |     (sessionClaims?.email as string | undefined) ?? null;
  32 |
> 33 |   const [ownedProjects, sharedProjects] = await Promise.all([
     |                                           ^
  34 |     // Projects owned by this user
  35 |     prisma.project.findMany({
  36 |       where: { ownerId: userId },

Next.js version: 16.3.0 (Turbopack)
