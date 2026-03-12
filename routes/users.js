var express = require('express');
var router = express.Router();
let userModel = require('../schemas/users')

// GET all users
router.get('/', async function (req, res, next) {
    let data = await userModel.find({
        isDeleted: false
    }).populate({
        path: 'role',
        select: 'name description'
    });
    res.send(data);
});

// GET user by ID
router.get('/:id', async function (req, res, next) {
    try {
        let id = req.params.id;
        let result = await userModel.find({
            isDeleted: false,
            _id: id
        }).populate({
            path: 'role',
            select: 'name description'
        });
        if (result.length) {
            res.send(result[0])
        } else {
            res.status(404).send({
                message: "ID NOT FOUND"
            })
        }
    } catch (error) {
        res.status(404).send({
            message: error.message
        })
    }
});

// CREATE user
router.post('/', async function (req, res) {
    try {
        let newUser = new userModel({
            username: req.body.username,
            password: req.body.password,
            email: req.body.email,
            fullName: req.body.fullName,
            avatarUrl: req.body.avatarUrl,
            role: req.body.role
        })
        await newUser.save()
        res.send(newUser)
    } catch (error) {
        res.status(500).send({
            message: error.message
        })
    }
});

// UPDATE user
router.put('/:id', async function (req, res) {
    try {
        let id = req.params.id;
        let result = await userModel.findByIdAndUpdate(
            id, req.body, {
            new: true
        })
        res.send(result)
    } catch (error) {
        res.status(404).send({
            message: error.message
        })
    }
});

// SOFT DELETE user
router.delete('/:id', async function (req, res) {
    try {
        let id = req.params.id;
        let result = await userModel.findOne({
            isDeleted: false,
            _id: id
        });
        if (result) {
            result.isDeleted = true
            await result.save();
            res.send(result)
        } else {
            res.status(404).send({
                message: "ID NOT FOUND"
            })
        }
    } catch (error) {
        res.status(404).send({
            message: error.message
        })
    }
});

// POST /enable - set status to true if email and username match
router.post('/enable', async function (req, res) {
    try {
        let { email, username } = req.body;
        let user = await userModel.findOne({
            isDeleted: false,
            email: email,
            username: username
        });
        if (user) {
            user.status = true;
            await user.save();
            res.send(user)
        } else {
            res.status(404).send({
                message: "User not found or email/username do not match"
            })
        }
    } catch (error) {
        res.status(500).send({
            message: error.message
        })
    }
});

// POST /disable - set status to false if email and username match
router.post('/disable', async function (req, res) {
    try {
        let { email, username } = req.body;
        let user = await userModel.findOne({
            isDeleted: false,
            email: email,
            username: username
        });
        if (user) {
            user.status = false;
            await user.save();
            res.send(user)
        } else {
            res.status(404).send({
                message: "User not found or email/username do not match"
            })
        }
    } catch (error) {
        res.status(500).send({
            message: error.message
        })
    }
});

module.exports = router;
