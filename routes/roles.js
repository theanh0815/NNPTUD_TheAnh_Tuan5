var express = require('express');
var router = express.Router();
let roleModel = require('../schemas/roles')
let userModel = require('../schemas/users')

// GET all roles
router.get('/', async function (req, res, next) {
    let data = await roleModel.find({
        isDeleted: false
    });
    res.send(data);
});

// GET role by ID
router.get('/:id', async function (req, res, next) {
    try {
        let id = req.params.id;
        let result = await roleModel.find({
            isDeleted: false,
            _id: id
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

// GET all users by role ID
router.get('/:id/users', async function (req, res, next) {
    try {
        let id = req.params.id;
        let role = await roleModel.findOne({
            isDeleted: false,
            _id: id
        });
        if (role) {
            let users = await userModel.find({
                isDeleted: false,
                role: id
            }).populate({
                path: 'role',
                select: 'name description'
            });
            res.send(users)
        } else {
            res.status(404).send({
                message: "ROLE ID NOT FOUND"
            })
        }
    } catch (error) {
        res.status(404).send({
            message: error.message
        })
    }
});

// CREATE role
router.post('/', async function (req, res) {
    try {
        let newRole = new roleModel({
            name: req.body.name,
            description: req.body.description
        })
        await newRole.save()
        res.send(newRole)
    } catch (error) {
        res.status(500).send({
            message: error.message
        })
    }
});

// UPDATE role
router.put('/:id', async function (req, res) {
    try {
        let id = req.params.id;
        let result = await roleModel.findByIdAndUpdate(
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

// SOFT DELETE role
router.delete('/:id', async function (req, res) {
    try {
        let id = req.params.id;
        let result = await roleModel.findOne({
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

module.exports = router;
