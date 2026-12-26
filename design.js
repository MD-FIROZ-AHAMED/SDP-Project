const observeAddedItems = (container, selector, className, stagger = false) => {
  if (!container) return;

  const observer = new MutationObserver((records) => {
    const addedItems = [];

    records.forEach((record) => {
      record.addedNodes.forEach((node) => {
        if (node.nodeType !== Node.ELEMENT_NODE) return;
        if (node.matches(selector)) addedItems.push(node);
        addedItems.push(...node.querySelectorAll(selector));
      });
    });

    addedItems.forEach((item, index) => {
      const delay = stagger ? Math.min(index * 25, 175) : 0;
      item.style.setProperty("--entry-delay", `${delay}ms`);
      item.classList.remove(className);
      void item.offsetWidth;
      item.classList.add(className);
      item.addEventListener(
        "animationend",
        () => {
          item.classList.remove(className);
          item.style.removeProperty("--entry-delay");
        },
        { once: true },
      );
    });
  });

  observer.observe(container, { childList: true });
};

observeAddedItems(
  document.getElementById("drink-list"),
  ".drink-card",
  "drink-card-enter",
  true,
);
observeAddedItems(
  document.getElementById("drinks-list"),
  ".cart-item",
  "cart-item-enter",
);

const designDetailsModal = document.getElementById("details-modal");

if (designDetailsModal) {
  const modalContent = designDetailsModal.querySelector(".modal-content");
  const modalObserver = new MutationObserver(() => {
    if (designDetailsModal.classList.contains("d-none")) {
      modalContent.classList.remove("modal-pop-in");
      return;
    }

    modalContent.classList.remove("modal-pop-in");
    void modalContent.offsetWidth;
    modalContent.classList.add("modal-pop-in");
    modalContent.addEventListener(
      "animationend",
      () => modalContent.classList.remove("modal-pop-in"),
      { once: true },
    );
  });

  modalObserver.observe(designDetailsModal, {
    attributes: true,
    attributeFilter: ["class"],
  });
}