import { MenuCategory, MenuItem, Voucher } from './types';

export const MENU_DATA: MenuItem[] = [
  {
    id: '1',
    name: 'Fantasteak Sirloin',
    price: 85000,
    category: MenuCategory.STEAK,
    image: 'https://picsum.photos/400/300?random=1',
    description: 'Daging has luar 200g dengan lemak gurih, disajikan dengan potato wedges dan vegetables.',
    available: true,
  },
  {
    id: '2',
    name: 'Tenderloin Meltique',
    price: 110000,
    category: MenuCategory.STEAK,
    image: 'https://picsum.photos/400/300?random=2',
    description: 'Daging has dalam yang sangat lembut, lumer di mulut.',
    available: true,
  },
  {
    id: '3',
    name: 'Chicken Steak Crispy',
    price: 45000,
    category: MenuCategory.STEAK,
    image: 'https://picsum.photos/400/300?random=3',
    description: 'Ayam fillet goreng tepung renyah dengan saus mushroom spesial.',
    available: true,
  },
  {
    id: '4',
    name: 'Mashed Potato',
    price: 25000,
    category: MenuCategory.SIDE,
    image: 'https://picsum.photos/400/300?random=4',
    description: 'Kentang tumbuk creamy dengan taburan parsley.',
    available: true,
  },
  {
    id: '5',
    name: 'French Fries',
    price: 20000,
    category: MenuCategory.SIDE,
    image: 'https://picsum.photos/400/300?random=5',
    description: 'Kentang goreng original.',
    available: true,
  },
  {
    id: '6',
    name: 'Ice Lemon Tea',
    price: 18000,
    category: MenuCategory.DRINK,
    image: 'https://picsum.photos/400/300?random=6',
    description: 'Teh segar dengan perasan lemon asli.',
    available: true,
  },
  {
    id: '7',
    name: 'Chocolate Milkshake',
    price: 28000,
    category: MenuCategory.DRINK,
    image: 'https://picsum.photos/400/300?random=7',
    description: 'Milkshake coklat kental dengan whipped cream.',
    available: false, // Out of stock example
  },
  {
    id: '8',
    name: 'Lava Cake',
    price: 35000,
    category: MenuCategory.DESSERT,
    image: 'https://picsum.photos/400/300?random=8',
    description: 'Cake coklat hangat dengan isian coklat lumer.',
    available: true,
  },
];

export const VOUCHERS: Voucher[] = [
  {
    code: 'HEMAT50',
    type: 'DISCOUNT',
    targetMenuItemId: '1', // Fantasteak Sirloin
    value: 0.5, // 50% Off
    description: 'Diskon 50% Sirloin Steak (10:00 - 23:00)',
    startTime: '10:00',
    endTime: '23:00'
  },
  {
    code: 'DOUBLE',
    type: 'B1G2', // Buy 1 Get 2
    targetMenuItemId: '3', // Chicken Steak
    value: 0,
    description: 'Buy 1 Get 2 Chicken Steak (Happy Hour 14:00 - 17:00)',
    startTime: '14:00',
    endTime: '17:00' // Simulasi: Sesuaikan dengan jam tes jika ingin mencoba
  },
  {
    code: 'TEST',
    type: 'B1G2',
    targetMenuItemId: '3', 
    value: 0,
    description: 'Promo Test 24 Jam Buy 1 Get 2 Chicken Steak',
    startTime: '00:00',
    endTime: '23:59'
  }
];