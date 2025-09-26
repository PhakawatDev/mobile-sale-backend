const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const XLSX = require("xlsx");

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
            console.log(`service buy get list`)
            try {
                const page = req.params.page ?? 1;
                // const limit = 5;
                const limit = Number.parseInt(req.params.limit ?? 5);
                const skip = (page -1) * limit;
                const totalRows = await prisma.product.count({ 
                    where:{ 
                        status: 'INSTOCK'
                    } 
                });
                const totalPages = Math.ceil(totalRows / limit);

                const products = await prisma.product.findMany({
                    where:{ 
                      status: 'INSTOCK'
                    },
                    orderBy: {
                        id: "desc",
                    },
                    skip: skip,
                    take: limit,
                });
                res.json({products,totalPages,page,totalRows});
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

        exportToExcel: async (req,res) => {
            console.log("Exporting products to Excel...");
            try {
                const data = req.body.products; 
                const fileName = `products_${new Date().getTime()}.xlsx`;

                const worksheet = XLSX.utils.json_to_sheet(data);
                const workbook = XLSX.utils.book_new();
                XLSX.utils.book_append_sheet(workbook,worksheet,'Sheet1'); 

                // write to file
                XLSX.writeFile(workbook,'./uploads/'+fileName);
                res.json({ fileName: fileName });

            } catch (error) {
                console.error(`exportToExcel error: ${error.message}`);
                res.status(500).json({ error: error.message });
            }
        }

    }
}