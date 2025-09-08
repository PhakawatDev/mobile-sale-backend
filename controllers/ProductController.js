const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

module.exports = {
    ProductController: {
        create: async (req, res) => {
            try {
                const qty = req.body.qty;

                if(qty > 1000) {
                    res.status(400).json({ error: "qty must be less than 1000"})
                    return;
                }

                for (let i = 0; i < qty; i++) {
                    await prisma.product.create({
                        data: {
                            release: req.body.release,
                            name: req.body.name,
                            color: req.body.color,
                            price: req.body.price,
                            customerName: req.body.customerName,
                            customerAddress: req.body.customerAddress,
                            customerPhone: req.body.customerPhone,
                            remark: req.body.remark ?? '',
                            serial: req.body.serial ?? '',
                        }
                    });
                }
                
                res.json({ message: "success" });
            } catch (err) {
                console.error(`error: ${err.message}`)
                res.status(500).json({ error: err.message });
            }
        },

        list: async (req, res) => {
            try {
                console.log(`service buy get list`)
                const products = await prisma.product.findMany({
                    where:{ 
                      status: {
                        not: 'delete'
                      }
                    },
                    orderBy: {
                        id: "desc",
                    },
                });
                res.json(products);
            } catch (err) {
                console.error(`error: ${err.message}`)
                res.status(500).json({ error: err.message });
            }
        },

        update: async (req, res) => {
            try {
                console.log(`params Id => ${req.params.id}`)
                await prisma.product.update({
                    where: { id: req.params.id },
                    data: {
                        release: req.body.release,
                        name: req.body.name,
                        color: req.body.color,
                        price: req.body.price,
                        customerName: req.body.customerName,
                        customerAddress: req.body.customerAddress,
                        customerPhone: req.body.customerPhone,
                        remark: req.body.remark ?? '',
                        serial: req.body.serial ?? '',
                    }
                });
                res.json({ message: "success" });
            } catch (err) {
                console.error(`error: ${err.message}`)
                res.status(500).json({ error: err.message })
            }
        },

        remove: async (req, res) => {
            try {
                await prisma.product.update({
                    where: { id: req.params.id },
                    data: { status: "delete"}
                });
                res.json({ message: "success : soft deleted" });
            } catch (err) {
                res.status(500).json({ error: err.message });
            }
        },

    }
}