let currentUser = null;
let currentVendor = null;
let cart = [];

const loginPage = document.getElementById("loginPage");
const vendorLoginPage = document.getElementById("vendorLoginPage");
const vendorDashboard = document.getElementById("vendorDashboard");

// ================= DEFAULT FOODS =================
const defaultFoods = [
{name:"Dosa", price:40, img:"images/dosa.jpg", category:"Tiffins"},
{name:"Idli", price:30, img:"images/idli.jpg", category:"Tiffins"},
{name:"Poori", price:50, img:"images/poori.jpg", category:"Tiffins"},
{name:"Upma", price:35, img:"images/upma.jpg", category:"Tiffins"},
{name:"Vada", price:25, img:"images/vada.jpg", category:"Tiffins"},

{name:"Meals", price:120, img:"images/meals.jpg", category:"Lunch"},
{name:"Chicken Biryani", price:180, img:"images/chickenbiryani.jpg", category:"Lunch"},
{name:"Veg Biryani", price:150, img:"images/vegbiryani.jpg", category:"Lunch"},
{name:"Dal Fry", price:130, img:"images/dalfry.jpg", category:"Lunch"},
{name:"Paneer Curry", price:160, img:"images/paneercurry.jpg", category:"Lunch"},

{name:"Samosa", price:20, img:"images/samosa.jpg", category:"Snacks"},
{name:"Puff", price:25, img:"images/puff.jpg", category:"Snacks"},
{name:"Fries", price:90, img:"images/fries.jpg", category:"Snacks"},
{name:"Lays", price:20, img:"images/lays.jpg", category:"Snacks"},
{name:"Burger", price:120, img:"images/burger.jpg", category:"Snacks"},

{name:"Ice Cream", price:60, img:"images/icecream.jpg", category:"Desserts"},
{name:"Gulab Jamun", price:50, img:"images/gulabjamun.jpg", category:"Desserts"},
{name:"Cake", price:120, img:"images/cake.jpg", category:"Desserts"},
{name:"Brownie", price:100, img:"images/brownie.jpg", category:"Desserts"},
{name:"Pastry", price:80, img:"images/pastry.jpg", category:"Desserts"}
];

let foodItems = [];

// ================= UI =================

function showRegister(){
    loginPage.classList.add("hidden");
    registerPage.classList.remove("hidden");
}

function showLogin(){
    registerPage.classList.add("hidden");
    vendorLoginPage.classList.add("hidden");
    vendorDashboard.classList.add("hidden");
    loginPage.classList.remove("hidden");
}

function showVendorRegister(){
    vendorRegisterPage.classList.remove("hidden");
}

// ================= USER =================

function register(){
fetch("http://localhost:5000/register",{
method:"POST",
headers:{"Content-Type":"application/json"},
body:JSON.stringify({
name:regName.value,
username:regUser.value,
password:regPass.value,
phone:regPhone.value,
address:regAddress.value
})
})
.then(res=>res.text())
.then(data=>{
alert(data);
showLogin();
});
}

function login(){
fetch("http://localhost:5000/login",{
method:"POST",
headers:{"Content-Type":"application/json"},
body:JSON.stringify({
username:username.value,
password:password.value
})
})
.then(res=>res.text())
.then(data=>{

if(data.includes("Invalid") || data.includes("Wrong")){
alert(data);
return;
}

currentUser = JSON.parse(data);

loginPage.classList.add("hidden");
vendorLoginPage.classList.add("hidden");

dashboard.classList.remove("hidden");

loadFoods();

})
.catch(()=>{
alert("Server error");
});
}

// ================= VENDOR =================

function vendorLogin(){

fetch("http://localhost:5000/vendor/login",{
method:"POST",
headers:{"Content-Type":"application/json"},
body:JSON.stringify({
username:vendorUser.value,
password:vendorPass.value
})
})
.then(res=>{
if(!res.ok) throw new Error();
return res.json();
})
.then(data=>{
currentVendor = data;

loginPage.classList.add("hidden");
vendorLoginPage.classList.add("hidden");

vendorDashboard.classList.remove("hidden");

loadVendorFoods();
})
.catch(()=>{
alert("Vendor Login Failed");
});

}

function vendorRegister(){
fetch("http://localhost:5000/vendor/register",{
method:"POST",
headers:{"Content-Type":"application/json"},
body:JSON.stringify({
name:vName.value,
username:vUser.value,
password:vPass.value,
shopName:shopName.value
})
})
.then(res=>res.text())
.then(msg=>{
alert(msg);
vendorRegisterPage.classList.add("hidden");
});
}

// ================= VENDOR FOODS =================

function loadVendorFoods(){

if(!currentVendor) return;

fetch(`http://localhost:5000/vendorFoods/${currentVendor._id}`)
.then(res=>res.json())
.then(data=>{

let container = document.getElementById("vendorFoodContainer");
container.innerHTML = "";

if(data.length === 0){
container.innerHTML = "<p>No foods uploaded</p>";
return;
}

data.forEach(item=>{

let imgSrc = "http://localhost:5000" + item.img;

container.innerHTML += `
<div class="foodCard">
<img src="${imgSrc}">
<h3>${item.name}</h3>
<p>₹${item.price}</p>
</div>
`;

});

});
}

// ================= ADD FOOD =================

function addFood(){

if(!currentVendor){
alert("Login first");
return;
}

if(!foodImage.files[0]){
alert("Select image");
return;
}

let formData = new FormData();

formData.append("name", foodName.value);
formData.append("price", foodPrice.value);
formData.append("category", foodCategory.value);
formData.append("vendorId", currentVendor._id);
formData.append("image", foodImage.files[0]);

fetch("http://localhost:5000/addFood",{
method:"POST",
body:formData
})
.then(res=>res.text())
.then(msg=>{
alert(msg);

foodName.value="";
foodPrice.value="";
foodCategory.value="";
foodImage.value="";

loadVendorFoods();
});

}

// ================= USER FOOD =================

function loadFoods(){
fetch("http://localhost:5000/foods")
.then(res=>res.json())
.then(data=>{
foodItems = [...defaultFoods, ...data];
filterCategory("All");
});
}

function filterCategory(category){
foodContainer.innerHTML = "";

let filtered = category==="All"
? foodItems
: foodItems.filter(item=>item.category.toLowerCase()===category.toLowerCase());

filtered.forEach((item,index)=>{

let imgSrc = item.img.startsWith("/uploads")
? "http://localhost:5000"+item.img
: item.img;

foodContainer.innerHTML += `
<div class="foodCard">
<img src="${imgSrc}">
<h3>${item.name}</h3>
<p>₹${item.price}</p>
<button onclick="addToCart(${index})">Add</button>
</div>
`;

});
}

// ================= CART =================

function addToCart(index){
let qty = prompt("Enter Quantity:");
if(qty){
cart.push({...foodItems[index], qty:parseInt(qty)});
alert("Added to Cart");
}
}

function openCart(){
dashboard.classList.add("hidden");
cartPage.classList.remove("hidden");

let total = 0;
cartItems.innerHTML = "";

cart.forEach((item,i)=>{
let itemTotal = item.price * item.qty;
total += itemTotal;

let imgSrc = item.img.startsWith("/uploads")
? "http://localhost:5000"+item.img
: item.img;

cartItems.innerHTML += `
<div>
<img src="${imgSrc}" width="80">
<h4>${item.name}</h4>
<p>Qty: ${item.qty}</p>
<p>₹${itemTotal}</p>
<button onclick="removeItem(${i})">Remove</button>
</div>
`;
});

totalAmount.innerText = "Total: ₹"+total;
}

function removeItem(i){
cart.splice(i,1);
openCart();
}

function backToMenu(){
cartPage.classList.add("hidden");
dashboard.classList.remove("hidden");
}

function placeOrder(){

if(cart.length===0){
alert("Cart empty");
return;
}

alert(`Order placed!

Name: ${currentUser.name}
Phone: ${currentUser.phone}
Address: ${currentUser.address}

Payment: Cash on Delivery`);

cart=[];
backToMenu();
}

function logout(){
currentUser=null;
dashboard.classList.add("hidden");
loginPage.classList.remove("hidden");
}