
// ==========================================
// CATALOG+ PRODUCT CATALOGUE
// ==========================================

// GOOGLE APPS SCRIPT CONNECTION
const GOOGLE_APPS_SCRIPT_URL =
"https://script.google.com/macros/s/AKfycbys3qlxsnjqJvxZXYmRO4-tIIzQogTOlRcPIyLJOD72H8NIi_ZE2eNRY7QeQW5WdUTaoQ/exec";


// ==========================================
// DEFAULT PRODUCTS
// ==========================================

const defaultProducts = [
    {
        id: 1,
        name: "Everyday Backpack",
        description: "A practical backpack for work, study and travel.",
        price: 1499,
        category: "Accessories",
        image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600"
    },
    {
        id: 2,
        name: "Wireless Headphones",
        description: "Comfortable headphones for music and everyday use.",
        price: 2299,
        category: "Electronics",
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600"
    },
    {
        id: 3,
        name: "Minimal Desk Lamp",
        description: "A modern lamp for reading and studying.",
        price: 999,
        category: "Home",
        image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600"
    }
];


// ==========================================
// LOCAL STORAGE
// ==========================================

function loadProducts() {
    try {
        const saved = localStorage.getItem("catalogPlusProducts");

        if (saved !== null) {
            const parsed = JSON.parse(saved);
            if (Array.isArray(parsed)) return parsed;
        }
    } catch (error) {
        console.error("Loading error:", error);
    }

    return [...defaultProducts];
}

let products = loadProducts();

function saveProducts() {
    try {
        localStorage.setItem(
            "catalogPlusProducts",
            JSON.stringify(products)
        );
    } catch (error) {
        console.error(error);
        alert("Could not save products in this browser.");
    }
}

if (localStorage.getItem("catalogPlusProducts") === null) {
    saveProducts();
}


// ==========================================
// HTML ELEMENTS
// ==========================================

const productGrid = document.getElementById("product-grid");
const productCount = document.getElementById("product-count");
const searchInput = document.getElementById("search-input");
const categoryFilter = document.getElementById("category-filter");
const productForm = document.getElementById("product-form");


// ==========================================
// DISPLAY PRODUCTS
// ==========================================

function displayProducts() {
    const searchText = searchInput.value.toLowerCase().trim();
    const selectedCategory = categoryFilter.value;

    const filteredProducts = products.filter(product => {
        const matchesSearch =
            product.name.toLowerCase().includes(searchText) ||
            product.description.toLowerCase().includes(searchText);

        const matchesCategory =
            selectedCategory === "all" ||
            product.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    productGrid.innerHTML = "";

    productCount.textContent =
        `${filteredProducts.length} products`;

    if (filteredProducts.length === 0) {
        const message = document.createElement("p");
        message.className = "no-products";
        message.textContent = "No products found.";
        productGrid.appendChild(message);
        return;
    }

    filteredProducts.forEach(product => {
        const card = document.createElement("article");
        card.className = "product-card";

        if (product.image) {
            const image = document.createElement("img");
            image.className = "product-image";
            image.src = product.image;
            image.alt = product.name;
            image.loading = "lazy";

            image.onerror = function() {
                this.style.display = "none";
            };

            card.appendChild(image);
        } else {
            const placeholder = document.createElement("div");
            placeholder.className = "product-art";
            placeholder.textContent = "✦";
            card.appendChild(placeholder);
        }

        const info = document.createElement("div");
        info.className = "product-info";

        const name = document.createElement("h3");
        name.textContent = product.name;

        const description = document.createElement("p");
        description.textContent = product.description;

        const category = document.createElement("p");
        category.textContent = product.category;

        const price = document.createElement("span");
        price.className = "product-price";
        price.textContent =
            "₹" + Number(product.price).toLocaleString("en-IN");

        info.append(name, description, category, price);
        card.appendChild(info);
        productGrid.appendChild(card);
    });
}


// ==========================================
// SEARCH AND FILTER
// ==========================================

searchInput.addEventListener("input", displayProducts);
categoryFilter.addEventListener("change", displayProducts);


// ==========================================
// ADD PRODUCT TO WEBSITE AND GOOGLE SHEETS
// ==========================================

productForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const name =
        document.getElementById("product-name").value.trim();

    const description =
        document.getElementById("product-description").value.trim();

    const price =
        Number(document.getElementById("product-price").value);

    const category =
        document.getElementById("product-category").value;

    if (!name || !description ||
        !Number.isFinite(price) || price <= 0 || !category) {
        alert("Please enter valid product details.");
        return;
    }

    const newProduct = {
        id: Date.now(),
        name: name,
        description: description,
        price: price,
        category: category,
        image: ""
    };

    const submitButton = productForm.querySelector(
        'button[type="submit"], input[type="submit"]'
    );

    if (submitButton) submitButton.disabled = true;

    try {
        await fetch(GOOGLE_APPS_SCRIPT_URL, {
            method: "POST",
            mode: "no-cors",
            headers: {
                "Content-Type": "text/plain;charset=utf-8"
            },
            body: JSON.stringify({
                name: name,
                description: description,
                price: price,
                category: category
            })
        });

        products.push(newProduct);
        saveProducts();

        productForm.reset();
        searchInput.value = "";
        categoryFilter.value = "all";

        displayProducts();

        alert(
            "Product request sent. Check Google Sheets to confirm it was saved."
        );

    } catch (error) {
        console.error("Product submission error:", error);

        alert(
            "Could not send the product. Please check your internet connection."
        );

    } finally {
        if (submitButton) submitButton.disabled = false;
    }
});


// ==========================================
// SMART PRODUCT DESCRIPTION GENERATOR
// ==========================================

const descriptionButton =
    document.getElementById("generate-description");

const descriptionOutput =
    document.getElementById("description-output");

descriptionButton.addEventListener("click", function() {
    const name =
        document.getElementById("ai-product-name").value.trim();

    const features =
        document.getElementById("ai-product-features").value.trim();

    if (!name || !features) {
        alert("Please enter the product name and features.");
        return;
    }

    const description =
        `Discover the ${name}, designed to make your everyday life easier. ` +
        `Featuring ${features}, this product combines practicality, ` +
        `quality and convenience. Make it a part of your everyday essentials today!`;

    descriptionOutput.textContent = description;
});


// ==========================================
// COPY PRODUCT DESCRIPTION
// ==========================================

document.getElementById("copy-description")
.addEventListener("click", async function() {
    const text = descriptionOutput.textContent;

    if (text === "Your product description will appear here.") {
        alert("Generate a description first.");
        return;
    }

    try {
        await navigator.clipboard.writeText(text);
        alert("Description copied successfully!");
    } catch (error) {
        alert("Copy unavailable. Please copy manually.");
    }
});


// ==========================================
// MARKETING CAMPAIGN PLANNER
// ==========================================

const campaignButton =
    document.getElementById("generate-campaign");

const campaignOutput =
    document.getElementById("campaign-output");

campaignButton.addEventListener("click", function() {
    const product =
        document.getElementById("campaign-product").value.trim();

    const audience =
        document.getElementById("campaign-audience").value;

    const goal =
        document.getElementById("campaign-goal").value;

    if (!product || !audience || !goal) {
        alert("Please complete all campaign details.");
        return;
    }

    const campaignIdeas = {
        "Brand Awareness":
            "Introduce your product through informative posts, product highlights and brand storytelling.",

        "Increase Sales":
            "Create promotional offers, product demonstrations and special discounts.",

        "Product Launch":
            "Build excitement with teaser posts, a launch announcement and introductory offers.",

        "Customer Engagement":
            "Organize polls, interactive stories, customer reviews and product-related activities."
    };

    campaignOutput.innerHTML = "";

    const heading = document.createElement("h4");
    heading.textContent = product + " Campaign";

    const audienceText = document.createElement("p");
    audienceText.textContent = "Target Audience: " + audience;

    const goalText = document.createElement("p");
    goalText.textContent = "Campaign Goal: " + goal;

    const strategyHeading = document.createElement("h4");
    strategyHeading.textContent = "Suggested Strategy";

    const strategy = document.createElement("p");
    strategy.textContent = campaignIdeas[goal];

    const platformHeading = document.createElement("h4");
    platformHeading.textContent = "Suggested Platforms";

    const platforms = document.createElement("p");
    platforms.textContent =
        "Instagram, Facebook and WhatsApp.";

    campaignOutput.append(
        heading,
        audienceText,
        goalText,
        strategyHeading,
        strategy,
        platformHeading,
        platforms
    );
});


// ==========================================
// INITIALIZE WEBSITE
// ==========================================

displayProducts();
