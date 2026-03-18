import "https://deno.land/std/dotenv/load.ts";

const GRIST_API_KEY = Deno.env.get("GRIST_API_KEY");
const GRIST_DOC_ID = "4NmEJA4z9EUB";

const rulesResponse = await fetch(
    `https://musicodb.sorbonne-universite.fr/api/docs/${GRIST_DOC_ID}/tables/MG_ARTICLES_TITLES_AUTOTAGGING/records`,
    {
        headers: {
            Authorization: `Bearer ${GRIST_API_KEY}`,
            "Content-Type": "application/json",
        }
    });

if (!rulesResponse.ok) {
    throw new Error(`Error: ${rulesResponse.status} ${rulesResponse.statusText}`);
}

const articlesResponse = await fetch(
    `https://musicodb.sorbonne-universite.fr/api/docs/${GRIST_DOC_ID}/tables/MG_ARTICLES/records`,
    {
        headers: {
            Authorization: `Bearer ${GRIST_API_KEY}`,
            "Content-Type": "application/json",
        }
    });

if (!articlesResponse.ok) {
    throw new Error(`Error: ${articlesResponse.status} ${articlesResponse.statusText}`);
}

const rulesResponseJson = await rulesResponse.json();
const rulesRecords = rulesResponseJson["records"]
const articlesResponseJson = await articlesResponse.json();
const articlesRecords = articlesResponseJson["records"]

const rules = {}

for (const ruleRecord of rulesRecords) {
    const needle = ruleRecord.fields.needle.toLowerCase().trim();
    if (ruleRecord.fields.type_d_ecrit) {
        rules[needle] = { "type_d_ecrit_auto": ruleRecord.fields.type_d_ecrit }
    }
    if (ruleRecord.fields.forme_litteraire) {
        rules[needle] = { "forme_litteraire_auto": ruleRecord.fields.forme_litteraire }
    }
    if (ruleRecord.fields.genre_litteraire) {
        rules[needle] = { "genre_litteraire_auto": ruleRecord.fields.genre_litteraire }
    }
    if (ruleRecord.fields.mots_clefs) {
        rules[needle] = { "mots_clefs_auto": ruleRecord.fields.mots_clefs }
    }
}

for (const articleRecord of articlesRecords) {
    const titles = [
        articleRecord.fields.E35_titre_courant.toLowerCase(),
        articleRecord.fields.E35_titre_paratexte.toLowerCase(),
        articleRecord.fields.E35_titre_forge.toLowerCase()
    ].join(" ").replace(/\r?\n/g, "").trim();
    for (const [needle, target] of Object.entries(rules)) {
        if (titles.includes(needle)) {
            if (target.type_d_ecrit_auto) {
                await writeValue(articleRecord.id, "type_d_ecrit_auto", target.type_d_ecrit_auto)
            }
            if (target.forme_litteraire_auto) {
                await writeValue(articleRecord.id, "forme_litteraire_auto", target.forme_litteraire_auto)
            }
            if (target.genre_litteraire_auto) {
                await writeValue(articleRecord.id, "genre_litteraire_auto", target.genre_litteraire_auto)
            }
            if (target.mots_clefs_auto) {
                await writeValue(articleRecord.id, "mots_clefs_auto", target.mots_clefs_auto)
            }
        }
    }
}

async function writeValue(id, column, value) {
    const response = await fetch(
        `https://musicodb.sorbonne-universite.fr/api/docs/${GRIST_DOC_ID}/tables/MG_ARTICLES/records`,
        {
            method: "PATCH",
            headers: {
                "Authorization": `Bearer ${GRIST_API_KEY}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                records: [
                    {
                        id,
                        fields: {
                            [column]: value
                        },
                    },
                ],
            }),
        }
    );

    if (!response.ok) {
        throw new Error(`Error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
}