const express = require('express');
const path = require('path');
const handleChat = require('./chat-handler');

const app = express();
app.use(express.json());
app.post('/api/chat', handleChat);

app.use(express.static(path.join(__dirname)));

const port = process.env.PORT || 3000;
if (require.main === module) {
    app.listen(port, () => {
        console.log(`Mở trang tại http://localhost:${port}`);
    });
}

module.exports = app;
