const doi = "10.1007/s12035-020-02259-9"

async function fetchDoiData(doi) {
    try {
        const resp = await fetch(`https://api.crossref.org/works/doi/${doi}`);

        if (resp.ok) {
            const data = await resp.json();
            return data
        } else {
            throw "Error: http status code = " + resp.status;
        }
    } catch (e) {
        console.log(e);
    }
}

fetchDoiData(doi)