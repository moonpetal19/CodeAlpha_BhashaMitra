
// =====================================
// BHASHAMITRA - FRONTEND JAVASCRIPT
// =====================================


// =====================================
// 1. LANGUAGE DATABASE
// =====================================

const languages = [
    { code: "en", name: "English" },
    { code: "hi", name: "Hindi" },
    { code: "mr", name: "Marathi" },
    { code: "gu", name: "Gujarati" },
    { code: "bn", name: "Bengali" },
    { code: "ta", name: "Tamil" },
    { code: "te", name: "Telugu" },
    { code: "kn", name: "Kannada" },
    { code: "ml", name: "Malayalam" },
    { code: "pa", name: "Punjabi" },
    { code: "ur", name: "Urdu" },
    { code: "es", name: "Spanish" },
    { code: "fr", name: "French" },
    { code: "de", name: "German" },
    { code: "it", name: "Italian" },
    { code: "pt", name: "Portuguese" },
    { code: "ru", name: "Russian" },
    { code: "ja", name: "Japanese" },
    { code: "zh", name: "Chinese" },
    { code: "ko", name: "Korean" },
    { code: "ar", name: "Arabic" },
    { code: "tr", name: "Turkish" },
    { code: "nl", name: "Dutch" },
    { code: "th", name: "Thai" },
    { code: "id", name: "Indonesian" },
    { code: "vi", name: "Vietnamese" },
    { code: "sw", name: "Swahili" }
];


// =====================================
// 2. GET HTML ELEMENTS
// =====================================

const sourceLanguage = document.getElementById("sourceLanguage");
const targetLanguage = document.getElementById("targetLanguage");

const inputText = document.getElementById("inputText");
const outputText = document.getElementById("outputText");

const characterCount = document.getElementById("characterCount");
const outputStatus = document.getElementById("outputStatus");

const detectedLanguageStatus =
    document.getElementById("detectedLanguageStatus");

const translateButton = document.getElementById("translateButton");
const swapButton = document.getElementById("swapButton");
const clearButton = document.getElementById("clearButton");
const copyButton = document.getElementById("copyButton");

const themeToggle = document.getElementById("themeToggle");
const themeColorMeta = document.getElementById("themeColorMeta");

const mobileMenuToggle =
    document.getElementById("mobileMenuToggle");

const navLinks = document.getElementById("navLinks");


// =====================================
// 3. SETTINGS AND STATE
// =====================================

const MAX_CHARACTERS = 5000;
const MAX_HISTORY = 30;

const EMPTY_OUTPUT =
    "Your translation will appear here...";

const HISTORY_STORAGE_KEY =
    "bhashamitra-translation-history";

const defaultTranslateButtonHTML =
    translateButton.innerHTML;

let lastTranslation = null;
let requestVersion = 0;
let translationHistory = [];


// =====================================
// 4. THEME MANAGEMENT
// =====================================

const THEME_STORAGE_KEY = "bhashamitra-theme";

function applyTheme(theme) {

    const selectedTheme =
        theme === "light" ? "light" : "dark";

    document.documentElement.setAttribute(
        "data-theme",
        selectedTheme
    );

    if (themeToggle) {

        if (selectedTheme === "dark") {

            themeToggle.innerHTML =
                '<i class="fa-solid fa-sun"></i>';

            themeToggle.setAttribute(
                "aria-label",
                "Switch to light theme"
            );

            themeToggle.title = "Switch to light theme";

        } else {

            themeToggle.innerHTML =
                '<i class="fa-solid fa-moon"></i>';

            themeToggle.setAttribute(
                "aria-label",
                "Switch to dark theme"
            );

            themeToggle.title = "Switch to dark theme";

        }

    }

    if (themeColorMeta) {

        themeColorMeta.setAttribute(
            "content",
            selectedTheme === "dark"
                ? "#0B1020"
                : "#FFF4F7"
        );

    }

}


function initializeTheme() {

    let savedTheme = "dark";

    try {

        const storedTheme =
            localStorage.getItem(THEME_STORAGE_KEY);

        if (
            storedTheme === "light" ||
            storedTheme === "dark"
        ) {
            savedTheme = storedTheme;
        }

    } catch (error) {

        console.warn("Theme preference could not be loaded:", error);

    }

    applyTheme(savedTheme);

}


if (themeToggle) {

    themeToggle.addEventListener("click", () => {

        const currentTheme =
            document.documentElement.getAttribute("data-theme");

        const newTheme =
            currentTheme === "dark" ? "light" : "dark";

        applyTheme(newTheme);

        try {

            localStorage.setItem(
                THEME_STORAGE_KEY,
                newTheme
            );

        } catch (error) {

            console.warn("Theme preference could not be saved:", error);

        }

    });

}

initializeTheme();


// =====================================
// 5. MOBILE NAVIGATION
// =====================================

function closeMobileMenu() {

    if (!mobileMenuToggle || !navLinks) {
        return;
    }

    navLinks.classList.remove("active");

    mobileMenuToggle.innerHTML =
        '<i class="fa-solid fa-bars"></i>';

    mobileMenuToggle.setAttribute("aria-expanded", "false");
    mobileMenuToggle.setAttribute(
        "aria-label",
        "Open navigation menu"
    );

}


if (mobileMenuToggle && navLinks) {

    mobileMenuToggle.addEventListener("click", () => {

        const isOpen =
            navLinks.classList.toggle("active");

        mobileMenuToggle.innerHTML = isOpen
            ? '<i class="fa-solid fa-xmark"></i>'
            : '<i class="fa-solid fa-bars"></i>';

        mobileMenuToggle.setAttribute(
            "aria-expanded",
            String(isOpen)
        );

        mobileMenuToggle.setAttribute(
            "aria-label",
            isOpen
                ? "Close navigation menu"
                : "Open navigation menu"
        );

    });

    navLinks.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", closeMobileMenu);
    });

    document.addEventListener("click", (event) => {

        const clickedInsideNavigation =
            navLinks.contains(event.target);

        const clickedMenuButton =
            mobileMenuToggle.contains(event.target);

        if (!clickedInsideNavigation && !clickedMenuButton) {
            closeMobileMenu();
        }

    });

    document.addEventListener("keydown", (event) => {

        if (event.key === "Escape") {
            closeMobileMenu();
        }

    });

}


// =====================================
// 6. POPULATE LANGUAGE DROPDOWNS
// =====================================

function populateLanguages() {

    sourceLanguage.innerHTML = "";
    targetLanguage.innerHTML = "";

    const autoOption = document.createElement("option");

    autoOption.value = "auto";
    autoOption.textContent = "✨ Auto Detect";

    sourceLanguage.appendChild(autoOption);

    languages.forEach((language) => {

        const sourceOption = document.createElement("option");

        sourceOption.value = language.code;
        sourceOption.textContent = language.name;

        const targetOption = document.createElement("option");

        targetOption.value = language.code;
        targetOption.textContent = language.name;

        sourceLanguage.appendChild(sourceOption);
        targetLanguage.appendChild(targetOption);

    });

    sourceLanguage.value = "auto";
    targetLanguage.value = "hi";

}

populateLanguages();


// =====================================
// 7. HELPER FUNCTIONS
// =====================================

function updateCharacterCount() {

    const count = inputText.value.length;

    characterCount.textContent =
        `${count} / ${MAX_CHARACTERS}`;

}


function getLanguageName(code) {

    const language = languages.find(
        item => item.code === code
    );

    return language ? language.name : code;

}


function resetOutput() {

    outputText.textContent = EMPTY_OUTPUT;
    outputStatus.textContent = "Ready";

    if (detectedLanguageStatus) {

        detectedLanguageStatus.textContent =
            "Your translated message";

    }

    lastTranslation = null;

}


function invalidatePendingRequest() {

    requestVersion++;

}


// =====================================
// 8. TRANSLATION HISTORY
// =====================================

const historyList =
    document.getElementById("historyList");

const historyCount =
    document.getElementById("historyCount");

const clearHistoryButton =
    document.getElementById("clearHistoryButton");


function saveHistoryToStorage() {

    try {

        localStorage.setItem(
            HISTORY_STORAGE_KEY,
            JSON.stringify(translationHistory)
        );

        return true;

    } catch (error) {

        console.error("History storage error:", error);

        return false;

    }

}


function loadTranslationHistory() {

    try {

        const storedHistory =
            localStorage.getItem(HISTORY_STORAGE_KEY);

        if (!storedHistory) {
            translationHistory = [];
            return;
        }

        const parsedHistory = JSON.parse(storedHistory);

        if (!Array.isArray(parsedHistory)) {
            translationHistory = [];
            return;
        }

        translationHistory = parsedHistory
            .filter(item =>
                item &&
                typeof item.sourceText === "string" &&
                typeof item.translatedText === "string" &&
                typeof item.sourceLanguage === "string" &&
                typeof item.targetLanguage === "string" &&
                typeof item.id === "string" &&
                typeof item.timestamp === "string" &&
                !Number.isNaN(Date.parse(item.timestamp))
            )
            .slice(0, MAX_HISTORY);

    } catch (error) {

        console.error("Could not load translation history:", error);

        translationHistory = [];

    }

}


function addToHistory(translation) {

    const historyItem = {

        id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,

        sourceText: translation.sourceText,

        translatedText: translation.translatedText,

        sourceLanguage: translation.sourceLanguage,

        targetLanguage: translation.targetLanguage,

        timestamp: new Date().toISOString()

    };

    // Put newest translation first
    translationHistory.unshift(historyItem);

    // Keep only the latest 30 translations
    translationHistory =
        translationHistory.slice(0, MAX_HISTORY);

    const saved = saveHistoryToStorage();

    renderTranslationHistory();

    if (!saved) {
        outputStatus.textContent =
            "Translated, but history could not be saved";
    }

}


function createHistoryElement(item) {

    const card = document.createElement("article");

    card.className = "history-item";

    const top = document.createElement("div");
    top.className = "history-item-top";

    const languageLabel = document.createElement("span");
    languageLabel.className = "history-language";

    languageLabel.textContent =
        `${getLanguageName(item.sourceLanguage)} → ${getLanguageName(item.targetLanguage)}`;

    const dateLabel = document.createElement("span");
    dateLabel.className = "history-date";

    dateLabel.textContent =
        new Date(item.timestamp).toLocaleString();

    top.append(languageLabel, dateLabel);


    const textGrid = document.createElement("div");
    textGrid.className = "history-text-grid";

    const sourceBox = createHistoryTextBox(
        "ORIGINAL TEXT",
        item.sourceText
    );

    const translatedBox = createHistoryTextBox(
        "TRANSLATED TEXT",
        item.translatedText
    );

    textGrid.append(sourceBox, translatedBox);


    const actions = document.createElement("div");
    actions.className = "history-actions";


    const copyButton = createHistoryButton(
        "fa-regular fa-copy",
        "Copy translation",
        () => copyHistoryTranslation(item.translatedText)
    );


    const reuseButton = createHistoryButton(
        "fa-solid fa-rotate-left",
        "Reuse translation",
        () => reuseHistoryTranslation(item)
    );


    const deleteButton = createHistoryButton(
        "fa-solid fa-trash-can",
        "Delete",
        () => deleteHistoryItem(item.id),
        true
    );

    actions.append(copyButton, reuseButton, deleteButton);

    card.append(top, textGrid, actions);

    return card;

}


function createHistoryTextBox(label, content) {

    const box = document.createElement("div");
    box.className = "history-text-box";

    const heading = document.createElement("span");
    heading.className = "history-text-label";
    heading.textContent = label;

    const text = document.createElement("div");
    text.className = "history-text-content";
    text.textContent = content;

    box.append(heading, text);

    return box;

}


function createHistoryButton(iconClass, label, callback, isDelete = false) {

    const button = document.createElement("button");

    button.type = "button";

    button.className = isDelete
        ? "history-action-button history-delete-button"
        : "history-action-button";

    const icon = document.createElement("i");
    icon.className = iconClass;

    const text = document.createElement("span");
    text.textContent = label;

    button.append(icon, text);

    button.addEventListener("click", callback);

    return button;

}


function renderTranslationHistory() {

    if (!historyList || !historyCount) {
        return;
    }

    historyList.replaceChildren();

    historyCount.textContent =
        `${translationHistory.length} saved ${translationHistory.length === 1 ? "translation" : "translations"}`;


    if (translationHistory.length === 0) {

        const empty = document.createElement("div");

        empty.className = "history-empty";

        const iconBox = document.createElement("div");
        iconBox.className = "history-empty-icon";

        const icon = document.createElement("i");
        icon.className = "fa-solid fa-clock-rotate-left";

        iconBox.appendChild(icon);

        const heading = document.createElement("h3");
        heading.textContent = "No translations yet";

        const message = document.createElement("p");
        message.textContent =
            "Your successful translations will appear here.";

        const link = document.createElement("a");
        link.href = "#translator";
        link.className = "history-start-button";
        link.textContent = "Start Translating →";

        empty.append(iconBox, heading, message, link);

        historyList.appendChild(empty);

        return;

    }


    translationHistory.forEach((item) => {

        historyList.appendChild(
            createHistoryElement(item)
        );

    });

}


async function copyHistoryTranslation(text) {

    try {

        await navigator.clipboard.writeText(text);

        outputStatus.textContent =
            "History translation copied!";

    } catch (error) {

        console.error("History copy error:", error);

        outputStatus.textContent =
            "Could not copy translation";

    }

}


function reuseHistoryTranslation(item) {

    inputText.value = item.sourceText;

    sourceLanguage.value = item.sourceLanguage;

    targetLanguage.value = item.targetLanguage;

    invalidatePendingRequest();

    resetOutput();

    updateCharacterCount();

    document.getElementById("translator").scrollIntoView({
        behavior: "smooth"
    });

    outputStatus.textContent =
        "Previous text loaded. Click Translate Now.";

}


function deleteHistoryItem(id) {

    translationHistory =
        translationHistory.filter(item => item.id !== id);

    saveHistoryToStorage();

    renderTranslationHistory();

}


function clearTranslationHistory() {

    if (translationHistory.length === 0) {
        return;
    }

    const confirmed = window.confirm(
        "Are you sure you want to clear all translation history?"
    );

    if (!confirmed) {
        return;
    }

    translationHistory = [];

    saveHistoryToStorage();

    renderTranslationHistory();

}


if (clearHistoryButton) {

    clearHistoryButton.addEventListener(
        "click",
        clearTranslationHistory
    );

}


// Load and display saved history
loadTranslationHistory();
renderTranslationHistory();


// =====================================
// 9. CHARACTER COUNTER
// =====================================

inputText.maxLength = MAX_CHARACTERS;

inputText.addEventListener("input", () => {

    updateCharacterCount();

    invalidatePendingRequest();

    resetOutput();

});


// =====================================
// 10. LANGUAGE CHANGE HANDLING
// =====================================

sourceLanguage.addEventListener("change", () => {

    invalidatePendingRequest();

    resetOutput();

});


targetLanguage.addEventListener("change", () => {

    invalidatePendingRequest();

    resetOutput();

});


// =====================================
// 11. SWAP LANGUAGES
// =====================================

swapButton.addEventListener("click", () => {

    const oldSource = sourceLanguage.value;
    const oldTarget = targetLanguage.value;

    const translation = lastTranslation;

    if (oldSource === "auto" && !translation) {

        outputStatus.textContent =
            "Translate first to detect the source language.";

        return;

    }

    const canSwapTranslation =
        translation &&
        oldSource === translation.requestedSourceLanguage &&
        oldTarget === translation.targetLanguage &&
        inputText.value === translation.sourceText;

    if (canSwapTranslation) {

        sourceLanguage.value = translation.targetLanguage;

        targetLanguage.value = translation.sourceLanguage;

        inputText.value = translation.translatedText;

        invalidatePendingRequest();

        resetOutput();

        updateCharacterCount();

        return;

    }

    sourceLanguage.value = oldTarget;
    targetLanguage.value = oldSource;

    invalidatePendingRequest();

    resetOutput();

});


// =====================================
// 12. CLEAR INPUT AND OUTPUT
// =====================================

clearButton.addEventListener("click", () => {

    invalidatePendingRequest();

    inputText.value = "";

    resetOutput();

    updateCharacterCount();

});


// =====================================
// 13. COPY TRANSLATION
// =====================================

copyButton.addEventListener("click", async () => {

    const translatedText =
        outputText.textContent.trim();

    if (
        !translatedText ||
        translatedText === EMPTY_OUTPUT ||
        translatedText === "Your translation is being prepared..."
    ) {

        outputStatus.textContent = "Nothing to copy";

        return;

    }

    try {

        await navigator.clipboard.writeText(translatedText);

        outputStatus.textContent = "Copied!";

    } catch (error) {

        console.error("Copy error:", error);

        outputStatus.textContent = "Copy unavailable";

    }

});


// =====================================
// 14. TRANSLATE TEXT
// =====================================

translateButton.addEventListener("click", async () => {

    const text = inputText.value.trim();

    const source = sourceLanguage.value;
    const target = targetLanguage.value;

    if (!text) {

        outputText.textContent =
            "Please enter some text to translate.";

        outputStatus.textContent = "Input required";

        return;

    }

    if (text.length > MAX_CHARACTERS) {

        outputText.textContent =
            "Text cannot exceed 5000 characters.";

        outputStatus.textContent =
            "Character limit exceeded";

        return;

    }

    if (source !== "auto" && source === target) {

        outputText.textContent =
            "Please select two different languages.";

        outputStatus.textContent = "Check languages";

        return;

    }


    const currentRequestVersion = ++requestVersion;

    translateButton.disabled = true;

    translateButton.innerHTML =
        '<i class="fa-solid fa-spinner fa-spin"></i> Translating...';

    outputStatus.textContent = "Working...";

    outputText.textContent =
        "Your translation is being prepared...";

    if (detectedLanguageStatus) {

        detectedLanguageStatus.textContent =
            source === "auto"
                ? "Detecting language..."
                : `Source: ${getLanguageName(source)}`;

    }

    lastTranslation = null;


    try {

        const response = await fetch("/api/translate", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                text: text,
                sourceLanguage: source,
                targetLanguage: target
            })

        });


        const data = await response.json().catch(() => null);


        if (currentRequestVersion !== requestVersion) {
            return;
        }


        if (!response.ok) {

            throw new Error(
                data?.error ||
                "Translation failed. Please try again."
            );

        }


        if (!data || !data.translatedText) {

            throw new Error("No translation was returned.");

        }


        const actualSourceLanguage =
            data.detectedLanguageCode || source;


        outputText.textContent =
            data.translatedText;

        outputStatus.textContent = "Completed";


        if (detectedLanguageStatus) {

            if (source === "auto") {

                const detectedName =
                    data.detectedLanguage ||
                    getLanguageName(actualSourceLanguage);

                detectedLanguageStatus.textContent =
                    `✨ Detected: ${detectedName}`;

            } else {

                detectedLanguageStatus.textContent =
                    `Source: ${getLanguageName(source)}`;

            }

        }


        lastTranslation = {

            sourceText: text,

            translatedText: data.translatedText,

            sourceLanguage: actualSourceLanguage,

            requestedSourceLanguage: source,

            targetLanguage: target

        };


        // Save successful translation to history
        addToHistory(lastTranslation);


    } catch (error) {

        if (currentRequestVersion !== requestVersion) {
            return;
        }

        console.error("Translation error:", error);

        outputText.textContent =
            error.message ||
            "Something went wrong. Please try again.";

        outputStatus.textContent = "Error";

        if (detectedLanguageStatus) {

            detectedLanguageStatus.textContent =
                "Language detection or translation failed";

        }

    } finally {

        if (currentRequestVersion === requestVersion) {

            translateButton.disabled = false;

            translateButton.innerHTML =
                defaultTranslateButtonHTML;

        }

    }

});


// =====================================
// 15. INITIAL SETUP
// =====================================

updateCharacterCount();

resetOutput();

console.log(
    "BhashaMitra JavaScript loaded successfully!"
);
