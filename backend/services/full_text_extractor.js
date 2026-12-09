const { PDFParse } = require('pdf-parse');
const fs = require('fs');
const path = require('path');

// const pdf = fs.readFileSync(
//     path.join(__dirname, 's12035-020-02259-9.pdf')
// );

function formatText(text) {
    return text
        .replace(/\r\n?/g, '\n')

        .replace(/^--\s*\d+\s+of\s+\d+\s*--$/gm, '')

        .replace(/[^\S\n]+/g, ' ')

        .replace(/ *\n */g, '\n')

        .replace(/\n{2,}/g, '\n\n')

        .replace(/(?<!\n)\n(?!\n)/g, ' ')

        .trim();
}

async function extractText(pdf) {
    const parser = new PDFParse({ data: pdf });

    try {
        const result = await parser.getText();

        let fullText = result.text;


        const doiMatch = fullText.match(
            /10\.\d{4,9}\/[-._;()/:A-Z0-9]+/i
        );

        const doi = doiMatch ? doiMatch[0] : null;

        const abstractIndex = fullText.toLowerCase().search(/\babstract\b/);

        if (abstractIndex !== -1) {
            fullText = fullText.slice(abstractIndex);
        }

        fullText = formatText(fullText);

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
//     .then(text => console.log(text.full_file.slice(0, 1000)))
//     .catch(console.error);

module.exports = { extractText };