// Warung Senja — the story: three customers, three orders, one chain.
// The puzzles come from what people say, not from combining everything with
// everything. Each later customer remembers the earlier ones.
export const ITEMS = {
  beans: { id: 'beans', name: 'Biji Kopi', blurb: 'Biji kopi robusta, disangrai kemarin.' },
  milk: { id: 'milk', name: 'Susu Kental', blurb: 'Susu kental manis — pengganti gula yang habis.' },
  cupBlack: { id: 'cup-black', name: 'Kopi Hitam', blurb: 'Hitam pekat, masih mengepul.' },
  cupSweet: { id: 'cup-sweet', name: 'Kopi Susu', blurb: 'Manisnya pas, hangatnya menenangkan.' },
};

/**
 * A recipe is the cup an order wants, plus an optional condition the scene must
 * meet when the cup is served (the radio must be playing for the last order).
 */
export const CUSTOMERS = [
  {
    id: 'darto',
    name: 'Pak Darto',
    kind: 'darto',
    greet: 'Selamat malam, Moka. Kopi hitam pekat, tanpa gula — seperti malam ini.',
    hint: '“Hitam pekat, tanpa gula.” Biji kopi ke mesin, lalu sajikan.',
    want: 'cup-black',
    radioNeeded: false,
    served: 'Ahh… pahitnya jujur. Besok kubawa anakku ke sini. Terima kasih, Moka.',
    wrong: 'Bukan ini, Nak. Aku minta yang hitam pekat, tanpa gula.',
    leave: 'Pak Darto pulang sambil tersenyum.',
  },
  {
    id: 'sari',
    name: 'Sari',
    kind: 'sari',
    greet: 'Kata Pak Darto tadi, kopimu juara. Aku mau yang manis, seperti kata-katanya… dan hangat.',
    hint: '“Yang manis dan hangat.” Seduh kopi hitam dulu, lalu tuang susu kental ke cangkirnya.',
    want: 'cup-sweet',
    radioNeeded: false,
    served: 'Manisnya pas! Sama seperti kata Pak Darto — warung ini memang juara.',
    wrong: 'Hmm, bukan yang ini. Aku mau yang manis — susu kentalnya jangan lupa.',
    leave: 'Sari pulang sambil menenteng payungnya.',
  },
  {
    id: 'penunggu',
    name: 'Si Penunggu',
    kind: 'penunggu',
    greet: 'Aku menunggu di sini sejak senja… sebelum warung ini bernama Warung Senja. Buatkan aku yang sama seperti untuk mereka berdua — dan nyalakan radionya. Malam tanpa lagu itu hampa.',
    hint: '“Seperti untuk mereka berdua, dan radionya menyala.” Kopi susu, lalu nyalakan Radio Tua sebelum menyajikan.',
    want: 'cup-sweet',
    radioNeeded: true,
    radioRefuse: 'Radionya dulu, Moka. Kopi senja harus ditemani lagu.',
    served: '…Rasanya sama seperti dulu. Terima kasih. Warung ini tetap buka, selama ada yang menunggu.',
    wrong: 'Bukan ini. Aku mau kopi susu — seperti yang kau buat untuk Sari.',
    leave: 'Si Penunggu tersenyum, lalu menghilang bersama asap kopinya.',
  },
];

export const LINES = {
  title: 'WARUNG SENJA',
  subtitle: 'Kopi untuk Si Penunggu — sebuah permainan point and click',
  start: 'Klik di mana saja untuk mulai. Hujan turun, lampu menyala, dan pelanggan pertama sudah menunggu.',
  mokaIdle: 'Moka si kucing barista menunggu di balik meja.',
  machineNoBeans: 'Mesin ini hanya menyeduh biji kopi. Pilih Biji Kopi di inventory dulu.',
  machineNoCup: 'Mesinnya sudah dipakai — cangkirnya sudah di tanganmu. Sajikan dulu.',
  machineBrewing: 'Kopi hitam sedang diseduh… dengar desisnya.',
  machineDone: 'Kopi hitam selesai diseduh. Masih mengepul.',
  milkNoCup: 'Susu ini dituang ke cangkir kopi, bukan ke mesin. Seduh dulu kopinya.',
  milkDone: 'Susu kental dituang — kopinya jadi Kopi Susu, manisnya pas.',
  sugarEmpty: 'Gula sudah habis sejak kemarin. Untung ada susu kental manis.',
  windowRain: 'Hujan di luar makin deras. Di dalam warung ini hangat.',
  radioOn: 'Radio tua itu berderak… lalu mengalun lagu keroncong pelan.',
  radioOff: 'Radionya dimatikan. Hujan saja yang terdengar.',
  selectBeans: 'Biji Kopi dipilih. Klik Mesin Kopi untuk menyeduh.',
  selectMilk: 'Susu Kental dipilih. Klik cangkir kopinya untuk menuang.',
  selectCup: 'Cangkir dipilih. Klik pelanggan untuk menyajikan.',
  walkOnly: 'Moka berjalan ke sana.',
  servedAll: 'Tiga pelanggan pulang senang. Warung Senja tutup dengan hangat.',
  endTitle: 'WARUNG TUTUP',
  endLine: '3 dari 3 pelanggan pulang senang. Terima kasih sudah mampir — sampai senja berikutnya.',
  playAgain: 'Klik untuk main lagi',
};
