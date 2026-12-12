const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const SYSTEM_PROMPT = `
Bạn là trợ lý tư vấn học tập của trung tâm tiếng Trung "Hoa Ngữ Mẫn Gia".
Thông tin trung tâm:
- Các khóa học: Tiếng Trung cơ bản, Tiếng Trung giao tiếp, Luyện thi HSK (HSK 1 đến HSK 6).
- Điện thoại: 0972382987
- Email: hoanguman@gmail.edu.vn
- Địa chỉ: 361, đoàn văn tối

Quy tắc trả lời:
- Trả lời ngắn gọn, tự nhiên, thân thiện bằng tiếng Việt (kèm chữ Hán + Pinyin nếu học viên hỏi kiến thức tiếng Trung).
- Không tự bịa học phí hay lịch khai giảng cụ thể; mời học viên đăng ký tài khoản trên web hoặc gọi 0972382987 để được báo chi tiết.
`;

app.post('/api/chat', async (req, res) => {
    try {
        const { history = [] } = req.body;

        if (!Array.isArray(history) || history.length === 0) {
            return res.status(400).json({ error: 'Thiếu nội dung tin nhắn.' });
        }

        if (!process.env.GEMINI_API_KEY) {
            return res.status(500).json({ error: 'Chưa có GEMINI_API_KEY trong file .env.' });
        }

        const contents = history.slice(-12).map((item) => ({
            role: item.role === 'model' ? 'model' : 'user',
            parts: [{ text: String(item.text || '') }]
        }));

        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    system_instruction: {
                        parts: [{ text: SYSTEM_PROMPT }]
                    },
                    contents,
                    generationConfig: {
                        temperature: 0.7,
                        maxOutputTokens: 350
                    }
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            console.error('Gemini API Error:', data);
            return res.status(502).json({ error: 'Lỗi gọi Gemini API.' });
        }

        const reply =
            data?.candidates?.[0]?.content?.parts?.[0]?.text ||
            'Xin lỗi, hiện mình chưa trả lời được câu này. Bạn gọi 0972382987 để được hỗ trợ nhé!';

        return res.json({ reply });
    } catch (error) {
        console.error('Server Error:', error);
        return res.status(500).json({ error: 'Lỗi server nội bộ.' });
    }
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
    console.log(`Server chạy tại http://localhost:${port}`);
});