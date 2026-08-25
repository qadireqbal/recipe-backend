require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
const port = 3000;

// Middleware
app.use(cors()); // Let the frontend connect
app.use(express.json()); // Allow server to read JSON data

// Initialize Gemini API
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

app.post('/generate-recipe', async (req, res) => {
    const ingredients = req.body.ingredients;

    if (!ingredients || ingredients.length === 0) {
        return res.status(400).json({ error: "No ingredients provided." });
    }

    try {
        // Use the fast and affordable gemini-1.5-flash model
        const model = genAI.getGenerativeModel({ model: "gemini-3.6-flash" });

        // Craft the strict prompt we discussed earlier
        const prompt = `
        You are an expert chef. I have exactly these ingredients in my kitchen: 
        ${ingredients.join(", ")}.
        
        Generate 3 distinct recipes I can make using ONLY these ingredients. 
        You may assume I have basic pantry staples like salt, black pepper, cooking oil, and water. Do not include any other extra ingredients.
        
        Return the response strictly as a JSON object with this exact structure:
        {
          "recipes": [
            {
              "title": "Recipe Name",
              "ingredients_used": ["List of ingredients"],
              "instructions": ["Step 1", "Step 2"]
            }
          ]
        }
        Do not include markdown formatting like \`\`\`json. Just return the raw JSON.`;

        // Call the AI
        const result = await model.generateContent(prompt);
        const responseText = result.response.text();
        
        // Clean up the text in case the AI added markdown blocks anyway
        const cleanedText = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
        
        // Parse the JSON string into an actual JavaScript object and send it to the frontend
        const jsonResponse = JSON.parse(cleanedText);
        res.json(jsonResponse);

    } catch (error) {
        console.error("Error generating recipe:", error);
        res.status(500).json({ error: "Failed to generate recipes." });
    }
});

app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
});