/**
 * Extract an opaque provider reference from a Tranzila callback / IPN body.
 * Do not assume field names until merchant docs are finalized — extend here only.
 */
export function extractProviderRefFromTranzilaPayload(
  body: Record<string, string>,
): string | null {
  void body;
  // TODO(Tranzila): map stable IPN fields once verified (e.g. index, confirmation_code).
  return null;
}
