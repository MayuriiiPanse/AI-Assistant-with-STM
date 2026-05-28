const axios = require("axios");

const generateResponse = async (chatHistory) => {
  try {
    const response = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: "openai/gpt-3.5-turbo",

        messages: chatHistory,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    return response.data.choices[0].message.content;

  } catch (error) {
    console.log(
      "OpenRouter Error:",
      error.response?.data || error.message
    );

    return "AI Error";
  }
};

module.exports = generateResponse;