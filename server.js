const express = require("express");
const app = express();
const port = 3001;
const core = require("cors");

//
// coontrollers
//
const { UserController } = require("./controllers/UserController");
const { CompanyController } = require("./controllers/CompanyController");
const { ProductController } = require("./controllers/ProductController");

//
// middleware
//
app.use(core());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
    res.send("Hello World ");
});

//
//user
//
app.post("/api/user/signin", UserController.signIn);

//
// company
//
app.post("/api/company/create", CompanyController.create);
app.get("/api/company/list",CompanyController.list);

//
// buy
//
app.post("/api/buy/create", ProductController.create);
app.get("/api/buy/list", ProductController.list);
app.put("/api/buy/update/:id", ProductController.update);
app.delete("/api/buy/remove/:id", ProductController.remove);


app.listen(port, () => {
    console.log(`server is runing on port ==> ${port}`);
});