const Files = require('../../../models/Files')
const db = require('../../../database/connect')

describe ('Files', () => {
    beforeEach(() => jest.clearAllMocks())
    afterAll(() => jest.resetAllMocks())

    const mockFiles = {
                file_id: 1,
                user_id: 1,
                doi: '10.1007/s12035-020-02259-9',
                title: 'Example Research Article',
                abstract: 'Example abstract',
                authors: 'Altin Kocinaj',
                journal_name: 'Molecular Neurobiology',
                publisher: 'Springer',
                publication_date: '2021-01-02',
                article_url: 'https://doi.org/10.1007/s12035-020-02259-9',
                full_file: 'Example extracted PDF text',
                summary: null,
                color: null
    }

    describe('constructor', () => {
        it('should create a new File instance', () => {
            const result = new Files(mockFiles);
            expect(result).toBeInstanceOf(Files);
            expect(result).toMatchObject(mockFiles);
        });
    });

})