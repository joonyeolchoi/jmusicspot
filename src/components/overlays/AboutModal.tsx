import { useOverlay } from '../../context/OverlayContext';
import { ModalBackdrop } from '../common/ModalBackdrop';

export function AboutModal() {
  const { activeModal, closeModal } = useOverlay();
  const isOpen = activeModal?.type === 'about';

  return (
    <ModalBackdrop
      isOpen={isOpen}
      onClose={closeModal}
      ariaLabel="JMusicSpot について (ABOUT)"
    >
      <div className="modal-top">
        <button
          type="button"
          className="btn-close-modal"
          title="閉じる"
          aria-label="閉じる"
          onClick={closeModal}
        >
          ✕
        </button>
        <div className="modal-eyebrow">🌸 CONCEPT & STORY</div>
        <h2 className="modal-title">JMusicSpot について (ABOUT)</h2>
        <div className="modal-subtitle">
          日本のライブハウスと、生きた音楽文化を世界へ
        </div>
      </div>

      <div className="modal-body">
        <div className="info-panel">
          <div className="info-panel-title">🎸 JMusicSpotの目的</div>
          <p className="info-panel-text">
            日本には、渋谷・下北沢・新宿・高円寺をはじめ、歴史ある京都の木造ホールに至るまで、世界でも唯一無二の熱気と音響を誇る「ライブハウス（Live
            House）」文化が息づいています。
            <br />
            <br />
            JMusicSpotは、インディーズからトップアーティストまで、いま日本各地で鳴り響いているリアルな生音の情報を集約し、音楽ファンや旅行者が迷わず最高のライブに出逢えるようナビゲートする総合プラットフォームです。
          </p>
        </div>

        <div className="info-panel accent-gold">
          <div className="info-panel-title">✨ 和モダン × 最新Webテクノロジー</div>
          <p className="info-panel-text">
            落ち着いた和の風情（墨色と和紙）を感じながら、高速なSPA（Single
            Page Application）設計でストレスなく検索・マイリスト管理をお楽しみいただけます。
          </p>
        </div>
      </div>

      <div className="modal-footer">
        <button type="button" className="zen-btn" onClick={closeModal}>
          閉じる
        </button>
      </div>
    </ModalBackdrop>
  );
}
