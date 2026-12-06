import { migrateLinks, stages } from "./leads.js";

const storageKey = "leads.v2";
const legacyKey = "myLeads";

export function readSavedLeads(storage) {
    const current = storage.getItem(storageKey);
    if (current === null) {
        return migrateLinks(JSON.parse(storage.getItem(legacyKey)));
    }

    const leads = JSON.parse(current);
    if (!Array.isArray(leads) || !leads.every(isLead)) {
        throw new TypeError("Invalid saved leads");
    }

    return leads;
}

export function writeSavedLeads(storage, leads) {
    storage.setItem(storageKey, JSON.stringify(leads));
}

function isLead(lead) {
    return (
        lead !== null &&
        typeof lead === "object" &&
        typeof lead.url === "string" &&
        typeof lead.title === "string" &&
        typeof lead.savedAt === "string" &&
        Object.hasOwn(stages, lead.stage)
    );
}
