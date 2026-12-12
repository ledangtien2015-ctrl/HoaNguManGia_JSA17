const express = require('express');
const path = require('path');
require('dotenv').config();

const app = express();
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
        const { history = [] } = req.body || {};

        if (!Array.isArray(history) || history.length === 0 ||
            history.some((item) => !item || !['user', 'model'].includes(item.role) ||
                typeof item.text !== 'string' || !item.text.trim()) ||
            history.at(-1).role !== 'user') {
            return res.status(400).json({ error: 'Thiếu nội dung tin nhắn.' });
        }

        const apiKey = process.env.GEMINI_API_KEY?.trim();
        if (!apiKey) {
            return res.status(503).json({ error: 'Máy chủ chưa được cấu hình GEMINI_API_KEY.' });
        }

        const contents = history.slice(-12).map((item) => ({
            role: item.role,
            parts: [{ text: item.text }]
        }));

        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite'}:generateContent`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
                signal: AbortSignal.timeout(20000),
                body: JSON.stringify({
                    system_instruction: {
                        parts: [{ text: SYSTEM_PROMPT }]
                    },
                    contents,
                    generationConfig: {
                        maxOutputTokens: 350
                    }
                })
            }
        );

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            console.error('Gemini API Error:', response.status, data?.error?.status || 'UNKNOWN');
            const invalidKey = response.status === 400 &&
                /API key not valid|API_KEY_INVALID/i.test(data?.error?.message || '');
            const error = invalidKey
                ? 'GEMINI_API_KEY không hợp lệ. Hãy kiểm tra lại key trong .env.'
                : response.status === 429
                ? 'Gemini đang hết hạn mức sử dụng. Vui lòng thử lại sau.'
                : [401, 403].includes(response.status)
                    ? 'Gemini từ chối API key hoặc quyền truy cập của dự án.'
                    : response.status === 404
                        ? 'Model Gemini hiện không khả dụng cho API key này.'
                        : response.status === 400
                            ? 'Yêu cầu gửi tới Gemini không hợp lệ. Vui lòng kiểm tra cấu hình model.'
                        : 'Gemini tạm thời không phản hồi. Vui lòng thử lại sau.';
            return res.status(502).json({ error });
        }

        const reply = data?.candidates?.[0]?.content?.parts
            ?.filter((part) => typeof part.text === 'string')
            .map((part) => part.text).join('').trim();

        if (!reply) {
            return res.status(502).json({ error: 'Gemini chưa tạo được câu trả lời. Vui lòng thử lại.' });
        }

        return res.json({ reply });
    } catch (error) {
        console.error('Chat request failed:', error.name, error.message);
        return res.status(502).json({ error: error.name === 'TimeoutError'
            ? 'Gemini phản hồi quá lâu. Vui lòng thử lại.'
            : 'Không kết nối được tới Gemini. Vui lòng thử lại sau.' });
    }
});

app.use(express.static(path.join(__dirname)));

const port = process.env.PORT || 3000;
if (require.main === module) {
    app.listen(port, () => {
        console.log(`Mở trang tại http://localhost:${port}`);
    });
}

module.exports = app;
