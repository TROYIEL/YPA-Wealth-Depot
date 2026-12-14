import 'server-only';

type Borrower = {
  borrower_id: string | number;
  borrower_unique_number?: string | number;
  borrower_email?: string;
  borrower_firstname?: string;
  borrower_lastname?: string;
};
export type VerifiedBorrower = { borrowerId: string; branchId: string; email: string; name: string };

// The Auth Code and Public Key belong to the server, never to a form or browser bundle.
export async function findRegisteredBorrower(memberNumber: string, email: string): Promise<VerifiedBorrower | null> {
  const publicKey = process.env.LOANDISK_PUBLIC_KEY;
  const authCode = process.env.LOANDISK_AUTH_CODE;
  const branches = (process.env.LOANDISK_BRANCH_IDS || '').split(',').map(value => value.trim()).filter(Boolean);
  if (!publicKey || !authCode || !branches.length) throw new Error('LoanDisk registration is not configured');
  if (branches.length > 20 || branches.some(id => !/^\d+$/.test(id))) throw new Error('Invalid branch configuration');
  const matches: VerifiedBorrower[] = [];
  for (const branchId of branches) {
    const url = new URL(`https://api-main.loandisk.com/${encodeURIComponent(publicKey)}/${branchId}/borrower/borrower_unique_number/${encodeURIComponent(memberNumber)}`);
    const response = await fetch(url, {
      method: 'GET',
      headers: { Authorization: `Basic ${authCode}`, Accept: 'application/json' },
      cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(8000),
    });
    if (response.status === 404) continue;
    if (!response.ok) throw new Error('LoanDisk lookup failed');
    const payload: unknown = await response.json();
    if (!payload || typeof payload !== 'object' || !('response' in payload)) throw new Error('Unexpected LoanDisk response');
    const result = (payload as { response: { Results?: unknown[] } }).response;
    if (!result || !Array.isArray(result.Results)) throw new Error('Unexpected LoanDisk response');
    for (const item of result.Results) {
      if (!item || typeof item !== 'object') continue;
      const borrower = item as Borrower;
      if (String(borrower.borrower_unique_number ?? '').trim() !== memberNumber || borrower.borrower_email?.trim().toLowerCase() !== email || !borrower.borrower_id) continue;
      matches.push({ borrowerId: String(borrower.borrower_id), branchId, email, name: [borrower.borrower_firstname, borrower.borrower_lastname].filter(Boolean).join(' ').slice(0, 128) || 'YPA Member' });
    }
  }
  // A duplicate across branches requires manual verification by staff.
  return matches.length === 1 ? matches[0] : null;
}
