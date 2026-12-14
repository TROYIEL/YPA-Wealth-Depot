import { createHash, randomBytes } from 'node:crypto';
import { ID, Permission, Role } from 'node-appwrite';
import { adminClient, databaseId, profilesId, publicAccount } from '@/lib/portal/appwrite';
import { findRegisteredBorrower } from '@/lib/portal/loandisk-members';
import { errorMessage, sameOrigin } from '@/lib/portal/security';

const reply = 'If your details match an eligible YPA member with a registered email, we will send an activation link. Otherwise, contact YPA to verify your details.';
const linksId = () => process.env.APPWRITE_MEMBER_LINKS_ID || 'client_member_links';
export async function POST(request: Request) {
  if (!sameOrigin(request)) return errorMessage('Invalid request origin.', 403);
  if (process.env.PORTAL_SELF_REGISTRATION_ENABLED !== 'true') return errorMessage('Online registration is not yet enabled. Please contact YPA.', 503);
  let input: { memberNumber?: unknown; email?: unknown };
  try { input = await request.json(); } catch { return errorMessage('Enter your member number and email.', 400); }
  const memberNumber = typeof input.memberNumber === 'string' ? input.memberNumber.trim() : '';
  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
  if (!/^[a-zA-Z0-9._/-]{3,80}$/.test(memberNumber) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return errorMessage('Enter a valid member number and email.', 400);
  try {
    const borrower = await findRegisteredBorrower(memberNumber, email);
    if (!borrower) return Response.json({ message: reply });
    const admin = adminClient();
    let user;
    try { user = await admin.users.create({ userId: ID.unique(), email, name: borrower.name, password: randomBytes(36).toString('base64url') }); }
    catch (error) {
      if (error && typeof error === 'object' && 'code' in error && error.code === 409) return Response.json({ message: reply });
      throw error;
    }
    const claimId = createHash('sha256').update(`${borrower.branchId}:${borrower.borrowerId}`).digest('hex').slice(0, 36);
    try {
      await admin.databases.createDocument({ databaseId: databaseId(), collectionId: linksId(), documentId: claimId, data: { branchId: borrower.branchId, memberId: borrower.borrowerId, userId: user.$id }, permissions: [] });
    } catch {
      await admin.users.delete({ userId: user.$id }).catch(() => {});
      return Response.json({ message: reply });
    }
    try {
      await admin.databases.createDocument({ databaseId: databaseId(), collectionId: profilesId(), documentId: user.$id, data: { branchId: borrower.branchId, memberId: borrower.borrowerId, email, status: 'pending' }, permissions: [Permission.read(Role.user(user.$id))] });
    } catch {
      await admin.databases.deleteDocument({ databaseId: databaseId(), collectionId: linksId(), documentId: claimId }).catch(() => {});
      await admin.users.delete({ userId: user.$id }).catch(() => {});
      return errorMessage('Registration is temporarily unavailable.', 503);
    }
    // The recipient must control the email already recorded in LoanDisk.
    await publicAccount().createRecovery({ email, url: `${new URL(request.url).origin}/client-portal/activate` });
    return Response.json({ message: reply });
  } catch {
    return errorMessage('Registration is temporarily unavailable. Please try later.', 503);
  }
}
