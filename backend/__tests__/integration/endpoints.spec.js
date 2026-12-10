const request = require('supertest')
const app = require('../../app')
const { resetTestDB } = require('./config')
const db = require('../../database/connect')
//const expectCookies = require('supertest/lib/cookies')

describe('User endpoints', () => {
    let api

    beforeEach(async () => {
        await resetTestDB()     
    })    

    beforeAll(() => {
        api = app.listen(3000, () => {
            console.log('Test server running on the port 3000')
        })      
    })
    afterAll((done) => {
        console.log('Gracefully stopping the test server')
        api.close(done)
    })     

    // test if user exists 
    describe('GET /:email', () => {
        it('should return a specific user', async () => {
            const email = 'email1@email.com'
            const response = await request(api).get(`/users/${email}`)

            expect(response.status).toBe(200)
            expect(response.body).toHaveProperty('user_id', 1)
        });
        it('should return a 404 if user is not found', async () => {
            const noEmailExists = 'no_user';
            const response = await request(api).get(`/users/${noEmailExists}`);

            expect(response.status).toBe(404);
            expect(response.body.error).toBe('Unable to locate user.');
        });
    })

    // test if user is added - register
    describe ('POST /register', () => {
        it('should register a new user successfully', async () => {
            const newUser = {
                name: "user99",
                password: "password99",
                email: "email99@email.com"
            }

            const existingUsers = await db.query(
                'SELECT user_id, name, email FROM user_account'
            )

            console.table(existingUsers.rows)
            console.log("Registering username:", newUser.name)

            const response = await request(api)
                .post('/users/register')
                .send(newUser)

            console.log("Response status:", response.status)
            console.log("Registration error:", response.body.error)

            expect(response.status).toBe(201)
            expect(response.body).toHaveProperty('name', newUser.name)
            expect(response.body).toHaveProperty('password')
            expect(response.body).toHaveProperty('email', newUser.email)
        })

        it('should return a 400 status code if the username, email OR password is missing', async () => {
            const incompleteRegistration = {
                name: 'user5'
            }
            const response = await request(api)
                .post(`/users/register`)
                .send(incompleteRegistration)

            expect(response.status).toBe(400)
        })
    })

    // test login
    describe ('GET /: email', () => {
        it('should respond to GET /: email with the user successfully logged into the account and in the homepage', async () => {
            const email = 'email1@email.com'
            const response = await request(api).get(`/users/${email}`)

            expect(response.status).toBe(200)
            expect(response.body).toHaveProperty('user_id', 1)
        })
        
        it('should return a 404 status if email was not found', async () => {
            const notEmail = 'noemail@email.com'
            const response = await request(api).get(`/users/${notEmail}`)

            expect(response.status).toBe(404)
            expect(response.body.error).toBe('Unable to locate user.')
        })
    })

})