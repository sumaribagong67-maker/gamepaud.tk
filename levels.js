(function () {
  const GAME_CATALOG = [
    {
      id: 'sequencing',
      title: 'Jalan Si Robot',
      icon: '🤖',
      accentBg: '#dbeafe',
      accentColor: '#1d4ed8',
      concept: 'Urutan Perintah & Debugging',
      shortDesc: 'Susun panah arah agar robot sampai ke bintang tanpa menabrak batu.'
    },
    {
      id: 'pattern',
      title: 'Tebak Pola Ajaib',
      icon: '🧩',
      accentBg: '#fef3c7',
      accentColor: '#b45309',
      concept: 'Pengenalan Pola (Pattern)',
      shortDesc: 'Temukan gambar yang hilang untuk melengkapi barisan pola.'
    },
    {
      id: 'loop',
      title: 'Mesin Ulang (Loop)',
      icon: '🔁',
      accentBg: '#dcfce7',
      accentColor: '#15803d',
      concept: 'Perulangan (Looping)',
      shortDesc: 'Gunakan tombol pengali pintar untuk mengumpulkan bunga lebih cepat.'
    },
    {
      id: 'conditional',
      title: 'Kotak Pintar',
      icon: '📦',
      accentBg: '#fce7f3',
      accentColor: '#be185d',
      concept: 'Logika Jika-Maka (IF-ELSE)',
      shortDesc: 'Masukkan benda ke kotak yang tepat sesuai aturan warna atau jenisnya.'
    },
    {
      id: 'decomposition',
      title: 'Urutan Pintar',
      icon: '🪜',
      accentBg: '#ede9fe',
      accentColor: '#6d28d9',
      concept: 'Langkah Logis (Decomposition)',
      shortDesc: 'Urutkan langkah kegiatan dari awal sampai selesai dengan benar.'
    }
  ];

  const GAME_LEVELS = {
    // ==================== 1. JALAN SI ROBOT ====================
    sequencing: [
      {
        level: 1,
        instruction: 'Bantu robot jalan ke kanan mengambil bintang!',
        rows: 3,
        cols: 3,
        start: { r: 1, c: 0 },
        goal: { r: 1, c: 2, icon: '⭐' },
        obstacles: [
          { r: 0, c: 1, icon: '🪨' },
          { r: 2, c: 1, icon: '🪨' }
        ],
        maxSteps: 4,
        optimalSteps: 2,
        hint: 'Tekan panah kanan dua kali, lalu tekan Jalankan!'
      },
      {
        level: 2,
        instruction: 'Belok ke kanan lalu turun untuk mengambil apel!',
        rows: 3,
        cols: 3,
        start: { r: 0, c: 0 },
        goal: { r: 2, c: 1, icon: '🍎' },
        obstacles: [
          { r: 1, c: 0, icon: '🪨' },
          { r: 2, c: 0, icon: '🌵' }
        ],
        maxSteps: 5,
        optimalSteps: 3,
        hint: 'Jalan ke kanan sekali, lalu turun dua kali!'
      },
      {
        level: 3,
        instruction: 'Hindari batu dan ambil stroberi segar!',
        rows: 4,
        cols: 4,
        start: { r: 3, c: 0 },
        goal: { r: 1, c: 2, icon: '🍓' },
        obstacles: [
          { r: 2, c: 0, icon: '🪨' },
          { r: 3, c: 2, icon: '🪨' },
          { r: 2, c: 2, icon: '🌵' }
        ],
        maxSteps: 6,
        optimalSteps: 4,
        hint: 'Ke kanan sekali, naik dua kali, lalu ke kanan lagi!'
      },
      {
        level: 4,
        instruction: 'Cari jalan aman menuju piala juara!',
        rows: 4,
        cols: 4,
        start: { r: 0, c: 0 },
        goal: { r: 3, c: 2, icon: '🏆' },
        obstacles: [
          { r: 0, c: 1, icon: '🪨' },
          { r: 1, c: 2, icon: '🌊' },
          { r: 2, c: 0, icon: '🌵' }
        ],
        maxSteps: 7,
        optimalSteps: 5,
        hint: 'Turun sekali, ke kanan sekali, turun dua kali, lalu ke kanan!'
      },
      {
        level: 5,
        instruction: 'Putari sungai dan raih mahkota emas!',
        rows: 4,
        cols: 4,
        start: { r: 3, c: 0 },
        goal: { r: 3, c: 3, icon: '👑' },
        obstacles: [
          { r: 3, c: 1, icon: '🌊' },
          { r: 2, c: 1, icon: '🌊' },
          { r: 1, c: 3, icon: '🪨' }
        ],
        maxSteps: 9,
        optimalSteps: 7,
        hint: 'Naik dua kali, ke kanan dua kali, turun dua kali, lalu ke kanan!'
      }
    ],

    // ==================== 2. TEBAK POLA AJAIB ====================
    pattern: [
      {
        level: 1,
        instruction: 'Buah apa yang cocok untuk mengisi tanda tanya?',
        sequence: ['🍎', '🍌', '🍎', '🍌', '🍎', '?'],
        answer: '🍌',
        options: ['🍌', '🍇', '🍎'],
        hint: 'Lihat polanya: Apel, Pisang, Apel, Pisang, Apel...'
      },
      {
        level: 2,
        instruction: 'Kendaraan mana yang hilang di barisan ini?',
        sequence: ['🚗', '🚌', '🚗', '🚌', '?', '🚌'],
        answer: '🚗',
        options: ['🚲', '🚗', '🚌'],
        hint: 'Mobil dan Bus bergantian berbaris!'
      },
      {
        level: 3,
        instruction: 'Perhatikan baik-baik! Hewan apa yang berikutnya?',
        sequence: ['🐶', '🐶', '🐱', '🐶', '🐶', '?'],
        answer: '🐱',
        options: ['🐶', '🐰', '🐱'],
        hint: 'Ada dua Anjing, lalu satu Kucing!'
      },
      {
        level: 4,
        instruction: 'Lengkapi pola tiga warna pelangi ini!',
        sequence: ['🔴', '🟡', '🔵', '🔴', '🟡', '?'],
        answer: '🔵',
        options: ['🔴', '🔵', '🟢'],
        hint: 'Merah, Kuning, Biru — Merah, Kuning...'
      },
      {
        level: 5,
        instruction: 'Tantangan terakhir! Lengkapi pola langit malam!',
        sequence: ['🌞', '⭐', '⭐', '🌞', '⭐', '?'],
        answer: '⭐',
        options: ['🌞', '🌙', '⭐'],
        hint: 'Satu Matahari selalu diikuti dua Bintang!'
      }
    ],

    // ==================== 3. MESIN ULANG (LOOP) ====================
    loop: [
      {
        level: 1,
        instruction: 'Gunakan blok ulang untuk mengambil 3 madu ke kanan!',
        actor: '🐝',
        rows: 1,
        cols: 4,
        start: { r: 0, c: 0 },
        goal: { r: 0, c: 3 },
        items: [
          { r: 0, c: 1, icon: '🌻' },
          { r: 0, c: 2, icon: '🌻' },
          { r: 0, c: 3, icon: '🍯' }
        ],
        blocks: [
          { count: 2, dir: 'RIGHT' },
          { count: 3, dir: 'RIGHT' },
          { count: 4, dir: 'RIGHT' }
        ],
        maxBlocks: 2,
        optimalBlocks: 1,
        hint: 'Lebah perlu melangkah 3 kali ke kanan. Pilih blok 3x ➡️!'
      },
      {
        level: 2,
        instruction: 'Siram semua bunga ke bawah memakai 1 blok ulang!',
        actor: '🐝',
        rows: 5,
        cols: 1,
        start: { r: 0, c: 0 },
        goal: { r: 4, c: 0 },
        items: [
          { r: 1, c: 0, icon: '🌷' },
          { r: 2, c: 0, icon: '🌷' },
          { r: 3, c: 0, icon: '🌷' },
          { r: 4, c: 0, icon: '🏡' }
        ],
        blocks: [
          { count: 2, dir: 'DOWN' },
          { count: 3, dir: 'DOWN' },
          { count: 4, dir: 'DOWN' }
        ],
        maxBlocks: 2,
        optimalBlocks: 1,
        hint: 'Hitung langkah ke bawah: 1, 2, 3, 4! Pilih 4x ⬇️!'
      },
      {
        level: 3,
        instruction: 'Gabungkan 2 blok ulang: ke kanan dulu lalu turun!',
        actor: '🐝',
        rows: 3,
        cols: 4,
        start: { r: 0, c: 0 },
        goal: { r: 2, c: 3 },
        items: [
          { r: 0, c: 1, icon: '🌼' },
          { r: 0, c: 2, icon: '🌼' },
          { r: 0, c: 3, icon: '🌼' },
          { r: 1, c: 3, icon: '🌼' },
          { r: 2, c: 3, icon: '🍯' }
        ],
        blocks: [
          { count: 3, dir: 'RIGHT' },
          { count: 2, dir: 'DOWN' },
          { count: 2, dir: 'RIGHT' },
          { count: 3, dir: 'DOWN' }
        ],
        maxBlocks: 3,
        optimalBlocks: 2,
        hint: 'Pilih 3x ➡️ lalu pilih 2x ⬇️!'
      },
      {
        level: 4,
        instruction: 'Bantu kelinci panen wortel turun lalu belok kanan!',
        actor: '🐰',
        rows: 4,
        cols: 4,
        start: { r: 0, c: 0 },
        goal: { r: 3, c: 3 },
        items: [
          { r: 1, c: 0, icon: '🥕' },
          { r: 2, c: 0, icon: '🥕' },
          { r: 3, c: 0, icon: '🥕' },
          { r: 3, c: 1, icon: '🥕' },
          { r: 3, c: 2, icon: '🥕' },
          { r: 3, c: 3, icon: '🧺' }
        ],
        blocks: [
          { count: 3, dir: 'DOWN' },
          { count: 3, dir: 'RIGHT' },
          { count: 2, dir: 'DOWN' },
          { count: 4, dir: 'RIGHT' }
        ],
        maxBlocks: 3,
        optimalBlocks: 2,
        hint: 'Turun 3 langkah dengan 3x ⬇️, lalu ke kanan 3 langkah dengan 3x ➡️!'
      },
      {
        level: 5,
        instruction: 'Susun 3 blok ulang membentuk tangga bunga!',
        actor: '🐝',
        rows: 3,
        cols: 5,
        start: { r: 0, c: 0 },
        goal: { r: 2, c: 4 },
        items: [
          { r: 0, c: 1, icon: '🌸' },
          { r: 0, c: 2, icon: '🌸' },
          { r: 1, c: 2, icon: '🌸' },
          { r: 2, c: 2, icon: '🌸' },
          { r: 2, c: 3, icon: '🌸' },
          { r: 2, c: 4, icon: '👑' }
        ],
        blocks: [
          { count: 2, dir: 'RIGHT' },
          { count: 2, dir: 'DOWN' },
          { count: 3, dir: 'RIGHT' },
          { count: 2, dir: 'UP' }
        ],
        maxBlocks: 4,
        optimalBlocks: 3,
        hint: 'Urutannya: 2x ➡️, lalu 2x ⬇️, lalu 2x ➡️ lagi!'
      }
    ],

    // ==================== 4. KOTAK PINTAR (JIKA-MAKA) ====================
    conditional: [
      {
        level: 1,
        instruction: 'JIKA Buah masuk Kotak Buah. JIKA Hewan masuk Kotak Hewan!',
        leftBox: { label: 'Kotak Buah', icon: '🧺' },
        rightBox: { label: 'Kotak Hewan', icon: '🏡' },
        items: [
          { icon: '🍎', name: 'Apel', target: 'left' },
          { icon: '🐶', name: 'Anjing', target: 'right' },
          { icon: '🍌', name: 'Pisang', target: 'left' },
          { icon: '🐱', name: 'Kucing', target: 'right' }
        ]
      },
      {
        level: 2,
        instruction: 'JIKA Kendaraan masuk Kotak Jalan. JIKA Makanan masuk Kotak Dapur!',
        leftBox: { label: 'Kotak Jalan', icon: '🛣️' },
        rightBox: { label: 'Kotak Dapur', icon: '🍽️' },
        items: [
          { icon: '🚗', name: 'Mobil', target: 'left' },
          { icon: '🍕', name: 'Pizza', target: 'right' },
          { icon: '🚌', name: 'Bus', target: 'left' },
          { icon: '🍔', name: 'Burger', target: 'right' },
          { icon: '🚲', name: 'Sepeda', target: 'left' }
        ]
      },
      {
        level: 3,
        instruction: 'JIKA Warna Merah masuk Kotak Merah. JIKA Biru masuk Kotak Biru!',
        leftBox: { label: 'Kotak Merah', icon: '🟥' },
        rightBox: { label: 'Kotak Biru', icon: '🟦' },
        items: [
          { icon: '🍓', name: 'Stroberi Merah', target: 'left' },
          { icon: '🐳', name: 'Paus Biru', target: 'right' },
          { icon: '🐞', name: 'Kepik Merah', target: 'left' },
          { icon: '🧢', name: 'Topi Biru', target: 'right' },
          { icon: '❤️', name: 'Hati Merah', target: 'left' }
        ]
      },
      {
        level: 4,
        instruction: 'JIKA Terbang di Langit ke Kotak Awan. JIKA Hidup di Laut ke Kotak Laut!',
        leftBox: { label: 'Kotak Langit', icon: '☁️' },
        rightBox: { label: 'Kotak Laut', icon: '🌊' },
        items: [
          { icon: '✈️', name: 'Pesawat', target: 'left' },
          { icon: '🐠', name: 'Ikan', target: 'right' },
          { icon: '🦋', name: 'Kupu-Kupu', target: 'left' },
          { icon: '🐙', name: 'Gurita', target: 'right' },
          { icon: '🚁', name: 'Helikopter', target: 'left' },
          { icon: '🐬', name: 'Lumba-Lumba', target: 'right' }
        ]
      },
      {
        level: 5,
        instruction: 'JIKA Bentuk Bulat ke Kotak Bola. JIKA Bentuk Kotak ke Kotak Kado!',
        leftBox: { label: 'Kotak Bulat', icon: '⭕' },
        rightBox: { label: 'Kotak Persegi', icon: '⬜' },
        items: [
          { icon: '⚽', name: 'Bola Sepak', target: 'left' },
          { icon: '🎁', name: 'Kotak Kado', target: 'right' },
          { icon: '🍊', name: 'Jeruk Bulat', target: 'left' },
          { icon: '📦', name: 'Kardus', target: 'right' },
          { icon: '🏀', name: 'Bola Basket', target: 'left' },
          { icon: '🧊', name: 'Es Batu Kotak', target: 'right' }
        ]
      }
    ],

    // ==================== 5. URUTAN PINTAR ====================
    decomposition: [
      {
        level: 1,
        instruction: 'Ketuk kartu sesuai urutan menanam bunga dari awal!',
        steps: [
          { id: 's1', icon: '🌱', label: 'Tanam Biji' },
          { id: 's2', icon: '🚿', label: 'Siram Air' },
          { id: 's3', icon: '🌻', label: 'Bunga Mekar' }
        ],
        shuffledOrder: ['s3', 's1', 's2']
      },
      {
        level: 2,
        instruction: 'Bagaimana ulat berubah menjadi kupu-kupu? Urutkan ya!',
        steps: [
          { id: 's1', icon: '🐛', label: 'Ulat Kecil' },
          { id: 's2', icon: '🥜', label: 'Jadi Kepompong' },
          { id: 's3', icon: '🦋', label: 'Kupu-Kupu' }
        ],
        shuffledOrder: ['s2', 's3', 's1']
      },
      {
        level: 3,
        instruction: 'Urutkan langkah membuat jus jeruk segar!',
        steps: [
          { id: 's1', icon: '🍊', label: 'Siapkan Jeruk' },
          { id: 's2', icon: '🥤', label: 'Peras ke Gelas' },
          { id: 's3', icon: '😋', label: 'Minum Jus' }
        ],
        shuffledOrder: ['s3', 's2', 's1']
      },
      {
        level: 4,
        instruction: 'Susun 4 langkah mencuci tangan sampai bersih!',
        steps: [
          { id: 's1', icon: '💧', label: 'Basahi Tangan' },
          { id: 's2', icon: '🧼', label: 'Pakai Sabun' },
          { id: 's3', icon: '🚿', label: 'Bilas Air' },
          { id: 's4', icon: '🧻', label: 'Lap Handuk' }
        ],
        shuffledOrder: ['s3', 's1', 's4', 's2']
      },
      {
        level: 5,
        instruction: 'Susun 4 langkah meluncurkan roket ke angkasa!',
        steps: [
          { id: 's1', icon: '📐', label: 'Gambar Roket' },
          { id: 's2', icon: '🔧', label: 'Rakit Badan' },
          { id: 's3', icon: '⛽', label: 'Isi Bahan Bakar' },
          { id: 's4', icon: '🚀', label: 'Roket Terbang' }
        ],
        shuffledOrder: ['s4', 's2', 's1', 's3']
      }
    ]
  };

  window.KodiLevels = {
    GAME_CATALOG,
    GAME_LEVELS
  };
})();