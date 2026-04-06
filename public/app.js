// 1. የምግቦች ዝርዝር (ከነመገኘታቸው ሁኔታ ጋር)
const menu = [
  { name: "Burger", price: 150, available: true },
  { name: "Pizza", price: 300, available: true },
  { name: "Juice", price: 100, available: false }, // ይህ ምግብ ለጊዜው የለም
  { name: "Fries", price: 80, available: true }
];

let cart = [];

// 2. ከ URL ላይ የጠረጴዛ ቁጥር ማግኘት (ለምሳሌ index.html?table=5)
const params = new URLSearchParams(window.location.search);
const table = params.get("table") || "1"; // ጠረጴዛ ካልተመረጠ 1 ይሁን

const tableInfo = document.getElementById("tableInfo");
if (tableInfo) tableInfo.innerText = "Table: " + table;

// 3. ሜኑውን በገጹ ላይ የሚያወጣ ፋንክሽን
function renderMenu() {
  const menuDiv = document.getElementById("menu");
  if (!menuDiv) return;
  
  menuDiv.innerHTML = ""; // መጀመሪያ ባዶ እናድርገው

  menu.forEach(item => {
    const div = document.createElement("div");
    div.className = "menu-item";
    div.style.border = "1px solid #ddd";
    div.style.padding = "15px";
    div.style.margin = "10px";
    div.style.borderRadius = "8px";

    if (item.available) {
      // ምግብ ካለ - አዝራሩ ይሰራል
      div.innerHTML = `
        <p><strong>${item.name}</strong> - ${item.price} ETB</p>
        <button onclick='addToCart(${JSON.stringify(item)})' style="background-color: #28a745; color: white; border: none; padding: 8px 15px; cursor: pointer; border-radius: 5px;">Add to Cart</button>
      `;
    } else {
      // ምግብ ከሌለ - አዝራሩ አይሰራም (Disabled)
      div.innerHTML = `
        <p style="color: gray;"><strong>${item.name}</strong> - ${item.price} ETB</p>
        <button disabled style="background-color: #ccc; color: #666; border: none; padding: 8px 15px; cursor: not-allowed; border-radius: 5px;">Not Available ❌</button>
      `;
    }
    menuDiv.appendChild(div);
  });
}

// 4. ምግብ ወደ ካርት መጨመር
function addToCart(item) {
  cart.push(item);
  renderCart();
}

// 5. ካርቱን በገጹ ላይ ማሳየት
function renderCart() {
  const cartList = document.getElementById("cart");
  if (!cartList) return;
  
  cartList.innerHTML = "";
  cart.forEach(item => {
    const li = document.createElement("li");
    li.style.padding = "5px 0";
    li.innerText = `🍴 ${item.name} - ${item.price} ETB`;
    cartList.appendChild(li);
  });
}

// 6. ትዕዛዝ ለመላክ (Place Order)
async function placeOrder() {
  if (cart.length === 0) {
    alert("እባክህ መጀመሪያ ምግብ ምረጥ!");
    return;
  }

  let total = 0;
  cart.forEach(item => { total += item.price; });

  try {
    const res = await fetch("/order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        table: table,
        items: cart,
        total: total 
      })
    });

    if (res.ok) {
      // ትዕዛዙ ከተሳካ ደረሰኙን እናሳያለን
      showReceipt(cart, total);
      // ካርቱን እናጸዳለን
      cart = [];
      renderCart();
    } else {
      alert("ትዕዛዙ አልተላከም፣ እባክህ እንደገና ሞክር።");
    }
  } catch (error) {
    console.error("Error:", error);
    alert("ከሰርቨሩ ጋር መገናኘት አልተቻለም!");
  }
}

// 7. ደረሰኝ ማሳየት (Receipt)
function showReceipt(cartItems, totalAmount) {
  const receiptDiv = document.getElementById("receipt");
  if (!receiptDiv) return;

  receiptDiv.style.display = "block";
  document.getElementById("r-table").innerText = "Table: " + table;

  const itemsList = document.getElementById("r-items");
  itemsList.innerHTML = "";

  cartItems.forEach(item => {
    const li = document.createElement("li");
    li.style.display = "flex";
    li.style.justifyContent = "space-between";
    li.innerHTML = `<span>${item.name}</span> <span>${item.price} ETB</span>`;
    itemsList.appendChild(li);
  });

  document.getElementById("r-total").innerText = "Grand Total: " + totalAmount + " ETB";
}

// *** በጣም አስፈላጊው ክፍል፡ ገጹ ሲከፈት ሜኑው እንዲመጣ መጥራት ***
window.onload = function() {
  renderMenu();
};