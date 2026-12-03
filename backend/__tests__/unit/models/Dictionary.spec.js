const Dictionary = require('../../../models/Dictionary')

const sampleData = [{
    word: 'hello',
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

            const data = await Dictionary.fetchDefinition('hello')

            expect(fetch).toHaveBeenCalledWith('https://api.dictionaryapi.dev/api/v2/entries/en/hello')
            expect(Array.isArray(data)).toBe(true)
            expect(data[0]).toHaveProperty('word', 'hello')
            expect(data[0].meanings[0].definitions[0]).toHaveProperty('definition')
        })

        it('should return null when the word is not found', async () => {
            fetch.mockResolvedValueOnce({ ok: false, status: 404 })

            await expect(Dictionary.fetchDefinition('asdfghjk')).resolves.toBeNull()
        })

        it('should throw on other error statuses', async () => {
            fetch.mockResolvedValueOnce({ ok: false, status: 500 })

            await expect(Dictionary.fetchDefinition('hello')).rejects.toThrow('Dictionary API returned 500')
        })
    })

    describe('extractDefinition', () => {
        it('should return the word, first definition and a built audio URL', () => {
            expect(Dictionary.extractDefinition(sampleData)).toEqual({
                word: 'hello',
                definition: 'used as a greeting or to begin a phone conversation.',
                audio: 'https://ssl.gstatic.com/dictionary/static/sounds/20200429/hello--_gb_1.mp3'
            })
        })

        it('should build the audio URL from the word, lowercased', () => {
            const data = [{
                word: 'Sound',
                meanings: [{ definitions: [{ definition: 'vibrations heard' }] }]
            }]

            expect(Dictionary.extractDefinition(data).audio)
                .toBe('https://ssl.gstatic.com/dictionary/static/sounds/20200429/sound--_gb_1.mp3')
        })

        it('should URL-encode unusual characters in the word', () => {
            const data = [{
                word: 'ice cream',
                meanings: [{ definitions: [{ definition: 'a frozen dessert' }] }]
            }]

            expect(Dictionary.extractDefinition(data).audio)
                .toBe('https://ssl.gstatic.com/dictionary/static/sounds/20200429/ice%20cream--_gb_1.mp3')
        })

        it('should return only the first definition when there are several', () => {
            const data = [{
                word: 'hello',
                meanings: [
                    { definitions: [{ definition: 'first' }, { definition: 'second' }] },
                    { definitions: [{ definition: 'third' }] }
                ]
            }]

            expect(Dictionary.extractDefinition(data).definition).toBe('first')
        })

        it('should return definition as null when there are no meanings', () => {
            const data = [{ word: 'hello', meanings: [] }]

            expect(Dictionary.extractDefinition(data).definition).toBeNull()
        })
    })
})