async function fetchDefinition(word) {
    const resp = await fetch(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`
    );

    if (resp.status === 404) return null
    if (!resp.ok) throw new Error(`Dictionary API returned ${resp.status}`)

    return resp.json()
}

const AUDIO_BASE = 'https://ssl.gstatic.com/dictionary/static/sounds/20200429';

function extractDefinition(data) {
    const entry = data[0];

    return {
        word: entry.word,
        definition: entry.meanings[0]?.definitions[0]?.definition ?? null,
        audio: `${AUDIO_BASE}/${encodeURIComponent(entry.word.toLowerCase())}--_gb_1.mp3`
    };
}

module.exports = { fetchDefinition, extractDefinition }