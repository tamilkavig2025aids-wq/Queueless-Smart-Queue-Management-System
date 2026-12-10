import { useState } from 'react';
import { Bot, Send, Sparkles } from 'lucide-react';
import API from '../services/api';

function QueueAssistant({ tokens }) {
    const [question, setQuestion] = useState('How long might I wait?');
    const [answer, setAnswer] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const askAssistant = async (event) => {
        event.preventDefault();
        if (!question.trim() || loading) return;
        setLoading(true);
        setError('');
        setAnswer('');
        const queueDetails = tokens.slice(0, 10).map((token) => ({
            tokenNumber: token.tokenNumber,
            status: token.status,
            queuePosition: token.queuePosition,
            estimatedWaitTime: token.estimatedWaitTime,
            service: token.service?.name
        }));
        try {
            const response = await API.post('/ai/assistant', { question, queueDetails: JSON.stringify(queueDetails) });
            setAnswer(response.data.answer);
        } catch (err) {
            setError(err.response?.data?.message || 'Assistant is unavailable right now.');
        } finally { setLoading(false); }
    };

    return (
        <section className="customer-card queue-assistant-card">
            <div className="customer-section-heading">
                <div className="heading-icon purple"><Bot size={22} /></div>
                <div><h2>QUEueless AI Assistant</h2><p>Ask a question about your queue.</p></div>
            </div>
            <form className="queue-assistant-form" onSubmit={askAssistant}>
                <input value={question} onChange={(event) => setQuestion(event.target.value)} maxLength={500} placeholder="Ask about your queue..." />
                <button type="submit" disabled={loading || !question.trim()}><Send size={16} /> {loading ? 'Thinking...' : 'Ask'}</button>
            </form>
            {answer && <div className="queue-assistant-answer"><Sparkles size={16} /> <span>{answer}</span></div>}
            {error && <p className="customer-hint">{error}</p>}
        </section>
    );
}

export default QueueAssistant;
