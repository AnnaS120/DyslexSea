const { PDFParse } = require('pdf-parse');
const fs = require('fs');

async function testPDF() {
    const pdfBuffer = fs.readFileSync('./test-paper.pdf');
    const parser = new PDFParse({ data: pdfBuffer });

    try {
        // Load the PDF
        const pdf = await parser.load();

        for (let pageNumber = 1; pageNumber <= 2; pageNumber++) {
            const page = await pdf.getPage(pageNumber);
            const content = await page.getTextContent();

            console.log(`\n--- PAGE ${pageNumber} ---`);

            content.items.forEach((item) => {
                if (!item.str.trim()) return;

                console.log({
                    text: item.str,
                    font: item.fontName,
                    size: Number(item.height.toFixed(2)),
                    x: Number(item.transform[4].toFixed(2)),
                    y: Number(item.transform[5].toFixed(2)),
                    endOfLine: item.hasEOL
                });
            });
        }

        // Extract the text using your existing extractor
        const { extractText } = require('./services/full_text_extractor');

        const result = await extractText(pdfBuffer);

        console.log('\n--- STRUCTURED CONTENT (FIRST 20 ITEMS) ---');

        console.log(result.structured_content.slice(0, 20));

    } catch (error) {
        console.error('PDF formatting test failed:', error);
    } finally {
        await parser.destroy();
    }
}

testPDF();