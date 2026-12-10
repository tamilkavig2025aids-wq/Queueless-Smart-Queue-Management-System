import { useState } from 'react';
import { Paperclip, Upload, CheckCircle2 } from 'lucide-react';
import API from '../services/api';

function TokenAttachment({ token }) {
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const handleFile = async (event) => {
        const file = event.target.files?.[0];
        if (!file) return;
        setError('');
        setMessage('');
        if (file.size > 5 * 1024 * 1024) {
            setError('Maximum file size is 5 MB.');
            event.target.value = '';
            return;
        }
        const formData = new FormData();
        formData.append('file', file);
        setBusy(true);
        try {
            await API.post(`/uploads/token/${token._id}`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setMessage('Uploaded');
        } catch (err) {
            setError(err.response?.data?.message || 'Upload failed.');
        } finally {
            setBusy(false);
            event.target.value = '';
        }
    };

    return (
        <div className="token-attachment">
            {token.attachment?.url ? (
                <a href={token.attachment.url} target="_blank" rel="noreferrer"><Paperclip size={14} /> View file</a>
            ) : token.status === 'waiting' ? (
                <label className="token-upload-label">
                    <Upload size={14} /> {busy ? 'Uploading...' : 'Attach file'}
                    <input type="file" accept=".jpg,.jpeg,.png,.webp,.pdf" onChange={handleFile} disabled={busy} hidden />
                </label>
            ) : <span>—</span>}
            {message && <small className="token-upload-success"><CheckCircle2 size={11} /> {message}</small>}
            {error && <small className="token-upload-error">{error}</small>}
        </div>
    );
}

export default TokenAttachment;
