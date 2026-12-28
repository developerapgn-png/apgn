export default function GoogleMapEmbed({ src, title }: { src: string; title: string }) {
  return (
    <iframe
      title={title}
      src={src}
      className="h-64 w-full rounded-xl border border-line bg-soft sm:h-[28rem] lg:h-[30rem]"
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
      allowFullScreen
    />
  );
}
