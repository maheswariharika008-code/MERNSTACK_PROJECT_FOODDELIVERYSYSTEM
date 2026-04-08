const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const multer = require("multer");
const path = require("path");

const User = require("./models/User");
const Vendor = require("./models/Vendor");
const Food = require("./models/Food");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// ================= DB =================
mongoose.connect("mongodb://127.0.0.1:27017/fooddelivery")
.then(()=>console.log("MongoDB Connected"))
.catch(err=>console.log("Mongo Error:", err));

// ================= MULTER =================
const storage = multer.diskStorage({
    destination: (req,file,cb)=>{
        cb(null,"uploads/");
    },
    filename: (req,file,cb)=>{
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({storage});

// serve images
app.use("/uploads", express.static("uploads"));

// ================= HOME =================
app.get("/",(req,res)=>{
    res.sendFile(__dirname + "/Login.html");
});

// ================= USER =================

app.post("/register", async (req,res)=>{
    try{
        const {name,username,password,phone,address} = req.body;

        const userExists = await User.findOne({username});
        if(userExists){
            return res.send("Username already exists");
        }

        const user = new User({name,username,password,phone,address});
        await user.save();

        res.send("User Registered Successfully");

    }catch(err){
        console.log(err);
        res.status(500).send("Server error");
    }
});

app.post("/login", async (req,res)=>{
    try{
        const {username,password} = req.body;

        const user = await User.findOne({username,password});

        if(user){
            res.json(user);
        }else{
            res.status(401).send("Invalid Login");
        }

    }catch(err){
        console.log(err);
        res.status(500).send("Server error");
    }
});

// ================= VENDOR =================

app.post("/vendor/register", async (req,res)=>{
    try{
        const vendor = new Vendor(req.body);
        await vendor.save();
        res.send("Vendor Registered Successfully");
    }catch(err){
        console.log(err);
        res.status(500).send("Server error");
    }
});

app.post("/vendor/login", async (req,res)=>{
    try{
        const {username,password} = req.body;

        const vendor = await Vendor.findOne({username});

        if(!vendor){
            return res.status(401).send("User not found");
        }

        if(vendor.password !== password){
            return res.status(401).send("Wrong password");
        }

        res.json(vendor);

    }catch(err){
        console.log(err);
        res.status(500).send("Server error");
    }
});

// ================= FOOD =================

// 🔥 ADD FOOD (FINAL FIX)
app.post("/addFood", upload.single("image"), async (req,res)=>{
    try{
        console.log("REQ BODY:", req.body);
        console.log("FILE:", req.file);

        const {name, price, category, vendorId} = req.body;

        if(!req.file){
            return res.send("Please upload an image");
        }

        if(!vendorId){
            return res.send("Vendor ID missing");
        }

        const food = new Food({
            name: name,
            price: price,
            category: category,
            vendorId: String(vendorId), // 🔥 FORCE STRING
            img: "/uploads/" + req.file.filename
        });

        await food.save();

        res.send("Food Added Successfully");

    }catch(err){
        console.log("Food Error:", err);
        res.status(500).send("Server error");
    }
});

// 🔥 ALL FOODS (User dashboard)
app.get("/foods", async (req,res)=>{
    try{
        const foods = await Food.find();
        res.json(foods);
    }catch(err){
        console.log(err);
        res.status(500).send("Server error");
    }
});

// 🔥 VENDOR FOODS ONLY
app.get("/vendorFoods/:id", async (req,res)=>{
    try{
        console.log("Vendor ID:", req.params.id);

        const foods = await Food.find({
            vendorId: String(req.params.id)
        });

        res.json(foods);

    }catch(err){
        console.log(err);
        res.status(500).send("Server error");
    }
});

// ================= SERVER =================
app.listen(5000,()=>{
    console.log("Server running on port 5000");
});