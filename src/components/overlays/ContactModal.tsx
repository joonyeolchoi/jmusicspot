import { useEffect, useRef, useState } from 'react';
import { useOverlay } from '../../context/OverlayContext';
import { ModalBackdrop } from '../common/ModalBackdrop';

type ContactCategory = 'gigs' | 'venue' | 'partnership' | 'other';

interface ContactFormState {
  name: string;
  email: string;
  category: ContactCategory;
  message: string;
}

const INITIAL_FORM: ContactFormState = {
  name: '',
  email: '',
  category: 'gigs',
  message: '',
};

export function ContactModal() {
  const { activeModal, closeModal } = useOverlay();
  const isOpen = activeModal?.type === 'contact';

  const [form, setForm] = useState<ContactFormState>(INITIAL_FORM);
  const [feedback, setFeedback] = useState<{
    type: 'error' | 'success';
    text: string;
  } | null>(null);

  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  const handleClose = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setFeedback(null);
    closeModal();
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setFeedback({
        type: 'error',
        text: 'Please fill in all fields.',
      });
      return;
    }

    setFeedback({
      type: 'success',
      text: 'Thank you! Your message has been received.',
    });

    closeTimerRef.current = window.setTimeout(() => {
      setForm(INITIAL_FORM);
      setFeedback(null);
      closeModal();
      closeTimerRef.current = null;
    }, 1600);
  };

  return (
    <ModalBackdrop
      isOpen={isOpen}
      onClose={handleClose}
      ariaLabel="お問い合わせ (CONTACT)"
    >
      <div className="modal-top">
        <button
          type="button"
          className="btn-close-modal"
          title="閉じる"
          aria-label="閉じる"
          onClick={handleClose}
        >
          ✕
        </button>
        <div className="modal-eyebrow">✉️ GET IN TOUCH</div>
        <h2 className="modal-title">お問い合わせ (CONTACT)</h2>
        <div className="modal-subtitle">
          公演掲載のご依頼、情報提供、ご意見など
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="modal-body">
          <div className="form-group">
            <label className="form-label" htmlFor="contactName">
              お名前 *
            </label>
            <input
              type="text"
              id="contactName"
              className="form-input"
              placeholder="例: 山田 太郎"
              value={form.name}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, name: e.target.value }))
              }
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="contactEmail">
              メールアドレス *
            </label>
            <input
              type="email"
              id="contactEmail"
              className="form-input"
              placeholder="example@domain.com"
              value={form.email}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, email: e.target.value }))
              }
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="contactCategory">
              お問い合わせ項目 *
            </label>
            <select
              id="contactCategory"
              className="form-select"
              value={form.category}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  category: e.target.value as ContactCategory,
                }))
              }
            >
              <option value="gigs">ライブ・公演情報の掲載依頼</option>
              <option value="venue">ライブハウス会場情報の追加・修正</option>
              <option value="partnership">取材・コラボレーションのご相談</option>
              <option value="other">その他のお問い合わせ</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="contactMessage">
              お問い合わせ内容 *
            </label>
            <textarea
              id="contactMessage"
              className="form-textarea"
              placeholder="公演情報（日程、会場、アーティスト名、チケットURL等）またはお問い合わせ内容をご記入ください。"
              value={form.message}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, message: e.target.value }))
              }
              required
            />
          </div>

          {feedback ? (
            <div className={`contact-feedback ${feedback.type}`}>
              {feedback.text}
            </div>
          ) : null}
        </div>

        <div className="modal-footer">
          <button type="submit" className="zen-btn vermilion">
            <span>📨 送信する</span>
          </button>
        </div>
      </form>
    </ModalBackdrop>
  );
}
