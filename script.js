const drinksList = document.getElementById("drinks-list");
const drinkCount = document.getElementById("drink-count");
const groupDrinks = [];

const loadDrinks = () => {
  fetch("https://www.thecocktaildb.com/api/json/v1/1/search.php?f=a")
    .then((response) => response.json())
    .then((data) => {
      displayDrinks(data.drinks);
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
    <p>Name: ${drink.strDrink}</p>
    <p>Category: ${drink.strCategory}</p>
    <p>Instructions: ${drink.strInstructions.slice(0, 15)}...</p>
    <button class="add-btn">Add to Group</button>
    <button class="details-btn">Details</button>
    `;

        const addButton = card.querySelector(".add-btn");

        addButton.addEventListener("click", () => {
            if (groupDrinks.length >= 7) {
                alert("You can only add up to 7 drinks to the group."
                );
                return;

            } 
             else {
                    groupDrinks.push(drink.strDrink);
                    displayGroup();
            }
        
        });

    drinklist.appendChild(card);
  });
};
