const searchInput = document.getElementById("search-input");
const searchBtn = document.getElementById("search-btn");
const notFound = document.getElementById("not-found");
const apiError = document.getElementById("api-error");
const drinksList = document.getElementById("drinks-list");
const drinkCount = document.getElementById("drink-count");
const clearGroupBtn = document.getElementById("clear-group");
const detailsModal = document.getElementById("details-modal");
const modalDetails = document.getElementById("modal-details");
const closeModal = document.getElementById("close-modal");
const cartProgress = document.querySelector(".cart-progress");
const cartProgressFill = document.getElementById("cart-progress-fill");
const cartColumnHeader = document.getElementById("cart-column-header");
const toast = document.getElementById("toast");
let toastTimer;
let searchDebounceTimer;
let latestRequestId = 0;
let previouslyFocusedElement = null;
const groupDrinks = [];

const escapeHtml = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;",
      })[character],
  );

const requestDrinks = (url, maxResults = null) => {
  const requestId = ++latestRequestId;
  notFound.classList.add("d-none");
  apiError.classList.add("d-none");

  return fetch(url)
    .then((response) => {
      if (!response.ok) {
        throw new Error(`Drink request failed with status ${response.status}`);
      }
      return response.json();
    })
    .then((data) => {
      if (requestId !== latestRequestId) return;

      const drinks = data && Array.isArray(data.drinks) ? data.drinks : [];
      drinklist.innerHTML = "";

      if (drinks.length === 0) {
        notFound.textContent = "Drink Not Found";
        notFound.classList.remove("d-none");
        return;
      }

      displayDrinks(maxResults === null ? drinks : drinks.slice(0, maxResults));
    })
    .catch((error) => {
      if (requestId !== latestRequestId) return;

      console.error("Unable to load drinks:", error);
      apiError.textContent =
        "Couldn't load drinks right now. Please check your connection and try again.";
      apiError.classList.remove("d-none");
    });
};

const loadDrinks = () => {
  return requestDrinks(
    "https://www.thecocktaildb.com/api/json/v1/1/search.php?f=a",
    10,
  );
};

const openDetailsModal = (drink, trigger) => {
  previouslyFocusedElement = trigger;
  const instructions = drink.strInstructions || "No instructions available.";

  modalDetails.innerHTML = `
    <h3 id="modal-title">${escapeHtml(drink.strDrink)}</h3>
    <img src="${escapeHtml(drink.strDrinkThumb)}" alt="${escapeHtml(drink.strDrink)}">
    <p><strong>Category:</strong> ${escapeHtml(drink.strCategory || "Not available")}</p>
    <p><strong>Type:</strong> ${escapeHtml(drink.strAlcoholic || "Not available")}</p>
    <p><strong>Glass:</strong> ${escapeHtml(drink.strGlass || "Not available")}</p>
    <p><strong>Drink ID:</strong> ${escapeHtml(drink.idDrink || "Not available")}</p>
    <p><strong>Instructions:</strong> ${escapeHtml(instructions)}</p>
  `;
  detailsModal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
  detailsModal.classList.remove("d-none");
  closeModal.focus();
};

const closeDetailsModal = () => {
  if (detailsModal.classList.contains("d-none")) return;

  detailsModal.classList.add("d-none");
  detailsModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
  if (previouslyFocusedElement && document.contains(previouslyFocusedElement)) {
    previouslyFocusedElement.focus();
  }
  previouslyFocusedElement = null;
};

const createCartItem = (name, image) => {
  const item = document.createElement("div");
  item.className = "cart-item";
  item.dataset.drink = name;

  const itemName = document.createElement("div");
  itemName.className = "cart-item-name";

  const number = document.createElement("span");
  number.className = "cart-item-number";

  const thumbnail = document.createElement("img");
  thumbnail.className = "cart-item-thumb";
  thumbnail.src = image;
  thumbnail.alt = name;

  const label = document.createElement("span");
  label.textContent = name;
  itemName.append(number, thumbnail, label);

  const actions = document.createElement("div");
  actions.className = "cart-item-actions";

  const quantity = document.createElement("span");
  quantity.className = "cart-quantity";
  quantity.textContent = "×1";

  const removeButton = document.createElement("button");
  removeButton.className = "remove-drink";
  removeButton.type = "button";
  removeButton.setAttribute("aria-label", `Remove ${name}`);
  removeButton.title = "Remove";
  removeButton.textContent = "×";
  actions.append(quantity, removeButton);

  item.append(itemName, actions);
  return item;
};

const showEmptyCart = () => {
  if (drinksList.querySelector(".cart-empty")) return;

  const emptyState = document.createElement("div");
  emptyState.className = "cart-empty";
  const icon = document.createElement("span");
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = "+";
  const message = document.createElement("p");
  message.textContent = "No drinks added yet";
  emptyState.append(icon, message);
  drinksList.appendChild(emptyState);
};

const animateCartItemEntry = (item) => {
  item.classList.add("cart-item-enter");
  const finishEntry = (event) => {
    if (
      event.target !== item ||
      (event.type === "animationend" &&
        event.animationName !== "cart-item-enter")
    ) {
      return;
    }
    item.removeEventListener("animationend", finishEntry);
    item.removeEventListener("animationcancel", finishEntry);
    item.classList.remove("cart-item-enter");
  };
  item.addEventListener("animationend", finishEntry);
  item.addEventListener("animationcancel", finishEntry);
};

const displayGroup = (change = {}) => {
  const counts = new Map();
  groupDrinks.forEach((drink) => {
    if (!counts.has(drink.name)) {
      counts.set(drink.name, { quantity: 0, image: drink.image });
    }
    counts.get(drink.name).quantity += 1;
  });

  const existingItems = Array.from(drinksList.querySelectorAll(".cart-item"));
  const itemsByName = new Map(
    existingItems.map((item) => [item.dataset.drink, item]),
  );

  if (change.clear) {
    existingItems.forEach((item) => item.remove());
    showEmptyCart();
  } else {
    let index = 0;
    counts.forEach((drink, name) => {
      let item = itemsByName.get(name);
      if (!item) {
        item = createCartItem(name, drink.image);
        drinksList.appendChild(item);
        animateCartItemEntry(item);
      } else {
        item.classList.remove("cart-item-exit");
      }

      const quantity = item.querySelector(".cart-quantity");
      const quantityText = `×${drink.quantity}`;
      if (quantity.textContent !== quantityText) {
        quantity.textContent = quantityText;
        if (change.addedName === name) {
          quantity.classList.remove("cart-quantity-pulse");
          void quantity.offsetWidth;
          quantity.classList.add("cart-quantity-pulse");
          quantity.addEventListener(
            "animationend",
            () => quantity.classList.remove("cart-quantity-pulse"),
            { once: true },
          );
        }
      }
      item.querySelector(".cart-item-number").textContent = String(index + 1);
      index += 1;
    });

    let hasExitingItem = false;
    existingItems.forEach((item) => {
      const name = item.dataset.drink;
      if (counts.has(name)) return;

      if (
        change.animateRemoval &&
        change.removedName === name &&
        !item.classList.contains("cart-item-exit")
      ) {
        const finishExit = (event) => {
          if (
            event.target !== item ||
            (event.type === "animationend" &&
              event.animationName !== "cart-item-exit")
          ) {
            return;
          }
          item.removeEventListener("animationend", finishExit);
          item.removeEventListener("animationcancel", finishExit);
          if (
            event.type !== "animationend" ||
            groupDrinks.some((drink) => drink.name === name)
          ) {
            return;
          }
          item.remove();
          displayGroup();
        };
        item.addEventListener("animationend", finishExit);
        item.addEventListener("animationcancel", finishExit);
        item.classList.remove("cart-item-enter");
        item.classList.add("cart-item-exit");
      } else if (!item.classList.contains("cart-item-exit")) {
        item.remove();
      }

      if (item.classList.contains("cart-item-exit")) {
        hasExitingItem = true;
      }
    });

    if (groupDrinks.length === 0 && hasExitingItem) {
      drinksList.querySelector(".cart-empty")?.remove();
    } else if (groupDrinks.length === 0) {
      showEmptyCart();
    } else {
      drinksList.querySelector(".cart-empty")?.remove();
    }
  }

  drinkCount.innerText = groupDrinks.length;
  cartProgress.setAttribute("aria-valuenow", groupDrinks.length);
  cartProgressFill.style.width = `${(groupDrinks.length / 7) * 100}%`;
  drinksList.classList.toggle("has-items", groupDrinks.length > 0);
  cartColumnHeader.classList.toggle("d-none", groupDrinks.length === 0);
  clearGroupBtn.disabled = groupDrinks.length === 0;
};

drinksList.addEventListener("click", (event) => {
  const removeButton = event.target.closest(".remove-drink");
  if (!removeButton) return;

  const cartItem = removeButton.closest(".cart-item");
  const drinkName = cartItem.dataset.drink;
  let index = -1;
  for (let i = groupDrinks.length - 1; i >= 0; i -= 1) {
    if (groupDrinks[i].name === drinkName) {
      index = i;
      break;
    }
  }
  if (index !== -1) {
    groupDrinks.splice(index, 1);
  }
  displayGroup({ removedName: drinkName, animateRemoval: index !== -1 });
});

clearGroupBtn.addEventListener("click", () => {
  groupDrinks.length = 0;
  displayGroup({ clear: true });
});

const showToast = (message) => {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2000);
};

const drinklist = document.getElementById("drink-list");

const displayDrinks = (drinks) => {
  drinks.forEach((drink) => {
    const card = document.createElement("div");
    card.classList.add("drink-card");
    const instructions = drink.strInstructions || "";

    card.innerHTML = `
    <div class="drink-card-image">
      <img src="${escapeHtml(drink.strDrinkThumb)}" alt="${escapeHtml(drink.strDrink)}">
      <span class="category-badge">${escapeHtml(drink.strCategory)}</span>
    </div>
    <div class="drink-card-content">
      <h3>${escapeHtml(drink.strDrink)}</h3>
      <p>${escapeHtml(instructions.slice(0, 15))}...</p>
    </div>
    <div class="card-actions">
      <button class="add-btn" type="button">Add to Group</button>
      <button class="details-btn" type="button">Details</button>
    </div>
    `;

    const addButton = card.querySelector(".add-btn");

    addButton.addEventListener("click", () => {
      if (groupDrinks.length >= 7) {
        alert("You can only add up to 7 drinks to the group.");
        return;
      } else {
        groupDrinks.push({
          name: drink.strDrink,
          image: drink.strDrinkThumb,
        });
        displayGroup({ addedName: drink.strDrink });
        showToast(`${drink.strDrink} added to group`);
      }
    });

    const detailsButton = card.querySelector(".details-btn");

    detailsButton.addEventListener("click", () => {
      openDetailsModal(drink, detailsButton);
    });

    drinklist.appendChild(card);
  });
};

const searchDrink = () => {
  const searchValue = searchInput.value.trim();
  if (searchValue === "") {
    return loadDrinks();
  }
  const searchUrl = `https://www.thecocktaildb.com/api/json/v1/1/search.php?s=${encodeURIComponent(searchValue)}`;
  return requestDrinks(searchUrl);
};

const runSearchNow = () => {
  clearTimeout(searchDebounceTimer);
  searchDrink();
};

searchInput.addEventListener("input", () => {
  clearTimeout(searchDebounceTimer);
  searchDebounceTimer = setTimeout(searchDrink, 350);
});

searchInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") runSearchNow();
});

searchBtn.addEventListener("click", runSearchNow);

document.querySelectorAll(".search-chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    searchInput.value = chip.dataset.search;
    runSearchNow();
  });
});

closeModal.addEventListener("click", closeDetailsModal);

detailsModal.addEventListener("click", (event) => {
  if (event.target === detailsModal) {
    closeDetailsModal();
  }
});

document.addEventListener("keydown", (event) => {
  if (detailsModal.classList.contains("d-none")) return;

  if (event.key === "Escape") {
    closeDetailsModal();
    return;
  }

  if (event.key !== "Tab") return;

  const focusableElements = Array.from(
    detailsModal.querySelectorAll(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  );
  if (focusableElements.length === 0) {
    event.preventDefault();
    detailsModal.focus();
    return;
  }

  const firstElement = focusableElements[0];
  const lastElement = focusableElements[focusableElements.length - 1];
  if (
    event.shiftKey &&
    (document.activeElement === firstElement ||
      !detailsModal.contains(document.activeElement))
  ) {
    event.preventDefault();
    lastElement.focus();
  } else if (
    !event.shiftKey &&
    (document.activeElement === lastElement ||
      !detailsModal.contains(document.activeElement))
  ) {
    event.preventDefault();
    firstElement.focus();
  }
});

loadDrinks();