import "server-only";
import type { Row } from "@libsql/client";
import { getDb } from "@/server/db";
import type { ContactItem, ContactType } from "@/lib/types";

export type ContactItemData = { type: ContactType; label: string; value: string };

function mapContactItem(row: Row): ContactItem {
  return {
    id: String(row.id),
    profileId: String(row.profile_id),
    type: String(row.type) as ContactType,
    label: String(row.label),
    value: String(row.value),
    position: Number(row.position),
    createdAt: String(row.created_at),
  };
}

export async function listContactItems(profileId: string): Promise<ContactItem[]> {
  const rs = await getDb().execute({
    sql: "SELECT * FROM contact_items WHERE profile_id = ? ORDER BY position, created_at",
    args: [profileId],
  });
  return rs.rows.map(mapContactItem);
}

export async function getContactItem(profileId: string, id: string): Promise<ContactItem | null> {
  const rs = await getDb().execute({
    sql: "SELECT * FROM contact_items WHERE id = ? AND profile_id = ?",
    args: [id, profileId],
  });
  const row = rs.rows[0];
  return row ? mapContactItem(row) : null;
}

export async function createContactItem(
  profileId: string,
  data: ContactItemData,
): Promise<ContactItem> {
  const next = await getDb().execute({
    sql: "SELECT COALESCE(MAX(position), -1) + 1 AS next_position FROM contact_items WHERE profile_id = ?",
    args: [profileId],
  });
  const position = Number(next.rows[0]?.next_position ?? 0);
  const item: ContactItem = {
    id: crypto.randomUUID(),
    profileId,
    type: data.type,
    label: data.label,
    value: data.value,
    position,
    createdAt: new Date().toISOString(),
  };
  await getDb().execute({
    sql: "INSERT INTO contact_items (id, profile_id, type, label, value, position, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
    args: [item.id, item.profileId, item.type, item.label, item.value, item.position, item.createdAt],
  });
  return item;
}

export async function updateContactItem(
  profileId: string,
  id: string,
  data: ContactItemData,
): Promise<ContactItem | null> {
  const rs = await getDb().execute({
    sql: "UPDATE contact_items SET type = ?, label = ?, value = ? WHERE id = ? AND profile_id = ?",
    args: [data.type, data.label, data.value, id, profileId],
  });
  if (rs.rowsAffected === 0) return null;
  return getContactItem(profileId, id);
}

export async function deleteContactItem(profileId: string, id: string): Promise<boolean> {
  const rs = await getDb().execute({
    sql: "DELETE FROM contact_items WHERE id = ? AND profile_id = ?",
    args: [id, profileId],
  });
  return rs.rowsAffected > 0;
}

export async function reorderContactItems(profileId: string, ids: string[]): Promise<ContactItem[]> {
  await getDb().batch(
    ids.map((id, index) => ({
      sql: "UPDATE contact_items SET position = ? WHERE id = ? AND profile_id = ?",
      args: [index, id, profileId],
    })),
    "write",
  );
  return listContactItems(profileId);
}
