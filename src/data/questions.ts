export type Difficulty = 'easy' | 'medium' | 'hard';

export interface LevelConfig {
  id: Difficulty;
  label: string;
  badgeClass: string;
  playerBaseSpeed: number;
  alienBaseSpeed: number;
  alienCorrectChance: number;
  asteroidInterval: number;
  asteroidSpeedMin: number;
  asteroidSpeedMax: number;
  starInterval: number;
  rampPerSec: number;
  quizBonusScore: number;
}

export interface QuizQuestion {
  q: string;
  options: [string, string, string, string];
  answer: number;
  explain: string;
}

export const LEVEL_CONFIG: Record<Difficulty, LevelConfig> = {
  easy: {
    id: 'easy',
    label: 'EASY',
    badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
    playerBaseSpeed: 155,
    alienBaseSpeed: 162,
    alienCorrectChance: 0.45,
    asteroidInterval: 1.35,
    asteroidSpeedMin: 145,
    asteroidSpeedMax: 215,
    starInterval: 5.0,
    rampPerSec: 0.14,
    quizBonusScore: 150,
  },
  medium: {
    id: 'medium',
    label: 'MEDIUM',
    badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-400/40',
    playerBaseSpeed: 180,
    alienBaseSpeed: 191,
    alienCorrectChance: 0.65,
    asteroidInterval: 0.95,
    asteroidSpeedMin: 185,
    asteroidSpeedMax: 265,
    starInterval: 5.3,
    rampPerSec: 0.22,
    quizBonusScore: 220,
  },
  hard: {
    id: 'hard',
    label: 'HARD',
    badgeClass: 'bg-rose-500/20 text-rose-300 border-rose-400/40',
    playerBaseSpeed: 205,
    alienBaseSpeed: 221,
    alienCorrectChance: 0.80,
    asteroidInterval: 0.68,
    asteroidSpeedMin: 225,
    asteroidSpeedMax: 325,
    starInterval: 5.6,
    rampPerSec: 0.30,
    quizBonusScore: 300,
  },
};

export const QUESTION_BANK: Record<Difficulty, QuizQuestion[]> = {
  easy: [
    {
      q: 'Planet apakah yang letaknya paling dekat dengan Matahari?',
      options: ['Venus', 'Merkurius', 'Mars', 'Bumi'],
      answer: 1,
      explain: 'Merkurius adalah planet pertama dan terdekat dengan Matahari dalam susunan Tata Surya.',
    },
    {
      q: 'Planet terbesar dalam sistem Tata Surya kita adalah...',
      options: ['Saturnus', 'Uranus', 'Jupiter', 'Neptunus'],
      answer: 2,
      explain: 'Jupiter merupakan planet raksasa gas dengan diameter dan massa paling besar di Tata Surya.',
    },
    {
      q: 'Planet yang dijuluki sebagai "Planet Merah" karena permukaan kaya oksida besi adalah...',
      options: ['Mars', 'Venus', 'Merkurius', 'Jupiter'],
      answer: 0,
      explain: 'Kandungan besi oksida (karat) di permukaan Mars membuatnya tampak berwarna kemerahan.',
    },
    {
      q: 'Planet yang terkenal memiliki sistem cincin es dan batuan paling indah serta mencolok adalah...',
      options: ['Neptunus', 'Saturnus', 'Mars', 'Venus'],
      answer: 1,
      explain: 'Saturnus memiliki cincin spektakuler yang tersusun atas miliaran partikel es dan batuan.',
    },
    {
      q: 'Planet manakah yang memiliki suhu permukaan paling panas di Tata Surya?',
      options: ['Merkurius', 'Mars', 'Venus', 'Jupiter'],
      answer: 2,
      explain: 'Venus terpanas (±465°C) karena atmosfer karbon dioksidanya memerangkap panas dengan sangat kuat.',
    },
    {
      q: 'Benda langit yang menjadi pusat peredaran seluruh planet di Tata Surya adalah...',
      options: ['Bumi', 'Bulan', 'Jupiter', 'Matahari'],
      answer: 3,
      explain: 'Matahari adalah bintang pusat Tata Surya yang massanya mengikat seluruh planet lewat gravitasi.',
    },
    {
      q: 'Satelit alami satu-satunya yang mengorbit planet Bumi adalah...',
      options: ['Titan', 'Phobos', 'Bulan', 'Europa'],
      answer: 2,
      explain: 'Bulan adalah satu-satunya satelit alami Bumi yang memantulkan cahaya Matahari ke malam kita.',
    },
    {
      q: 'Kelompok planet dalam (planet terestrial) yang berbatu terdiri dari...',
      options: [
        'Merkurius, Venus, Bumi, Mars',
        'Jupiter, Saturnus, Uranus, Neptunus',
        'Bumi, Mars, Jupiter, Saturnus',
        'Merkurius, Bumi, Saturnus, Neptunus',
      ],
      answer: 0,
      explain: 'Empat planet terdekat Matahari (Merkurius, Venus, Bumi, Mars) berukuran kecil dan berpermukaan padat berbatu.',
    },
    {
      q: 'Terjadinya pergantian siang dan malam di Bumi disebabkan oleh...',
      options: ['Revolusi Bumi', 'Rotasi Bumi', 'Revolusi Bulan', 'Gerhana Matahari'],
      answer: 1,
      explain: 'Rotasi Bumi pada porosnya membuat bagian Bumi menghadap dan membelakangi Matahari secara bergantian.',
    },
    {
      q: 'Planet yang letaknya paling jauh dari Matahari dalam Tata Surya adalah...',
      options: ['Uranus', 'Saturnus', 'Neptunus', 'Jupiter'],
      answer: 2,
      explain: 'Neptunus adalah planet kedelapan sekaligus planet terjauh dari Matahari.',
    },
    {
      q: 'Benda langit yang tersusun dari es dan debu serta membentuk ekor bercahaya saat mendekati Matahari disebut...',
      options: ['Asteroid', 'Komet', 'Satelit', 'Planet kerdil'],
      answer: 1,
      explain: 'Komet sering disebut bintang berekor karena esnya menyublim menjadi gas bercahaya saat dekat Matahari.',
    },
    {
      q: 'Sabuk asteroid utama di Tata Surya terletak di antara orbit planet...',
      options: ['Bumi dan Mars', 'Venus dan Bumi', 'Mars dan Jupiter', 'Jupiter dan Saturnus'],
      answer: 2,
      explain: 'Sabuk asteroid memisahkan kelompok planet dalam dan planet luar di antara orbit Mars dan Jupiter.',
    },
  ],
  medium: [
    {
      q: 'Mengapa Venus jauh lebih panas daripada Merkurius meskipun jaraknya lebih jauh dari Matahari?',
      options: [
        'Venus memiliki banyak gunung es',
        'Atmosfer Venus sangat tebal kaya CO₂ sehingga memicu efek rumah kaca ekstrem',
        'Rotasi Venus paling cepat di Tata Surya',
        'Venus memiliki dua Matahari',
      ],
      answer: 1,
      explain: 'Atmosfer tebal CO₂ Venus memerangkap radiasi panas Matahari sehingga suhunya ekstrem sepanjang waktu.',
    },
    {
      q: 'Gerhana Matahari terjadi ketika posisi benda langit berada dalam satu garis lurus dengan urutan...',
      options: [
        'Matahari – Bumi – Bulan',
        'Bumi – Matahari – Bulan',
        'Matahari – Bulan – Bumi',
        'Bulan – Matahari – Bumi',
      ],
      answer: 2,
      explain: 'Saat Gerhana Matahari, Bulan berada di antara Matahari dan Bumi sehingga menghalangi cahaya Matahari.',
    },
    {
      q: 'Gerhana Bulan total hanya dapat terjadi ketika Bulan berada pada fase...',
      options: ['Bulan Baru', 'Bulan Sabit', 'Kuartir Pertama', 'Bulan Purnama'],
      answer: 3,
      explain: 'Gerhana Bulan terjadi saat fase Purnama ketika Bumi menghalangi cahaya Matahari menuju Bulan.',
    },
    {
      q: 'Perbedaan utama antara meteor dan meteorit adalah...',
      options: [
        'Meteor jatuh sampai ke tanah, meteorit habis di udara',
        'Meteor habis terbakar di atmosfer, sedangkan meteorit berhasil mencapai permukaan Bumi',
        'Meteor berasal dari Bulan, meteorit dari Matahari',
        'Meteor ukurannya lebih besar dari planet',
      ],
      answer: 1,
      explain: 'Meteoroid yang terbakar di atmosfer disebut meteor, dan sisa batuannya yang mendarat di Bumi disebut meteorit.',
    },
    {
      q: 'Pergantian musim di belahan Bumi utara dan selatan merupakan akibat dari...',
      options: [
        'Rotasi Bumi yang sangat cepat',
        'Revolusi Bumi disertai kemiringan sumbu rotasi 23,5°',
        'Perubahan ukuran Matahari tiap bulan',
        'Gaya tarik planet Mars',
      ],
      answer: 1,
      explain: 'Kemiringan sumbu 23,5° saat Bumi berevolusi mengubah sudut datang sinar Matahari di tiap belahan Bumi.',
    },
    {
      q: 'Lapisan permukaan Matahari yang memancarkan cahaya paling terang dan biasa kita lihat dari Bumi disebut...',
      options: ['Korona', 'Inti Matahari', 'Fotosfer', 'Kromosfer'],
      answer: 2,
      explain: 'Fotosfer adalah "bola cahaya" permukaan Matahari bersuhu sekitar 5.500°C yang terlihat oleh mata.',
    },
    {
      q: 'Lapisan terluar atmosfer Matahari yang tampak seperti mahkota cahaya putih saat Gerhana Matahari Total adalah...',
      options: ['Korona', 'Fotosfer', 'Zona Radiasi', 'Inti'],
      answer: 0,
      explain: 'Korona adalah lapisan atmosfer terluar Matahari yang baru terlihat jelas saat piringan Matahari tertutup Bulan.',
    },
    {
      q: 'Dua satelit alami berukuran kecil yang mengorbit planet Mars adalah...',
      options: ['Titan dan Rhea', 'Io dan Europa', 'Phobos dan Deimos', 'Triton dan Oberon'],
      answer: 2,
      explain: 'Mars memiliki dua satelit alami berbentuk tidak beraturan bernama Phobos dan Deimos.',
    },
    {
      q: 'Satelit alami terbesar di seluruh Tata Surya yang mengorbit planet Jupiter adalah...',
      options: ['Bulan', 'Ganymede', 'Phobos', 'Miranda'],
      answer: 1,
      explain: 'Ganymede adalah bulan milik Jupiter yang ukurannya bahkan lebih besar dari planet Merkurius.',
    },
    {
      q: 'Planet apakah yang memiliki kemiringan sumbu rotasi ekstrem (~98°) sehingga tampak berputar sambil menggelinding?',
      options: ['Uranus', 'Neptunus', 'Saturnus', 'Mars'],
      answer: 0,
      explain: 'Sumbu rotasi Uranus hampir sejajar bidang orbitnya sehingga kutubnya bergantian menghadap Matahari.',
    },
    {
      q: 'Satu kali rotasi Bumi menyebabkan perbedaan waktu 1 jam untuk setiap selisih garis bujur sebesar...',
      options: ['5°', '10°', '15°', '30°'],
      answer: 2,
      explain: 'Bumi berputar 360° dalam 24 jam, sehingga setiap 1 jam Bumi menempuh sudut 360° / 24 = 15° bujur.',
    },
    {
      q: 'Fase Bulan ketika separuh piringan Bulan terlihat terang saat menuju purnama disebut fase...',
      options: ['Bulan Baru', 'Kuartir Pertama', 'Bulan Purnama', 'Sabit Tua'],
      answer: 1,
      explain: 'Fase Kuartir Pertama terjadi sekitar hari ke-7 setelah Bulan Baru saat separuh sisi Bulan tersinari.',
    },
  ],
  hard: [
    {
      q: 'Mengapa ekor komet selalu mengarah menjauhi Matahari, baik saat mendekati maupun menjauhi Matahari?',
      options: [
        'Karena pengaruh gravitasi planet Jupiter',
        'Akibat dorongan angin matahari dan tekanan radiasi cahaya Matahari',
        'Karena gesekan komet dengan udara luar angkasa',
        'Karena komet berputar mundur',
      ],
      answer: 1,
      explain: 'Angin matahari (partikel bermuatan) dan tekanan radiasi mendorong gas serta debu komet menjauhi Matahari.',
    },
    {
      q: 'Mengapa sisi permukaan Bulan yang menghadap ke Bumi selalu bagian yang sama?',
      options: [
        'Bulan tidak melakukan rotasi sama sekali',
        'Kala rotasi Bulan sama dengan kala revolusinya mengelilingi Bumi',
        'Bumi dan Bulan tidak bergerak',
        'Cahaya Matahari hanya menyinari satu sisi Bulan',
      ],
      answer: 1,
      explain: 'Rotasi sinkron (terkunci pasang surut) membuat kala rotasi dan revolusi Bulan sama-sama sekitar 27,3 hari.',
    },
    {
      q: 'Planet manakah yang berotasi searah jarum jam (retrograde / dari timur ke barat) sehingga Matahari terbit dari barat?',
      options: ['Mars', 'Jupiter', 'Venus', 'Merkurius'],
      answer: 2,
      explain: 'Venus memiliki arah rotasi retrograde berlawanan dengan mayoritas planet lain di Tata Surya.',
    },
    {
      q: 'Pada tanggal 21 Juni, belahan Bumi Utara mengalami puncak musim panas karena posisi semu Matahari berada di...',
      options: [
        'Garis Khatulistiwa (0°)',
        'Garis Balik Selatan (23,5° LS)',
        'Garis Balik Utara (23,5° LU)',
        'Kutub Selatan (90° LS)',
      ],
      answer: 2,
      explain: 'Pada titik balik Juni (21 Juni), belahan utara condong ke Matahari sehingga sinar tegak lurus di 23,5° LU.',
    },
    {
      q: 'Satelit alami Saturnus yang memiliki atmosfer tebal kaya nitrogen serta danau metana cair di permukaannya adalah...',
      options: ['Europa', 'Titan', 'Triton', 'Callisto'],
      answer: 1,
      explain: 'Titan adalah bulan terbesar Saturnus dan satu-satunya satelit alami dengan atmosfer padat serta siklus cairan.',
    },
    {
      q: 'Pasang air laut maksimum (pasang purnama / spring tide) di Bumi terjadi pada fase Bulan...',
      options: [
        'Kuartir Pertama dan Kuartir Ketiga',
        'Bulan Baru dan Bulan Purnama',
        'Hanya saat Bulan Sabit Awal',
        'Hanya saat terjadi hujan meteor',
      ],
      answer: 1,
      explain: 'Pada Bulan Baru dan Purnama, gravitasi Matahari dan Bulan berada segaris sehingga saling memperkuat pasang laut.',
    },
    {
      q: 'Urutan lapisan Matahari dari bagian paling dalam hingga paling luar yang tepat adalah...',
      options: [
        'Inti – Fotosfer – Kromosfer – Korona',
        'Korona – Kromosfer – Fotosfer – Inti',
        'Fotosfer – Inti – Korona – Kromosfer',
        'Inti – Korona – Fotosfer – Kromosfer',
      ],
      answer: 0,
      explain: 'Energi fusi dihasilkan di Inti, lalu memancar keluar melalui Fotosfer, Kromosfer, hingga lapisan terluar Korona.',
    },
    {
      q: 'Fenomena Gerhana Matahari Cincin terjadi apabila saat segaris, Bulan berada di titik...',
      options: [
        'Perigee (titik terdekat dari Bumi)',
        'Apogee (titik terjauh dari Bumi) sehingga umbra tak mencapai permukaan Bumi',
        'Di luar orbit Mars',
        'Tepat menyentuh atmosfer Bumi',
      ],
      answer: 1,
      explain: 'Saat di apogee, piringan Bulan tampak lebih kecil dari Matahari sehingga menyisakan tepi cincin cahaya.',
    },
    {
      q: 'Mengapa planet-planet Jovian (Jupiter, Saturnus, Uranus, Neptunus) tersusun dominan oleh gas ringan dan es?',
      options: [
        'Karena jaraknya dekat dengan Matahari',
        'Terbentuk di daerah dingin luar garis beku sehingga gas ringan dan es tidak menguap',
        'Karena tidak memiliki gravitasi',
        'Karena berasal dari pecahan asteroid',
      ],
      answer: 1,
      explain: 'Di luar garis beku (frost line), suhu rendah memungkinkan es dan gas hidrogen-helium terkumpul masif.',
    },
    {
      q: 'Mengapa periode sinodis Bulan (29,5 hari) lebih lama daripada periode siderisnya (27,3 hari)?',
      options: [
        'Karena kecepatan Bulan terus melambat',
        'Karena selama Bulan mengorbit, Bumi juga bergerak berevolusi mengelilingi Matahari',
        'Karena gravitasi Mars menahan Bulan',
        'Karena rotasi Bumi terhenti',
      ],
      answer: 1,
      explain: 'Bulan butuh ~2,2 hari tambahan untuk kembali sejajar dengan Matahari karena Bumi ikut berpindah di orbitnya.',
    },
    {
      q: 'Menurut Hukum Kepler I, bentuk lintasan orbit planet-planet saat mengelilingi Matahari adalah...',
      options: [
        'Lingkaran sempurna dengan Bumi di pusatnya',
        'Elips dengan Matahari berada pada salah satu titik fokusnya',
        'Garis lurus memanjang',
        'Segitiga sama sisi',
      ],
      answer: 1,
      explain: 'Hukum Kepler I menyatakan setiap planet bergerak pada lintasan elips dengan Matahari di satu titik fokusnya.',
    },
    {
      q: 'Komet Halley merupakan komet periodik terkenal yang tampak melintas mendekati Bumi setiap sekitar...',
      options: ['12 tahun sekali', '35 tahun sekali', '75–76 tahun sekali', '250 tahun sekali'],
      answer: 2,
      explain: 'Komet Halley memiliki periode orbit sekitar 75–76 tahun; terakhir melintas 1986 dan akan kembali sekitar 2061.',
    },
  ],
};

export const FUN_FACTS = [
  {
    title: 'Tahukah Kamu? (Satu Hari di Venus)',
    text: 'Satu kali rotasi Venus (243 hari Bumi) lebih lama dibandingkan satu kali revolusinya mengelilingi Matahari (225 hari Bumi)!',
  },
  {
    title: 'Fakta Matahari',
    text: 'Sekitar 99,86% dari total massa seluruh Tata Surya tersimpan di dalam Matahari, dan cahayanya butuh ~8 menit 20 detik untuk sampai ke Bumi.',
  },
  {
    title: 'Fakta Saturnus',
    text: 'Massa jenis rata-rata Saturnus lebih kecil daripada air (0,687 g/cm³), sehingga secara teori Saturnus bisa mengapung di lautan raksasa!',
  },
];
