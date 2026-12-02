import React from 'react';

interface NewspaperPreviewProps {
  title?: string;
  subtitle?: string;
  edition?: string;
  location?: string;
  photoUrl?: string;
  filterClass?: string;
  dateStr?: string;
}

export const NewspaperPreview: React.FC<NewspaperPreviewProps> = ({
  title = "MADIUN TEMPO DOELOE",
  subtitle = "TODAY'S SPECIAL EDITION",
  edition = "#01842",
  location = "Pahlawan Street Center, Madiun",
  photoUrl = "/mock/sample-photo.jpg",
  filterClass = "sepia-[0.3] contrast-[1.1]",
  dateStr = new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })
}) => {
  return (
    <div className="w-full bg-[#D7CEBD] text-[#301813] border-4 border-[#301813] p-4 rounded-sm shadow-xl font-serif select-none">
      {/* Newspaper Top Header / Masthead */}
      <div className="border-b-2 border-[#301813] pb-2 text-center">
        <div className="flex justify-between items-center text-[10px] uppercase tracking-widest font-sans font-bold border-b border-[#301813]/40 pb-1 mb-2">
          <span>{location}</span>
          <span>{dateStr}</span>
          <span>EDISI {edition}</span>
        </div>
        <h2 className="text-3xl md:text-4xl font-extrabold uppercase tracking-tight text-[#301813] leading-none mb-1">
          AMERTA DAILY
        </h2>
        <p className="text-xs font-sans italic tracking-wider font-semibold text-[#524B45]">
          "The Voice of Heritage & Timeless Memories"
        </p>
      </div>

      {/* Main Headline */}
      <div className="my-3 text-center border-b border-[#301813]/40 pb-2">
        <h3 className="text-xl md:text-2xl font-bold uppercase tracking-wide leading-snug">
          {title}
        </h3>
        <p className="text-xs font-sans uppercase tracking-widest text-[#715C47] mt-0.5">
          {subtitle}
        </p>
      </div>

      {/* Main Photo Frame */}
      <div className="relative border-2 border-[#301813] bg-[#FBFAF7] p-1.5 mb-3 shadow-sm">
        <div className="aspect-[4/3] w-full overflow-hidden bg-[#E8E3DF] flex items-center justify-center">
          <img 
            src={photoUrl} 
            alt="Newspaper Main Shot" 
            className={`w-full h-full object-cover transition-all duration-300 ${filterClass}`}
          />
        </div>
        <p className="text-[10px] font-sans italic text-center text-[#524B45] mt-1">
          Foto Kenangan di {location} • {dateStr}
        </p>
      </div>

      {/* Editorial Text Columns */}
      <div className="grid grid-cols-2 gap-3 text-[10px] font-sans text-justify leading-relaxed border-t border-[#301813]/40 pt-2">
        <div>
          <p className="font-bold mb-1">CERITA HARI INI</p>
          <p>
            Madiun kembali mencatatkan momen berharga. Melalui mesin photo booth Amerta Studio, kenangan manis abadi tersimpan dalam cetakan koran edisi spesial ini.
          </p>
        </div>
        <div>
          <p className="font-bold mb-1">CATATAN SEJARAH</p>
          <p>
            Setiap lembar cerita merupakan potongan sejarah yang tak ternilai. Terima kasih telah membagikan senyuman indah Anda di Amerta Studio oleh JGK System.
          </p>
        </div>
      </div>

      {/* Bottom Plaque Footer */}
      <div className="mt-4 pt-2 border-t-2 border-[#301813] flex justify-between items-center text-[9px] font-sans font-bold uppercase text-[#715C47]">
        <span>AMERTA STUDIO BOOTH</span>
        <span>POWERED BY JGK SYSTEM</span>
      </div>
    </div>
  );
};
