const handleChat = require('../chat-handler');

module.exports = (req, res) => {
    if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST');
        return res.status(405).json({ error: 'Phương thức không được hỗ trợ.' });
    }

    return handleChat(req, res);
};
