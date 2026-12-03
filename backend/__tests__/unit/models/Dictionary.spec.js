const { fetchDefinition, extractDefinition } = require('../../../models/Dictionary')

const sampleData = [{
    word: 'hello',
    phonetics: [{ audio: '//ssl.gstatic.com/dictionary/static/sounds/20200429/hello--_gb_1.mp3' }],
    meanings: [{ definitions: [{ definition: 'used as a greeting or to begin a phone conversation.' }] }]
}]

describe('Dictionary', () => {
    beforeEach(() => {
        global.fetch = jest.fn()
    })
    afterEach(() => jest.clearAllMocks())

    describe('fetchDefinition', () => {
        it('should return the parsed array for a specific word', async () => {
            fetch.mockResolvedValueOnce({
                ok: true,
                status: 200,
                json: async () => sampleData
            })

            const data = await fetchDefinition('hello')

            expect(fetch).toHaveBeenCalledWith('https://ssl.gstatic.com/dictionary/static/sounds/20200429/hello--_gb_1.mp3"')
            expect(Array.isArray(data)).toBe(true)
            expect(data[0]).toHaveProperty('word', 'hello')
            expect(data[0].meanings[0].definitions[0]).toHaveProperty('definition')
        })
    })

    describe('extractDefinition', () => {
    it('should return the word, first definition and a built audio URL', () => {
        expect(extractDefinition(sampleData)).toEqual({
            word: 'hello',
            definition: 'used as a greeting or to begin a phone conversation.',
            audio: 'https://ssl.gstatic.com/dictionary/static/sounds/20200429/hello--_gb_1.mp3'
        })
    })

    it('should build the audio URL from the word, lowercased', () => {
        const data = [{
            word: 'Sound',
            phonetics: [],
            meanings: [{ definitions: [{ definition: 'vibrations heard' }] }]
        }]

        expect(extractDefinition(data).audio).toBe('https://ssl.gstatic.com/dictionary/static/sounds/20200429/sound--_gb_1.mp3')
    })

    it('should URL-encode unusual characters in the word', () => {
        const data = [{
            word: 'ice cream',
            phonetics: [],
            meanings: [{ definitions: [{ definition: 'a frozen dessert' }] }]
        }]

        expect(extractDefinition(data).audio).toBe('https://ssl.gstatic.com/dictionary/static/sounds/20200429/ice%20cream--_gb_1.mp3')
    })

    it('should return audio even when the API has no phonetics', () => {
        const data = [{
            word: 'hello',
            meanings: [{ definitions: [{ definition: 'a greeting' }] }]
        }]

        expect(extractDefinition(data).audio).toBe('https://ssl.gstatic.com/dictionary/static/sounds/20200429/hello--_gb_1.mp3')
    })

    it('should return only the first definition when there are several', () => {
        const data = [{
            word: 'hello',
            meanings: [
                { definitions: [{ definition: 'first' }, { definition: 'second' }] },
                { definitions: [{ definition: 'third' }] }
            ]
        }]

        expect(extractDefinition(data).definition).toBe('first')
    })

    it('should return definition as null when there are no meanings', () => {
        const data = [{ word: 'hello', meanings: [] }]

        expect(extractDefinition(data).definition).toBeNull()
    })
})
})