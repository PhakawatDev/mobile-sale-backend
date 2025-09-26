const express = require("express");
const app = express();
const port = process.env.PORT || 3001;
const core = require("cors");

//
// coontrollers
//
const { UserController } = require("./controllers/UserController");
const { CompanyController } = require("./controllers/CompanyController");
const { ProductController } = require("./controllers/ProductController");
const { SellController } = require("./controllers/SellController");
const { ServiceController } = require("./controllers/ServiceController");


//
// middleware
//
app.use(core());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/api/uploads', express.static('uploads'));

app.get("/", (req, res) => {
    res.send("Hello Mobile Sale API");
});

//
// Service
//
app.post("/api/service/create", ServiceController.create);
app.get("/api/service/list", ServiceController.list);
app.put("/api/service/update/:id", ServiceController.update);
app.delete("/api/service/remove/:id", ServiceController.remove);

//
// Sell
//
app.post("/api/sell/create", SellController.create);
app.get("/api/sell/list", SellController.list);
app.delete("/api/sell/remove/:id", SellController.remove);  
app.get("/api/sell/confirm", SellController.confirm);
app.get("/api/sell/updateINSTOCK", SellController.updateINSTOCK);
app.get("/api/sell/dashboard/:year", SellController.dashboard);
app.get("/api/sell/history", SellController.history);   
app.get("/api/sell/info/:id", SellController.info); 

//
//user
//
app.post("/api/user/signin", UserController.signIn);
app.get("/api/user/info", UserController.info);
app.put("/api/user/update", UserController.update);
app.get("/api/user/list", UserController.list);
app.post("/api/user/create", UserController.create);
app.put("/api/user/update/:id", UserController.updateRow);
app.delete("/api/user/remove/:id", UserController.remove);

//
// company
//
app.post("/api/company/create", CompanyController.create);
app.get("/api/company/list",CompanyController.list);

//
// buy
//
app.post("/api/buy/create", ProductController.create);
app.get("/api/buy/list/:page/:limit", ProductController.list);
app.put("/api/buy/update/:id", ProductController.update);
app.delete("/api/buy/remove/:id", ProductController.remove);
app.post("/api/buy/export", ProductController.exportToExcel);


app.listen(port, '0.0.0.0',  () => {
    console.log(`server is runing on port ==> ${port}`);
});