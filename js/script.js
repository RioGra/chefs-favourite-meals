// Chef's Favorite Meals Ordering Application
// Interacts with TheMealDB API to take and complete orders

// ============================================================
// SETUP AND INITIALIZATION
// ============================================================

// DOM Elements
// Ingredient search elements where user types ingredients
const ingredientInput = document.getElementById("ingredient-input");

// Find Chef's Favorite Meal button to trigger meal search
const findMealBtn = document.getElementById("find-meal-btn");

// Message display area
const messageArea = document.getElementById("message-area");

// Meals grid elements
const mealsGrid = document.getElementById("meals-grid");
const mealOptions = document.getElementById("meal-options");

// Navigation elements
const myOrdersNavBtn = document.getElementById("my-orders-nav-btn");
const myOrdersCart = document.getElementById("my-orders-cart");
const closeMyOrdersBtn = document.getElementById("close-my-orders-btn");
const ordersSummary = document.getElementById("orders-summary");

// Global variables (stores currently selected meal across functions)
let currentMeal = null;

// Initialize application -waits for webpage to fully load before setting up the app
document.addEventListener("DOMContentLoaded", function () {
	initializeApp();
});

//Main setup function
function initializeApp() {
	// Add event listeners for meal search
	findMealBtn.addEventListener("click", handleFindMeal);

	// Add event listeners for cart
	myOrdersNavBtn.addEventListener("click", openMyOrdersCart);
	closeMyOrdersBtn.addEventListener("click", hideMyOrdersCart);

	// Add cart button listeners for button click handling
	document.addEventListener("click", function (e) {
		if (e.target && e.target.id === "complete-order-cart-btn") {
			e.stopPropagation();
			handleCompleteOrderFromCart();
			return;
		}
		if (e.target && e.target.id === "clear-all-cart-btn") {
			e.stopPropagation();
			handleClearAllFromCart();
			return;
		}
	});

	// Close cart when clicking outside (but not on recipe section or meal cards)
	document.addEventListener("click", function (e) {
		const recipeSection = document.getElementById("recipe-section");
		const isRecipeOpen =
			recipeSection && recipeSection.style.display === "flex";

		// Don't close cart if clicking on recipe section
		if (recipeSection && recipeSection.contains(e.target)) {
			return;
		}

		// Don't close cart if clicking on meal cards
		if (mealsGrid && mealsGrid.contains(e.target)) {
			return;
		}

		if (
			myOrdersCart.classList.contains("show") &&
			!myOrdersCart.contains(e.target) &&
			!myOrdersNavBtn.contains(e.target)
		) {
			hideMyOrdersCart();
		}
	});

	// Allow Enter key to trigger search
	ingredientInput.addEventListener("keypress", function (e) {
		if (e.key === "Enter") {
			e.preventDefault();
			handleFindMeal();
		}
	});

	// Initialize order number if not exists
	if (!sessionStorage.getItem("lastOrderNumber")) {
		sessionStorage.setItem("lastOrderNumber", "0");
	}

	// Initialize orders array if not exists
	if (!sessionStorage.getItem("orders")) {
		sessionStorage.setItem("orders", JSON.stringify([]));
	}

	// Initialize last order number if not exists
	if (!sessionStorage.getItem("lastOrderNumber")) {
		sessionStorage.setItem("lastOrderNumber", "0");
	}
}

// Utility function to show messages
function showMessage(message, type) {
	messageArea.innerHTML = `<div class="message ${type}">${message}</div>`;

	// Auto-hide success and info messages after 5 seconds
	if (type === "success" || type === "info") {
		setTimeout(() => {
			messageArea.innerHTML = "";
		}, 5000);
	}
}

// ============================================================
// 1. TAKING ORDERS
// ============================================================

// Handle find meal functionality using async/await as API calls take time to complete
async function handleFindMeal() {
	const ingredient = ingredientInput.value.trim();

	if (!ingredient) {
		showMessage("Please enter a main ingredient", "error");
		return;
	}

	// Convert ingredient for API: lowercase and replace spaces with underscores
	const apiIngredient = ingredient.toLowerCase().replace(/\s+/g, "_");

	showMessage("Finding chef's favorite meal...", "info");

	try {
		// Try multiple search strategies for better results
		let data = null;

		// Strategy 1: Search by ingredient
		let response = await fetch(
			`https://www.themealdb.com/api/json/v1/1/filter.php?i=${apiIngredient}`
		);
		data = await response.json();

		// Strategy 2: If no results, try searching by meal name
		if (!data.meals || data.meals.length === 0) {
			response = await fetch(
				`https://www.themealdb.com/api/json/v1/1/search.php?s=${apiIngredient}`
			);
			data = await response.json();
		}

		if (!data.meals || data.meals.length === 0) {
			showMessage(
				`No meals found with "${ingredient}". Try ingredients like: chicken, beef, salmon, rice, pasta, tomato, onion, or garlic.`,
				"error"
			);
			hideMealsGrid();
			return;
		}

		// Show 4 random meal options for user to choose from
		const mealCount = Math.min(4, data.meals.length);
		const selectedMeals = [];

		// Get 4 random unique meals
		const availableMeals = [...data.meals];
		for (let i = 0; i < mealCount; i++) {
			const randomIndex = Math.floor(Math.random() * availableMeals.length);
			selectedMeals.push(availableMeals.splice(randomIndex, 1)[0]);
		}

		// Display meal options
		await displayMealOptions(selectedMeals);
	} catch (error) {
		console.error("Error fetching meal:", error);
		showMessage(
			"Error connecting to the meal database. Please try again.",
			"error"
		);
		hideMealsGrid();
	}
}

// Display multiple meal options for user selection
async function displayMealOptions(meals) {
	try {
		showMessage("Loading meal options...", "info");

		// Clear previous options
		mealOptions.innerHTML = "";

		// Get detailed information for each meal
		for (const meal of meals) {
			const response = await fetch(
				`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${meal.idMeal}`
			);
			const data = await response.json();

			if (data.meals && data.meals.length > 0) {
				const fullMeal = data.meals[0];
				createMealOption(fullMeal);
			}
		}

		// Show the meals grid
		mealsGrid.style.display = "block";
		showMessage("Choose your favorite meal!", "success");
	} catch (error) {
		console.error("Error loading meal options:", error);
		showMessage("Error loading meal options. Please try again.", "error");
		hideMealsGrid();
	}
}

// Create individual meal option card
function createMealOption(meal) {
	const mealDiv = document.createElement("div");
	mealDiv.className = "meal-option";

	// Truncate instructions for preview
	const instructions =
		meal.strInstructions.length > 150
			? meal.strInstructions.substring(0, 150) + "..."
			: meal.strInstructions;

	mealDiv.innerHTML = `
		<img src="${meal.strMealThumb}" alt="${meal.strMeal}">
		<div class="meal-option-info">
			<h4>${meal.strMeal}</h4>
			<p>${instructions}</p>
			<div class="meal-actions">
				<button class="select-meal-btn" onclick="selectMeal('${meal.idMeal}')">
					Select This Meal
				</button>
				<button class="view-recipe-btn" onclick="viewFullRecipe('${meal.idMeal}')">
					View Recipe
				</button>
			</div>
		</div>
	`;

	mealOptions.appendChild(mealDiv);
}

// Handle meal selection
async function selectMeal(mealId) {
	try {
		showMessage("Loading meal details...", "info");

		const response = await fetch(
			`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${mealId}`
		);
		const data = await response.json();

		if (data.meals && data.meals.length > 0) {
			currentMeal = data.meals[0];
			showMessage(`${currentMeal.strMeal} selected!`, "success");

			// Show meal preview in cart and open it
			showAddToOrderSection();
			openMyOrdersCart();
		} else {
			showMessage("Error loading meal details. Please try again.", "error");
		}
	} catch (error) {
		console.error("Error selecting meal:", error);
		showMessage("Error selecting meal. Please try again.", "error");
	}
}

// Show add to order section (now in cart)
function showAddToOrderSection() {
	const selectedMealSection = document.getElementById("selected-meal-section");
	const selectedMealInfo = document.getElementById("selected-meal-info");

	// Update the selected meal information with image and description
	selectedMealInfo.innerHTML = `
		<div class="selected-meal-display">
			<img src="${currentMeal.strMealThumb}" alt="${
		currentMeal.strMeal
	}" class="selected-meal-thumb">
			<div class="selected-meal-details">
				<h3>${currentMeal.strMeal}</h3>
				<p class="meal-category">${currentMeal.strCategory || ""} ${
		currentMeal.strArea ? "• " + currentMeal.strArea : ""
	}</p>
			</div>
		</div>
		<div class="selected-meal-button-row">
			<button class="action-row-btn recipe-btn" onclick="viewFullRecipe('${
				currentMeal.idMeal
			}')">
				View Recipe
			</button>
			<button class="action-row-btn add-btn" onclick="handleAddToOrder()">
				Add to Cart
			</button>
		</div>
	`;

	// Show the selected meal section in cart
	selectedMealSection.style.display = "block";
}

// Hide meals grid
function hideMealsGrid() {
	mealsGrid.style.display = "none";
	// Also hide the selected meal section in order management
	const selectedMealSection = document.getElementById("selected-meal-section");
	if (selectedMealSection) {
		selectedMealSection.style.display = "none";
	}
	// Remove legacy add-to-order-section if it exists
	const orderSection = document.getElementById("add-to-order-section");
	if (orderSection) {
		orderSection.remove();
	}
}

// ============================================================
// 2. STORING ORDERS
// ============================================================

// Handle add to order functionality
function handleAddToOrder() {
	if (!currentMeal) {
		showMessage("No meal selected to add to order", "error");
		return;
	}

	// Generate new order number
	const lastOrderNumber =
		parseInt(sessionStorage.getItem("lastOrderNumber")) || 0;
	const newOrderNumber = lastOrderNumber + 1;

	// Create order object with description, order number, image, and completion status
	const order = {
		orderNumber: newOrderNumber,
		description: currentMeal.strMeal, // Using strMeal field as description
		image: currentMeal.strMealThumb, // Add meal image
		completionStatus: "incomplete",
		timestamp: new Date().toISOString(),
	};

	// Get existing orders
	const existingOrders = JSON.parse(sessionStorage.getItem("orders")) || [];

	// Add new order to array
	existingOrders.push(order);

	// Store updated orders and new order number
	sessionStorage.setItem("orders", JSON.stringify(existingOrders));
	sessionStorage.setItem("lastOrderNumber", newOrderNumber.toString());

	// Hide selected meal section after adding
	const selectedMealSection = document.getElementById("selected-meal-section");
	if (selectedMealSection) {
		selectedMealSection.style.display = "none";
	}

	// Update cart display with new order
	displayOrdersSummary();

	showMessage(
		`Order #${newOrderNumber} added to cart: ${order.description}`,
		"success"
	);

	// Clear current meal
	currentMeal = null;
}

// ============================================================
// 3. DISPLAYING AND COMPLETING ORDERS
// ============================================================

// Open cart
function openMyOrdersCart() {
	// Ensure cart is properly displayed and scrolled to top
	myOrdersCart.style.display = "block";

	// Scroll cart to top to show selected meal
	const cartContainer = myOrdersCart.querySelector(".cart-container");
	if (cartContainer) {
		cartContainer.scrollTop = 0;
	}

	// Small delay to ensure display is set before adding show class
	setTimeout(() => {
		myOrdersCart.classList.add("show");
	}, 10);
	myOrdersNavBtn.classList.add("active");
	displayOrdersSummary();
}

// Hide cart function runs when user closes cart
function hideMyOrdersCart() {
	myOrdersCart.classList.remove("show");
	myOrdersNavBtn.classList.remove("active");
	// Hide selected meal section when closing cart
	const selectedMealSection = document.getElementById("selected-meal-section");
	if (selectedMealSection) {
		selectedMealSection.style.display = "none";
	}
	// Let user scroll main page again after cart closes
	document.body.style.overflow = "auto";
	// Wait for cart to close before hiding
	setTimeout(() => {
		myOrdersCart.style.display = "none";
	}, 300);
}

// Display orders summary
function displayOrdersSummary() {
	const incompleteOrders = getIncompleteOrders();
	const completedOrders = getAllOrders().filter(
		(order) => order.completionStatus === "completed"
	);

	let summaryHTML = "";

	// Incomplete Orders Section
	if (incompleteOrders.length === 0 && completedOrders.length === 0) {
		summaryHTML = `
			<div class="empty-cart">
				<h3>Your cart is currently empty</h3>
				<button class="continue-shopping-btn" onclick="hideMyOrdersCart()">Continue Shopping</button>
			</div>
		`;
	} else {
		// Show incomplete orders
		if (incompleteOrders.length > 0) {
			summaryHTML += `<h3 class="cart-section-title">Current Orders</h3>`;

			// Display each order individually
			incompleteOrders.forEach((order) => {
				summaryHTML += `
					<div class="cart-item">
						${order.image ? `<img src="${order.image}" alt="${order.description}">` : ""}
						<div class="cart-item-details">
							<div class="cart-item-name">${order.description}</div>
							<div class="cart-item-order-number">Order #${order.orderNumber}</div>
						</div>
					</div>
				`;
			});
		}

		// Show completed orders
		if (completedOrders.length > 0) {
			summaryHTML += `<h3 class="cart-section-title completed-title">Completed Orders</h3>`;

			completedOrders.forEach((order) => {
				summaryHTML += `
					<div class="cart-item completed-order">
						${order.image ? `<img src="${order.image}" alt="${order.description}">` : ""}
					<div class="cart-item-details">
						<div class="cart-item-name">${order.description}</div>
						<div class="cart-item-status">Order #${order.orderNumber} - Completed</div>
					</div>
					</div>
				`;
			});
		}
	}

	ordersSummary.innerHTML = summaryHTML;
}

// Get incomplete orders
function getIncompleteOrders() {
	const orders = JSON.parse(sessionStorage.getItem("orders")) || [];
	return orders.filter((order) => order.completionStatus === "incomplete");
}

// Get all orders
function getAllOrders() {
	return JSON.parse(sessionStorage.getItem("orders")) || [];
}

// Mark order as complete
function completeOrder(orderNumber) {
	const orders = getAllOrders();
	const orderIndex = orders.findIndex(
		(order) => order.orderNumber === orderNumber
	);

	if (orderIndex !== -1) {
		orders[orderIndex].completionStatus = "completed";
		orders[orderIndex].completedAt = new Date().toISOString();
		sessionStorage.setItem("orders", JSON.stringify(orders));
		return true;
	}
	return false;
}

// Handle complete order from cart
function handleCompleteOrderFromCart() {
	const incompleteOrders = getIncompleteOrders();

	if (incompleteOrders.length === 0) {
		showMessage("No orders to complete!", "error");
		return;
	}

	// Prompt for order number(s)
	const input = prompt("Enter order number(s) separated by commas:");

	if (input === null || input.trim() === "") {
		return; // User cancelled or entered nothing
	}

	// Split by comma and parse each number
	const orderNumbers = input
		.split(",")
		.map((num) => parseInt(num.trim()))
		.filter((num) => !isNaN(num));

	if (orderNumbers.length === 0) {
		showMessage("Invalid order number(s)!", "error");
		return;
	}

	// Complete each order
	let completedCount = 0;
	let notFoundNumbers = [];

	orderNumbers.forEach((orderNum) => {
		const order = incompleteOrders.find((o) => o.orderNumber === orderNum);
		if (order) {
			completeOrder(orderNum);
			completedCount++;
		} else {
			notFoundNumbers.push(orderNum);
		}
	});

	// Show results
	if (completedCount > 0) {
		showMessage(
			`Successfully completed ${completedCount} order(s)!`,
			"success"
		);
	}

	if (notFoundNumbers.length > 0) {
		showMessage(`Order(s) not found: ${notFoundNumbers.join(", ")}`, "error");
	}

	// Refresh cart display
	displayOrdersSummary();
}

// Handle clear all from cart
function handleClearAllFromCart() {
	const allOrders = getAllOrders();

	if (allOrders.length === 0) {
		showMessage("Cart is already empty!", "info");
		return;
	}

	// Ask for confirmation
	const confirmed = confirm(
		`Clear all ${allOrders.length} orders from cart? This action cannot be undone.`
	);

	if (confirmed) {
		// Clear ALL storage - both incomplete and completed orders
		sessionStorage.removeItem("orders");
		sessionStorage.removeItem("lastOrderNumber");
		sessionStorage.setItem("lastOrderNumber", "0");
		sessionStorage.setItem("orders", JSON.stringify([]));

		// Refresh cart display
		displayOrdersSummary();

		showMessage("All orders cleared from cart!", "success");
	}
}

// ============================================================
// 4. RECIPE VIEWING
// ============================================================

// View full recipe function
async function viewFullRecipe(mealId) {
	try {
		showMessage("Loading full recipe...", "info");

		const response = await fetch(
			`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${mealId}`
		);
		const data = await response.json();

		if (data.meals && data.meals.length > 0) {
			const meal = data.meals[0];
			displayRecipeSection(meal);
			messageArea.innerHTML = ""; // Clear loading message
		} else {
			showMessage("Recipe not found!", "error");
		}
	} catch (error) {
		console.error("Error fetching recipe:", error);
		showMessage("Failed to load recipe. Please try again.", "error");
	}
}

// Display recipe in section
function displayRecipeSection(meal) {
	const recipeSection = document.getElementById("recipe-section");
	const title = document.getElementById("recipe-title");
	const content = document.getElementById("recipe-content");

	// Set title
	title.textContent = meal.strMeal;

	// Build ingredients list
	const ingredients = [];
	for (let i = 1; i <= 20; i++) {
		const ingredient = meal[`strIngredient${i}`];
		const measure = meal[`strMeasure${i}`];
		if (ingredient && ingredient.trim()) {
			ingredients.push(`${measure ? measure.trim() : ""} ${ingredient.trim()}`);
		}
	}

	// Build recipe content
	content.innerHTML = `
		<img src="${meal.strMealThumb}" alt="${meal.strMeal}" class="recipe-image">
		
		<div class="meal-info">
			<div class="info-item">
				<strong>Category</strong>
				<span>${meal.strCategory || "N/A"}</span>
			</div>
			<div class="info-item">
				<strong>Cuisine</strong>
				<span>${meal.strArea || "N/A"}</span>
			</div>
			${
				meal.strTags
					? `
				<div class="info-item">
					<strong>Tags</strong>
					<span>${meal.strTags}</span>
				</div>
			`
					: ""
			}
		</div>
		
		<div class="recipe-detail-section">
			<h3>Ingredients</h3>
			<ul class="ingredients-list">
				${ingredients.map((ingredient) => `<li>${ingredient}</li>`).join("")}
			</ul>
		</div>
		
		<div class="recipe-detail-section">
			<h3>Instructions</h3>
			<div class="recipe-instructions">${meal.strInstructions}</div>
		</div>
	`;

	// Show recipe section
	recipeSection.style.display = "flex";
	document.body.style.overflow = "hidden"; // Prevent background scroll
}

// Close recipe section
function closeRecipeSection(event) {
	// Stop event from bubbling to prevent cart from closing
	if (event) {
		event.stopPropagation();
	}

	const recipeSection = document.getElementById("recipe-section");
	recipeSection.style.display = "none";
	// Only restore scroll if cart is not open
	if (!myOrdersCart.classList.contains("show")) {
		document.body.style.overflow = "auto";
	}
}
