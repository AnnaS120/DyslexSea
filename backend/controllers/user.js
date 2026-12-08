const User = require('../models/User');
const bcrypt = require('bcrypt');

// register function 

// async function register (req,res) {
//     try{
//         const data = req.body;

//         const salt = await bcrypt.genSalt(parseInt(process.env.BCRYPT_SALT_ROUNDS))

//         data["password"] = await bcrypt.hash(data.password, salt, function (err, hash) {
//                 if (err) {
//                     console.error(err);
//                     return;
//                 }
//                 console.log(hash);
//             });
//         console.log(data)
//         const result = await User.create(data);
//         res.status(201).send(result);

//     } catch (err) {
        
//         res.status(400).json({ error: err.message });
//     }
// }

async function register (req,res) {
    try {
        const data = req.body;

        const salt = await bcrypt.genSalt(parseInt(process.env.BCRYPT_SALT_ROUNDS))

        data["password"] = await bcrypt.hash(data.password, salt);
        console.log(data)
        const result = await User.create(data);
        res.status(201).send(result);

    } catch (err) {
        
        res.status(400).json({ error: err.message });
    }
}

// login 

async function login(req, res) {
    const data = req.body;

    if (!data.password || !data.email) {
        return res.status(400).json({
            error: 'E-mail and password are required'
        })
    }

    try{
        const user = await User.getOneByEmail(data.email);
        console.log('User returned:' , user);

        if (!user) {
            return res.status(401).json({
                error: 'Invalid email or password'
            });
        }

        const match = await bcrypt.compare(data.password, user.password);
        console.log('Password match:', match);

        if (!match){
            return res.status(401).json({
                error: 'Invalid email or password'
            })
        }
        if (match){
            res.status(200).json({
                success: true,
                message: 'User login successful',
                user_id: user.id,
                preferences: user.preferences ?? {}
            })
        } else {
            throw new Error('User could not be authenticated');
        }
    } catch (err) {
        console.log('Login error:', err);

        return res.status(500).json({
            error: 'Internal server error'
        });
    }

}

async function getUserId(req, res) {
    try {
        const { email } = req.params;

        const user = await User.getOneByEmail(email);

        res.status(200).json({
            user_id: user.id
        });

    } catch (err) {
        res.status(404).json({ error: err.message });
    }
}

async function updatePreferences(req, res) {
    try {
        const { user_id } = req.params;
        const { preferences } = req.body;

        if (
            !preferences ||
            typeof preferences !== 'object' ||
            Array.isArray(preferences)
        ) {
            return res.status(400).json({
                error: 'Valid preferences are required'
            });
        }

        const result = await User.updatePreferences(
            user_id,
            preferences
        );

        res.status(200).json(result);

    } catch (error) {
        res.status(400).json({
            error: error.message
        });
    }
}

async function getPreferences(req, res) {
    try {
        const { user_id } = req.params;

        const result = await User.getPreferences(user_id);

        res.status(200).json(result);

    } catch (error) {
        res.status(404).json({
            error: error.message
        });
    }
}


module.exports = {
    register, login, getUserId, updatePreferences, getPreferences
}              