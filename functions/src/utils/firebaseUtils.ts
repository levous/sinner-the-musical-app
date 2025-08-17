
export const convertTimestamps = (obj: any): any => {
  if (obj == null || typeof obj !== 'object') return obj;

  if (obj.toDate instanceof Function) {
    // Firestore Timestamp
    return obj.toDate().toISOString();
  }

  if (Array.isArray(obj)) {
    return obj.map(convertTimestamps);
  }

  const newObj: any = {};
  for (const key in obj) {
    newObj[key] = convertTimestamps(obj[key]);
  }
  return newObj;
}