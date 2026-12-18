import React, { useState } from 'react';
import { SHOP_ITEMS, type ShopItem } from '../data/curriculum';
import { boomConfetti, sfx } from '../utils/audio';
import type { GameState } from '../utils/storage';

interface ShopModalProps {
  state: GameState;
  onClose: () => void;
  onUpdateState: (updater: (prev: GameState) => GameState) => void;
  onToast: (msg: string) => void;
}

const CATS: { id: ShopItem['cat']; label: string }[] = [
  { id: 'outfit', label: '👕 3D Outfits' },
  { id: 'hat', label: '🎩 3D Hats' },
  { id: 'trail', label: '✨ 3D Trails' },
  { id: 'robo', label: '🤖 Robo-Faheem' }
];

export const ShopModal: React.FC<ShopModalProps> = ({ state, onClose, onUpdateState, onToast }) => {
  const [cat, setCat] = useState<ShopItem['cat']>('outfit');
  const items = SHOP_ITEMS.filter((i) => i.cat === cat);

  const handleAction = (item: ShopItem) => {
    const owned = state.owned[item.cat].includes(item.id);
    if (owned) {
      onUpdateState((prev) => ({
        ...prev,
        equipped: { ...prev.equipped, [item.cat]: item.id }
      }));
      sfx('buy');
      onToast(`✨ Equipped ${item.name} in 3D!`);
      return;
    }

    if (item.cur === 'coins' && state.coins < item.cost) {
      sfx('wrong');
      onToast(`Need ${item.cost - state.coins} more Coins 🪙!`);
      return;
    }
    if (item.cur === 'gems' && state.gems < item.cost) {
      sfx('wrong');
      onToast(`Need ${item.cost - state.gems} more Gems 💎!`);
      return;
    }

    onUpdateState((prev) => ({
      ...prev,
      coins: item.cur === 'coins' ? prev.coins - item.cost : prev.coins,
      gems: item.cur === 'gems' ? prev.gems - item.cost : prev.gems,
      owned: {
        ...prev.owned,
        [item.cat]: [...prev.owned[item.cat], item.id]
      },
      equipped: {
        ...prev.equipped,
        [item.cat]: item.id
      }
    }));
    sfx('buy');
    boomConfetti(false);
    onToast(`🛍️ Unlocked & equipped ${item.name}!`);
  };

  return (
    <div className="modal-bg" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-head" style={{ background: 'linear-gradient(135deg, #ff4fa3, #ff8a2b)' }}>
          <div className="mh-left">
            <div className="mh-icon">🛍️</div>
            <div>
              <div className="mh-title">PK XD 3D Style Shop</div>
              <div className="mh-sub">🪙 {state.coins} Coins · 💎 {state.gems} Gems — Live 3D updates!</div>
            </div>
          </div>
          <button type="button" className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-tabs">
          {CATS.map((c) => (
            <button key={c.id} type="button" className={`m-tab ${cat === c.id ? 'active' : ''}`} onClick={() => setCat(c.id)}>
              {c.label}
            </button>
          ))}
        </div>

        <div className="modal-body">
          <div className="shop-grid">
            {items.map((item) => {
              const owned = state.owned[item.cat].includes(item.id);
              const equipped = state.equipped[item.cat] === item.id;
              return (
                <div key={item.id} className={`shop-item ${owned ? 'owned' : ''} ${equipped ? 'equipped' : ''}`}>
                  <div className="shop-swatch" style={{ background: item.color }}>
                    {item.icon}
                  </div>
                  <div className="shop-name">{item.name}</div>
                  <button
                    type="button"
                    className={`shop-btn ${equipped ? 'on' : owned ? 'equip' : item.cur === 'gems' ? 'gem' : ''}`}
                    onClick={() => handleAction(item)}
                  >
                    {equipped
                      ? '✓ Equipped'
                      : owned
                        ? 'Equip'
                        : `${item.cost} ${item.cur === 'coins' ? '🪙' : '💎'}`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
