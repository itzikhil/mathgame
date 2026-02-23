'use client';

import { useGame } from '@/context/GameContext';
import { Header } from '@/components/ui/Header';
import { Sparkles } from '@/components/ui/Sparkles';
import { Button } from '@/components/ui/Button';
import { playCoinSound, playUnlockSound } from '@/lib/audio';
import { speechManager } from '@/lib/speech';

interface ShopItem {
  id: string;
  name: string;
  price: number;
  emoji: string;
  type: 'outfit' | 'decoration';
  description: string;
}

const shopItems: ShopItem[] = [
  { id: 'outfit-sparkle', name: 'Sparkle Dress', price: 50, emoji: '👗', type: 'outfit', description: 'A beautiful dress that sparkles in the light!' },
  { id: 'outfit-rainbow', name: 'Rainbow Cape', price: 100, emoji: '🌈', type: 'outfit', description: 'A magical cape with all the colors of the rainbow!' },
  { id: 'outfit-princess', name: 'Princess Crown', price: 200, emoji: '👑', type: 'outfit', description: 'A golden crown fit for a princess!' },
  { id: 'decoration-flowers', name: 'Flower Garland', price: 30, emoji: '💐', type: 'decoration', description: 'Beautiful flowers to decorate the stable!' },
  { id: 'decoration-stars', name: 'Hanging Stars', price: 60, emoji: '⭐', type: 'decoration', description: 'Twinkling stars to hang in the stable!' },
  { id: 'decoration-rainbow', name: 'Rainbow Arch', price: 150, emoji: '🌈', type: 'decoration', description: 'A magical rainbow arch for the stable entrance!' },
];

export default function ShopPage() {
  const { state, purchaseItem, dispatch } = useGame();

  const handlePurchase = (item: ShopItem) => {
    const inventoryItem = state.inventory.find(i => i.id === item.id);
    if (inventoryItem?.owned) return;

    if (state.rainbowCoins >= item.price) {
      const success = purchaseItem(item.id, item.price);
      if (success) {
        playUnlockSound();
        playCoinSound();
        speechManager?.speak(`You bought the ${item.name}! It looks amazing!`);
      }
    } else {
      speechManager?.speak("You don't have enough coins yet. Keep practicing!");
    }
  };

  const handleEquip = (itemId: string, type: 'outfit' | 'decoration') => {
    if (type === 'outfit') {
      dispatch({ type: 'EQUIP_OUTFIT', payload: itemId });
      speechManager?.speak("Looking fabulous!");
    } else {
      dispatch({ type: 'TOGGLE_DECORATION', payload: itemId });
    }
  };

  const getItemStatus = (item: ShopItem) => {
    const inventoryItem = state.inventory.find(i => i.id === item.id);
    if (!inventoryItem) return 'available';
    if (!inventoryItem.owned) return 'available';
    if (item.type === 'outfit' && state.ponyOutfit === item.id) return 'equipped';
    if (item.type === 'decoration' && state.stableDecorations.includes(item.id)) return 'equipped';
    return 'owned';
  };

  const outfits = shopItems.filter(item => item.type === 'outfit');
  const decorations = shopItems.filter(item => item.type === 'decoration');

  return (
    <main className="min-h-screen relative overflow-hidden bg-gradient-to-b from-pink-100 to-purple-100">
      <Sparkles count={10} />

      <Header showBackButton title="Pony Shop" />

      <div className="container mx-auto px-4 py-6 max-w-4xl">
        {/* Shop header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm rounded-full px-6 py-3 shadow-lg mb-4">
            <span className="text-4xl">🛒</span>
            <span className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-purple-500">
              Welcome to the Shop!
            </span>
          </div>

          <div className="inline-flex items-center gap-2 bg-yellow-100 rounded-full px-6 py-2 shadow-lg">
            <span className="text-2xl">🪙</span>
            <span className="text-xl font-bold text-yellow-700">
              {state.rainbowCoins} Rainbow Coins
            </span>
          </div>
        </div>

        {/* Pony preview */}
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-xl mb-8 text-center">
          <h3 className="text-lg font-bold text-gray-700 mb-4">Your Pony</h3>
          <div className="relative inline-block">
            <div className="text-8xl animate-bounce-slow">🦄</div>
            {state.ponyOutfit !== 'outfit-default' && (
              <div className="absolute -top-2 -right-2 text-3xl">
                {state.ponyOutfit === 'outfit-sparkle' && '✨'}
                {state.ponyOutfit === 'outfit-rainbow' && '🌈'}
                {state.ponyOutfit === 'outfit-princess' && '👑'}
              </div>
            )}
          </div>
          <p className="text-sm text-gray-500 mt-2">
            Currently wearing: {state.inventory.find(i => i.id === state.ponyOutfit)?.name || 'Basic Saddle'}
          </p>
        </div>

        {/* Outfits section */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-purple-700 mb-4 flex items-center gap-2">
            <span>👗</span> Outfits
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {outfits.map(item => {
              const status = getItemStatus(item);
              return (
                <div
                  key={item.id}
                  className={`bg-white/90 rounded-2xl p-4 shadow-lg border-4 transition-all ${
                    status === 'equipped' ? 'border-yellow-400' : 'border-white/50'
                  }`}
                >
                  <div className="text-5xl text-center mb-2">{item.emoji}</div>
                  <h3 className="font-bold text-gray-800 text-center">{item.name}</h3>
                  <p className="text-sm text-gray-500 text-center mb-3">{item.description}</p>

                  {status === 'available' && (
                    <Button
                      variant={state.rainbowCoins >= item.price ? 'primary' : 'secondary'}
                      size="sm"
                      className="w-full"
                      onClick={() => handlePurchase(item)}
                      disabled={state.rainbowCoins < item.price}
                    >
                      🪙 {item.price} Coins
                    </Button>
                  )}

                  {status === 'owned' && (
                    <Button
                      variant="success"
                      size="sm"
                      className="w-full"
                      onClick={() => handleEquip(item.id, 'outfit')}
                    >
                      Wear It!
                    </Button>
                  )}

                  {status === 'equipped' && (
                    <div className="text-center py-2 text-yellow-600 font-bold">
                      ⭐ Wearing!
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Decorations section */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-purple-700 mb-4 flex items-center gap-2">
            <span>🏠</span> Stable Decorations
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {decorations.map(item => {
              const status = getItemStatus(item);
              return (
                <div
                  key={item.id}
                  className={`bg-white/90 rounded-2xl p-4 shadow-lg border-4 transition-all ${
                    status === 'equipped' ? 'border-green-400' : 'border-white/50'
                  }`}
                >
                  <div className="text-5xl text-center mb-2">{item.emoji}</div>
                  <h3 className="font-bold text-gray-800 text-center">{item.name}</h3>
                  <p className="text-sm text-gray-500 text-center mb-3">{item.description}</p>

                  {status === 'available' && (
                    <Button
                      variant={state.rainbowCoins >= item.price ? 'primary' : 'secondary'}
                      size="sm"
                      className="w-full"
                      onClick={() => handlePurchase(item)}
                      disabled={state.rainbowCoins < item.price}
                    >
                      🪙 {item.price} Coins
                    </Button>
                  )}

                  {status === 'owned' && (
                    <Button
                      variant="success"
                      size="sm"
                      className="w-full"
                      onClick={() => handleEquip(item.id, 'decoration')}
                    >
                      Add to Stable!
                    </Button>
                  )}

                  {status === 'equipped' && (
                    <Button
                      variant="warning"
                      size="sm"
                      className="w-full"
                      onClick={() => handleEquip(item.id, 'decoration')}
                    >
                      ✓ In Stable (Remove?)
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Tip */}
        <div className="bg-purple-100 rounded-2xl p-4 text-center">
          <p className="text-purple-700">
            💡 <strong>Tip:</strong> Answer math questions correctly to earn more Rainbow Coins!
          </p>
        </div>
      </div>
    </main>
  );
}
