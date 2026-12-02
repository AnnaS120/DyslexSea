async function fetchDefinition(word) {
    const resp = await fetch(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`
    );

    if (resp.status === 404) return null
    if (!resp.ok) throw new Error(`Dictionary API returned ${resp.status}`)

    return resp.json()
}

function extractDefinition(data) {
    const entry = data[0]

    let audio = entry.phonetics.find(p => p.audio)?.audio ?? null
    if (audio && audio.startsWith('//')) {
        audio = 'https:' + audio
    }

    return {
        word: entry.word,
        definition: entry.meanings[0]?.definitions[0]?.definition ?? null,
        audio
    }
}

module.exports = { fetchDefinition, extractDefinition }