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



// let dateObject = new Date(...data_flat);

// console.log('Spread:', dateObject);



async function filterDoi (data) {
    try {
        const data_message = data.message
        const authors = data_message.author.map(author => {
            return `${author.given} ${author.family}`;
        });

        const date_new = data.message.issued['date-parts'].flat();

        const date_final = date_new.length === 3
            ? date_new.map(value => String(value).padStart(2, '0')).join('-')
            : null;

        console.log(date_final);

        const data_ab = data.message.abstract  || ""
        console.log("Crossref abstract:", data.message.abstract)
        const cleanText = data_ab.replace(/<\/?[^>]+(>|$)/g, "")
            .replace(/\s+/g, " ")
            .trim();
        console.log(cleanText);

        const extract = {
            doi: data_message.DOI,
            title: data_message.title[0],
            abstract: cleanText,
            authors: authors[0],
            journal_name: data_message["container-title"][0],
            publisher: data_message.publisher,
            publication_date: date_final,
            article_url: data_message.URL
        }



    console.log(extract);
    return extract
    } catch (e) {
        console.log(e);
    }
} 

//fetchDoiData(doi)

module.exports = { fetchDoiData, filterDoi };