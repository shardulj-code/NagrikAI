export const PUNE_WARDS = [
  { id: 'ward-12', code: 'Ward 12', name: 'Shivaji Nagar', city: 'Pune', lat: 18.5308, lng: 73.8475, slaDays: 3.8 },
  { id: 'ward-14', code: 'Ward 14', name: 'Kothrud', city: 'Pune', lat: 18.5074, lng: 73.8077, slaDays: 2.9 },
  { id: 'ward-5', code: 'Ward 5', name: 'Camp', city: 'Pune', lat: 18.5146, lng: 73.8797, slaDays: 5.1 },
  { id: 'ward-8', code: 'Ward 8', name: 'Baner', city: 'Pune', lat: 18.5590, lng: 73.7868, slaDays: 2.4 },
  { id: 'ward-9', code: 'Ward 9', name: 'Aundh', city: 'Pune', lat: 18.5580, lng: 73.8075, slaDays: 2.7 },
  { id: 'ward-11', code: 'Ward 11', name: 'Deccan', city: 'Pune', lat: 18.5167, lng: 73.8415, slaDays: 3.4 },
  { id: 'ward-10', code: 'Ward 10', name: 'FC Road', city: 'Pune', lat: 18.5284, lng: 73.8414, slaDays: 3.2 },
  { id: 'ward-13', code: 'Ward 13', name: 'Model Colony', city: 'Pune', lat: 18.5342, lng: 73.8344, slaDays: 2.6 },
];

export const CATEGORIES = [
  { value: 'ROADS', label: 'Road damage', mr: 'रस्ता खराब', hi: 'सड़क क्षति', team: 'Roads & Works', defaultSeverity: 'HIGH' },
  { value: 'WASTE', label: 'Waste collection', mr: 'कचरा संकलन', hi: 'कचरा संग्रहण', team: 'Sanitation', defaultSeverity: 'MEDIUM' },
  { value: 'LIGHTING', label: 'Street lighting', mr: 'पथदिवे', hi: 'स्ट्रीट लाइट', team: 'Electrical', defaultSeverity: 'MEDIUM' },
  { value: 'WATER', label: 'Water leakage', mr: 'पाणी गळती', hi: 'पानी रिसाव', team: 'Water Supply', defaultSeverity: 'HIGH' },
  { value: 'FOOTPATH', label: 'Footpath obstruction', mr: 'पदपथ अडथळा', hi: 'फुटपाथ अवरोध', team: 'Footpaths', defaultSeverity: 'LOW' },
  { value: 'PUBLIC_SPACE', label: 'Public space / Tree hazard', mr: 'सार्वजनिक जागा / झाडे', hi: 'सार्वजनिक स्थान / पेड़', team: 'Parks & Trees', defaultSeverity: 'MEDIUM' },
  { value: 'OTHER', label: 'Other civic issue', mr: 'इतर नागरी समस्या', hi: 'अन्य नागरिक समस्या', team: 'General Desk', defaultSeverity: 'LOW' },
];

export const SEVERITIES = [
  { value: 'LOW', label: 'Low' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'HIGH', label: 'High' },
];

export const STATUSES = [
  { value: 'NEW', label: 'Received' },
  { value: 'IN_REVIEW', label: 'In review' },
  { value: 'ASSIGNED', label: 'Assigned' },
  { value: 'VERIFIED', label: 'Verified' },
  { value: 'RESOLVED', label: 'Resolved' },
];

export function getCategoryMeta(value) {
  return CATEGORIES.find((c) => c.value === value) || CATEGORIES[CATEGORIES.length - 1];
}

export function getStatusLabel(status) {
  const found = STATUSES.find((s) => s.value === status);
  return found ? found.label : status || 'Received';
}

export function getSeverityLabel(severity) {
  const found = SEVERITIES.find((s) => s.value === severity);
  return found ? found.label : severity || 'Medium';
}

export function formatRelativeTime(iso) {
  if (!iso) return 'just now';
  const date = new Date(iso);
  const diffMs = Date.now() - date.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days === 1) return 'yesterday';
  return `${days} days ago`;
}
