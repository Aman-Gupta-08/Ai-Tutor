"use client";

export function OwlBookIllustration() {
  return (
    <svg
      viewBox="0 0 220 180"
      className="h-36 w-full rounded-xl bg-[#EDF6F2]"
      role="img"
      aria-label="Wise study owl reading an open book"
    >
      {/* Decorative Sparkles */}
      <path
        d="M44 42L47 49L54 52L47 55L44 62L41 55L34 52L41 49L44 42Z"
        fill="#D0FAE5"
        stroke="#247A57"
        strokeWidth="1.5"
      />
      <circle cx="176" cy="44" r="3" fill="#247A57" opacity="0.5" />

      {/* Owl Ears & Head */}
      <path
        d="M84 52L76 38L94 45C102 41 118 41 126 45L144 38L136 52C142 60 144 74 140 88C136 100 124 108 110 108C96 108 84 100 80 88C76 74 78 60 84 52Z"
        fill="#FFFFFF"
        stroke="#133A2C"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Glasses / Eye Rings */}
      <circle
        cx="97"
        cy="68"
        r="11"
        fill="#D0FAE5"
        stroke="#133A2C"
        strokeWidth="2.2"
      />
      <circle
        cx="123"
        cy="68"
        r="11"
        fill="#D0FAE5"
        stroke="#133A2C"
        strokeWidth="2.2"
      />
      <line x1="108" y1="68" x2="112" y2="68" stroke="#133A2C" strokeWidth="2.2" />
      <circle cx="97" cy="68" r="3.5" fill="#133A2C" />
      <circle cx="123" cy="68" r="3.5" fill="#133A2C" />
      {/* Beak */}
      <polygon points="110,75 105,83 115,83" fill="#247A57" />

      {/* Wing & Open Book */}
      <path
        d="M54 104C54 99 58 96 63 96L110 104L157 96C162 96 166 99 166 104V142C166 146 162 148 158 148L110 140L62 148C58 148 54 146 54 142V104Z"
        fill="#FFFFFF"
        stroke="#133A2C"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <line x1="110" y1="104" x2="110" y2="140" stroke="#133A2C" strokeWidth="2.2" />
      {/* Book Lines */}
      <path
        d="M68 112L96 116M68 122L96 126M68 132L92 135M152 112L124 116M152 122L124 126M152 132L128 135"
        stroke="#247A57"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function StudentDeskWhiteboardIllustration() {
  return (
    <svg
      viewBox="0 0 220 180"
      className="h-36 w-full rounded-xl bg-[#EDF6F2]"
      role="img"
      aria-label="Student studying at desk with interactive whiteboard preview"
    >
      {/* Floating Whiteboard Mini Card */}
      <rect
        x="48"
        y="22"
        width="124"
        height="54"
        rx="10"
        fill="#FFFFFF"
        stroke="#133A2C"
        strokeWidth="2.2"
      />
      <rect x="60" y="34" width="22" height="16" rx="4" fill="#D0FAE5" stroke="#247A57" strokeWidth="1.6" />
      <rect x="88" y="34" width="22" height="16" rx="4" fill="#FFFFFF" stroke="#133A2C" strokeWidth="1.6" />
      <rect x="116" y="34" width="22" height="16" rx="4" fill="#133A2C" />
      <path
        d="M62 61H148"
        stroke="#247A57"
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      {/* Student Silhouette */}
      <circle
        cx="110"
        cy="98"
        r="14"
        fill="#FFFFFF"
        stroke="#133A2C"
        strokeWidth="2.5"
      />
      <path
        d="M84 140C84 122 95 114 110 114C125 114 136 122 136 140"
        fill="#D0FAE5"
        stroke="#133A2C"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* Laptop & Desk */}
      <path
        d="M74 126H146L154 148H66L74 126Z"
        fill="#FFFFFF"
        stroke="#133A2C"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <circle cx="110" cy="137" r="2.5" fill="#247A57" />
      <line
        x1="34"
        y1="148"
        x2="186"
        y2="148"
        stroke="#133A2C"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function BooksLightbulbIllustration() {
  return (
    <svg
      viewBox="0 0 220 180"
      className="h-36 w-full rounded-xl bg-[#EDF6F2]"
      role="img"
      aria-label="Stacked study books with glowing insight lightbulb"
    >
      {/* Rays */}
      <path
        d="M110 18V27M80 30L86 36M140 30L134 36M68 54H78M152 54H142"
        stroke="#247A57"
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      {/* Glowing Lightbulb */}
      <path
        d="M110 34C96 34 86 44 86 57C86 65 91 72 97 76V84H123V76C129 72 134 65 134 57C134 44 124 34 110 34Z"
        fill="#D0FAE5"
        stroke="#133A2C"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M103 60L109 66L119 52"
        fill="none"
        stroke="#133A2C"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="100"
        y="84"
        width="20"
        height="8"
        rx="2"
        fill="#FFFFFF"
        stroke="#133A2C"
        strokeWidth="2"
      />

      {/* Top Book */}
      <rect
        x="62"
        y="98"
        width="96"
        height="20"
        rx="5"
        fill="#FFFFFF"
        stroke="#133A2C"
        strokeWidth="2.4"
      />
      <line x1="76" y1="98" x2="76" y2="118" stroke="#247A57" strokeWidth="2.2" />

      {/* Bottom Book */}
      <rect
        x="52"
        y="120"
        width="116"
        height="22"
        rx="5"
        fill="#133A2C"
        stroke="#133A2C"
        strokeWidth="2.4"
      />
      <line x1="70" y1="131" x2="152" y2="131" stroke="#D0FAE5" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function StudyEngineDeskIllustration() {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#B9D8CA] bg-white p-3 shadow-sm">
      <svg
        viewBox="0 0 420 220"
        className="h-44 w-full rounded-xl bg-[#EDF6F2] sm:h-48"
        role="img"
        aria-label="Study workbench with open notebook, whiteboard tablet, and array diagram"
      >
        {/* Desk Surface Subtle Grid */}
        <pattern
          id="sfDeskGrid"
          width="20"
          height="20"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 20 0 L 0 0 0 20"
            fill="none"
            stroke="#247A57"
            strokeOpacity="0.09"
            strokeWidth="1"
          />
        </pattern>
        <rect width="420" height="220" fill="url(#sfDeskGrid)" />

        {/* Left Open Study Notebook */}
        <rect
          x="26"
          y="28"
          width="172"
          height="136"
          rx="12"
          fill="#FFFFFF"
          stroke="#133A2C"
          strokeWidth="2"
        />
        <line x1="112" y1="30" x2="112" y2="162" stroke="#D7E8E0" strokeWidth="2" />
        <path
          d="M42 54H94M42 70H88M42 86H96M42 106H84M42 122H92M126 54H180M126 70H174"
          stroke="#4B6158"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.55"
        />
        <rect
          x="126"
          y="88"
          width="54"
          height="46"
          rx="8"
          fill="#D0FAE5"
          stroke="#247A57"
          strokeWidth="1.8"
        />
        <path
          d="M136 116L147 104L156 112L170 98"
          fill="none"
          stroke="#133A2C"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Right Tablet Showing Whiteboard Dry-Run */}
        <rect
          x="218"
          y="40"
          width="174"
          height="120"
          rx="14"
          fill="#133A2C"
        />
        <rect x="226" y="48" width="158" height="104" rx="8" fill="#FFFFFF" />
        <text
          x="238"
          y="67"
          fontSize="10"
          fontWeight="700"
          fill="#247A57"
          fontFamily="sans-serif"
        >
          WHITEBOARD TRACE
        </text>
        <rect x="238" y="78" width="24" height="24" rx="5" fill="#F3F9F6" stroke="#D7E8E0" strokeWidth="1.5" />
        <rect x="266" y="78" width="24" height="24" rx="5" fill="#F3F9F6" stroke="#D7E8E0" strokeWidth="1.5" />
        <rect x="294" y="78" width="24" height="24" rx="5" fill="#D0FAE5" stroke="#247A57" strokeWidth="2" />
        <rect x="322" y="78" width="24" height="24" rx="5" fill="#F3F9F6" stroke="#D7E8E0" strokeWidth="1.5" />
        <rect x="350" y="78" width="24" height="24" rx="5" fill="#F3F9F6" stroke="#D7E8E0" strokeWidth="1.5" />
        <text x="250" y="94" textAnchor="middle" fontSize="10" fontWeight="700" fill="#133A2C">3</text>
        <text x="278" y="94" textAnchor="middle" fontSize="10" fontWeight="700" fill="#133A2C">8</text>
        <text x="306" y="94" textAnchor="middle" fontSize="10" fontWeight="800" fill="#133A2C">23</text>
        <text x="334" y="94" textAnchor="middle" fontSize="10" fontWeight="700" fill="#133A2C">31</text>
        <text x="362" y="94" textAnchor="middle" fontSize="10" fontWeight="700" fill="#133A2C">38</text>

        <rect x="238" y="114" width="136" height="24" rx="6" fill="#EDF6F2" />
        <text x="246" y="130" fontSize="9.5" fontWeight="600" fill="#133A2C">
          Hint 1/3 · Next pointer: low = mid + 1
        </text>

        {/* Bottom Accent Pen & Plant Pot */}
        <rect
          x="130"
          y="182"
          width="148"
          height="10"
          rx="5"
          fill="#247A57"
          opacity="0.85"
        />
        <circle cx="378" cy="186" r="14" fill="#FFFFFF" stroke="#133A2C" strokeWidth="2" />
        <path
          d="M378 186C374 176 378 168 386 168C384 176 382 182 378 186ZM378 186C370 180 365 172 368 164C374 168 377 176 378 186Z"
          fill="#247A57"
        />
      </svg>
    </div>
  );
}
