import { useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { toPng } from 'html-to-image';
import { Download, MessageCircle, X, Zap } from 'lucide-react';
import { memberQrValue } from '../utils/qr';
import { GYM_NAME } from '../config';

function MemberCard({ member, onClose }) {
  const cardRef = useRef(null);
  const [generating, setGenerating] = useState(false);

  const generateImage = async () => {
    if (!cardRef.current) return null;
    setGenerating(true);
    try {
      // html-to-image rend via le navigateur (SVG foreignObject) :
      // le PNG est identique à l'affichage, contrairement à html2canvas.
      return await toPng(cardRef.current, { pixelRatio: 2, cacheBust: true });
    } finally {
      setGenerating(false);
    }
  };

  const handleDownload = async () => {
    const dataUrl = await generateImage();
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `carte_${member.first_name}_${member.last_name}.png`;
    link.click();
  };

  const handleWhatsApp = async () => {
    const dataUrl = await generateImage();
    if (!dataUrl) return;

    // Télécharger l'image d'abord
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `carte_${member.first_name}_${member.last_name}.png`;
    link.click();

    // Ouvrir WhatsApp Web avec message pré-rempli
    const phone = member.phone ? member.phone.replace(/\D/g, '') : '';
    const text = encodeURIComponent(
      `Bonjour ${member.first_name}, voici votre carte membre pour la salle de sport. Merci de la présenter à l'entrée !`
    );
    const waUrl = phone
      ? `https://wa.me/${phone}?text=${text}`
      : `https://web.whatsapp.com/send?text=${text}`;

    // Essayer Web Share API d'abord (mobile)
    if (navigator.share && navigator.canShare) {
      try {
        const res = await fetch(dataUrl);
        const blob = await res.blob();
        const file = new File([blob], `carte_${member.first_name}_${member.last_name}.png`, { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: 'Carte Membre',
            text: `Carte membre de ${member.first_name} ${member.last_name}`,
            files: [file],
          });
          return;
        }
      } catch (e) {
        // fallback
      }
    }

    window.open(waUrl, '_blank');
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h3 className="font-bold text-gray-900">Carte Membre</h3>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Card Preview */}
        <div className="p-5 flex justify-center bg-gray-100">
          <div
            ref={cardRef}
            className="relative w-[340px] h-[214px] rounded-2xl overflow-hidden shadow-2xl"
            style={{
              background: 'linear-gradient(120deg, #0b0e13 0%, #141b26 45%, #1a2230 75%, #221708 120%)',
            }}
          >
            {/* Accent top bar */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-400 via-orange-500 to-amber-400" />

            {/* Decorative glow + watermark */}
            <div className="absolute -top-14 -right-14 w-40 h-40 rounded-full" style={{ background: 'radial-gradient(circle, rgba(249,115,22,0.22) 0%, rgba(249,115,22,0) 70%)' }} />
            <div className="absolute -bottom-6 -left-6 w-32 h-32 rounded-full" style={{ background: 'radial-gradient(circle, rgba(251,191,36,0.10) 0%, rgba(251,191,36,0) 70%)' }} />
            <p className="absolute -bottom-7 -right-1 font-extrabold text-white/[0.05] select-none" style={{ fontSize: '110px', lineHeight: 1 }}>{GYM_NAME?.trim()?.[0] || 'S'}</p>

            {/* Content */}
            <div className="relative z-10 p-4 h-full flex flex-col">
              {/* Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center shadow-lg mr-2.5">
                    <span className="text-gray-950 font-extrabold text-base leading-none">{GYM_NAME?.trim()?.[0] || 'S'}</span>
                  </div>
                  <div>
                    <p className="text-white font-extrabold text-[13px] leading-tight tracking-widest">{GYM_NAME}</p>
                    <p className="text-amber-400/90 text-[8px] font-semibold uppercase tracking-[0.3em] leading-tight mt-1">Member Card</p>
                  </div>
                </div>
                <span className={`flex items-center px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                  member.status === 'Actif' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-red-500/20 text-red-300'
                }`}>
                  <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${member.status === 'Actif' ? 'bg-emerald-400' : 'bg-red-400'}`} />
                  {member.status}
                </span>
              </div>

              {/* Body: photo + info left, QR right */}
              <div className="flex items-center mt-3 flex-1">
                <div className="w-[70px] h-[70px] rounded-xl overflow-hidden shrink-0 ring-2 ring-amber-400/60 bg-white/10 flex items-center justify-center mr-3">
                  {member.photo ? (
                    <img src={member.photo} alt="" className="w-full h-full object-cover" crossOrigin="anonymous" />
                  ) : (
                    <span className="text-amber-300 text-2xl font-extrabold">
                      {(member.first_name?.[0] || '') + (member.last_name?.[0] || '')}
                    </span>
                  )}
                </div>
                <div className="flex-1 min-w-0 mr-2">
                  <p className="text-white font-bold text-[15px] leading-tight truncate mb-1.5">
                    {member.first_name} {member.last_name}
                  </p>
                  <p className="text-amber-400 font-mono text-[10px] tracking-wider mb-1.5">{member.member_number}</p>
                  <p className="text-white/50 text-[10px] truncate">{member.phone || ''}</p>
                  {member.plan_name && (
                    <span className="inline-flex items-center mt-2 px-2 py-0.5 rounded bg-white/10 text-amber-300 text-[9px] font-semibold uppercase tracking-wider">
                      <Zap className="w-2.5 h-2.5 mr-1" /> {member.plan_name}
                    </span>
                  )}
                </div>
                <div className="bg-white rounded-xl p-2 shadow-lg shrink-0 flex flex-col items-center">
                  <QRCodeSVG
                    value={memberQrValue(member)}
                    size={80}
                    bgColor="#ffffff"
                    fgColor="#111827"
                    level="M"
                  />
                  <p className="text-[6px] text-gray-400 font-semibold tracking-[0.15em] mt-1">SCANNEZ À L'ENTRÉE</p>
                </div>
              </div>

              {/* Footer */}
              <div className="mt-2 pt-2 border-t border-white/10 flex items-center justify-between">
                <p className="text-white/35 text-[8px] tracking-[0.25em] uppercase font-medium">Accès membres</p>
                <div className="flex">
                  <span className="w-6 h-1 rounded-full bg-amber-400 mr-1" />
                  <span className="w-3 h-1 rounded-full bg-orange-500 mr-1" />
                  <span className="w-1.5 h-1 rounded-full bg-white/30" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="px-5 py-4 border-t border-gray-100 space-y-2">
          <button
            onClick={handleDownload}
            disabled={generating}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-900 text-white rounded-xl font-medium text-sm hover:bg-gray-800 transition-colors disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            {generating ? 'Génération...' : 'Télécharger la carte'}
          </button>

          <button
            onClick={handleWhatsApp}
            disabled={generating}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-green-600 text-white rounded-xl font-medium text-sm hover:bg-green-500 transition-colors disabled:opacity-50"
          >
            <MessageCircle className="w-4 h-4" />
            Envoyer par WhatsApp
          </button>
        </div>
      </div>
    </div>
  );
}

export default MemberCard;
