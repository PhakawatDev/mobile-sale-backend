const { PrismaClient } = require("@prisma/client");
const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");
const prisma = new PrismaClient();

dotenv.config();

module.exports = {
    UserController: {
        signIn: async (req, res) => {
            try {
                const user = await prisma.user.findFirst({
                    where: {
                        username: req.body.username,
                        password: req.body.password,
                        status: "active"
                    }
                });

                if (!user) {
                    return res.status(401).json({ message: "User not found" });
                }

                const token = jwt.sign({ id: user.id }, process.env.SECRET_KEY, { expiresIn: "1h" });

                res.json({ token: token , level: user.level });
            } catch (err) {
                console.error(`signIn error: ${err.message}`)
                res.status(500).json({ message: err.message });
            }
        },

        info: async (req,res) => {
            try {
                const headers = req.headers.authorization;
                const token = headers.split(" ")[1];
                const decoded = jwt.verify(token, process.env.SECRET_KEY);
                const user = await prisma.user.findFirst({
                    where: {id: decoded.id },
                    // select: {
                    //     name: true,
                    //     level: true,
                    // }
                });
                res.json(user)
            } catch (err) {
                console.error(`info error: ${err.message}`)
                res.status(500).json({ error: err.message });
            }
        },

        update: async (req, res) => {
            try {
                const headers = req.headers.authorization;
                const token = headers.split(" ")[1];
                const decoded = jwt.verify(token, process.env.SECRET_KEY);
                const oldUser = await prisma.user.findFirst({
                    where: { id: decoded.id }
                });
                const newPassword = req.body.password !== "" ? req.body.password : oldUser.password;
                await prisma.user.update({
                    where: { id: decoded.id },
                    data: {
                        name: req.body.name,
                        username: req.body.username,
                        password: newPassword,
                        level: req.body.level
                    }
                });
                res.json({ message: "success" });
            } catch (error) {
                console.error(`user update error: ${err.message}`)
                res.status(500).json({ message: error.message });
            }
        },

        list: async (req, res) => {
            try {
                const users = await prisma.user.findMany({
                    where: {
                        status: "active"
                    },
                    orderBy: {
                        id: "desc"
                    }
                });

                res.json(users);
            } catch (error) {
                res.status(500).json({ message: error.message });
            }
        },

        create: async (req, res) => {
            try {
                await prisma.user.create({
                    data: {
                        name: req.body.name,
                        username: req.body.username,
                        password: req.body.password,
                        level: req.body.level,
                        status: "active"
                    }
                });

                res.json({ message: "success" });
            } catch (error) {
                console.error(`user create error: ${err.message}`)
                res.status(500).json({ message: error.message });
            }
        },

        updateRow: async (req, res) => {
            try {
                const oldUser = await prisma.user.findFirst({ 
                    where: { id: req.params.id }
                });

                const newPassword = req.body.password !== "" ? req.body.password : oldUser.password;

                await prisma.user.update({
                    where: { id: req.params.id },
                    data: {
                        name: req.body.name,
                        username: req.body.username,
                        password: newPassword,
                        level: req.body.level
                    }
                });
                res.json({ message: "success" });
            } catch (error) {
                console.error(`user updateRow error: ${error.message}`)
                res.status(500).json({ message: error.message });   
            }
        },

        remove: async (req, res) => {
            try {
                await prisma.user.update({
                    where: { id: req.params.id },
                    data: { status: "INACTIVE" }
                });

                res.json({ message: "success" });
            } catch (error) {
                console.error(`user remove error: ${err.message}`)
                res.status(500).json({ message: error.message });
            }
        }
    }
};