const searchInput = document.getElementById("search-input");
const searchBtn = document.getElementById("search-btn");
const notFound = document.getElementById("not-found");

const drinksList = document.getElementById("drinks-list");
const drinkCount = document.getElementById("drink-count");
const groupDrinks = [];

const loadDrinks = () => {
  fetch("https://www.thecocktaildb.com/api/json/v1/1/search.php?f=a")
    .then((response) => response.json())
    .then((data) => {
      displayDrinks(data.drinks.slice(0, 10));
    });
};

const displayGroup = () => {
  drinksList.innerHTML = "";

  groupDrinks.forEach((drink) => {
    const item = document.createElement("p");
    item.innerText = drink;
    drinksList.appendChild(item);
  });

  drinkCount.innerText = groupDrinks.length;
};

loadDrinks();

const drinklist = document.getElementById("drink-list");

const displayDrinks = (drinks) => {
  drinks.forEach((drink) => {
    const card = document.createElement("div");
    card.classList.add("drink-card");

    card.innerHTML = `
    <img src="${drink.strDrinkThumb}" alt="${drink.strDrink}">
    <p><b>Name: ${drink.strDrink}</b></p>
    <p>Category: ${drink.strCategory}</p>
    <p>Instructions: ${drink.strInstructions.slice(0, 15)}...</p>
    <button class="add-btn">Add to Group</button>
    <button class="details-btn">Details</button>
    `;

    const addButton = card.querySelector(".add-btn");

    addButton.addEventListener("click", () => {
      if (groupDrinks.length >= 7) {
        alert("You can only add up to 7 drinks to the group.");
        return;
      } else {
        groupDrinks.push(drink.strDrink);
        displayGroup();
      }
    });

    const detailsButton = card.querySelector(".details-btn");

    detailsButton.addEventListener("click", () => {
      modalDetails.innerHTML = `
  <h3>${drink.strDrink}</h3>
  <img src="${drink.strDrinkThumb}" alt="${drink.strDrink}" style="width: 100%; border-radius: 12px; margin-bottom: 16px;">
  <p><strong>Category:</strong> ${drink.strCategory}</p>
  <p><strong>Type:</strong> ${drink.strAlcoholic}</p>
  <p><strong>Glass:</strong> ${drink.strGlass}</p>
  <p><strong>Drink ID:</strong> ${drink.idDrink}</p>
  <p><strong>Instructions:</strong> ${drink.strInstructions}</p>
`;
      detailsModal.classList.remove("d-none");
    });

    drinklist.appendChild(card);
  });
};

const searchDrink = () => {
  const searchValue = searchInput.value.trim();
  if (searchValue === "") {
    drinklist.innerHTML = "";
    notFound.classList.add("d-none");
    loadDrinks();
    return;
  }
  fetch(
    `https://www.thecocktaildb.com/api/json/v1/1/search.php?s=${searchValue}`,
  )
    .then((response) => response.json())
    .then((data) => {
      drinklist.innerHTML = "";

      if (data.drinks) {
        notFound.classList.add("d-none");
        displayDrinks(data.drinks);
      } else {
        notFound.classList.remove("d-none");
      }
    });
};
searchInput.addEventListener("input", searchDrink);
searchBtn.addEventListener("click", searchDrink);

const detailsModal = document.getElementById("details-modal");
const modalDetails = document.getElementById("modal-details");
const closeModal = document.getElementById("close-modal");

closeModal.addEventListener("click", () => {
  detailsModal.classList.add("d-none");
});
