const User = require('../../../models/User')
const db = require('../../../database/connect')

describe ('User', () => {
    beforeEach(() => jest.clearAllMocks())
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
})