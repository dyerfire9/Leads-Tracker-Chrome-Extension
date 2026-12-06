export const stages = { new: "New", reviewing: "Reviewing", done: "Done" };

export function websiteUrl(value) {
    const input = value.trim();
    if (!input || /[\s\\]/.test(input) || /^https?:(?!\/\/)/i.test(input)) return null;
    const hasScheme = /^[a-z][a-z\d+.-]*:/i.test(input);
    const hasPort = /^[^/:]+:\d+(?:[/?#]|$)/.test(input);
    try {
        const url = new URL(hasScheme && !hasPort ? input : `https://${input.replace(/^\/\//, "")}`);
        return ["http:", "https:"].includes(url.protocol) && !url.username && !url.password
            ? url.href
            : null;
    } catch {
        return null;
    }
}

export function migrateLinks(links) {
    if (!Array.isArray(links)) return [];
    const unique = new Map();
    for (const raw of links) {
        if (typeof raw !== "string" || !raw.trim()) continue;
        const url = websiteUrl(raw) ?? raw.trim();
        if (!unique.has(url)) {
            unique.set(url, { url, title: "", stage: "new", savedAt: "" });
        }
    }
    return [...unique.values()];
}

export function filterLeads(leads, search, stage) {
    const query = search.trim().toLowerCase();
    return leads.filter((lead) =>
        (!stage || lead.stage === stage) &&
        [lead.title, lead.url].some((value) => value.toLowerCase().includes(query))
    );
}

export function exportCsv(leads) {
    const rows = [
        ["Title", "URL", "Stage", "Saved at"],
        ...leads.map(({ title, url, stage, savedAt }) => [title, url, stages[stage], savedAt]),
    ];
    return rows.map((row) => row.map(escapeCsvCell).join(",")).join("\r\n") + "\r\n";
}

function escapeCsvCell(value) {
    const safeValue = /^\s*[=+@-]|^[\t\r\n]/.test(value) ? "'" + value : value;
    return '"' + safeValue.replaceAll('"', '""') + '"';
}
