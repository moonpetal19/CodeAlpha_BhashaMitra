
const LANGUAGE_MAP = {
    eng: { code: "en", name: "English" },
    hin: { code: "hi", name: "Hindi" },
    mar: { code: "mr", name: "Marathi" },
    guj: { code: "gu", name: "Gujarati" },
    ben: { code: "bn", name: "Bengali" },
    tam: { code: "ta", name: "Tamil" },
    tel: { code: "te", name: "Telugu" },
    kan: { code: "kn", name: "Kannada" },
    mal: { code: "ml", name: "Malayalam" },
    pan: { code: "pa", name: "Punjabi" },
    urd: { code: "ur", name: "Urdu" },

    spa: { code: "es", name: "Spanish" },
    fra: { code: "fr", name: "French" },
    deu: { code: "de", name: "German" },
    ita: { code: "it", name: "Italian" },
    por: { code: "pt", name: "Portuguese" },
    rus: { code: "ru", name: "Russian" },
    tur: { code: "tr", name: "Turkish" },
    nld: { code: "nl", name: "Dutch" },

    jpn: { code: "ja", name: "Japanese" },
    cmn: { code: "zh", name: "Chinese" },
    zho: { code: "zh", name: "Chinese" },
    kor: { code: "ko", name: "Korean" },

    arb: { code: "ar", name: "Arabic" },
    tha: { code: "th", name: "Thai" },
    ind: { code: "id", name: "Indonesian" },
    vie: { code: "vi", name: "Vietnamese" },
    swh: { code: "sw", name: "Swahili" },

    nep: { code: "ne", name: "Nepali" },
    swe: { code: "sv", name: "Swedish" }
};

const MAX_CHARACTERS = 5000;

const SUPPORTED_LANGUAGES = new Set(
    Object.values(LANGUAGE_MAP).map(language => language.code)
);


// =====================================
// ENGLISH FALLBACK
// =====================================

function looksLikeEnglish(text) {

    const englishWords = new Set([
        "hello", "good", "morning", "afternoon",
        "evening", "night", "how", "are", "you",
        "today", "tomorrow", "yesterday", "thank",
        "thanks", "please", "welcome", "what",
        "where", "when", "why", "who", "which",
        "this", "that", "these", "those", "have",
        "has", "had", "will", "would", "could",
        "should", "can", "does", "did", "the",
        "and", "for", "with", "from", "your",
        "my", "our", "their", "name", "friend",
        "love", "beautiful", "nice", "great",
        "wonderful", "school", "college", "computer",
        "language", "translation", "fine", "doing"
    ]);

    const words = text.toLowerCase()
        .replace(/[^a-z\s']/g, " ")
        .split(/\s+/)
        .filter(Boolean);

    const matches = words.filter(word =>
        englishWords.has(word)
    ).length;

    return words.length >= 2 &&
        matches >= 2 &&
        matches / words.length >= 0.5;
}


// =====================================
// AUTOMATIC LANGUAGE DETECTION
// =====================================

async function detectLanguage(text) {

    if (typeof text !== "string" || !text.trim()) {
        throw new Error("Please enter some text.");
    }

    const cleanText = text.trim();

    if (cleanText.length < 10) {
        throw new Error(
            "Please enter at least 10 characters for automatic language detection."
        );
    }

    if (cleanText.length > MAX_CHARACTERS) {
        throw new Error("Text cannot exceed 5000 characters.");
    }

    try {

        // Check for likely English first
        if (looksLikeEnglish(cleanText)) {

            console.log("--------------------------------");
            console.log("Language Detection Debug");
            console.log("Input:", cleanText);
            console.log("English fallback matched.");
            console.log("Final detected code: eng");
            console.log("Mapped language: English");
            console.log("--------------------------------");

            return LANGUAGE_MAP.eng;
        }

        // Detect other languages with franc
        const { franc } = await import("franc");

        const detectedCode = franc(cleanText, {
            minLength: 10
        });

        console.log("--------------------------------");
        console.log("Language Detection Debug");
        console.log("Input:", cleanText);
        console.log("Franc detected code:", detectedCode);
        console.log(
            "Mapped language:",
            LANGUAGE_MAP[detectedCode]?.name || "Unknown"
        );
        console.log("--------------------------------");

        if (
            detectedCode === "und" ||
            !LANGUAGE_MAP[detectedCode]
        ) {
            throw new Error(
                "Language could not be identified. Please select a language manually."
            );
        }

        return LANGUAGE_MAP[detectedCode];

    } catch (error) {

        if (
            error.message.includes("Language could not be identified") ||
            error.message.includes("Please enter") ||
            error.message.includes("Text cannot exceed")
        ) {
            throw error;
        }

        console.error("Language detection error:", error);

        throw new Error(
            "Automatic language detection is unavailable. Please try again."
        );
    }
}


// =====================================
// TRANSLATE TEXT
// =====================================

async function translateText(
    text,
    sourceLanguage,
    targetLanguage
) {

    if (typeof text !== "string" || !text.trim()) {
        throw new Error("Please enter some text to translate.");
    }

    const cleanText = text.trim();

    if (cleanText.length > MAX_CHARACTERS) {
        throw new Error("Text cannot exceed 5000 characters.");
    }

    if (
        typeof targetLanguage !== "string" ||
        !targetLanguage.trim()
    ) {
        throw new Error("Please select a target language.");
    }

    targetLanguage = targetLanguage.toLowerCase().trim();

    if (sourceLanguage === "auto") {

        const detected = await detectLanguage(cleanText);

        sourceLanguage = detected.code;

        console.log("Detected language:", detected.name);
    }

    if (typeof sourceLanguage !== "string") {
        throw new Error("Please select a source language.");
    }

    sourceLanguage = sourceLanguage.toLowerCase().trim();

    if (!SUPPORTED_LANGUAGES.has(sourceLanguage)) {
        throw new Error("Selected source language is not supported.");
    }

    if (!SUPPORTED_LANGUAGES.has(targetLanguage)) {
        throw new Error("Selected target language is not supported.");
    }

    if (sourceLanguage === targetLanguage) {
        throw new Error("Please select two different languages.");
    }

    const url = new URL(
        "https://api.mymemory.translated.net/get"
    );

    url.searchParams.set("q", cleanText);

    url.searchParams.set(
        "langpair",
        `${sourceLanguage}|${targetLanguage}`
    );

    let response;

    try {

        response = await fetch(url);

    } catch (error) {

        console.error("Translation connection error:", error);

        throw new Error(
            "Unable to connect to the translation service. Check your internet connection."
        );
    }

    
if (!response.ok) {
    const errorDetails = await response.text();

    console.error(
        "[MyMemory API ERROR]",
        "Status:", response.status,
        "Details:", errorDetails.slice(0, 1000)
    );

    throw new Error(
        `Translation service returned HTTP ${response.status}.`
    );
}


    const data = await response.json();

    if (Number(data.responseStatus) !== 200) {
        throw new Error(
            data.responseDetails ||
            "Translation could not be completed."
        );
    }

    const translatedText =
        data.responseData?.translatedText;

    if (!translatedText) {
        throw new Error("No translated text was received.");
    }

    return translatedText;
}


// =====================================
// EXPORT FUNCTIONS
// =====================================

module.exports = {
    translateText,
    detectLanguage
};
