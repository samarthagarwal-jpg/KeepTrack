
// ================================
// 1. SELECT HTML ELEMENTS
// ================================

const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");
const themeText = document.getElementById("themeText");


// ================================
// 2. THEME MANAGEMENT
// ================================

// Load previously selected theme
const savedTheme = localStorage.getItem("keepTrackTheme");

if (savedTheme === "dark") {
    document.body.classList.add("dark");
}

updateThemeUI();


// Switch between light and dark mode
themeToggle.addEventListener("click", () => {

    document.body.classList.toggle("dark");

    const currentTheme = document.body.classList.contains("dark")
        ? "dark"
        : "light";

    localStorage.setItem("keepTrackTheme", currentTheme);

    updateThemeUI();
});


// Update theme icon and text
function updateThemeUI() {

    const isDark = document.body.classList.contains("dark");

    if (isDark) {
        themeIcon.className = "fa-solid fa-sun";
        themeText.textContent = "Light Mode";
    } else {
        themeIcon.className = "fa-solid fa-moon";
        themeText.textContent = "Dark Mode";
    }
}


// ================================
// 3. CURRENT DATE
// ================================

const currentDate = document.getElementById("currentDate");

const today = new Date();

const formattedDate = today.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
});

currentDate.textContent = formattedDate;


// ================================
// 4. SIDEBAR NAVIGATION
// ================================

const menuLinks = document.querySelectorAll(".menu-link");

menuLinks.forEach(link => {

    link.addEventListener("click", function(event) {

        event.preventDefault();

        menuLinks.forEach(item => {
            item.classList.remove("active");
        });

        this.classList.add("active");

    });

});


// ================================
// 5. PHASE 1 INITIALIZATION
// ================================

console.log("KeepTrack initialized successfully!");
console.log("Phase 1 completed.");
