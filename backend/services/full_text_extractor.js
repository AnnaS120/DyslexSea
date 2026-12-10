const { PDFParse } = require('pdf-parse');

function formatText(text) {
    return text
        .replace(/\r\n?/g, '\n')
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


        const pages = result.pages.map((page, index) => ({
            page_number: index + 1,
            text: formatText(page.text || '')
        }));


        let fullText = pages
            .map(page => page.text)
            .join('\n\n');

     
        const doiMatch = fullText.match(
            /10\.\d{4,9}\/[-._;()/:A-Z0-9]+/i
        );

        const doi = doiMatch
            ? doiMatch[0].replace(/[.,;]+$/, '')
            : null;


        const abstractIndex = fullText.toLowerCase().search(/\babstract\b/);

        if (abstractIndex !== -1) {
            fullText = fullText.slice(abstractIndex);

   
            let remainingLength = abstractIndex;

            const updatedPages = [];

            for (const page of pages) {
                if (remainingLength >= page.text.length) {
                    remainingLength -= page.text.length + 2;
                    continue;
                }

                updatedPages.push({
                    ...page,
                    text: page.text.slice(remainingLength).trim()
                });

                remainingLength = 0;
            }

            pages.splice(0, pages.length, ...updatedPages);
        }

        return {
            doi,
            full_file: fullText,
            pages
        };

    } catch (error) {
        console.error('Error extracting PDF text:', error);
        throw error;

    } finally {
        await parser.destroy();
    }
}

module.exports = { extractText };
