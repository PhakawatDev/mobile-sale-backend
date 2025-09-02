const express = require("express");
const app = express();
const port = 3001;
const core = require("cors");

//
// coontrollers
//
const { UserController } = require("./controllers/UserController");

//
// middleware
//
app.use(core());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req,res) => {
    res.send("Hello World ");
});

app.post("/api/user/signin",UserController.signIn);

app.listen(port,() => {
    console.log(`server is runing on port ${port}`);
});