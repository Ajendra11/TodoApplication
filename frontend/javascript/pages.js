document.addEventListener("DOMContentLoaded", () => {
  const addTaskBtn = document.querySelector(".addTask");
  const closePopup = document.getElementById("close");
  const cancelPopup = document.querySelector(".cancel");

  const popup = document.querySelector(".popup");

  const popupFunction = () => {
    const displayValue = window.getComputedStyle(popup).display;

    if (displayValue === "none") {
      popup.style.display = "flex";
    } else {
      popup.style.display = "none";
    }
  };

  const closePopupFunction = () => {
    popup.style.display = "none";
  };

  addTaskBtn.addEventListener("click", popupFunction);
  closePopup.addEventListener("click", closePopupFunction);
  cancelPopup.addEventListener("click", closePopupFunction);
});
