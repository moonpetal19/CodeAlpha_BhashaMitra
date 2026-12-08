
// =====================================
// BHASHAMITRA - BACKEND SERVER
// =====================================

const express = require("express");
const path = require("path");
require("dotenv").config();

const {
    translateText,
    detectLanguage
} = require("./translator");

const app = express();
const PORT = process.env.PORT || 3000;

const MAX_CHARACTERS = 5000;


// =====================================
// MIDDLEWARE
// =====================================

app.use(express.json({ limit: "20kb" }));

app.use(express.static(__dirname));


// =====================================
// TRANSLATION API ROUTE
// =====================================

app.post("/api/translate", async (req, res) => {

    console.log("\n================================");
    console.log("Translation request received!");
    console.log("================================");

    try {

        const {
            text,
            sourceLanguage,
            targetLanguage
        } = req.body || {};

        // DEBUG REQUEST
        console.log("Source:", sourceLanguage);
        console.log("Target:", targetLanguage);
        console.log("Text:", text);


        // =====================================
        // VALIDATE TEXT
        // =====================================

        if (typeof text !== "string" || !text.trim()) {

            return res.status(400).json({
                success: false,
                error: "Please enter some text to translate."
            });

        }

        const cleanText = text.trim();

        if (cleanText.length > MAX_CHARACTERS) {

            return res.status(400).json({
                success: false,
                error: "Text cannot exceed 5000 characters."
            });

        }


        // =====================================
        // VALIDATE LANGUAGES
        // =====================================

        if (
            typeof sourceLanguage !== "string" ||
            typeof targetLanguage !== "string"
        ) {

            return res.status(400).json({
                success: false,
                error: "Please select your source and target languages."
            });

        }

        const source = sourceLanguage.toLowerCase().trim();
        const target = targetLanguage.toLowerCase().trim();


        if (
            source !== "auto" &&
            !/^[a-z]{2,3}$/.test(source)
        ) {

            return res.status(400).json({
                success: false,
                error: "Invalid source language."
            });

        }


        if (!/^[a-z]{2,3}$/.test(target)) {

            return res.status(400).json({
                success: false,
                error: "Invalid target language."
            });

        }


        // =====================================
        // AUTOMATIC LANGUAGE DETECTION
        // =====================================

        let detectedLanguage = null;
        let resolvedSourceLanguage = source;

        if (source === "auto") {

            console.log("\nStarting automatic detection...");

            detectedLanguage = await detectLanguage(cleanText);

            resolvedSourceLanguage = detectedLanguage.code;

            console.log("Detection successful!");
            console.log("Detected name:", detectedLanguage.name);
            console.log("Detected code:", detectedLanguage.code);

        }


        // =====================================
        // PREVENT SAME LANGUAGE
        // =====================================

        if (resolvedSourceLanguage === target) {

            return res.status(400).json({
                success: false,
                error: "Source and target languages must be different."
            });

        }


        // =====================================
        // TRANSLATE TEXT
        // =====================================

        console.log("\nStarting translation...");

        const translatedText = await translateText(
            cleanText,
            resolvedSourceLanguage,
            target
        );

        console.log("Translation successful!");


        // =====================================
        // SEND RESPONSE
        // =====================================

        return res.status(200).json({

            success: true,

            translatedText,

            detectedLanguage: detectedLanguage
                ? detectedLanguage.name
                : null,

            detectedLanguageCode: detectedLanguage
                ? detectedLanguage.code
                : null

        });

    } catch (error) {

        console.error("\n================================");
        console.error("TRANSLATION ERROR");
        console.error(error);
        console.error("================================");

        return res.status(500).json({

            success: false,

            error: error.message || "Something went wrong."

        });

    }

});


// =====================================
// SERVER START
// =====================================

app.listen(PORT, "0.0.0.0", () => {

    console.log("\n================================");
    console.log(" BHASHAMITRA SERVER STARTED!");
    console.log(` http://localhost:${PORT}`);
    console.log(` Network access enabled on port ${PORT}`);
    console.log("================================\n");

});
