const PrismaClient = require('@prisma/client').PrismaClient;
const prisma = new PrismaClient();

module.exports = {
    SellController: {
        updateINSTOCK: async (req, res) => {
            try {
                const result = await prisma.product.updateMany({
                    where: { status: 'instock' },
                    data: { status: 'INSTOCK' },
                });

                res.json({
                    message: `Updated ${result.count} products to INSTOCK`,
                });
            } catch (error) {
                console.error(`error: ${error.message}`)
                res.status(500).json({ error: error.message })
            }
        },

        create: async (req, res) => {
            try {
                const { serial, productName } = req.body;

                console.log(req.body);

                let whereCondition = {};

                if (serial && serial.trim() !== "") {
                    whereCondition = { serial: serial, status: 'INSTOCK' };
                } else if (productName && productName.trim() !== "") {
                    whereCondition = { name: productName, status: 'INSTOCK' };
                }

                const product = await prisma.product.findFirst({
                    where: whereCondition,
                });

                if (!product) {
                    return res.status(400).json({ message: "Product not found" });
                }

                await prisma.sell.create({
                    data: {
                        productId: product.id,
                        price: req.body.price,
                    }
                });

                res.json({ message: "Sell created successfully" });

            } catch (error) {
                console.error(`error: ${error.message}`)
                res.status(500).json({ error: error.message })
            }
        },

        list: async (req, res) => {
            try {
                const sells = await prisma.sell.findMany({
                    where: { status: 'PENDING' },
                    orderBy: { id: 'desc' },
                    include: {
                        product: {
                            select: { serial: true, name: true },
                        },
                    },
                });
                res.json(sells);
            } catch (error) {
                console.error(`error: ${error.message}`)
                res.status(500).json({ error: error.message })
            }
        },

        remove: async (req, res) => {
            try {
                await prisma.sell.delete({
                    where: {
                        id: req.params.id
                    }
                });

                res.json({ message: "Sell removed successfully" });

            } catch (error) {
                console.error(`Sell removed error: ${error.message}`)
                res.status(500).json({ error: error.message })
            }
        },

        confirm: async (req, res) => {
            try {
                console.log("Confirming all pending sells as paid...");

                const sells = await prisma.sell.findMany({
                    where: {
                        status: 'PENDING'
                    }
                });

                for (const sell of sells) {
                    console.log(`Pending Sell - ID: ${sell.id}, Product ID: ${sell.productId}, Price: ${sell.price}`);
                    await prisma.product.update({
                        data: {
                            status: 'SOLD'
                        },
                        where: {
                            id: sell.productId
                        }
                    })
                }

                await prisma.sell.updateMany({
                    where: {
                        status: 'PENDING'
                    },
                    data: {
                        status: 'PAID',
                        payDate: new Date()
                    }
                });

                res.json({ message: "All pending sells confirmed as paid" });
            } catch (error) {
                console.error(`Sell removed error: ${error.message}`)
                res.status(500).json({ error: error.message })
            }
        },

        dashboard: async (req, res) => {
            try {
                const year = Number(req.params.year ?? new Date().getFullYear());
                const startDate = new Date(`${year}-01-01`);
                const endDate = new Date(`${year + 1}-01-01`);
                const icome = await prisma.sell.aggregate({
                    _sum: {
                        price: true
                    },
                    where: {
                        status: 'PAID',
                        payDate: {
                            gte: startDate,
                            lt: endDate
                        }
                    }
                });

                const countRepair = await prisma.service.count({
                    where: {
                        payDate: {
                            gte: startDate,
                            lt: endDate
                        }
                    }
                });
                const countSell = await prisma.sell.count({
                    where: {
                        status: 'PAID',
                        payDate: {
                            gte: startDate,
                            lt: endDate
                        }
                    }
                });

                return res.json({
                    totalIncome: icome._sum.price || 0,
                    totalRepair: countRepair,
                    totalSale: countSell
                });
            } catch (error) {
                console.error(`Sell removed error: ${error.message}`)
                res.status(500).json({ error: error.message })
            }
        },

        history: async (req, res) => {
            try {
                const sells = await prisma.sell.findMany({
                    where: { status: 'PAID' },
                    orderBy: { payDate: 'desc' },
                    include: {
                        product: {
                            select: { serial: true, name: true },
                        },
                    },
                });

                res.json(sells);
            } catch (error) {
                console.error(`history error: ${error.message}`)
                res.status(500).json({ error: error.message })
            }
        },

        info: async (req, res) => {
            console.log(`service sell get info id: ${req.params.id}`)
            try {
                const sell = await prisma.sell.findUnique({
                    where: { id: req.params.id, status: 'PAID' },
                    include: {
                        product: true
                    }
                });
                console.log(sell)

                res.json(sell);
            } catch (error) {
                console.error(`info error: ${error.message}`)
                res.status(500).json({ error: error.message })
            }
        }
    }
}