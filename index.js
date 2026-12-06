import { exportCsv, filterLeads, stages, websiteUrl } from "./leads.js";
import { readSavedLeads, writeSavedLeads } from "./leads-storage.js";

const element = (id) => document.getElementById(id);
const list = element("leads");
const search = element("search");
const filter = element("filter");
const input = element("url");
const dialog = element("dialog");
let leads = [];

function announce(message) {
    element("status").textContent = message;
}

function refreshLeads() {
    try {
        leads = readSavedLeads(localStorage);
    } catch {
        announce("Saved links could not be read.");
    }
    render();
}

function updateLeads(update, message, { revealNewLead = false } = {}) {
    try {
        const current = readSavedLeads(localStorage);
        const next = update(current);
        if (!next) return false;

        writeSavedLeads(localStorage, next);
        leads = next;
    } catch {
        announce("Could not save the change.");
        return false;
    }

    if (revealNewLead) {
        search.value = "";
        filter.value = "";
    }

    render();
    if (revealNewLead) list.scrollTop = 0;
    announce(message);
    return true;
}

function addLead(value, title = "", source = "Link") {
    const url = websiteUrl(value);
    if (!url) {
        announce("Enter a valid HTTP or HTTPS website link.");
        return false;
    }

    return updateLeads((current) => {
        if (current.some((lead) => lead.url === url)) {
            announce(`This ${source.toLowerCase()} is already saved.`);
            return null;
        }

        return [...current, { url, title, stage: "new", savedAt: new Date().toISOString() }];
    }, `${source} saved.`, { revealNewLead: true });
}

function renderLead(lead) {
    const item = document.createElement("li");
    item.className = "lead";
    const address = websiteUrl(lead.url);
    const copy = document.createElement("div");
    copy.className = "lead-copy";
    const title = document.createElement(address ? "a" : "span");
    title.className = "lead-title";
    title.textContent = lead.title || (address ? new URL(address).hostname : lead.url);
    if (address) {
        title.href = address;
        title.target = "_blank";
        title.rel = "noopener noreferrer";
    }
    const url = document.createElement("small");
    url.textContent = lead.url;
    url.title = lead.url;
    copy.append(title, url);

    const stage = document.createElement("select");
    stage.setAttribute("aria-label", `Stage for ${title.textContent}`);
    for (const [value, label] of Object.entries(stages)) {
        stage.add(new Option(label, value));
    }
    stage.value = lead.stage;
    stage.dataset.url = lead.url;
    stage.addEventListener("change", () => {
        const nextStage = stage.value;
        const moveLead = (current) => current.map((entry) =>
            entry.url === lead.url ? { ...entry, stage: nextStage } : entry
        );
        if (!updateLeads(moveLead, `Moved to ${stages[nextStage]}.`)) {
            stage.value = lead.stage;
        } else {
            const updated = [...list.querySelectorAll("select")].find(
                (select) => select.dataset.url === lead.url
            );
            (updated ?? filter).focus();
        }
    });

    const remove = document.createElement("button");
    remove.textContent = "\u00d7";
    remove.title = "Remove link";
    remove.setAttribute("aria-label", `Remove ${title.textContent}`);
    remove.addEventListener("click", () => {
        const removeLead = (current) => current.filter((entry) => entry.url !== lead.url);
        if (updateLeads(removeLead, "Link removed.")) {
            (list.querySelector("button") ?? search).focus();
        }
    });
    item.append(copy, stage, remove);
    return item;
}

function render() {
    const counts = { new: 0, reviewing: 0, done: 0 };
    for (const lead of leads) counts[lead.stage] += 1;
    for (const stage of Object.keys(stages)) element(`${stage}-count`).textContent = counts[stage];

    const visible = filterLeads(leads, search.value, filter.value);
    list.replaceChildren(...visible.reverse().map(renderLead));
    element("total").textContent = leads.length;
    element("empty").hidden = visible.length > 0;
    element("empty").textContent = leads.length ? "No matching links." : "Save a tab or paste a link to get started.";
    element("export").disabled = leads.length === 0;
    element("export-format").disabled = leads.length === 0;
    element("clear").disabled = leads.length === 0;
}

element("add-form").addEventListener("submit", (event) => {
    event.preventDefault();
    if (addLead(input.value)) input.value = "";
});

element("save-tab").addEventListener("click", async () => {
    try {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (!tab?.url || !websiteUrl(tab.url)) {
            announce("Open a website tab to save it.");
            return;
        }
        addLead(tab.url, tab.title, "Tab");
    } catch {
        announce("The current tab could not be read.");
    }
});

search.addEventListener("input", render);
filter.addEventListener("change", render);
window.addEventListener("storage", refreshLeads);

element("export").addEventListener("click", () => {
    const anchor = document.createElement("a");
    const isText = element("export-format").value === "txt";
    const content = isText ? leads.map(({ url }) => url).join("\n") + "\n" : exportCsv(leads);
    const type = isText ? "text/plain" : "text/csv;charset=utf-8";
    anchor.href = URL.createObjectURL(new Blob([content], { type }));
    anchor.download = isText ? "My Leads.txt" : "my-leads.csv";
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(anchor.href), 1000);
    announce("Export downloaded.");
});

element("clear").addEventListener("click", () => {
    dialog.returnValue = "";
    dialog.showModal();
});
dialog.addEventListener("close", () => {
    if (dialog.returnValue === "clear" && updateLeads(() => [], "All links cleared.")) input.focus();
});

refreshLeads();
