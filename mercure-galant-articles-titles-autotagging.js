import "https://deno.land/std/dotenv/load.ts";

const GRIST_API_KEY = Deno.env.get("GRIST_API_KEY");
const GRIST_DOC_ID = "4NmEJA4z9EUB";
console.log("API_KEY:", GRIST_API_KEY);

const response = await fetch(
    `https://musicodb.sorbonne-universite.fr/api/docs/${GRIST_DOC_ID}/tables/MG_ARTICLES_TITLES_AUTOTAGGING/records`,
    {
        headers: {
            Authorization: `Bearer ${GRIST_API_KEY}`,
            "Content-Type": "application/json",
        }
    });

if (!response.ok) {
    throw new Error(`Error: ${response.status} ${response.statusText}`);
}

const json = await response.json();
const records = json["records"]
for (const record of records) {
    console.log(record.fields.needle)
    if (record.fields.type_d_ecrit) {
        console.log("Type d'écrit", record.fields.type_d_ecrit)
    }
    if (record.fields.forme_litteraire) {
        console.log("Forme littéraire", record.fields.forme_litteraire)
    }
    if (record.fields.genre_litteraire) {
        console.log("Genre littéraire", record.fields.genre_litteraire)
    }
    if (record.fields.mots_clefs) {
        console.log("Mots-clefs", record.fields.mots_clefs)
    }
}
