import { Deployment } from '@/types';

export const ashaWorkforce = {
  totalSanctioned: 1840,
  currentlyActive: 1243,
  onLeave: 187,
  training: 94,
  uncontactable: 316,
};

export const testKitInventory = [
  { item: "Arsenic test kits", total: 2400, deployed: 1847, inStorage: 553 },
  { item: "Chlorine kits", total: 8900, deployed: 6234, inStorage: 2666 },
  { item: "pH meters", total: 340, deployed: 289, inStorage: 51 },
  { item: "Rapid diagnostic", total: 1200, deployed: 876, inStorage: 324 },
  { item: "Water purification tablets", total: 45000, deployed: 31200, inStorage: 13800 },
];

export const medicineStock = [
  { item: "ORS packets", total: 180000, deployed: 94000, inStorage: 86000 },
  { item: "Doxycycline", total: 24000, deployed: 8900, inStorage: 15100 },
  { item: "Zinc tablets", total: 60000, deployed: 22000, inStorage: 38000 },
  { item: "IV fluids", total: 4800, deployed: 1200, inStorage: 3600 },
  { item: "Chlorine tablets", total: 90000, deployed: 67000, inStorage: 23000 },
];

export const vehicles = {
  ambulances: { total: 84, active: 61, standby: 14, maintenance: 9 },
  mobileHealthVans: { total: 34, active: 28, standby: 4, maintenance: 2 },
};

export const recentDeployments: Deployment[] = [
  { item: "ORS packets", quantity: "200", destination: "Gadag Sector 4", timeAgo: "2 hours ago", status: "In Transit" },
  { item: "Arsenic kits", quantity: "50", destination: "Bijapur Zone 3", timeAgo: "4 hours ago", status: "Delivered" },
  { item: "ASHA workers", quantity: "8", destination: "Koppal Sector 2", timeAgo: "6 hours ago", status: "Active" },
  { item: "Ambulance", quantity: "1", destination: "Ballari Sector 9", timeAgo: "8 hours ago", status: "Active" },
  { item: "Chlorine tablets", quantity: "500", destination: "Raichur Block 5", timeAgo: "12 hours ago", status: "Delivered" },
  { item: "pH meters", quantity: "5", destination: "Kalaburagi Zone 2", timeAgo: "14 hours ago", status: "Delivered" },
  { item: "Zinc tablets", quantity: "1000", destination: "Haveri Sector 3", timeAgo: "16 hours ago", status: "Delivered" },
  { item: "Mobile health van", quantity: "1", destination: "Yadgir Zone 1", timeAgo: "18 hours ago", status: "Active" },
  { item: "Rapid diagnostic kits", quantity: "100", destination: "Bagalkot Zone 1", timeAgo: "20 hours ago", status: "Delivered" },
  { item: "IV fluids", quantity: "50", destination: "Vijayanagara Sector 2", timeAgo: "22 hours ago", status: "Delivered" },
];
