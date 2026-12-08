const {fetchDoiData, filterDoi} = require('../../../services/doi_extractor')

// api request
describe('fetchDoiData', () => {

    beforeEach(() => {
        jest.spyOn(global, 'fetch')
    })

    afterEach(() => {
        jest.restoreAllMocks()
    })

    it('should retrieve the article data from the DOI', async() => {
        const mockDoi = '10.1007/s12035-020-02259-9'

        const mockData = {
            message: {
                DOI: mockDoi,
                title: ['Example Research Article']
            }
        }
       
        global.fetch.mockResolvedValueOnce({
            ok: true,
            status: 200,
            json: jest.fn().mockResolvedValueOnce(mockData)
        })

        const result = await fetchDoiData(mockDoi)

        expect(result).toEqual(mockData)

        expect(global.fetch).toHaveBeenCalledTimes(1)
        expect(global.fetch).toHaveBeenCalledWith(`https://api.crossref.org/works/doi/${mockDoi}`)

    })
    it('should handle an unsuccessful HTTP response', async () => {
    const mockDoi = '10.1007/s12035-020-02259-9';

    global.fetch.mockResolvedValueOnce({
        ok: false,
        status: 404
    });

    const result = await fetchDoiData(mockDoi);

    expect(result).toBeUndefined();

    expect(global.fetch).toHaveBeenCalledWith(
        `https://api.crossref.org/works/doi/${mockDoi}`
    );
});

it('should handle a failed API request', async () => {
    const mockDoi = '10.1007/s12035-020-02259-9';

    global.fetch.mockRejectedValueOnce(
        new Error('Network error')
    );

    const result = await fetchDoiData(mockDoi);

    expect(result).toBeUndefined();
    expect(global.fetch).toHaveBeenCalledTimes(1);
});

})

describe('filterDoi', () => {

        const mockData = {
        message: {
            DOI: '10.1007/s12035-020-02259-9',
            title: ['Example Research Article'],
            abstract: '<p>Example abstract</p>',
            author: [
                {
                    given: 'Example',
                    family: 'Author'
                }
            ],
            'container-title': ['Molecular Neurobiology'],
            publisher: 'Springer',
            issued: {
                'date-parts': [[2021, 1, 2]]
            },
            URL: 'https://doi.org/10.1007/s12035-020-02259-9'
        }
    }
    it('should filter data from the DOI', async() => {
                const result = await filterDoi(mockData)

        // Assert
        expect(result).toEqual({
            doi: '10.1007/s12035-020-02259-9',
            title: 'Example Research Article',
            abstract: 'Example abstract',
            authors: 'Example Author',
            journal_name: 'Molecular Neurobiology',
            publisher: 'Springer',
            publication_date: '2021-01-02',
            article_url: 'https://doi.org/10.1007/s12035-020-02259-9'
        })
    })
    
})