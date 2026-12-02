import type { ProjectExecutionRecord } from "../domain/ExecutionRecord";

export const pirDocumentKey = (period: string) => "IX. Monitoreo|pir-periodo|" + period;
export const addendumDocumentKey = (prefix: string, id: string) => prefix + "|adenda-id|" + id;

/** Preserve links uploaded by earlier versions before editing identifiers or PIR duration. */
export function migrateExecutionDocumentKeys(record: ProjectExecutionRecord): ProjectExecutionRecord {
  const links = record.documentLinks;
  const attachments = record.documentAttachments;
  const migrate = (legacy: string, stable: string) => {
    if (links && links[legacy] !== undefined) {
      if (links[stable] === undefined) links[stable] = links[legacy];
      if (links[stable] === links[legacy]) delete links[legacy];
    }
    if (attachments && attachments[legacy]) {
      if (!attachments[stable]) attachments[stable] = attachments[legacy];
      if (attachments[stable].data === attachments[legacy].data && attachments[stable].name === attachments[legacy].name) delete attachments[legacy];
    }
  };
  record.monitoring.pir.pirDocuments.forEach((period, i) => migrate("IX. Monitoreo|pir|" + i, pirDocumentKey(period.label)));
  for (const [contracts, prefix] of [[record.ugpStaff, "VI. Personal UGP"], [record.goodsAndServices, "VII. Bienes y servicios"]] as const) {
    for (const contract of contracts) {
      for (const addendum of contract.addendums || []) {
        const base = prefix + "|" + contract.id;
        migrate(base + "|adenda|" + addendum.documentCode, addendumDocumentKey(base, addendum.id));
      }
    }
  }
  return record;
}
