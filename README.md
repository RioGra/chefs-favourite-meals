# Chef's Favourite Meals

A recipe ordering web app built with HTML, CSS and vanilla JavaScript. Search by main ingredient, browse meal suggestions from TheMealDB API, view full recipes, and manage your orders in a cart.

**[Live demo](https://capstoneproject-level1.netlify.app)**

## Screenshot-homepage

![Home page with hero and search and About](images/screenshot-home.png)

## Screenshot-results

![Meal results with the cart open](images/screenshot-results.png)

_Level 1 Capstone Project, Full Stack Web Development Online Bootcamp, Imperial College London._

## Features

- **Ingredient search:** enter a main ingredient (for example chicken, beef or salmon) to find matching meals.
- **Meal choices:** shows up to 4 random matches, so users can compare options visually. This is a deliberate design choice.
- **Full recipes:** view ingredients, instructions, category and cuisine in a pop-up.
- **Cart and order numbers:** add meals to the cart, and each order gets a unique number.
- **Complete orders:** complete one or several orders at once by entering comma-separated order numbers.
- **Session storage:** orders are saved in the browser's `sessionStorage` and last until the tab is closed.
- **Responsive design:** works on desktop and mobile.

## Technologies

- HTML5, CSS3, JavaScript (ES6+)
- [Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API) with async/await
- [TheMealDB API](https://www.themealdb.com/api.php)
- DOM manipulation and event handlers
- `sessionStorage`

## How it works

| Step        | What the user does                                                                  | What the app does                                                      |
| ----------- | ----------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| 1. Search   | Types a main ingredient (for example `chicken`) and clicks **Find Chef's Favorite** | Calls the API's `filter.php?i=` endpoint to get matching meals         |
| 2. Choose   | Sees up to 4 random meal cards and clicks **Select This Meal** or **View Recipe**   | Calls `lookup.php?i=` to fetch full details for each card              |
| 3. Order    | Clicks **Add to Cart** in the cart panel                                            | Creates an order with a unique number and saves it in `sessionStorage` |
| 4. Complete | Clicks **Complete Order** and enters order number(s), separated by commas           | Marks those orders as completed                                        |
| 5. Clear    | Clicks **Clear All**                                                                | Removes all orders from `sessionStorage`                               |

## API endpoints used

Base URL: `https://www.themealdb.com/api/json/v1/1/`

Endpoint names end in `.php` because that is how TheMealDB names its URLs. The app itself uses only HTML, CSS and JavaScript.

| Endpoint        | Purpose                                                                                  | Example              |
| --------------- | ---------------------------------------------------------------------------------------- | -------------------- |
| `filter.php?i=` | Find meals by main ingredient. Spaces become underscores (for example `chicken_breast`). | `filter.php?i=beef`  |
| `search.php?s=` | Fallback: search by meal name if the ingredient search finds nothing                     | `search.php?s=pasta` |
| `lookup.php?i=` | Get the full details for one meal by ID (ingredients, instructions, category, cuisine)   | `lookup.php?i=52772` |

If neither search finds a match (for example `Fanta`), the API returns `null` and the app shows a message suggesting other ingredients.

## Order data

Orders are stored in `sessionStorage` under two keys:

- `orders`: a list of orders, each with an order number, meal name, image, status (`incomplete` or `completed`) and timestamp
- `lastOrderNumber`: the last number used, so the next order gets the next number

## Run locally

No build step or installation is needed.

1. Download or clone this repository.
2. Open `index.html` in your browser.

## Project structure

```
chefs-favorite-meals/
├── index.html
├── css/
│   └── styles.css
├── js/
│   └── script.js
├── images/
│   ├── hero-meal.jpg
│   ├── screenshot-home.png
│   ├── screenshot-results.png
│   └── spices-sketches-set.jpg
└── README.md
```

## Next: AI-Enhanced Features (Optional by Design)

Upgrading to an AI-enhanced web application that helps users cook with what they already have. AI is optional, clearly labelled, and only works with real recipes from TheMealDB — it never invents recipes.

- **Smart "no results" help** - When a search finds no meals (e.g. a misspelling like "brocoli"), AI suggests similar ingredients to try
- **Ingredient swap suggestions** - Optional "Suggest swaps" button in the recipe pop-up (e.g. "No double cream? Use crème fraîche")
- **Transparent, cost-controlled AI** - AI suggestions labelled "AI suggested" and shown only when the user asks; requests handled by a Netlify serverless function (API key never exposed), with a daily request cap and a provider spending cap


## Possible improvements

- Replace `prompt()` and `confirm()` with in-page forms for completing and clearing orders.
- Make the app easier to use with a keyboard (for example, close pop-ups with the Esc key).



## Author

**Gráinne Riordan**

JavaScript Capstone Project - 2025
- [GitHub](https://github.com/RioGra/chefs-favourite-meals)
- [LinkedIn](https://www.linkedin.com/in/gráinne-riordan)

## Acknowledgements

- Recipe data and meal images: [TheMealDB](https://www.themealdb.com/)
- Hero photo by SHOBAKHUL MANSURI on [Vecteezy](https://www.vecteezy.com/photo/65638756-gourmet-pumpkin-soup-steam) (Free License, attribution required)
- Spices illustration by pch.vector on [Magnific](https://www.magnific.com/free-vector/spices-sketches-set_13683663.htm) (Free License, attribution required)
