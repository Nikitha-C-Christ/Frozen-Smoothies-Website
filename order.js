// ==========================================
// FROZEN SMOOTHIES - ORDERING SYSTEM
// ==========================================


// ==========================================
// 1. GLOBAL VARIABLES
// ==========================================

let allCategories = [];
let cart = [];
let currentCategoryIndex = 0;

const WHATSAPP_NUMBER = "919884411708";


// ==========================================
// 2. LOAD MENU FROM INDEX.HTML
// ==========================================

async function loadMenu() {

    const categoryList = document.getElementById("category-list");

    try {

        const response = await fetch("index.html");

        if (!response.ok) {
            throw new Error("Unable to load the menu.");
        }

        const html = await response.text();

        const parser = new DOMParser();

        const menuDocument = parser.parseFromString(
            html,
            "text/html"
        );

        const sections = menuDocument.querySelectorAll(
            ".product-section"
        );

        allCategories = [];

        sections.forEach((section, categoryIndex) => {

            const heading = section.querySelector("h2");

            if (!heading) return;

            const products = [];

            const cards = section.querySelectorAll(
                ".product-card"
            );

            cards.forEach((card, productIndex) => {

                const nameElement = card.querySelector("h3");

                const imageElement = card.querySelector("img");

                const priceElement = card.querySelector("p");

                if (!nameElement || !priceElement) return;

                const priceText = priceElement.textContent.trim();

                // Extract all prices from the product
                const priceMatches = [
                    ...priceText.matchAll(
                        /₹\s*([\d,]+(?:\.\d{1,2})?)/g
                    )
                ];

                const prices = priceMatches.map(match =>
                    Number(match[1].replace(/,/g, ""))
                );

                // Ignore products without readable prices
                if (prices.length === 0) return;

                const priceOptions = prices.map((price, index) => {

                    let size = "";

                    if (prices.length > 1) {

                        if (/small/i.test(priceText) &&
                            /large/i.test(priceText)) {

                            size = index === 0 ? "Small" : "Large";

                        } else {

                            size = index === 0
                                ? "Option 1"
                                : "Option " + (index + 1);

                        }

                    }

                    return {
                        size: size,
                        price: price
                    };

                });

                products.push({

                    id: `${categoryIndex}-${productIndex}`,

                    name: nameElement.textContent.trim(),

                    image: imageElement
                        ? imageElement.getAttribute("src")
                        : "",

                    priceText: priceText,

                    priceOptions: priceOptions

                });

            });

            if (products.length > 0) {

                allCategories.push({

                    name: heading.textContent.trim(),

                    products: products

                });

            }

        });


        if (allCategories.length === 0) {

            throw new Error("No products were found.");

        }

        displayCategories();

        displayProducts(0);

    }

    catch (error) {

        categoryList.textContent =
            "Unable to load the menu. Please open the website using Live Server or GitHub Pages.";

        console.error(error);

    }

}


// ==========================================
// 3. DISPLAY MENU CATEGORIES
// ==========================================

function displayCategories() {

    const categoryList = document.getElementById(
        "category-list"
    );

    categoryList.innerHTML = "";

    allCategories.forEach((category, index) => {

        const button = document.createElement("button");

        button.type = "button";

        button.className = "category-button";

        button.textContent = category.name;

        button.addEventListener("click", () => {

            displayProducts(index);

        });

        categoryList.appendChild(button);

    });

}


// 4. DISPLAY PRODUCTS
function displayProducts(categoryIndex) {

    currentCategoryIndex = categoryIndex;

    const productContainer = document.getElementById("category-products");
    const category = allCategories[categoryIndex];

    if (!category) return;

    productContainer.innerHTML = "";

    const heading = document.createElement("h2");
    heading.textContent = category.name;
    productContainer.appendChild(heading);

    category.products.forEach(product => {

        const card = document.createElement("div");
        card.className = "order-product-card";

        if (product.image) {
            const image = document.createElement("img");
            image.src = product.image;
            image.alt = product.name;
            card.appendChild(image);
        }

        const name = document.createElement("h3");
        name.textContent = product.name;
        card.appendChild(name);

        const price = document.createElement("p");
        price.textContent = product.priceText;
        card.appendChild(price);

        let selectedPrice = product.selectedPrice || product.priceOptions[0];

        const actionArea = document.createElement("div");
        actionArea.className = "product-action-area";

        // Display ADD or quantity buttons
        function updateProductButton() {

            actionArea.innerHTML = "";

            const existingItem = cart.find(item =>
                item.id === product.id &&
                item.price === selectedPrice.price &&
                item.size === selectedPrice.size
            );

            if (existingItem) {

                const minusButton = document.createElement("button");
                minusButton.textContent = "−";
                minusButton.className = "product-quantity-button";

                minusButton.addEventListener("click", () => {
                    changeQuantity(cart.indexOf(existingItem), -1);
                });

                const quantity = document.createElement("span");
                quantity.textContent = existingItem.quantity;
                quantity.className = "product-quantity-number";

                const plusButton = document.createElement("button");
                plusButton.textContent = "+";
                plusButton.className = "product-quantity-button";

                plusButton.addEventListener("click", () => {
                    addToCart(product, selectedPrice);
                });

                actionArea.appendChild(minusButton);
                actionArea.appendChild(quantity);
                actionArea.appendChild(plusButton);

            } else {

                const addButton = document.createElement("button");
                addButton.textContent = "ADD";
                addButton.className = "add-cart-button";

                addButton.addEventListener("click", () => {
                    addToCart(product, selectedPrice);
                });

                actionArea.appendChild(addButton);
            }
        }

        // Size selection
        if (product.priceOptions.length > 1) {

            const sizeSelect = document.createElement("select");
            sizeSelect.className = "product-size";

            product.priceOptions.forEach(option => {

                const optionElement = document.createElement("option");

                optionElement.value = option.price;
                optionElement.textContent =
                    option.size + " - ₹" + option.price;

                sizeSelect.appendChild(optionElement);
            });

            sizeSelect.addEventListener("change", () => {

                selectedPrice = product.priceOptions.find(
                    option => option.price === Number(sizeSelect.value)
                );

                product.selectedPrice = selectedPrice;

                updateProductButton();
            });

            card.appendChild(sizeSelect);
        }

        card.appendChild(actionArea);

        updateProductButton();

        productContainer.appendChild(card);
    });
}

// 5. ADD PRODUCTS TO CART
function addToCart(product, selectedPrice) {

    const existingItem = cart.find(item =>
        item.id === product.id &&
        item.price === selectedPrice.price &&
        item.size === selectedPrice.size
    );

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            image: product.image,
            size: selectedPrice.size,
            price: selectedPrice.price,
            quantity: 1
        });
    }

    displayCart();
    displayProducts(currentCategoryIndex);
}

// 6. DISPLAY SHOPPING CART
function displayCart() {
    const cartContainer = document.getElementById("cart-items");
    const totalElement = document.getElementById("cart-total");

    cartContainer.innerHTML = "";
    let total = 0;

    if (cart.length === 0) {
        cartContainer.textContent = "Your cart is empty.";
        totalElement.textContent = "0";
        return;
    }

    cart.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;

        const cartItem = document.createElement("div");
        cartItem.className = "cart-item";

        // Product name and price
        const details = document.createElement("div");
        details.className = "cart-product-details";

        const name = document.createElement("span");
        name.textContent = item.name +
            (item.size ? " (" + item.size + ")" : "");

        const price = document.createElement("span");
        price.textContent = "₹" + item.price;

        details.appendChild(name);
        details.appendChild(price);

        // Quantity controls
        const quantityControls = document.createElement("div");
        quantityControls.className = "quantity-controls";

        const decreaseButton = document.createElement("button");
        decreaseButton.type = "button";
        decreaseButton.textContent = "−";
        decreaseButton.addEventListener("click", () => {
            changeQuantity(index, -1);
        });

        const quantity = document.createElement("span");
        quantity.textContent = item.quantity;

        const increaseButton = document.createElement("button");
        increaseButton.type = "button";
        increaseButton.textContent = "+";
        increaseButton.addEventListener("click", () => {
            changeQuantity(index, 1);
        });

        quantityControls.appendChild(decreaseButton);
        quantityControls.appendChild(quantity);
        quantityControls.appendChild(increaseButton);

        // Subtotal
        const subtotal = document.createElement("div");
        subtotal.className = "cart-subtotal";
        subtotal.textContent = "Subtotal: ₹" + itemTotal;

        // Remove button
        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.className = "remove-cart-button";
        removeButton.textContent = "Remove";

        removeButton.addEventListener("click", () => {
            removeFromCart(index);
        });

        // Add everything to the cart row
        cartItem.appendChild(details);
        cartItem.appendChild(quantityControls);
        cartItem.appendChild(subtotal);
        cartItem.appendChild(removeButton);

        cartContainer.appendChild(cartItem);
    });

    totalElement.textContent = total;
}


// 7. CHANGE PRODUCT QUANTITY
function changeQuantity(index, change) {

    if (!cart[index]) return;

    cart[index].quantity += change;

    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }

    displayCart();
    displayProducts(currentCategoryIndex);
}

// ==========================================
// 8. REMOVE PRODUCT FROM CART
// ==========================================

function removeFromCart(index) {

    cart.splice(index, 1);

    displayCart();

    displayProducts(currentCategoryIndex);

}


// ==========================================
// 9. PROCEED TO CHECKOUT
// ==========================================

document.getElementById("checkout-button")
    .addEventListener("click", function () {

        if (cart.length === 0) {

            alert("Please add products to your cart first.");

            return;

        }


        document.getElementById("checkout").scrollIntoView({

            behavior: "smooth"

        });

    });


// ==========================================
// 10. DELIVERY ADDRESS REQUIREMENT
// ==========================================

const orderType = document.getElementById("order-type");

const addressField = document.getElementById(
    "customer-address"
);


function updateAddressRequirement() {

    if (orderType.value === "Delivery") {

        addressField.required = true;

        addressField.placeholder =
            "Enter your complete delivery address";

    }

    else {

        addressField.required = false;

        addressField.value = "";

        addressField.placeholder =
            "Not required for store pickup";

    }

}


orderType.addEventListener(
    "change",
    updateAddressRequirement
);
 // ======================================
// PAYMENT METHOD - SHOW UPI QR CODE
// ======================================

const paymentMethod = document.getElementById("payment-method");
const upiPayment = document.getElementById("upi-payment");

if (paymentMethod && upiPayment) {

    paymentMethod.addEventListener("change", function () {

        if (paymentMethod.value === "UPI") {
            upiPayment.style.display = "block";
        } else {
            upiPayment.style.display = "none";
        }

    });

}

// ==========================================
// 11. PLACE ORDER THROUGH WHATSAPP
// ==========================================

document.getElementById("checkout-form")
    .addEventListener("submit", function (event) {

        event.preventDefault();


        if (cart.length === 0) {

            alert("Your cart is empty. Please add products first.");

            return;

        }


        const customerName = document.getElementById(
            "customer-name"
        ).value.trim();


        const customerPhone = document.getElementById(
            "customer-phone"
        ).value.trim();


        const selectedOrderType = orderType.value;


        const customerAddress = addressField.value.trim();


        // Calculate total

        let total = 0;

        let orderDetails = "";


        cart.forEach(item => {

            const itemTotal = item.price * item.quantity;

            total += itemTotal;


            orderDetails +=

                "\n" +
                item.name +
                (item.size ? " (" + item.size + ")" : "") +
                "\nQuantity: " + item.quantity +
                "\nPrice: ₹" + item.price +
                "\nSubtotal: ₹" + itemTotal +
                "\n";

        });


        // Prepare WhatsApp message

        let message =

            "HELLO FROZEN SMOOTHIES!\n\n" +

            "I would like to place an order.\n\n" +

            "CUSTOMER DETAILS\n" +

            "Name: " + customerName + "\n" +

            "Phone: " + customerPhone + "\n" +

            "Order Type: " + selectedOrderType + "\n";


        if (selectedOrderType === "Delivery") {

            message +=
                "Delivery Address: " +
                customerAddress +
                "\n";

        }


        message +=

            "\nORDER DETAILS\n" +

            orderDetails +

            "\nTOTAL AMOUNT: ₹" + total +

            "\n\nPlease confirm my order and payment details. Thank you!";


        // Open WhatsApp

        const whatsappURL =

            "https://wa.me/" +
            WHATSAPP_NUMBER +
            "?text=" +
            encodeURIComponent(message);


        window.open(whatsappURL, "_blank");

    });


// ==========================================
// 12. LOAD MENU WHEN PAGE OPENS
// ==========================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        loadMenu();

        displayCart();

        updateAddressRequirement();

    }
);