import React from 'react';
import { 
  ForkKnife, 
  ShoppingBag, 
  Car, 
  Receipt, 
  Ticket, 
  FirstAid, 
  GraduationCap, 
  House, 
  Tag,
  WifiHigh,
  GameController,
  HandHeart,
  PiggyBank,
  CalendarCheck,
  Sparkle,
  Money,
  Gift,
  Laptop,
  TrendUp,
  CurrencyDollar
} from 'phosphor-react-native';

/**
 * Utility terpusat untuk mencocokkan nama kategori dengan ikon Phosphor Duotone.
 * Digunakan di SEMUA halaman: Dashboard, History, Statistics, dan Tambah Data.
 * 
 * Kategori default backend:
 *   PLUS:  Gaji, Bonus, Freelance, Investasi, Lainnya
 *   MINUS: Makanan, Transportasi, Belanja, Tagihan, Hiburan, Kesehatan, Pendidikan, Lainnya
 */

/** Warna unik per kategori — konsisten di semua halaman */
const CATEGORY_COLOR_MAP: Record<string, string> = {
  // MINUS
  makanan: '#EF5350',
  transportasi: '#FF9800',
  belanja: '#AB47BC',
  tagihan: '#29B6F6',
  hiburan: '#66BB6A',
  kesehatan: '#EC407A',
  pendidikan: '#FFA726',
  // PLUS
  gaji: '#26A69A',
  bonus: '#7E57C2',
  freelance: '#42A5F5',
  investasi: '#26C6DA',
};

const FALLBACK_COLORS = ['#EF5350', '#FF9800', '#AB47BC', '#29B6F6', '#66BB6A', '#EC407A', '#FFA726'];

/**
 * Mendapatkan warna unik untuk kategori.
 * Warna konsisten di semua halaman (dashboard, riwayat, statistik).
 */
export const getCategoryColor = (name: string | undefined, index?: number): string => {
  const n = name?.toLowerCase() || '';
  
  // Cek exact match dulu
  for (const [key, color] of Object.entries(CATEGORY_COLOR_MAP)) {
    if (n.includes(key)) return color;
  }
  
  // Fallback: gunakan index-based color
  if (index !== undefined) {
    return FALLBACK_COLORS[index % FALLBACK_COLORS.length];
  }
  
  // Hash-based fallback untuk konsistensi
  let hash = 0;
  for (let i = 0; i < n.length; i++) {
    hash = n.charCodeAt(i) + ((hash << 5) - hash);
  }
  return FALLBACK_COLORS[Math.abs(hash) % FALLBACK_COLORS.length];
};
export const getCategoryIcon = (name: string | undefined, color: string, size: number = 22) => {
  const props = { size, color, weight: 'duotone' as const };
  const n = name?.toLowerCase() || '';
  
  // ═══════════════════════════════════════
  // PENGELUARAN (MINUS)
  // ═══════════════════════════════════════
  
  // Makanan & Minum
  if (n.includes('makan') || n.includes('minum') || n.includes('food') || n.includes('kopi') || n.includes('coffee') || n.includes('resto')) 
    return <ForkKnife {...props} />;
    
  // Belanja & Mall
  if (n.includes('belanja') || n.includes('mall') || n.includes('shop') || n.includes('pasar') || n.includes('baju')) 
    return <ShoppingBag {...props} />;
    
  // Transportasi
  if (n.includes('transport') || n.includes('kendaraan') || n.includes('car') || n.includes('motor') || n.includes('bensin') || n.includes('fuel') || n.includes('ojek') || n.includes('grab') || n.includes('gojek')) 
    return <Car {...props} />;
    
  // Tagihan & Listrik
  if (n.includes('tagihan') || n.includes('listrik') || n.includes('bill') || n.includes('receipt') || n.includes('pajak')) 
    return <Receipt {...props} />;

  // Pulsa & Internet
  if (n.includes('pulsa') || n.includes('kuota') || n.includes('internet') || n.includes('wifi') || n.includes('data')) 
    return <WifiHigh {...props} />;
    
  // Hiburan & Nonton
  if (n.includes('hiburan') || n.includes('nonton') || n.includes('bioskop') || n.includes('ticket') || n.includes('cinema')) 
    return <Ticket {...props} />;

  // Game & Hobi
  if (n.includes('game') || n.includes('hobi') || n.includes('hobby') || n.includes('main') || n.includes('topup')) 
    return <GameController {...props} />;
    
  // Kesehatan
  if (n.includes('sehat') || n.includes('obat') || n.includes('rs') || n.includes('medical') || n.includes('dokter') || n.includes('apotek')) 
    return <FirstAid {...props} />;
    
  // Pendidikan
  if (n.includes('didik') || n.includes('sekolah') || n.includes('kuliah') || n.includes('study') || n.includes('book') || n.includes('kursus') || n.includes('tugas')) 
    return <GraduationCap {...props} />;
    
  // Rumah & Kos
  if (n.includes('rumah') || n.includes('kos') || n.includes('home') || n.includes('sewa') || n.includes('apart')) 
    return <House {...props} />;

  // Zakat & Sedekah
  if (n.includes('zakat') || n.includes('sedekah') || n.includes('donasi') || n.includes('infak') || n.includes('charity')) 
    return <HandHeart {...props} />;

  // Tabungan & Saving (BUKAN investasi)
  if (n.includes('tabung') || n.includes('saving') || n.includes('celengan')) 
    return <PiggyBank {...props} />;

  // Cicilan & Hutang
  if (n.includes('cicilan') || n.includes('hutang') || n.includes('pinjam') || n.includes('credit') || n.includes('installment')) 
    return <CalendarCheck {...props} />;

  // Kecantikan & Skincare
  if (n.includes('cantik') || n.includes('skincare') || n.includes('salon') || n.includes('beauty') || n.includes('perawatan')) 
    return <Sparkle {...props} />;

  // ═══════════════════════════════════════
  // PEMASUKAN (PLUS)
  // ═══════════════════════════════════════
  
  // Gaji / Salary
  if (n.includes('gaji') || n.includes('salary') || n.includes('upah')) 
    return <Money {...props} />;

  // Bonus / Hadiah
  if (n.includes('bonus') || n.includes('hadiah') || n.includes('gift')) 
    return <Gift {...props} />;

  // Freelance / Proyek
  if (n.includes('freelance') || n.includes('proyek') || n.includes('project') || n.includes('kerja')) 
    return <Laptop {...props} />;

  // Investasi / Profit / Saham
  if (n.includes('invest') || n.includes('profit') || n.includes('bunga') || n.includes('saham') || n.includes('crypto')) 
    return <TrendUp {...props} />;

  // Lainnya — Fallback default
  if (n.includes('lain'))
    return <CurrencyDollar {...props} />;
  
  return <Tag {...props} />;
};
