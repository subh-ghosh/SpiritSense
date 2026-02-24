require("dotenv").config();
const app = require("./app");

// Uses environment variable for port or defaults to 3000 [cite: 52]
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`🚀 Gateway running on port ${PORT}`);
    console.log(`🔒 7-Day Session Verification: ACTIVE`);
    console.log(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
});