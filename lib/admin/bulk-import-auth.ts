
export function getBulkImportAdminIds(): string[] {
  return (process.env.TNA_ADMIN_USER_IDS ?? "")
    .split(/[,\n]/)
    .map((id) => id.trim())
    .filter(Boolean);
}

export function isBulkImportAdmin(userId: string): boolean {
  const allowedIds = getBulkImportAdminIds();

  return allowedIds.includes(userId);
}

export function isBulkImportAdminConfigured(): boolean {
  return getBulkImportAdminIds().length > 0;
}
