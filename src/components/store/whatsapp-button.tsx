import { WhatsappIcon } from '@/components/brand/social-icons';

export function WhatsappButton({ number }: { number: string }) {
  const digits = number.replace(/\D/g, '');
  if (!digits) return null;
  return (
    <a
      href={`https://wa.me/${digits}?text=${encodeURIComponent('Hi Waseem Garments! I have a question.')}`}
      target="_blank"
      rel="noreferrer noopener"
      aria-label="Chat with us on WhatsApp"
      className="fixed right-4 bottom-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_10px_30px_-8px_rgba(0,0,0,0.4)] transition hover:scale-105 sm:right-6 sm:bottom-6"
    >
      <WhatsappIcon className="h-7 w-7" />
    </a>
  );
}
