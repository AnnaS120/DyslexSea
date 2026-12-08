const User = require('../../../models/User')
const db = require('../../../database/connect')

describe ('User', () => {
    beforeEach(() => jest.restoreAllMocks())
    afterAll(() => jest.resetAllMocks())

    describe('getOneById', () => {
        it('should return user for a specific ID', async () => {
            const mockUsers = {user_id:1, name: 'user1', password: 'password1', email: 'email10@email.com'}

            jest.spyOn(db, 'query').mockResolvedValueOnce({rows:[mockUsers]})

            const users = await User.getOneByID(1)

            expect(users).toBeInstanceOf(User)
            expect(users.name).toBe('user1')
            expect(users.id).toBe(1)
            expect(db.query).toHaveBeenCalledWith('SELECT * FROM user_account WHERE user_id = $1', [1])
        })

        it('should throw an Error when user is not found', async () => {
            jest.spyOn(db, 'query').mockResolvedValueOnce({rows: []})
            await expect(User.getOneByID(500)).rejects.toThrow('Unable to locate user.')
        })
    })
        describe('getOneByEmail', () => {
        it('should return user for a specific email', async () => {
            const mockUsers =  {user_id:1,name:'user1',password:'password1', email: 'email10@email.com'}

            jest.spyOn(db,'query').mockResolvedValueOnce({rows: [mockUsers]})

            const users = await User.getOneByEmail('email10@email.com')

            expect(users).toBeInstanceOf(User)
            expect(users.email).toBe('email10@email.com')
            expect(users.id).toBe(1)
            expect(db.query).toHaveBeenCalledWith('SELECT * FROM user_account WHERE email = $1', ['email10@email.com'])

        })
        it('should throw an Error when user is not found', async () => {
        jest.spyOn(db, 'query').mockResolvedValueOnce({ rows: [] });
        await expect(User.getOneByEmail('email500@email.com')).rejects.toThrow('Unable to locate user.');
        });
    })

    describe('create', () => {
        it('resolves with user on successful creation', async () => {
            const userData = { name: 'user1',password: 'password1', email: 'email10@email.com'}

            jest.spyOn(db, 'query').mockResolvedValueOnce({
                    rows: [{ ...userData,user_id: 1 }]
                })
                .mockResolvedValueOnce({
                    rows: [{ ...userData, user_id: 1 }]
                });

            const result = await User.create(userData)

            expect(result).toBeInstanceOf(User);
            expect(result).toHaveProperty('id', 1);
            expect(result).toHaveProperty('name', 'user1');
            expect(db.query).toHaveBeenCalledWith("INSERT INTO user_account (name, password, email) VALUES ($1, $2, $3) RETURNING *;",
                [userData.name,userData.password,userData.email]
            )
        })

        it('should throw an error when name is missing', async () => {
            const incompleteUserData = { password: 'password1',email: 'email10@email.com'}

            await expect(User.create(incompleteUserData)).rejects.toThrow('Name is missing')
        })

        it('should throw an error when password is missing', async () => {
            const incompleteUserData = { name: 'user1', email: 'email10@email.com'}

            await expect(User.create(incompleteUserData)).rejects.toThrow('Password is missing')
        })

        it('should throw an error when email is missing', async () => {
            const incompleteUserData = {name: 'user1', password: 'password1'}

            await expect(User.create(incompleteUserData)).rejects.toThrow('Email is missing')
        })
    })

describe('updatePreferences', () => {
    it('should successfully update user preferences', async () => {
        const userPref = {
            font: 'Arial',
            fontSize: 22,
            textColour: '#000000',
            backgroundColour: '#FFFFFF',
            textWidth: 70,
            lineSpacing: 1.5
        };

        const updatedPreferences = {
            preferences: userPref
        };

        jest.spyOn(db, 'query').mockResolvedValueOnce({
            rows: [updatedPreferences]
        });

        const result = await User.updatePreferences(4, userPref);

        expect(result).toEqual(updatedPreferences);
        expect(result.preferences.font).toBe('Arial');

        expect(db.query).toHaveBeenCalledWith(
            `UPDATE user_account
            SET preferences = $1
            WHERE user_id = $2
            RETURNING preferences;`,
            [JSON.stringify(userPref), 4]
        );
    });

    it('should throw an error if the user is not found', async () => {
        const userPref = {
            font: 'Arial',
            fontSize: 22
        };

        jest.spyOn(db, 'query').mockResolvedValueOnce({
            rows: []
        });

        await expect(
            User.updatePreferences(4, userPref)
        ).rejects.toThrow('User not found');
    });
});

describe('getPreferences', () => {
    it('retrieves someones preferences based on their user_id', async () => {
            const userPref = {
                font: 'Arial',
                fontSize: 22,
                textColour: '#000000',
                backgroundColour: '#FFFFFF',
                textWidth: 70,
                lineSpacing: 1.5
        };

        const mockPreferences = {preferences: userPref};

        jest.spyOn(db, 'query').mockResolvedValueOnce({
            rows: [mockPreferences]
        });

        const result = await User.getPreferences(4);

        expect(result).toEqual(mockPreferences);
        expect(result.preferences.font).toBe('Arial');
        expect(db.query).toHaveBeenCalledWith('SELECT preferences FROM user_account WHERE user_id = $1;',
            [4])
    })
        
    it('should throw an error if the user is not found', async () => {
        jest.spyOn(db, 'query').mockResolvedValueOnce({
            rows: []
        });

        await expect(
            User.getPreferences(4)
        ).rejects.toThrow('User not found');
    });
})

})