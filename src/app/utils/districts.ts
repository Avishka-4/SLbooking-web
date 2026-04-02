// 25 Districts of Sri Lanka organized by province
export const sriLankaDistricts = [
  // Western Province
  { value: 'colombo', label: 'Colombo', province: 'Western' },
  { value: 'gampaha', label: 'Gampaha', province: 'Western' },
  { value: 'kalutara', label: 'Kalutara', province: 'Western' },
  
  // Central Province
  { value: 'kandy', label: 'Kandy', province: 'Central' },
  { value: 'matale', label: 'Matale', province: 'Central' },
  { value: 'nuwara-eliya', label: 'Nuwara Eliya', province: 'Central' },
  
  // Southern Province
  { value: 'galle', label: 'Galle', province: 'Southern' },
  { value: 'matara', label: 'Matara', province: 'Southern' },
  { value: 'hambantota', label: 'Hambantota', province: 'Southern' },
  
  // Northern Province
  { value: 'jaffna', label: 'Jaffna', province: 'Northern' },
  { value: 'kilinochchi', label: 'Kilinochchi', province: 'Northern' },
  { value: 'mannar', label: 'Mannar', province: 'Northern' },
  { value: 'vavuniya', label: 'Vavuniya', province: 'Northern' },
  { value: 'mullaitivu', label: 'Mullaitivu', province: 'Northern' },
  
  // Eastern Province
  { value: 'batticaloa', label: 'Batticaloa', province: 'Eastern' },
  { value: 'ampara', label: 'Ampara', province: 'Eastern' },
  { value: 'trincomalee', label: 'Trincomalee', province: 'Eastern' },
  
  // North Western Province
  { value: 'kurunegala', label: 'Kurunegala', province: 'North Western' },
  { value: 'puttalam', label: 'Puttalam', province: 'North Western' },
  
  // North Central Province
  { value: 'anuradhapura', label: 'Anuradhapura', province: 'North Central' },
  { value: 'polonnaruwa', label: 'Polonnaruwa', province: 'North Central' },
  
  // Uva Province
  { value: 'badulla', label: 'Badulla', province: 'Uva' },
  { value: 'monaragala', label: 'Monaragala', province: 'Uva' },
  
  // Sabaragamuwa Province
  { value: 'ratnapura', label: 'Ratnapura', province: 'Sabaragamuwa' },
  { value: 'kegalle', label: 'Kegalle', province: 'Sabaragamuwa' },
];

export const getDistrictsByProvince = () => {
  const grouped: Record<string, typeof sriLankaDistricts> = {};
  sriLankaDistricts.forEach((district) => {
    if (!grouped[district.province]) {
      grouped[district.province] = [];
    }
    grouped[district.province].push(district);
  });
  return grouped;
};
