'use client';

// Master-crafted SVG faceted diamond illustrations with realistic light refraction,
// facet shading, and crystal gradients tailored for luxury dark aesthetic.

export function DiamondShapeIcon({ shape, size = 64, className = '' }) {
  const normShape = (shape || '').toLowerCase().replace(/[^a-z]/g, '');

  switch (normShape) {
    case 'round':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
        >
          <defs>
            <radialGradient id="roundTableGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="60%" stopColor="#e2ecf8" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#c5daf0" stopOpacity="0.65" />
            </radialGradient>
            <linearGradient id="facetShine1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#9bbbdc" stopOpacity="0.35" />
            </linearGradient>
            <linearGradient id="facetShine2" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#f8fafc" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#7a9ebf" stopOpacity="0.4" />
            </linearGradient>
            <linearGradient id="goldGlint" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#fff" stopOpacity="0.8" />
              <stop offset="50%" stopColor="#e5cca0" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#fff" stopOpacity="0.8" />
            </linearGradient>
          </defs>

          {/* Outer Girdle */}
          <circle cx="50" cy="50" r="41" fill="url(#facetShine1)" stroke="#d7bc85" strokeWidth="1.2" strokeOpacity="0.75" />

          {/* Outer 16 Upper Girdle Triangular Facets */}
          <path d="M50 9 L57.5 19 L42.5 19 Z" fill="#ffffff" fillOpacity="0.7" stroke="#334155" strokeWidth="0.6" />
          <path d="M57.5 19 L71 13.5 L67.5 25 Z" fill="#d9e6f4" fillOpacity="0.5" stroke="#334155" strokeWidth="0.6" />
          <path d="M71 13.5 L79 21 L67.5 25 Z" fill="#edf4fb" fillOpacity="0.6" stroke="#334155" strokeWidth="0.6" />
          <path d="M79 21 L86.5 29 L75 32.5 Z" fill="#c3daf0" fillOpacity="0.45" stroke="#334155" strokeWidth="0.6" />
          <path d="M86.5 29 L91 42.5 L75 32.5 Z" fill="#f1f7fc" fillOpacity="0.7" stroke="#334155" strokeWidth="0.6" />
          <path d="M91 42.5 L91 57.5 L81 50 Z" fill="#d3e4f5" fillOpacity="0.55" stroke="#334155" strokeWidth="0.6" />
          <path d="M91 57.5 L86.5 71 L75 67.5 Z" fill="#bdd7ee" fillOpacity="0.4" stroke="#334155" strokeWidth="0.6" />
          <path d="M86.5 71 L79 79 L75 67.5 Z" fill="#edf4fb" fillOpacity="0.65" stroke="#334155" strokeWidth="0.6" />
          <path d="M79 79 L67.5 75 L71 86.5 Z" fill="#cadfed" fillOpacity="0.5" stroke="#334155" strokeWidth="0.6" />
          <path d="M71 86.5 L57.5 81 L50 91 Z" fill="#f1f7fc" fillOpacity="0.75" stroke="#334155" strokeWidth="0.6" />
          <path d="M50 91 L42.5 81 L29 86.5 Z" fill="#b9d3eb" fillOpacity="0.45" stroke="#334155" strokeWidth="0.6" />
          <path d="M29 86.5 L32.5 75 L21 79 Z" fill="#edf4fb" fillOpacity="0.6" stroke="#334155" strokeWidth="0.6" />
          <path d="M21 79 L25 67.5 L13.5 71 Z" fill="#cbdfef" fillOpacity="0.4" stroke="#334155" strokeWidth="0.6" />
          <path d="M13.5 71 L9 57.5 L19 50 Z" fill="#e8f2fa" fillOpacity="0.65" stroke="#334155" strokeWidth="0.6" />
          <path d="M9 57.5 L9 42.5 L19 50 Z" fill="#a8cbe8" fillOpacity="0.45" stroke="#334155" strokeWidth="0.6" />
          <path d="M9 42.5 L13.5 29 L25 32.5 Z" fill="#edf4fb" fillOpacity="0.65" stroke="#334155" strokeWidth="0.6" />
          <path d="M13.5 29 L21 21 L25 32.5 Z" fill="#b8d3eb" fillOpacity="0.4" stroke="#334155" strokeWidth="0.6" />
          <path d="M21 21 L32.5 25 L29 13.5 Z" fill="#edf4fb" fillOpacity="0.6" stroke="#334155" strokeWidth="0.6" />
          <path d="M29 13.5 L42.5 19 L50 9 Z" fill="#cfe1f3" fillOpacity="0.5" stroke="#334155" strokeWidth="0.6" />

          {/* 8 Kite Facets connecting Girdle and Table */}
          <polygon points="50,19 67.5,25 62,38 50,34" fill="#ffffff" fillOpacity="0.85" stroke="#475569" strokeWidth="0.6" />
          <polygon points="67.5,25 75,32.5 68,44 62,38" fill="#cbe0f4" fillOpacity="0.6" stroke="#475569" strokeWidth="0.6" />
          <polygon points="75,32.5 81,50 68,50 68,44" fill="#eaf2fa" fillOpacity="0.75" stroke="#475569" strokeWidth="0.6" />
          <polygon points="81,50 75,67.5 68,56 68,50" fill="#aed0ee" fillOpacity="0.5" stroke="#475569" strokeWidth="0.6" />
          <polygon points="75,67.5 67.5,75 62,62 68,56" fill="#ddecfa" fillOpacity="0.7" stroke="#475569" strokeWidth="0.6" />
          <polygon points="67.5,75 50,81 50,66 62,62" fill="#bedaf2" fillOpacity="0.55" stroke="#475569" strokeWidth="0.6" />
          <polygon points="50,81 32.5,75 38,62 50,66" fill="#e6f1fb" fillOpacity="0.75" stroke="#475569" strokeWidth="0.6" />
          <polygon points="32.5,75 25,67.5 32,56 38,62" fill="#a4cbef" fillOpacity="0.45" stroke="#475569" strokeWidth="0.6" />
          <polygon points="25,67.5 19,50 32,50 32,56" fill="#d9ebfa" fillOpacity="0.65" stroke="#475569" strokeWidth="0.6" />
          <polygon points="19,50 25,32.5 32,44 32,50" fill="#add1f0" fillOpacity="0.5" stroke="#475569" strokeWidth="0.6" />
          <polygon points="25,32.5 32.5,25 38,38 32,44" fill="#e2eefa" fillOpacity="0.7" stroke="#475569" strokeWidth="0.6" />
          <polygon points="32.5,25 50,19 50,34 38,38" fill="#b9d8f3" fillOpacity="0.55" stroke="#475569" strokeWidth="0.6" />

          {/* Central Octagonal Table */}
          <polygon
            points="50,34 62,38 68,44 68,56 62,62 50,66 38,62 32,56 32,44 38,38"
            fill="url(#roundTableGlow)"
            stroke="#ffffff"
            strokeWidth="0.9"
          />

          {/* Star facets inside crown */}
          <polygon points="50,34 56,41 44,41" fill="#ffffff" fillOpacity="0.95" />
          <polygon points="68,50 60,46 60,54" fill="#ffffff" fillOpacity="0.9" />
          <polygon points="50,66 44,59 56,59" fill="#edf4fb" fillOpacity="0.85" />
          <polygon points="32,50 40,54 40,46" fill="#ffffff" fillOpacity="0.9" />
        </svg>
      );

    case 'oval':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
        >
          <defs>
            <radialGradient id="ovalTableGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.98" />
              <stop offset="65%" stopColor="#dbeafe" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#bfdbfe" stopOpacity="0.6" />
            </radialGradient>
            <linearGradient id="ovalGlow1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#93c5fd" stopOpacity="0.4" />
            </linearGradient>
          </defs>

          {/* Outer Girdle Contour */}
          <ellipse cx="50" cy="50" rx="30" ry="43" fill="#0f172a" fillOpacity="0.3" stroke="#d7bc85" strokeWidth="1.2" strokeOpacity="0.8" />
          <ellipse cx="50" cy="50" rx="29.5" ry="42.5" fill="url(#ovalGlow1)" fillOpacity="0.85" />

          {/* Outer Break Facets (Crown Edge) */}
          <path d="M50 7.5 L59 18 L41 18 Z" fill="#ffffff" fillOpacity="0.8" stroke="#334155" strokeWidth="0.5" />
          <path d="M59 18 L73 17 L69 28 Z" fill="#cbe2fa" fillOpacity="0.5" stroke="#334155" strokeWidth="0.5" />
          <path d="M73 17 L78 28 L69 28 Z" fill="#edf5fc" fillOpacity="0.65" stroke="#334155" strokeWidth="0.5" />
          <path d="M78 28 L80 44 L69 41 Z" fill="#b0d4f4" fillOpacity="0.45" stroke="#334155" strokeWidth="0.5" />
          <path d="M80 44 L80 56 L69 50 Z" fill="#f0f7fe" fillOpacity="0.75" stroke="#334155" strokeWidth="0.5" />
          <path d="M80 56 L78 72 L69 59 Z" fill="#bdd9f3" fillOpacity="0.5" stroke="#334155" strokeWidth="0.5" />
          <path d="M78 72 L73 83 L69 72 Z" fill="#edf5fc" fillOpacity="0.6" stroke="#334155" strokeWidth="0.5" />
          <path d="M73 83 L59 82 L50 92.5 Z" fill="#c3ddf5" fillOpacity="0.5" stroke="#334155" strokeWidth="0.5" />
          <path d="M50 92.5 L41 82 L27 83 Z" fill="#f0f7fe" fillOpacity="0.7" stroke="#334155" strokeWidth="0.5" />
          <path d="M27 83 L22 72 L31 72 Z" fill="#b4d6f4" fillOpacity="0.45" stroke="#334155" strokeWidth="0.5" />
          <path d="M22 72 L20 56 L31 59 Z" fill="#edf5fc" fillOpacity="0.6" stroke="#334155" strokeWidth="0.5" />
          <path d="M20 56 L20 44 L31 50 Z" fill="#a4ccef" fillOpacity="0.4" stroke="#334155" strokeWidth="0.5" />
          <path d="M20 44 L22 28 L31 41 Z" fill="#f0f7fe" fillOpacity="0.75" stroke="#334155" strokeWidth="0.5" />
          <path d="M22 28 L27 17 L31 28 Z" fill="#c1ddf5" fillOpacity="0.5" stroke="#334155" strokeWidth="0.5" />
          <path d="M27 17 L41 18 L50 7.5 Z" fill="#edf5fc" fillOpacity="0.65" stroke="#334155" strokeWidth="0.5" />

          {/* Oval Table */}
          <polygon
            points="50,26 62,34 65,50 62,66 50,74 38,66 35,50 38,34"
            fill="url(#ovalTableGlow)"
            stroke="#ffffff"
            strokeWidth="0.8"
          />

          {/* Radiating Kite Facets */}
          <polygon points="50,18 69,28 62,34 50,26" fill="#ffffff" fillOpacity="0.8" stroke="#475569" strokeWidth="0.5" />
          <polygon points="69,28 69,41 65,50 62,34" fill="#bbdaf5" fillOpacity="0.5" stroke="#475569" strokeWidth="0.5" />
          <polygon points="69,59 69,72 62,66 65,50" fill="#e8f3fc" fillOpacity="0.7" stroke="#475569" strokeWidth="0.5" />
          <polygon points="69,72 50,82 50,74 62,66" fill="#bed8f1" fillOpacity="0.55" stroke="#475569" strokeWidth="0.5" />
          <polygon points="50,82 31,72 38,66 50,74" fill="#ffffff" fillOpacity="0.8" stroke="#475569" strokeWidth="0.5" />
          <polygon points="31,72 31,59 35,50 38,66" fill="#b3d4f2" fillOpacity="0.45" stroke="#475569" strokeWidth="0.5" />
          <polygon points="31,41 31,28 38,34 35,50" fill="#e6f1fa" fillOpacity="0.75" stroke="#475569" strokeWidth="0.5" />
          <polygon points="31,28 50,18 50,26 38,34" fill="#bdd9f3" fillOpacity="0.55" stroke="#475569" strokeWidth="0.5" />
        </svg>
      );

    case 'emerald':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
        >
          <defs>
            <linearGradient id="emTable" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="50%" stopColor="#e0effc" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#bad7f2" stopOpacity="0.65" />
            </linearGradient>
            <linearGradient id="emStep" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#8eb6dd" stopOpacity="0.5" />
              <stop offset="50%" stopColor="#f8fafc" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#7a9fc7" stopOpacity="0.45" />
            </linearGradient>
          </defs>

          {/* Outer Girdle - Clipped Rectangle */}
          <polygon
            points="30,12 70,12 85,26 85,74 70,88 30,88 15,74 15,26"
            fill="url(#emStep)"
            stroke="#d7bc85"
            strokeWidth="1.2"
            strokeOpacity="0.85"
          />

          {/* First Step-Cut Tier */}
          <polygon
            points="32,19 68,19 79,29 79,71 68,81 32,81 21,71 21,29"
            fill="#dbebf8"
            fillOpacity="0.6"
            stroke="#334155"
            strokeWidth="0.6"
          />

          {/* Second Step-Cut Tier */}
          <polygon
            points="35,26 65,26 73,34 73,66 65,74 35,74 27,66 27,34"
            fill="#bad7f2"
            fillOpacity="0.5"
            stroke="#334155"
            strokeWidth="0.6"
          />

          {/* Third Step-Cut Tier / Table Outline */}
          <polygon
            points="38,33 62,33 67,38 67,62 62,67 38,67 33,62 33,38"
            fill="url(#emTable)"
            stroke="#ffffff"
            strokeWidth="0.8"
          />

          {/* Corner Diagonal Facet Lines ("Hall of Mirrors" Effect) */}
          <line x1="30" y1="12" x2="38" y2="33" stroke="#ffffff" strokeWidth="0.8" strokeOpacity="0.9" />
          <line x1="70" y1="12" x2="62" y2="33" stroke="#475569" strokeWidth="0.7" />
          <line x1="85" y1="26" x2="67" y2="38" stroke="#475569" strokeWidth="0.7" />
          <line x1="85" y1="74" x2="67" y2="62" stroke="#ffffff" strokeWidth="0.8" strokeOpacity="0.8" />
          <line x1="70" y1="88" x2="62" y2="67" stroke="#475569" strokeWidth="0.7" />
          <line x1="30" y1="88" x2="38" y2="67" stroke="#475569" strokeWidth="0.7" />
          <line x1="15" y1="74" x2="33" y2="62" stroke="#ffffff" strokeWidth="0.8" strokeOpacity="0.8" />
          <line x1="15" y1="26" x2="33" y2="38" stroke="#475569" strokeWidth="0.7" />

          {/* Center Table Highlight */}
          <rect x="40" y="38" width="20" height="24" fill="#ffffff" fillOpacity="0.35" rx="1" />
        </svg>
      );

    case 'pear':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
        >
          <defs>
            <radialGradient id="pearTable" cx="50%" cy="55%" r="45%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.98" />
              <stop offset="70%" stopColor="#dcecf9" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#b4d4f2" stopOpacity="0.55" />
            </radialGradient>
            <linearGradient id="pearShine" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#8cb7e0" stopOpacity="0.4" />
            </linearGradient>
          </defs>

          {/* Pear Silhouette Outline */}
          <path
            d="M50 10 C53 17 76 46 76 64 C76 78 64 88 50 88 C36 88 24 78 24 64 C24 46 47 17 50 10 Z"
            fill="url(#pearShine)"
            stroke="#d7bc85"
            strokeWidth="1.2"
            strokeOpacity="0.8"
          />

          {/* Crown Triangular & Kite Facets */}
          <path d="M50 10 L58 28 L42 28 Z" fill="#ffffff" fillOpacity="0.85" stroke="#334155" strokeWidth="0.5" />
          <path d="M58 28 L72 44 L62 48 Z" fill="#cfe2f5" fillOpacity="0.6" stroke="#334155" strokeWidth="0.5" />
          <path d="M42 28 L28 44 L38 48 Z" fill="#b9d6f0" fillOpacity="0.5" stroke="#334155" strokeWidth="0.5" />
          <path d="M72 44 L76 62 L64 60 Z" fill="#edf5fc" fillOpacity="0.7" stroke="#334155" strokeWidth="0.5" />
          <path d="M28 44 L24 62 L36 60 Z" fill="#afcfee" fillOpacity="0.4" stroke="#334155" strokeWidth="0.5" />
          <path d="M76 62 L68 80 L58 72 Z" fill="#c3daf0" fillOpacity="0.55" stroke="#334155" strokeWidth="0.5" />
          <path d="M24 62 L32 80 L42 72 Z" fill="#eaf3fb" fillOpacity="0.75" stroke="#334155" strokeWidth="0.5" />
          <path d="M32 80 L50 88 L42 72 Z" fill="#b4d2ed" fillOpacity="0.45" stroke="#334155" strokeWidth="0.5" />
          <path d="M68 80 L50 88 L58 72 Z" fill="#ffffff" fillOpacity="0.8" stroke="#334155" strokeWidth="0.5" />

          {/* Central Pear Table */}
          <path
            d="M50 30 L60 46 L60 62 L50 70 L40 62 L40 46 Z"
            fill="url(#pearTable)"
            stroke="#ffffff"
            strokeWidth="0.8"
          />
          <polygon points="50,30 55,42 45,42" fill="#ffffff" fillOpacity="0.95" />
        </svg>
      );

    case 'princess':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
        >
          <defs>
            <radialGradient id="prTable" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.98" />
              <stop offset="60%" stopColor="#e0effc" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#b4d4f2" stopOpacity="0.6" />
            </radialGradient>
            <linearGradient id="prDiag1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#8cb7e0" stopOpacity="0.35" />
            </linearGradient>
          </defs>

          {/* Square Outer Girdle */}
          <rect
            x="16"
            y="16"
            width="68"
            height="68"
            fill="url(#prDiag1)"
            stroke="#d7bc85"
            strokeWidth="1.2"
            strokeOpacity="0.8"
          />

          {/* Corner Diagonal Chevron Lines */}
          <line x1="16" y1="16" x2="84" y2="84" stroke="#ffffff" strokeWidth="0.9" strokeOpacity="0.9" />
          <line x1="84" y1="16" x2="16" y2="84" stroke="#ffffff" strokeWidth="0.9" strokeOpacity="0.9" />

          {/* Secondary Chevron Bevels */}
          <polygon points="50,16 68,34 50,34" fill="#ffffff" fillOpacity="0.85" stroke="#334155" strokeWidth="0.5" />
          <polygon points="50,16 32,34 50,34" fill="#bbd8f1" fillOpacity="0.55" stroke="#334155" strokeWidth="0.5" />
          <polygon points="84,50 66,68 66,50" fill="#eaf3fb" fillOpacity="0.7" stroke="#334155" strokeWidth="0.5" />
          <polygon points="84,50 66,32 66,50" fill="#a4ccee" fillOpacity="0.45" stroke="#334155" strokeWidth="0.5" />
          <polygon points="50,84 32,66 50,66" fill="#cbe2f7" fillOpacity="0.6" stroke="#334155" strokeWidth="0.5" />
          <polygon points="50,84 68,66 50,66" fill="#ffffff" fillOpacity="0.8" stroke="#334155" strokeWidth="0.5" />
          <polygon points="16,50 34,32 34,50" fill="#e1f0fc" fillOpacity="0.7" stroke="#334155" strokeWidth="0.5" />
          <polygon points="16,50 34,68 34,50" fill="#9ec5e8" fillOpacity="0.4" stroke="#334155" strokeWidth="0.5" />

          {/* Center Princess Table (Inverted Pyramid Apex) */}
          <polygon
            points="50,34 66,50 50,66 34,50"
            fill="url(#prTable)"
            stroke="#ffffff"
            strokeWidth="0.8"
          />
          <line x1="50" y1="34" x2="50" y2="66" stroke="#334155" strokeWidth="0.5" />
          <line x1="34" y1="50" x2="66" y2="50" stroke="#334155" strokeWidth="0.5" />
        </svg>
      );

    case 'radiant':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
        >
          <defs>
            <radialGradient id="radTable" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.98" />
              <stop offset="60%" stopColor="#dcecf9" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#b4d4f2" stopOpacity="0.6" />
            </radialGradient>
          </defs>

          {/* Clipped Rectangle Silhouette */}
          <polygon
            points="28,14 72,14 86,28 86,72 72,86 28,86 14,72 14,28"
            fill="#cfe2f5"
            fillOpacity="0.45"
            stroke="#d7bc85"
            strokeWidth="1.2"
            strokeOpacity="0.8"
          />

          {/* Brilliant Cut Facet Network Inside Emerald Cut Contour */}
          <polygon points="50,14 72,14 62,28 50,28" fill="#ffffff" fillOpacity="0.8" stroke="#334155" strokeWidth="0.5" />
          <polygon points="50,14 28,14 38,28 50,28" fill="#a4ccee" fillOpacity="0.45" stroke="#334155" strokeWidth="0.5" />
          <polygon points="72,14 86,28 72,38 62,28" fill="#d9ebf8" fillOpacity="0.65" stroke="#334155" strokeWidth="0.5" />
          <polygon points="86,28 86,50 72,50 72,38" fill="#f0f7fe" fillOpacity="0.75" stroke="#334155" strokeWidth="0.5" />
          <polygon points="86,50 86,72 72,62 72,50" fill="#aed1ef" fillOpacity="0.5" stroke="#334155" strokeWidth="0.5" />
          <polygon points="86,72 72,86 62,72 72,62" fill="#eaf3fb" fillOpacity="0.7" stroke="#334155" strokeWidth="0.5" />
          <polygon points="72,86 50,86 50,72 62,72" fill="#c3daf0" fillOpacity="0.55" stroke="#334155" strokeWidth="0.5" />
          <polygon points="50,86 28,86 38,72 50,72" fill="#ffffff" fillOpacity="0.85" stroke="#334155" strokeWidth="0.5" />
          <polygon points="28,86 14,72 28,62 38,72" fill="#b4d2ed" fillOpacity="0.45" stroke="#334155" strokeWidth="0.5" />
          <polygon points="14,72 14,50 28,50 28,62" fill="#e6f1fa" fillOpacity="0.7" stroke="#334155" strokeWidth="0.5" />
          <polygon points="14,50 14,28 28,38 28,50" fill="#9ac2e6" fillOpacity="0.4" stroke="#334155" strokeWidth="0.5" />
          <polygon points="14,28 28,14 38,28 28,38" fill="#f0f7fe" fillOpacity="0.8" stroke="#334155" strokeWidth="0.5" />

          {/* Central Radiant Octagonal Table */}
          <polygon
            points="38,36 62,36 70,44 70,56 62,64 38,64 30,56 30,44"
            fill="url(#radTable)"
            stroke="#ffffff"
            strokeWidth="0.8"
          />

          {/* Radiant Star Cross */}
          <line x1="30" y1="44" x2="70" y2="56" stroke="#ffffff" strokeWidth="0.7" strokeOpacity="0.8" />
          <line x1="30" y1="56" x2="70" y2="44" stroke="#ffffff" strokeWidth="0.7" strokeOpacity="0.8" />
          <line x1="50" y1="36" x2="50" y2="64" stroke="#475569" strokeWidth="0.6" />
        </svg>
      );

    case 'cushion':
    case 'elongatedcushion':
      const isElongated = normShape === 'elongatedcushion';
      const widthScale = isElongated ? 0.8 : 1;
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
        >
          <defs>
            <radialGradient id="cushTable" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.98" />
              <stop offset="65%" stopColor="#dcecf9" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#b4d4f2" stopOpacity="0.6" />
            </radialGradient>
          </defs>

          {/* Pillowed Cushion Contour */}
          <rect
            x={isElongated ? 24 : 18}
            y="16"
            width={isElongated ? 52 : 64}
            height="68"
            rx={isElongated ? 18 : 22}
            fill="#cfe2f5"
            fillOpacity="0.4"
            stroke="#d7bc85"
            strokeWidth="1.2"
            strokeOpacity="0.8"
          />

          {/* Corner Cushion Bezels */}
          <path
            d={isElongated 
              ? "M50 16 L65 26 L50 32 L35 26 Z"
              : "M50 16 L68 28 L50 36 L32 28 Z"
            }
            fill="#ffffff"
            fillOpacity="0.8"
            stroke="#334155"
            strokeWidth="0.5"
          />
          <path
            d={isElongated 
              ? "M76 50 L65 65 L58 50 L65 35 Z"
              : "M82 50 L70 68 L60 50 L70 32 Z"
            }
            fill="#bbdaf5"
            fillOpacity="0.55"
            stroke="#334155"
            strokeWidth="0.5"
          />
          <path
            d={isElongated 
              ? "M50 84 L65 74 L50 68 L35 74 Z"
              : "M50 84 L68 72 L50 64 L32 72 Z"
            }
            fill="#ffffff"
            fillOpacity="0.8"
            stroke="#334155"
            strokeWidth="0.5"
          />
          <path
            d={isElongated 
              ? "M24 50 L35 35 L42 50 L35 65 Z"
              : "M18 50 L30 32 L40 50 L30 68 Z"
            }
            fill="#aed1ef"
            fillOpacity="0.45"
            stroke="#334155"
            strokeWidth="0.5"
          />

          {/* Central Cushion Table */}
          <rect
            x={isElongated ? 35 : 34}
            y="32"
            width={isElongated ? 30 : 32}
            height="36"
            rx="9"
            fill="url(#cushTable)"
            stroke="#ffffff"
            strokeWidth="0.8"
          />

          {/* Star facets */}
          <line x1={isElongated ? 35 : 34} y1="32" x2={isElongated ? 65 : 66} y2="68" stroke="#ffffff" strokeWidth="0.7" strokeOpacity="0.8" />
          <line x1={isElongated ? 65 : 66} y1="32" x2={isElongated ? 35 : 34} y2="68" stroke="#ffffff" strokeWidth="0.7" strokeOpacity="0.8" />
        </svg>
      );

    case 'marquise':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
        >
          <defs>
            <radialGradient id="marqTable" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.98" />
              <stop offset="60%" stopColor="#dcecf9" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#b4d4f2" stopOpacity="0.55" />
            </radialGradient>
          </defs>

          {/* Navette / Football Silhouette */}
          <path
            d="M50 8 C68 28 82 42 82 50 C82 58 68 72 50 92 C32 72 18 58 18 50 C18 42 32 28 50 8 Z"
            fill="#bbdaf5"
            fillOpacity="0.45"
            stroke="#d7bc85"
            strokeWidth="1.2"
            strokeOpacity="0.85"
          />

          {/* Wing Facets */}
          <path d="M50 8 L60 30 L40 30 Z" fill="#ffffff" fillOpacity="0.85" stroke="#334155" strokeWidth="0.5" />
          <path d="M60 30 L78 44 L64 48 Z" fill="#cbe1f7" fillOpacity="0.6" stroke="#334155" strokeWidth="0.5" />
          <path d="M40 30 L22 44 L36 48 Z" fill="#a4ccee" fillOpacity="0.45" stroke="#334155" strokeWidth="0.5" />
          <path d="M78 44 L82 50 L68 50 Z" fill="#edf5fc" fillOpacity="0.7" stroke="#334155" strokeWidth="0.5" />
          <path d="M22 44 L18 50 L32 50 Z" fill="#9ec5e8" fillOpacity="0.4" stroke="#334155" strokeWidth="0.5" />
          <path d="M82 50 L78 56 L68 50 Z" fill="#f0f7fe" fillOpacity="0.75" stroke="#334155" strokeWidth="0.5" />
          <path d="M18 50 L22 56 L32 50 Z" fill="#afcfee" fillOpacity="0.45" stroke="#334155" strokeWidth="0.5" />
          <path d="M78 56 L60 70 L64 52 Z" fill="#d9ebf8" fillOpacity="0.6" stroke="#334155" strokeWidth="0.5" />
          <path d="M22 56 L40 70 L36 52 Z" fill="#b8d7f2" fillOpacity="0.5" stroke="#334155" strokeWidth="0.5" />
          <path d="M50 92 L60 70 L40 70 Z" fill="#ffffff" fillOpacity="0.85" stroke="#334155" strokeWidth="0.5" />

          {/* Central Navette Table */}
          <polygon
            points="50,28 64,48 68,50 64,52 50,72 36,52 32,50 36,48"
            fill="url(#marqTable)"
            stroke="#ffffff"
            strokeWidth="0.8"
          />
          <line x1="50" y1="28" x2="50" y2="72" stroke="#ffffff" strokeWidth="0.8" strokeOpacity="0.85" />
        </svg>
      );

    case 'asscher':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
        >
          <defs>
            <radialGradient id="asscherTable" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.98" />
              <stop offset="60%" stopColor="#dcecf9" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#b4d4f2" stopOpacity="0.6" />
            </radialGradient>
          </defs>

          {/* Octagonal Square with pronounced cropped corners */}
          <polygon
            points="32,16 68,16 84,32 84,68 68,84 32,84 16,68 16,32"
            fill="#bad7f2"
            fillOpacity="0.4"
            stroke="#d7bc85"
            strokeWidth="1.2"
            strokeOpacity="0.85"
          />

          {/* Tier 1 Step */}
          <polygon
            points="35,23 65,23 77,35 77,65 65,77 35,77 23,65 23,35"
            fill="#dbebf8"
            fillOpacity="0.55"
            stroke="#334155"
            strokeWidth="0.6"
          />

          {/* Tier 2 Step */}
          <polygon
            points="39,31 61,31 69,39 69,61 61,69 39,69 31,69 31,39"
            fill="#bad7f2"
            fillOpacity="0.5"
            stroke="#334155"
            strokeWidth="0.6"
          />

          {/* Center Table */}
          <polygon
            points="43,40 57,40 60,43 60,57 57,60 43,60 40,57 40,43"
            fill="url(#asscherTable)"
            stroke="#ffffff"
            strokeWidth="0.8"
          />

          {/* Asscher Windmill diagonals */}
          <line x1="16" y1="16" x2="84" y2="84" stroke="#ffffff" strokeWidth="0.9" strokeOpacity="0.85" />
          <line x1="84" y1="16" x2="16" y2="84" stroke="#ffffff" strokeWidth="0.9" strokeOpacity="0.85" />
          <line x1="50" y1="16" x2="50" y2="84" stroke="#475569" strokeWidth="0.5" />
          <line x1="16" y1="50" x2="84" y2="50" stroke="#475569" strokeWidth="0.5" />
        </svg>
      );

    case 'heart':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
        >
          <defs>
            <radialGradient id="heartTable" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.98" />
              <stop offset="65%" stopColor="#dcecf9" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#b4d4f2" stopOpacity="0.6" />
            </radialGradient>
          </defs>

          {/* Heart Silhouette */}
          <path
            d="M50 25 C45 15 32 12 22 22 C10 34 16 52 32 68 L50 86 L68 68 C84 52 90 34 78 22 C68 12 55 15 50 25 Z"
            fill="#cfe2f5"
            fillOpacity="0.5"
            stroke="#d7bc85"
            strokeWidth="1.2"
            strokeOpacity="0.85"
          />

          {/* Heart Facets */}
          <path d="M50 25 L40 38 L50 48 L60 38 Z" fill="#ffffff" fillOpacity="0.85" stroke="#334155" strokeWidth="0.5" />
          <path d="M22 22 L35 34 L28 48 Z" fill="#bbdaf5" fillOpacity="0.55" stroke="#334155" strokeWidth="0.5" />
          <path d="M78 22 L65 34 L72 48 Z" fill="#eaf3fb" fillOpacity="0.7" stroke="#334155" strokeWidth="0.5" />
          <path d="M28 48 L50 86 L40 64 Z" fill="#a4ccee" fillOpacity="0.4" stroke="#334155" strokeWidth="0.5" />
          <path d="M72 48 L50 86 L60 64 Z" fill="#ffffff" fillOpacity="0.8" stroke="#334155" strokeWidth="0.5" />

          {/* Central Heart Table */}
          <polygon
            points="50,38 62,48 50,68 38,48"
            fill="url(#heartTable)"
            stroke="#ffffff"
            strokeWidth="0.8"
          />
          <line x1="50" y1="25" x2="50" y2="86" stroke="#ffffff" strokeWidth="0.7" strokeOpacity="0.75" />
        </svg>
      );

    case 'baguette':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
        >
          <defs>
            <linearGradient id="bagTable" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="50%" stopColor="#dcecf9" stopOpacity="0.75" />
              <stop offset="100%" stopColor="#bad7f2" stopOpacity="0.6" />
            </linearGradient>
          </defs>

          {/* Elongated Clean Rectangle */}
          <rect
            x="28"
            y="14"
            width="44"
            height="72"
            fill="#bad7f2"
            fillOpacity="0.45"
            stroke="#d7bc85"
            strokeWidth="1.2"
            strokeOpacity="0.8"
          />

          {/* Outer Step */}
          <rect
            x="34"
            y="22"
            width="32"
            height="56"
            fill="#dbebf8"
            fillOpacity="0.6"
            stroke="#334155"
            strokeWidth="0.6"
          />

          {/* Inner Table */}
          <rect
            x="40"
            y="30"
            width="20"
            height="40"
            fill="url(#bagTable)"
            stroke="#ffffff"
            strokeWidth="0.8"
          />

          {/* Corner Step Lines */}
          <line x1="28" y1="14" x2="40" y2="30" stroke="#ffffff" strokeWidth="0.8" strokeOpacity="0.85" />
          <line x1="72" y1="14" x2="60" y2="30" stroke="#475569" strokeWidth="0.6" />
          <line x1="72" y1="86" x2="60" y2="70" stroke="#ffffff" strokeWidth="0.8" strokeOpacity="0.85" />
          <line x1="28" y1="86" x2="40" y2="70" stroke="#475569" strokeWidth="0.6" />
        </svg>
      );

    default:
      // Fallback: Brilliant diamond outline
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
        >
          <polygon
            points="50,15 80,35 50,85 20,35"
            fill="#cfe2f5"
            fillOpacity="0.5"
            stroke="#d7bc85"
            strokeWidth="1.2"
          />
        </svg>
      );
  }
}
