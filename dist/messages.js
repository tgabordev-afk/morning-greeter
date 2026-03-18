"use strict";
/**
 * Reggeli köszöntő / motivációs üzenetek gyűjteménye.
 * Minden futáskor véletlenszerűen választunk egyet.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.morningMessages = void 0;
exports.pickRandomMessage = pickRandomMessage;
exports.morningMessages = [
    "☀️ Jó reggelt! Ma is egy új lehetőség vár rád. Tedd a legjobbad!",
    "🌅 Szép napot! Minden nagy dolog apró lépésekkel kezdődik.",
    "☕ Jó reggelt, főnök! Egy kávé és a világ a tied.",
    "🚀 Hajrá! Ma is csináld úgy, mintha senki sem nézne – de adj bele mindent!",
    "🌞 Kellemes ébredést! Az élet túl rövid ahhoz, hogy ne mosolyogj reggel.",
    "💪 Új nap, új küzdelem, új győzelmek. Indulás!",
    "🎯 Jó reggelt! Fókuszálj a célra, a többi jön magától.",
    "🌻 Szép reggelt! Légy hálás a mai napért – nem mindenki kapta meg.",
    "⚡ Energia feltöltve! Ma is megmutatod, mire vagy képes.",
    "🏆 Jó reggelt! Ne feledd: a siker nem a végcél, hanem az út maga.",
    "🎵 Reggeli dal: te vagy a mai nap sztárja! 🎤",
    "🌈 Jó reggelt! Még ha esik is, az eső után mindig jön a szivárvány.",
    "🧠 Szép napot! A mai kihívások a holnapi erőd.",
    "🔥 Tűz van benned – használd ki! Jó reggelt!",
    "🍀 Sok szerencsét a mai naphoz! De igazából nem is kell – te elég jó vagy nélküle is.",
    "🌤️ Jó reggelt! A pozitív gondolatok pozitív napot hoznak.",
    "✨ Ma egy kicsit jobb lehetsz, mint tegnap. Hajrá!",
    "🎓 Tanulj valamit újat ma – és a nap máris megérte!",
    "🏃 Jó reggelt! Az első lépés a legnehezebb, de utána már szárnyalsz.",
    "💡 Ötlet a napra: csinálj meg valamit, amitől büszke leszel este!",
];
/**
 * Visszaad egy véletlenszerű reggeli üzenetet.
 */
function pickRandomMessage() {
    const index = Math.floor(Math.random() * exports.morningMessages.length);
    return exports.morningMessages[index];
}
