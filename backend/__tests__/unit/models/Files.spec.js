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
                full_text: 'Example extracted PDF text',
                summary: 'sum',
                color: null,
                pdf_path: '1/example-uuid.pdf',
                original_filename: 'example.pdf'

    }

    describe('constructor', () => {
        it('should create a new File instance', () => {
            const result = new Files(mockFiles);
            expect(result).toBeInstanceOf(Files);
            expect(result).toMatchObject(mockFiles);
        });
    });

    describe('getAll', () => {
        it('should retrieve all File instances', async () => {
        // Arrange
        const mockFiles2 = [
            {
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
                full_text: 'Example extracted PDF text',
                summary: 'sum',
                color: null,
                pdf_path: '1/example-uuid.pdf',
                original_filename: 'example.pdf'
    },
            {
                file_id: 6,
                user_id: 2,
                doi: '10.1007/s12035-020-02259-9',
                title: 'Example Research Article',
                abstract: 'Example abstract',
                authors: 'Altin Kocinaj',
                journal_name: 'Molecular Neurobiology',
                publisher: 'Springer',
                publication_date: '2021-01-02',
                article_url: 'https://doi.org/10.1007/s12035-020-02259-9',
                full_text: 'Example extracted PDF text',
                summary: 'sum',
                color: null,
                pdf_path: '1/example-uuid.pdf',
                original_filename: 'example.pdf'
    },
            {
                file_id: 3,
                user_id: 3,
                doi: '10.1007/s12035-020-02259-9',
                title: 'Example Research Article',
                abstract: 'Example abstract',
                authors: 'Altin Kocinaj',
                journal_name: 'Molecular Neurobiology',
                publisher: 'Springer',
                publication_date: '2021-01-02',
                article_url: 'https://doi.org/10.1007/s12035-020-02259-9',
                full_text: 'Example extracted PDF text',
                summary: 'sum',
                color: null,
                pdf_path: '1/example-uuid.pdf',
                original_filename: 'example.pdf'

    },
        ];
        jest.spyOn(db, 'query').mockResolvedValueOnce({ rows: mockFiles2 });

        // Act
        const files = await Files.getAll(1);

        // Assert
        expect(files).toHaveLength(3);
        expect(files[0]).toHaveProperty('file_id');
        expect(files[0].title).toBe('Example Research Article');
        expect(db.query).toHaveBeenCalledWith("SELECT * FROM file_storage WHERE user_id = $1;", [1]);
        });
    });   
    
    describe('sendAll', () => {
        it('sends all file attributes to the database', async () => {
        // Arrange
        
        jest.spyOn(db, 'query').mockResolvedValueOnce({ rows: [{ ...mockFiles}] });

        // Act
        const result = await Files.sendAll(mockFiles.user_id, mockFiles, mockFiles.full_text, mockFiles.pdf_path, mockFiles.original_filename, mockFiles.summary);

        // Assert
        expect(result).toBeInstanceOf(Files);
        expect(result).toHaveProperty('user_id', 1);
        expect(result).toHaveProperty('title', 'Example Research Article');
        expect(db.query).toHaveBeenCalledWith(
            `INSERT INTO file_storage (
                    user_id,
                    doi,
                    title,
                    abstract,
                    authors,
                    journal_name,
                    publisher,
                    publication_date,
                    article_url,
                    full_text,
                    summary,
                    pdf_path,
                    original_filename
                    )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
            RETURNING *`,
            [
                mockFiles.user_id,
                mockFiles.doi,
                mockFiles.title,
                mockFiles.abstract,
                mockFiles.authors,
                mockFiles.journal_name,
                mockFiles.publisher,
                mockFiles.publication_date,
                mockFiles.article_url,
                mockFiles.full_text,
                mockFiles.summary,
                mockFiles.pdf_path,
                mockFiles.original_filename
            ]
        );
        });
    });

    describe ('getOneByFileTitle', () => {
        it('get 1 pdf by title', async () => {
        // Arrange
        
        jest.spyOn(db, 'query').mockResolvedValueOnce({ rows: [mockFiles] });

        // Act
        const result = await Files.getOneByFileTitle('Example Research Article');

        // Assert
        expect(result).toBeInstanceOf(Files);
        expect(result.user_id).toBe(1);
        expect(db.query).toHaveBeenCalledWith('SELECT * FROM file_storage WHERE LOWER(title) = LOWER($1);', [mockFiles.title]);    
        });

        it('should throw an Error when goat is not found', async () => {
        // Arrange
        jest.spyOn(db, 'query').mockResolvedValueOnce({ rows: [] });

        // Act & Assert
        await expect(Files.getOneByFileTitle('no title')).rejects.toThrow('Unable to locate paper');
        });
    })

    describe ('destroy', () => {
    it('should return the deleted file on successful deletion', async () => {

    

      jest.spyOn(db, 'query').mockResolvedValueOnce({ rows: [mockFiles] });

      const file = new Files(mockFiles);
      const result = await file.destroy();

      expect(result).toBeInstanceOf(Files);
      expect(result.file_id).toBe(1);
      expect(result.title).toBe('Example Research Article');
      expect(db.query).toHaveBeenCalledWith("DELETE FROM file_storage WHERE title = $1 RETURNING *;", [mockFiles.title])
    })

    it('should throw an Error on db query failure', async () => {
      jest.spyOn(db, 'query').mockRejectedValue(new Error('Database error'));
      const file = new Files(mockFiles);
      await expect(file.destroy()).rejects.toThrow('Cannot delete.');
    });
  })

  describe('updateDetails', () => {
      it('should return the updated file', async () => {
          const updatedDetails = {
              ...mockFiles,
              title: 'Updated paper title',
              color: 'soft-blue'
          };

          jest.spyOn(db, 'query').mockResolvedValueOnce({
              rows: [updatedDetails]
          });

          const result = await Files.updateDetails(
              1, 1, 'Updated paper title', 'soft-blue'
          );

          expect(result).toEqual(updatedDetails);
          expect(result.title).toBe('Updated paper title');
          expect(result.color).toBe('soft-blue');

          expect(db.query).toHaveBeenCalledWith(
              expect.stringContaining('UPDATE file_storage'),
              ['soft-blue', 'Updated paper title', 1, 1]
          );
      });

      it('should throw an Error when the file is not found', async () => {
          jest.spyOn(db, 'query').mockResolvedValueOnce({
              rows: []
          });

          await expect(
              Files.updateDetails(99, 1, 'Updated title', 'peach')
          ).rejects.toThrow('file not found');
      });
  });

  describe('updatePreferences', () => {
    const preferences = { font: 'Arial', fontSize: 18, lineSpacing: 1.5 };

    it('should return the updated file with its preferences', async () => {
      jest.spyOn(db, 'query').mockResolvedValueOnce({ rows: [{ ...mockFiles, preferences }] });

      const result = await Files.updatePreferences(1, 1, preferences);

      expect(result).toBeInstanceOf(Files);
      expect(result.preferences).toEqual(preferences);
      expect(db.query).toHaveBeenCalledWith(
        expect.stringContaining('UPDATE file_storage'),
        [JSON.stringify(preferences), 1, 1]
      );
    });

    it('should throw an Error when the file is not found', async () => {
      jest.spyOn(db, 'query').mockResolvedValueOnce({ rows: [] });

      await expect(Files.updatePreferences(99, 1, preferences)).rejects.toThrow('Unable to locate paper');
    });
  })

})