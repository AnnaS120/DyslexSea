const { PDFParse } = require('pdf-parse');
const fs = require('fs');
const path = require('path');

// const pdf = fs.readFileSync(
//     path.join(__dirname, 's12035-020-02259-9.pdf')
// );

async function extractText(pdf) {
    const parser = new PDFParse({ data: pdf });

    try {
        const result = await parser.getText();

        const fullText = result.text;

        const doiMatch = fullText.match(
            /10\.\d{4,9}\/[-._;()/:A-Z0-9]+/i
        );

        const doi = doiMatch ? doiMatch[0] : null;

        return {
            doi: doi,
            full_file: fullText
        };

    } catch (e) {
        console.log(e);
        throw e;

    } finally {
        await parser.destroy();
    }
}

// extractText(pdf)
//     .then(text => console.log(text))
//     .catch(console.error);

module.exports = { extractText };